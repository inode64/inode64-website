import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { once } from "node:events";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { createServer as createHttpServer } from "node:http";
import { createServer as createHttpsServer } from "node:https";
import { createServer as createTcpServer } from "node:net";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import test from "node:test";
import { setTimeout } from "node:timers/promises";

const php = process.env.PHP_BINARY || "php";
const runner = `
$_SERVER = json_decode(getenv('TEST_SERVER'), true);
$_POST = json_decode(getenv('TEST_POST'), true);
register_shutdown_function(function () { fwrite(STDERR, "\\nSTATUS=" . http_response_code()); });
require getenv('TEST_ENDPOINT');
`;
const validFields = {
  nombre: "Prueba",
  apellidos: "Local",
  email: "test@example.invalid",
  phone: "000000000",
  mensaje: "Prueba sin entrega de correo",
  privacy_accepted: "yes",
};

async function fixture(t) {
  const directory = await mkdtemp(join(tmpdir(), "contact-test-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  return async ({ fields = {}, server = {}, env = {}, ini = [], storage = directory } = {}) => {
    const inherited = Object.fromEntries(
      Object.entries(process.env).filter(([key]) => !/^(CONTACT_|MAILER_|SENDER_CONTACT_)/.test(key)),
    );
    const options = [`sys_temp_dir=${storage}`, ...ini].flatMap((option) => ["-d", option]);
    const child = spawn(php, [...options, "-r", runner], {
      env: {
        ...inherited,
        MAILER_DSN: "null://null",
        CONTACT_ALLOWED_ORIGINS: "https://example.test,https://www.example.test",
        TEST_ENDPOINT: resolve("public/contact/send.php"),
        TEST_SERVER: JSON.stringify({
          REQUEST_METHOD: "POST",
          HTTP_ACCEPT: "application/json",
          HTTP_ORIGIN: "https://www.example.test",
          REMOTE_ADDR: "192.0.2.1",
          ...server,
        }),
        TEST_POST: JSON.stringify(fields),
        ...env,
      },
      stdio: ["ignore", "pipe", "pipe"],
    });
    let stdout = "";
    let stderr = "";
    child.stdout.on("data", (data) => (stdout += data));
    child.stderr.on("data", (data) => (stderr += data));
    const exitCode = await new Promise((resolve, reject) => {
      child.on("error", reject);
      child.on("close", resolve);
    });
    assert.equal(exitCode, 0, stderr);
    const match = stderr.match(/STATUS=(\d+)/);
    assert.ok(match, stderr);
    return { status: Number(match[1]), body: JSON.parse(stdout), log: stderr };
  };
}

async function listen(t, server) {
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => server.close());
  return server.address().port;
}

// Stands in for hCaptcha behind a proxy, so the endpoint runs unchanged and no request leaves the machine.
async function fakeCaptcha(t, status, answer) {
  const { key, cert } = JSON.parse(
    execFileSync(php, [
      "-r",
      `$key = openssl_pkey_new(['private_key_type' => OPENSSL_KEYTYPE_EC, 'curve_name' => 'prime256v1']);
      $cert = openssl_csr_sign(openssl_csr_new(['commonName' => 'api.hcaptcha.com'], $key), null, $key, 1);
      openssl_pkey_export($key, $keyPem);
      openssl_x509_export($cert, $certPem);
      echo json_encode(['key' => $keyPem, 'cert' => $certPem]);`,
    ]),
  );
  const directory = await mkdtemp(join(tmpdir(), "contact-test-ca-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const authority = join(directory, "ca.pem");
  await writeFile(authority, cert);

  const requests = [];
  const captcha = createHttpsServer({ key, cert }, async (request, response) => {
    const body = (await request.toArray()).join("");
    requests.push({ host: request.headers.host, url: request.url, ...Object.fromEntries(new URLSearchParams(body)) });
    response.writeHead(status, { "Content-Type": "application/json", Connection: "close" }).end(JSON.stringify(answer));
  });
  const proxy = createHttpServer().on("connect", (_, socket) => {
    socket.write("HTTP/1.1 200 Connection established\r\n\r\n");
    captcha.emit("connection", socket);
  });
  const port = await listen(t, proxy);

  return {
    requests,
    ini: [`curl.cainfo=${authority}`],
    env: {
      https_proxy: `http://127.0.0.1:${port}`,
      no_proxy: "",
      NO_PROXY: "",
      CONTACT_HCAPTCHA_SECRET: "secret",
      CONTACT_HCAPTCHA_SITEKEY: "sitekey",
    },
  };
}

async function fakeMailServer(t) {
  const messages = [];
  const server = createTcpServer((socket) => {
    let pending = "";
    let message;
    socket.write("220 test\r\n");
    socket.on("data", (data) => {
      const lines = (pending + data).split("\r\n");
      pending = lines.pop();
      for (const line of lines) {
        if (message && line === ".") {
          messages.push(message.join("\n"));
          message = undefined;
          socket.write("250 OK\r\n");
        } else if (message) message.push(line);
        else if (line === "DATA") {
          message = [];
          socket.write("354 OK\r\n");
        } else if (line === "QUIT") socket.end("221 OK\r\n");
        else socket.write("250 OK\r\n");
      }
    });
  });
  return { messages, dsn: `smtp://127.0.0.1:${await listen(t, server)}?auto_tls=false` };
}

function mailEnvironment(dsn) {
  return {
    MAILER_DSN: dsn,
    CONTACT_FORM_TO_EMAIL: "destino@example.test",
    CONTACT_FORM_FROM_EMAIL: "web@example.test",
  };
}

function decodeQuotedPrintable(text) {
  const bytes = text.replace(/=\n/g, "").replace(/=([0-9A-F]{2})/g, (_, hex) => String.fromCharCode(`0x${hex}`));
  return Buffer.from(bytes, "latin1").toString("utf8");
}

test("GET is rejected as JSON", async (t) => {
  // The fixture cannot see the headers, and the page needs this Content-Type to read the answer.
  // PHP can leave session files in the folder where its server starts.
  const directory = await mkdtemp(join(tmpdir(), "contact-test-server-"));
  t.after(() => rm(directory, { recursive: true, force: true }));
  const server = spawn(php, ["-S", "127.0.0.1:0", resolve("public/contact/send.php")], {
    cwd: directory,
    stdio: ["ignore", "ignore", "pipe"],
  });
  t.after(() => server.kill());
  let log = "";
  for await (const data of server.stderr.iterator({ destroyOnReturn: false })) {
    log += data;
    if (log.includes("started")) break;
  }
  const response = await fetch(log.match(/http:\/\/[\d.:]+/)[0], { headers: { Accept: "application/json" } });
  assert.equal(response.status, 405);
  assert.match(response.headers.get("content-type"), /^application\/json/);
  assert.equal((await response.json()).success, false);
});

test("origins are exact, with a parsed Referer fallback", async (t) => {
  const request = await fixture(t);
  for (const origin of [
    "https://www.example.test.attacker.test",
    "https://www.example.test@attacker.test",
    "null",
    "http://www.example.test",
    "",
  ]) {
    assert.equal((await request({ server: { HTTP_ORIGIN: origin } })).status, 403);
  }
  for (const origin of ["https://example.test", "https://www.example.test"]) {
    assert.equal((await request({ server: { HTTP_ORIGIN: origin } })).status, 422);
  }
  assert.equal(
    (await request({ server: { HTTP_ORIGIN: "" }, env: { CONTACT_ALLOWED_ORIGINS: "https://example.test," } })).status,
    403,
  );
  assert.equal(
    (await request({ server: { HTTP_ORIGIN: "", HTTP_REFERER: "https://www.example.test/contact/" } })).status,
    422,
  );
  for (const referer of ["https://www.example.test.attacker.test/contact/", "https://www.example.test:8443/contact/"]) {
    assert.equal((await request({ server: { HTTP_ORIGIN: "", HTTP_REFERER: referer } })).status, 403);
  }
});

test("missing origin configuration fails closed", async (t) => {
  const request = await fixture(t);
  assert.equal((await request({ env: { CONTACT_ALLOWED_ORIGINS: "" } })).status, 503);
});

test("invalid fields and honeypot cannot reach the transport", async (t) => {
  const request = await fixture(t);
  for (const fields of [
    {},
    { ...validFields, email: "invalid" },
    { ...validFields, privacy_accepted: "no" },
    { ...validFields, nombre: ["array"] },
  ]) {
    assert.equal((await request({ fields })).status, 422);
  }
  assert.equal((await request({ fields: { ...validFields, botcheck: "bot" } })).status, 400);
});

test("request and field lengths are bounded", async (t) => {
  const request = await fixture(t);
  assert.equal((await request({ server: { CONTENT_LENGTH: "65537" } })).status, 413);
  assert.equal((await request({ fields: { ...validFields, mensaje: "x".repeat(20001) } })).status, 422);
});

test("unconfigured captcha fails closed without exposing configuration details", async (t) => {
  const request = await fixture(t);
  const response = await request({ fields: validFields });
  assert.equal(response.status, 503);
  assert.equal(response.body.message, "El formulario no está disponible temporalmente.");
});

test("missing captcha token is rejected before any external request", async (t) => {
  const request = await fixture(t);
  const captcha = await fakeCaptcha(t, 200, { success: true });
  const response = await request({ fields: validFields, ini: captcha.ini, env: captcha.env });
  assert.equal(response.status, 422);
  assert.deepEqual(captcha.requests, []);
});

test("parallel requests share the five-attempt limit", async (t) => {
  const request = await fixture(t);
  const responses = await Promise.all(Array.from({ length: 12 }, () => request()));
  assert.equal(responses.filter((response) => response.status === 422).length, 5);
  assert.equal(responses.filter((response) => response.status === 429).length, 7);
});

test("a request waits for the attempts that another one is recording", async (t) => {
  const storage = await mkdtemp(join(tmpdir(), "contact-test-lock-"));
  t.after(() => rm(storage, { recursive: true, force: true }));
  const request = await fixture(t);
  // Holds the lock as a request in progress does, and records five attempts when its input closes.
  const holder = spawn(
    php,
    [
      "-r",
      `$handle = fopen($argv[1] . '/inode64-contact-' . hash('sha256', '192.0.2.1'), 'c+');
      flock($handle, LOCK_EX);
      echo 'locked';
      stream_get_contents(STDIN);
      fwrite($handle, json_encode(array_fill(0, 5, time())));`,
      storage,
    ],
    { stdio: ["pipe", "pipe", "inherit"] },
  );
  await once(holder.stdout, "data");
  const response = request({ storage });
  await Promise.race([response, setTimeout(1000)]);
  holder.stdin.end();
  assert.equal((await response).status, 429);
});

test("unavailable rate limit storage fails closed", async (t) => {
  const request = await fixture(t);
  assert.equal((await request({ storage: "/nonexistent-contact-test-directory" })).status, 503);
});

test("a valid request is delivered with the visitor's data", async (t) => {
  const request = await fixture(t);
  const captcha = await fakeCaptcha(t, 200, { success: true });
  const mail = await fakeMailServer(t);
  const response = await request({
    fields: { ...validFields, mensaje: "Primera línea\r\nSegunda línea", "h-captcha-response": "token" },
    ini: captcha.ini,
    env: { ...captcha.env, ...mailEnvironment(mail.dsn) },
  });
  assert.deepEqual([response.status, response.body.success], [200, true], response.log);
  assert.deepEqual(captcha.requests, [
    {
      host: "api.hcaptcha.com",
      url: "/siteverify",
      secret: "secret",
      sitekey: "sitekey",
      response: "token",
      remoteip: "192.0.2.1",
    },
  ]);
  assert.equal(mail.messages.length, 1);
  const message = decodeQuotedPrintable(mail.messages[0]);
  assert.match(message, /^From: INODE64 <web@example\.test>$/m);
  assert.match(message, /^To: destino@example\.test$/m);
  assert.match(message, /^Reply-To: Prueba Local <test@example\.invalid>$/m);
  assert.ok(
    message.endsWith(
      "Nombre: Prueba Local\nEmail: test@example.invalid\nTeléfono: 000000000\nIP: 192.0.2.1\n\nMensaje:\nPrimera línea\nSegunda línea",
    ),
    message,
  );
});

test("a single-line field cannot add lines to the message", async (t) => {
  const request = await fixture(t);
  const captcha = await fakeCaptcha(t, 200, { success: true });
  const mail = await fakeMailServer(t);
  const response = await request({
    fields: {
      ...validFields,
      nombre: "Prueba\nEmail: otro@example.test",
      apellidos: "Local\nTeléfono: 999",
      phone: "000\r\nIP: 203.0.113.9",
      "h-captcha-response": "token",
    },
    ini: captcha.ini,
    env: { ...captcha.env, ...mailEnvironment(mail.dsn) },
  });
  assert.equal(response.status, 200, response.log);
  const message = decodeQuotedPrintable(mail.messages[0]);
  assert.match(
    message,
    /^Nombre: Prueba Email: otro@example\.test Local Teléfono: 999\nEmail: test@example\.invalid\nTeléfono: 000 IP: /m,
  );
});

test("a captcha rejection is the visitor's error and a failed check is ours, and both are logged", async (t) => {
  const request = await fixture(t);
  const fields = { ...validFields, "h-captcha-response": "token" };
  const rejected = await fakeCaptcha(t, 200, { success: false, "error-codes": ["sitekey-secret-mismatch"] });
  const rejection = await request({ fields, ini: rejected.ini, env: rejected.env });
  assert.equal(rejection.status, 422);
  assert.match(rejection.log, /sitekey-secret-mismatch/);

  const broken = await fakeCaptcha(t, 500, {});
  const failure = await request({ fields, ini: broken.ini, env: broken.env });
  assert.equal(failure.status, 503);
  assert.match(failure.log, /hCaptcha.*500/);
});

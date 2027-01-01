---
title: "fsledger: qué archivo cambió, quién lo cambió y cómo recuperarlo"
date: 2027-01-01
description: "fsledger vigila los archivos que elijas de un servidor Linux, guarda sus versiones en Git y registra quién hizo cada cambio cuando el sistema permite saberlo."
author: Francisco Javier Félix Belmonte
image: "fsledger"
category: "blog"
tags: [fsledger, seguridad, integridad de archivos, Git, Linux, auditoría, software libre]
---

Un servidor deja de comportarse como ayer y nadie recuerda haber tocado nada. Un verificador de integridad te dirá que `sshd_config` ha cambiado. [fsledger](/open-source/fsledger/) te enseña además la línea que cambió, quién lo hizo cuando Linux permite saberlo y la versión anterior, lista para recuperarla.

Vigila los directorios que elijas, como `/etc` o un sitio web, y guarda su historial en repositorios Git aparte. No añade nada a tus directorios y no necesita servidor central ni base de datos que mantener.

## ¿Quién ha abierto SSH a root?

En esta sesión, Alice ha editado la configuración de SSH con `sudo`. El historial la identifica a ella y no solo a root:

```text
# cd /var/lib/fsledger/repos/system
# git log --format='%h  %cr  %s'
cd0e5e6  6 seconds ago  alice (1001): vim.tiny modified files
215a841  17 seconds ago  unknown: filesystem changes detected
0ae9639  18 seconds ago  root (0): perl modified files

# git diff -U0 HEAD~1
--- a/etc/ssh/sshd_config
+++ b/etc/ssh/sshd_config
@@ -33 +33 @@
-PermitRootLogin no
+PermitRootLogin yes
```

La segunda línea del historial dice `unknown`. Cuando fsledger no puede identificar a quien escribe, lo anota así y conserva el cambio igualmente.

Para volver a la versión anterior basta con indicar la fecha:

```bash
sudo fsledger restore --repository system --date '2026-12-29 14:51:19' \
  --overwrite always /etc/ssh/sshd_config
```

Con `--dry-run` verás qué haría sin escribir nada, y con `--destination` puedes extraer el archivo en otro directorio. Git no guarda el propietario ni todos los permisos, así que revísalos después de restaurar un archivo que no existía.

## Cómo encaja en el trabajo diario

- **Detecta los cambios al momento** con fanotify e inotify, y repasa los directorios de forma periódica por si se perdió algún evento. En árboles muy grandes o remotos puedes usar solo recorridos programados.
- **Avisa sin saturar.** Agrupa los cambios y los envía por correo o Slack. Puedes filtrar por usuario, programa o ruta, o recibir solo un informe programado.
- **Guarda contenido o solo metadatos.** Para `/etc` interesa el historial completo. Para un árbol con datos privados o muy grande, un inventario con el hash, los permisos y el propietario puede ser suficiente.
- **Publica el historial en otro servidor Git**, para conservar una copia fuera de la máquina vigilada.

## Ante una intrusión

Un archivo PHP nuevo en una web, una tarea de cron inesperada o una clave SSH que nadie reconoce son cambios que fsledger registra y de los que puede avisar. No hace falta conocer antes la vulnerabilidad ni el malware.

También conviene saber lo que no hace. No bloquea ataques, no clasifica archivos como malware y no ve lo que ocurre solo en memoria o fuera de las rutas vigiladas. Un atacante con permisos de root puede detenerlo o alterar el historial local, y por eso es importante publicarlo fuera. Es un complemento de las actualizaciones, los mínimos privilegios y las copias de seguridad.

Empieza a vigilar desde un sistema que sepas que está limpio: el primer inventario es la referencia de todo lo que viene después.

## Cómo empezar

Descarga el paquete para Debian o Ubuntu de la [página de versiones](https://github.com/inode64/fsledger/releases/latest), o instálalo en Gentoo desde [nuestro overlay](/open-source/inode64-overlay/). El perfil inicial registra `/etc`:

```bash
sudo rm /etc/fsledger/services/web-polling.yaml   # ejemplo que necesita tus datos de correo
sudo systemctl enable --now fsledger
```

Cambia un archivo de `/etc`, espera unos segundos y consulta el resultado:

```bash
sudo git -C /var/lib/fsledger/repos/system log -p -1
```

Git guarda el contenido de lo que vigilas, incluidas las contraseñas que haya en esos archivos. Los repositorios locales quedan en un directorio al que solo entra root, pero revisa las exclusiones antes de añadir rutas y usa un repositorio privado si publicas el historial.

fsledger tiene licencia GPL 3.0. [Ver la guía de inicio](https://github.com/inode64/fsledger/blob/main/README.es.md#inicio-rápido) · [Consultar el código en GitHub](https://github.com/inode64/fsledger)

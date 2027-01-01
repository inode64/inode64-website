---
title: "Sermo: reinicia un servicio de Linux solo cuando es seguro"
date: 2026-12-27
description: "Sermo comprueba los servicios de un servidor Linux como los usan sus clientes y se niega a reiniciar uno cuando eso lo dejaría caído. Qué hace y cómo probarlo sin riesgo."
author: Francisco Javier Félix Belmonte
image: "sermo"
category: "blog"
tags: [Sermo, Linux, monitorización, systemd, OpenRC, alta disponibilidad, software libre]
---

Si a `nginx.conf` le falta un punto y coma, `systemctl restart nginx` para Nginx, no consigue volver a arrancarlo y el sitio se cae. [Sermo](/open-source/sermo/) prueba antes la configuración y, si no es válida, deja el servicio en marcha.

Sermo es un monitor de servicios para Linux que funciona en el propio servidor, junto a systemd u OpenRC. Tiene un demonio (`sermod`), una orden (`sermoctl`) y un panel web opcional. Aplica las mismas reglas a quien reinicia un servicio desde la terminal y a la recuperación automática.

## Un reinicio rechazado a tiempo

Esto es lo que ocurre con esa errata en `nginx.conf`:

```text
# sermoctl restart nginx
nginx restart preflight_failed
reason: preflight failed
check config failed: exit 1 (want 0): […] unexpected "}" in /etc/nginx/nginx.conf:11

# curl -sI http://localhost | head -1
HTTP/1.1 200 OK
```

El sitio sigue respondiendo. Una vez corregida la errata, la misma orden reinicia Nginx y comprueba que la parada y el arranque han terminado bien.

## Qué vigila

- **Los servicios, como los ve un cliente.** Comprueba puertos, respuestas HTTP y caducidad de certificados, y habla el protocolo de PostgreSQL, MariaDB, Redis, SMTP, IMAP, DNS o LDAP, entre otros.
- **El servidor.** Discos con SMART, RAID, LVM, puntos de montaje, sensores, red, reloj y la batería de un SAI con NUT.
- **Los programas que se han quedado atrás.** Tras una actualización, señala los servicios que siguen usando un ejecutable o una biblioteca que ya se ha sustituido en el disco.
- **Contenedores de Docker y máquinas virtuales de libvirt.** Comprueba si están disponibles y permite pausarlos y reanudarlos con la misma orden.

También distingue un servicio ocupado de uno caído. Si una base de datos contesta «demasiadas conexiones», está viva: Sermo puede avisar, pero nunca la reinicia por ese motivo.

## Cuándo se niega a actuar

Antes de tocar un servicio, Sermo repasa varias condiciones. Estas no se pueden desactivar en la configuración:

- No reinicia si falla una comprobación previa obligatoria, como la de la configuración.
- No reinicia si hay un bloqueo de mantenimiento activo, por ejemplo durante una copia de seguridad.
- No envía una señal a un proceso solo porque su nombre coincida. Exige más pruebas de que pertenece al servicio.
- No vuelve a arrancar un servicio si han quedado procesos anteriores sin resolver.

Los bloqueos se pueden poner alrededor de cualquier tarea. Mientras dure este script, nada que pase por Sermo reinicia MariaDB:

```bash
sudo sermoctl lock mariadb --reason backup --ttl 1h -- /usr/local/bin/backup.sh
```

## Qué queda registrado

Cada reinicio, cada rechazo y cada fallo quedan en un registro de eventos, con su motivo. El panel web añade la disponibilidad de cada servicio, las gráficas de latencia y las sesiones abiertas, incluidas las consultas en curso de la base de datos.

![Panel de Sermo con el resumen del servidor, las sesiones abiertas y las consultas de base de datos en ejecución](/blog/sermo-panel.png)

Los avisos salen por correo, Slack, Teams, Telegram, ntfy o Gotify. También hay métricas para Prometheus y acceso por MCP para asistentes de IA, con un nivel de permisos para cada cliente.

## Cómo probarlo sin riesgo

Hay paquetes `.deb` para Debian y Ubuntu, un archivo para otras distribuciones y un ebuild en [nuestro overlay de Gentoo](/open-source/inode64-overlay/). Con Sermo instalado, este fichero vigila SSH sin dejar que actúe por su cuenta:

```yaml
# /etc/sermo/services/ssh.yml
name: ssh
uses: ssh
dry_run: true
```

Después, valida la configuración, arranca el demonio y mira qué comprobaría antes de un reinicio:

```bash
sudo sermoctl config validate
sudo systemctl enable --now sermod
sudo sermoctl preflight ssh
```

Cuando te convenza lo que ves, quita `dry_run: true` para activar los reinicios automáticos. `sudo sermoctl wizard service` enseña los demás servicios en marcha que Sermo conoce y prepara el fichero de los que elijas.

Sermo es software libre, con licencia Apache 2.0. [Ver la guía de inicio](https://github.com/inode64/Sermo/blob/main/README.es.md#inicio-rápido) · [Consultar el código en GitHub](https://github.com/inode64/Sermo)

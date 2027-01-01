---
title: "netbrida: switches, SAI, impresoras y cámaras con las mismas órdenes"
date: 2026-12-29
description: "netbrida lee y gestiona equipos de red de muchas marcas desde la terminal o con un asistente de IA, y tú decides qué se puede hacer en cada uno."
author: Francisco Javier Félix Belmonte
image: "netbrida"
category: "blog"
tags: [netbrida, redes, switches, SNMP, SAI, MCP, seguridad, software libre]
---

Cada switch, SAI, impresora y cámara tiene su propia web, con su usuario y sus menús. Para saber qué falla en una red hay que entrar en todas, una por una. [netbrida](/open-source/netbrida/) hace esa ronda con una sola orden y sin instalar nada en los equipos.

## Toda la red de un vistazo

Estos equipos son simulados, pero las respuestas son las de netbrida:

```text
# netbrida net fleet
nas-backup  nas      synology       up  58d21h
printer-1   printer  kyocera        up  6d2h
sw-office   switch   tplink-new     up  203d14h  ports 21/28 up
sw-shop     switch   dlink-dgs1210  up  87d5h    ports 6/10 up; down: Slot0/7 (Till 2)
ups-rack    ups      apc-nmc        up  412d3h   UPS ALARM: battery needs replacing
5 devices: 5 answer, 0 down, 1 UPS alarms
```

En seis líneas se ve que una caja de la tienda (`Till 2`) está sin enlace y que el SAI necesita una batería. Para esta consulta basta con las direcciones de los equipos y su comunidad SNMP de solo lectura.

## Qué puedes hacer

| Necesidad                                              | Orden                                     |
| ------------------------------------------------------ | ----------------------------------------- |
| Guardar la configuración de un switch                  | `netbrida sw-office backup`               |
| Saber en qué puerto está un equipo                     | `netbrida net locate --ip 192.0.2.80`     |
| Investigar un puerto que da problemas                  | `netbrida sw-shop diagnose-port --port 7` |
| Ver modelos, números de serie y firmware               | `netbrida net inventory`                  |
| Buscar tormentas de broadcast y bucles                 | `netbrida net loop-audit --ports`         |
| Encontrar comunidades SNMP de fábrica o telnet abierto | `netbrida net management-audit --strict`  |
| Detectar servidores DHCP o DNS no autorizados          | `netbrida net rogue-audit --strict`       |

Hay funciones para switches de D-Link, TP-Link y FS, tarjetas de SAI de APC, servidores Supermicro, radios de Ubiquiti y equipos UniFi. También para cámaras Dahua, Hikvision y Reolink, impresoras, NAS de Synology y QNAP y teléfonos SIP. `netbrida functions switch` muestra lo que se puede hacer con un switch, y lo mismo vale para los demás tipos.

## Un vigilante para la red local

`netbrida monitor` repite las auditorías cada pocos minutos y puede avisar por Slack o correo cuando un problema empieza y cuando termina. Busca suplantaciones ARP, direcciones duplicadas y bucles. Si se lo pides, también escucha en puertos que no usa nadie: quien se conecte a ellos puede estar explorando la red.

## Un asistente de IA con permisos limitados

netbrida incluye un servidor MCP, así que un asistente puede consultar los equipos con las mismas funciones. Cada equipo tiene un nivel de acceso: `none`, `read`, `backup`, `write` o `admin`. Si el asistente solo tiene lectura e intenta apagar un puerto, netbrida lo rechaza:

```text
error: access denied: port-state with these arguments needs write access and sw-shop allows read
```

Las contraseñas se quedan en el servidor donde se ejecuta netbrida, en ficheros que solo puede leer su dueño, y la salida las oculta. Para que esa separación sirva, el asistente debe tener acceso al servidor MCP y no a una terminal con ese mismo usuario.

## Cómo empezar

Instala el paquete para Debian y Ubuntu, el archivo para otras distribuciones o el ebuild de [nuestro overlay de Gentoo](/open-source/inode64-overlay/). Después escribe la lista de equipos en `/etc/netbrida/netbrida.yaml`, con permisos `0600`:

```yaml
global:
  user: admin
  snmp: { community: public }
devices:
  sw-office: { address: 192.0.2.10, type: switch }
  ups-rack: { address: 192.0.2.20, type: ups }
  printer-1: { address: 192.0.2.30, type: printer }
```

`sudo netbrida net fleet` ya funciona con eso. Las funciones que inician sesión en un equipo necesitan además su contraseña.

netbrida es un proyecto joven: empezó el 4 de diciembre de 2026. Lo usamos a diario, pero algunas familias y la mayoría de las funciones que cambian un equipo solo se han probado con equipos simulados. La documentación indica cuáles. Empieza con acceso de lectura y prueba los cambios en un equipo que no sea crítico.

El código tiene licencia GPL 3.0. [Ver la guía de inicio](https://github.com/inode64/netbrida/blob/main/README.es.md#inicio-rápido) · [Consultar el código en GitHub](https://github.com/inode64/netbrida)

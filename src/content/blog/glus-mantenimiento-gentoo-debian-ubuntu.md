---
title: "glus: qué necesita tu Gentoo y cómo actualizarlo sin vigilar la terminal"
date: 2026-12-30
description: "glus revisa un Gentoo en una sola pantalla, lo actualiza sin que tengas que vigilarlo y envía un resumen de lo que ha fallado. También mantiene Debian y Ubuntu."
author: Francisco Javier Félix Belmonte
image: "glus"
category: "blog"
tags: [glus, Gentoo, Portage, Debian, Ubuntu, actualizaciones, software libre]
---

En un servidor Gentoo sin atender se acumulan noticias sin leer, cambios de configuración pendientes en `/etc`, versiones antiguas de GCC y servicios que siguen usando una biblioteca ya sustituida. [glus](/open-source/glus/) reúne todo eso en una pantalla y se encarga del mantenimiento periódico.

Es un único binario. Empezó como un script de Bash para Gentoo y ahora también mantiene Debian y Ubuntu, con apt.

## Primero, un diagnóstico

`glus doctor` solo lee. Esta es parte de su salida en un Gentoo de hace seis semanas en el que alguien actualizó unos pocos paquetes y lo dejó ahí:

```text
# glus doctor
GLUS doctor on web1: 3 checks need attention
  ok         profile: default/linux/amd64/23.0
  ok         tree: gentoo synced 2026-12-29 01:45, 14 hours ago
  attention  news: 19 unread; eselect news read
  attention  etc-update: 2 files with updates pending; glus etc-update
               /etc/conf.d/hostname
               /etc/rc.conf
  ok         preserved-libs: none
  ok         no-ebuild: every installed package has its ebuild
  attention  restart: 1 process runs replaced files; restart them
               143 (crond)
```

Cada línea que necesita atención termina con lo que hay que hacer. Aquí quedan noticias por leer, dos ficheros de configuración por fusionar y un `crond` que aún usa archivos que la actualización sustituyó.

## Después, la actualización

`glus update` sincroniza Portage, actualiza, recompila lo que haya dejado roto la actualización y comprueba el resultado. Por defecto instala solo las actualizaciones de seguridad. Con `--world` actualiza el sistema completo.

```bash
glus update --plan            # enseña los pasos y las órdenes, sin ejecutar nada
glus update                   # actualizaciones de seguridad
glus update --world           # todo el sistema
```

Al terminar escribe un resumen con los paquetes que han fallado y el motivo. Puede enviarlo por correo o Slack, y avisar a Healthchecks para que también te enteres si la tarea no llega a ejecutarse. Antes de compilar comprueba que hay espacio libre: un disco lleno puede estropear una compilación de horas.

## Otras tareas del día a día

| Orden             | Para qué sirve                                                           |
| ----------------- | ------------------------------------------------------------------------ |
| `glus security`   | Ver qué avisos de seguridad afectan a los paquetes instalados            |
| `glus etc-update` | Fusionar los cambios de configuración, enteros o por bloques             |
| `glus lostfiles`  | Encontrar archivos que no instaló ningún paquete                         |
| `glus qcheck`     | Comprobar que los archivos instalados siguen como los dejó su paquete    |
| `glus kernel`     | Listar los kernels y borrar los antiguos, con sus módulos y fuentes      |
| `glus history`    | Saber qué se instaló, cuánto tardó y cuánto tardará la próxima vez       |
| `glus clients`    | Instalar en otros servidores los paquetes binarios que ha compilado este |

Las órdenes que borran tienen forma de verlo antes. `glus clean`, `glus kernel clean` y `glus eclean` admiten `--pretend`, y `glus lostfiles` solo borra lo que elijas en su lista interactiva (`-i`). Además, glus no retira un paquete que nada necesita si todavía lo está usando un servicio o un programa en marcha.

## En Debian y Ubuntu

`glus update` usa apt y conserva los archivos de configuración que hayas modificado. También funcionan `doctor`, `security`, `lostfiles`, `qcheck`, `kernel` y `history`. Las órdenes propias de Portage no aparecen en la ayuda.

## Cómo empezar

En Gentoo puedes instalarlo desde [nuestro overlay](/open-source/inode64-overlay/), que figura en la lista oficial de repositorios. Como root:

```bash
emerge --ask --noreplace app-eselect/eselect-repository dev-vcs/git
eselect repository enable inode64-overlay
emaint sync -r inode64-overlay
echo 'app-portage/glus ~amd64' >> /etc/portage/package.accept_keywords/glus
emerge --ask app-portage/glus
```

Para Debian y Ubuntu hay un paquete `.deb` en la [página de versiones](https://github.com/inode64/glus/releases/latest). No programa ni arranca nada por su cuenta. En los dos casos, empieza por `glus doctor` y `glus update --plan`: ninguna de las dos órdenes cambia el sistema.

glus tiene licencia MIT. [Ver la documentación, en inglés](https://github.com/inode64/glus#quick-start) · [Consultar el código en GitHub](https://github.com/inode64/glus)

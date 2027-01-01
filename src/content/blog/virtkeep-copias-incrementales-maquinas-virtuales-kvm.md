---
title: "virtkeep: copias incrementales de máquinas virtuales KVM con Restic"
date: 2027-01-02
description: "virtkeep copia solo lo que ha cambiado en una máquina virtual QEMU/KVM en marcha y permite recuperar un archivo sin restaurar el disco entero. Cómo funciona y qué límites tiene."
author: Francisco Javier Félix Belmonte
image: "virtkeep"
category: "blog"
tags: [virtkeep, KVM, QEMU, libvirt, Restic, copias de seguridad, virtualización, software libre]
---

Copiar cada noche los discos completos de unas cuantas máquinas virtuales puede llevar horas, aunque apenas hayan cambiado. Y recuperar un solo archivo suele obligar a restaurar antes un disco entero. [virtkeep](https://github.com/inode64/virtkeep) resuelve las dos cosas en equipos con QEMU/KVM y libvirt.

Es un único binario que se ejecuta en el hipervisor, con las máquinas en marcha. Guarda las copias en un repositorio de [Restic](https://restic.net), que puede estar en un disco local, en S3, por SFTP o en cualquier otro destino que Restic admita.

## Cuánto se ahorra

Lo medimos con cuatro máquinas en marcha, 660 GiB de discos virtuales y un repositorio local:

| Copia                 |    Duración | Datos leídos | Añadido al repositorio |
| --------------------- | ----------: | -----------: | ---------------------: |
| Primera, completa     | 50 min 47 s |   652,59 GiB |             246,72 GiB |
| Siguiente incremental |        40 s |     5,12 GiB |             446,28 MiB |

Entre las dos copias pasaron de 16 a 52 minutos, según la máquina. En la copia de cada noche habrá más cambios, así que mide un día normal de las tuyas antes de calcular el horario.

## Recuperar un archivo borrado

En esta sesión se ha borrado un archivo dentro de la máquina `web`. La última copia se monta como un directorio y el archivo vuelve a su sitio, sin parar la máquina:

```text
# virtkeep mount web /mnt/web
# scp -q /mnt/web/srv/shop/orders.csv web:/srv/shop/
# virtkeep unmount /mnt/web
# ssh web tail -n 2 /srv/shop/orders.csv
2026-12-03,carol,87.00
2026-12-04,dave,23.00
```

Para ver los archivos hace falta `guestmount` en el hipervisor. Si necesitas la máquina completa, `virtkeep restore` la escribe en un directorio nuevo, y con `-define` también la da de alta en libvirt:

```bash
sudo virtkeep restore -latest web /srv/ultima
```

## Cómo funciona

1. libvirt inicia la copia y marca el instante a partir del cual QEMU anotará los cambios siguientes.
2. virtkeep pregunta a QEMU qué bloques han cambiado desde la copia anterior y lee solo esas zonas.
3. Restic las guarda cifradas, comprimidas y sin repetir datos entre copias, discos ni máquinas.
4. Si todo ha terminado bien y el resultado se verifica, la marca nueva sustituye a la anterior.

Cada copia queda completa en el repositorio. Puedes restaurar cualquiera directamente y borrar las intermedias sin romper una cadena. Junto a los discos se guardan la definición de la máquina, la NVRAM de UEFI y el estado del TPM emulado.

## Copias que se comprueban

- `virtkeep status` señala las máquinas sin copia o con la copia atrasada.
- `virtkeep verify -restore web` ensaya la restauración en un directorio temporal, sin arrancar la máquina.
- `virtkeep replicate` envía las copias a un segundo repositorio. Si se corta la conexión, puedes repetir el envío sin volver a copiar las máquinas.
- Los fallos se pueden recibir por correo, Slack o Telegram, y cada máquina puede tener su propio aviso en Healthchecks.

## Antes de usarlo

- Solo los discos qcow2 modernos (`compat=1.1`) admiten copias incrementales. Los raw y LVM se leen enteros cada vez, aunque solo se guarda lo nuevo.
- Necesita libvirt 7.6, QEMU 6.1 y Restic 0.17.1, o versiones posteriores. El paquete está preparado para Debian 13: Debian 12 y Ubuntu 24.04 traen un Restic más antiguo.
- No copia lo que la máquina guarda fuera de sus discos, como un directorio compartido del anfitrión. Cada copia deja constancia de ello.
- En nuestra comparación con [virtnbdbackup](https://github.com/abbbi/virtnbdbackup), un proyecto maduro con el mismo fin, virtkeep tardó más y consumió más CPU. A cambio ofrece cifrado, deduplicación entre máquinas y copias que no dependen unas de otras.

## Cómo empezar

Instala el paquete de la [página de versiones](https://github.com/inode64/virtkeep/releases/latest), o el ebuild de [nuestro overlay de Gentoo](/open-source/inode64-overlay/). La [guía de inicio](https://github.com/inode64/virtkeep/blob/main/README.es.md#inicio-rápido) explica cómo crear el repositorio y su contraseña. Con la configuración escrita, comprueba el equipo y haz la primera copia:

```bash
sudo virtkeep doctor
sudo virtkeep backup
```

Guarda la contraseña del repositorio también en otro sitio: sin ella no se puede leer ninguna copia. Y envía una réplica fuera del hipervisor, porque un repositorio en el mismo equipo se pierde con él.

virtkeep tiene licencia Apache 2.0. [Consultar el código en GitHub](https://github.com/inode64/virtkeep)

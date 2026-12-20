---
title: "Cómo pedir un cambio de interfaz con UI Spec y comprobar el resultado"
date: 2026-12-20
author: INODE64
description: "Selecciona un botón, guarda la petición con su selector CSS y comprueba el importe con dos descuentos distintos en una demo de UI Spec."
tags: ["UI Spec", "desarrollo web", "accesibilidad", "código abierto"]
image: "ui-spec-export"
category: "blog"
---

«Añade el importe al botón de pago» parece una petición clara hasta que hay dos botones o se aplica un descuento.
Con [UI Spec](/open-source/ui-spec/) puedes guardar qué elemento quieres cambiar, en qué página aparece y qué debe ocurrir cuando cambia el total.

## 1. Selecciona el botón

Abre la [demo de la tarjeta regalo](https://inode64.github.io/ui-spec/demo/).
Verás una tarjeta de 30 € con un descuento del 10 %. El total es 27 €, pero el botón solo dice **Pay now**.
La demo utiliza datos de ejemplo y permite practicar sin realizar pagos.

Pulsa **Select element** y después **Pay now**. Comprueba en el panel que el selector es `#pay`.
En **Chat**, escribe la petición y pulsa **Add & save**.

> Muestra en el botón el importe final con el descuento aplicado. Actualízalo al cambiar la cantidad o el descuento. Conserva el comportamiento del botón cuando la cantidad sea cero.

## 2. Comprueba qué recibirá el asistente

Abre **Export**. En **YAML** encontrarás el selector y tu petición bajo la clave `chat`.
En **Prompt for the AI** puedes revisar el texto que copiarás a tu asistente. Guardar la petición en la demo la deja en el navegador. Exporta una copia si quieres conservarla.

Si usas [OpenChamber](/open-source/openchamber-ui-spec/), abre el menú **+**, elige **UI Spec** y pulsa **Paste prompt**.
Revisa el borrador antes de enviarlo.

## 3. Prueba el cambio con otro descuento

En la aplicación donde hayas implementado el cambio, conserva los 30 € y modifica solo el descuento.
Al pasar del 10 % al 20 %, el importe del botón debe pasar de 27 € a 24 €. Comprueba que coincide con el total de la página en ambos casos.

Por último, introduce una cantidad de cero. En esta demo el botón desaparece. Esta prueba ayuda a detectar si al cambiar el texto se ha perdido el comportamiento original.

[Ver la grabación y los primeros pasos](/open-source/ui-spec/) · [Consultar el código en GitHub](https://github.com/inode64/ui-spec)

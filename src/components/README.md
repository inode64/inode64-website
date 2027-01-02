# Componentes

La cabecera es fija y taparía el principio de la página. `ui/PageContainer.astro` deja ese espacio; una página que use otro contenedor necesita su propio `pt-24` o equivalente. Con los enlaces a secciones y el foco del teclado lo hace `scroll-padding-top`, en `src/styles/global.css`: si cambia la altura de la cabecera, hay que ajustar los dos.

Para el título y la introducción de una página, usa `ui/PageHeader.astro`; para un texto legal, `ui/LegalContent.astro`, y para cada campo de un formulario, `ui/FormField.astro`, que incluye la etiqueta y los mensajes de error.

Tailwind quita el tamaño de los encabezados, el subrayado de los enlaces y las marcas de las listas y las citas. La clase `running-text`, de `src/styles/global.css`, los devuelve en los artículos y los textos legales: úsala en cualquier otro texto seguido con enlaces.

`CopyCode.astro` añade un botón para copiar a cada bloque `<pre>` de la página que lo incluye. Sin JavaScript o sin HTTPS no aparece.

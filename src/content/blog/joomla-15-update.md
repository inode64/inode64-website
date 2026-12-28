---
title: Actualización a Joomla 1.5 versión spanish
date: 2010-10-02
description: Repositorio de actualizaciones para Joomla 1.5 en formato parche, con instrucciones y herramientas para facilitar su implementación en sistemas Linux.
author: Francisco Javier Félix Belmonte
image: "joomla-15-update"
category: "joomla"
tags: [joomla, actualizaciones, parche, Linux]
isDraft: false
---

Repositorio de actualizaciones Joomla 1.5 en formato parche para instalación en funcionamiento.
Al estar en modo parche, solo se aplican los cambios y respeta mejor las modificaciones que se hubieran hecho.

Para aplicarlas solo hay que ejecutar este comando en Linux dentro del directorio Joomla:

```bash
patch --binary -p1 < "fichero"
```

En sistemas con múltiples instalaciones, he creado un script que facilita dicha tarea.
Actualizado para solo actualizar la versión 1.5:

```bash
#!/bin/sh

if [ ! "$1" ]
then
    echo "No exist patch"
    exit
fi

for DOM in `find */htdocs/libraries/joomla/version.php | cut -d/ -f1`
do
    if [ "`grep \\$RELEASE $DOM/htdocs/libraries/joomla/version.php | grep 1\\.5`" ]
    then
        echo "Actualizando $DOM"
        patch --binary -p1 -d ./$DOM/htdocs/ < $1 &>/dev/null
        if [ $? -ne 0 ]
        then
            echo "** Error to update domain $DOM"
        fi
    fi
done
```

📄 <a href="/downloads/update_joomla15.txt" download="update_joomla15.sh">Descargar update_joomla15.sh (411 bytes)</a>

---

## Actualizaciones Joomla 1.5

- 📦 <a href="/downloads/joomla-10_11.diff" download>joomla-10_11.diff (299.14 kB)</a>
- 📦 <a href="/downloads/joomla-11_12.diff" download>joomla-11_12.diff (3.85 MB)</a>
- 📦 <a href="/downloads/joomla-12_13.diff" download>joomla-12_13.diff (248.27 kB)</a>
- 📦 <a href="/downloads/joomla-13_14.diff" download>joomla-13_14.diff (5.99 kB)</a>
- 📦 <a href="/downloads/joomla-14_15.diff" download>joomla-14_15.diff (1.10 MB)</a>
- 📦 <a href="/downloads/joomla-15_16.diff" download>joomla-15_16.diff (923.49 kB)</a>
- 📦 <a href="/downloads/joomla-16_17.diff" download>joomla-16_17.diff (150.15 kB)</a>
- 📦 <a href="/downloads/joomla-17_18.diff" download>joomla-17_18.diff (69.98 kB)</a>
- 📦 <a href="/downloads/joomla-18_20.diff" download>joomla-18_20.diff (478.53 kB)</a>
- 📦 <a href="/downloads/joomla-20_21.diff" download>joomla-20_21.diff (4.07 kB)</a>
- 📦 <a href="/downloads/joomla-21_22.diff" download>joomla-21_22.diff (126.00 kB)</a>
- 📦 <a href="/downloads/joomla-22_23.diff" download>joomla-22_23.diff (704.42 kB)</a>
- 📦 <a href="/downloads/joomla-23_24.diff" download>joomla-23_24.diff (11.27 kB)</a>
- 📦 <a href="/downloads/joomla-24_25.diff" download>joomla-24_25.diff (3.60 kB)</a>

---

> **Nota**: Estos parches no incluyen el directorio `/install`.

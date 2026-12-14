# 1000 versos por Roberto

Libro homenaje de poesía criolla, sonetos y cuentos para **Roberto Castillo**, que se jubila tras casi cuarenta años entre La Silla y Paranal. Lo escriben sus colegas y amigos, con la meta de llegar a **1000 versos**, y se presenta en su despedida el **21 de diciembre de 2026**.

[**Leer en línea**](https://jpgil.github.io/1000-versos-por-roberto/) · [PDF para imprimir](https://jpgil.github.io/1000-versos-por-roberto/1000-versos-por-roberto.pdf) · [EPUB para Kindle](https://jpgil.github.io/1000-versos-por-roberto/1000-versos-por-roberto.epub)

**Contenido de este documento:** [El libro](#el-libro) · [Estado](#estado) · [Instalación](#instalación) · [Uso](#uso) · [Configuración](#configuración) · [Cómo funciona](#cómo-funciona) · [Publicación](#publicación) · [Solución de problemas](#solución-de-problemas) · [Licencia](#licencia)

---

## El libro

| | |
| --- | --- |
| **Contenido** | Introducción, 11 capítulos de poesía y cuentos, y un cierre con los colaboradores. Sextillas, cuecas, décimas, un romance, un banquillo, un diálogo entre el espejo y la estrella, sonetos y cuentos breves. |
| **Recuento** | 715 de 1000 versos (674 en poemas y 41 líneas en cuentos). |
| **En pantalla** | Hojas que se doblan al pasar. En laptop, doble hoja; en celular, una hoja que se cambia tocando el lado derecho o izquierdo, o con las flechas. Tamaño de letra ajustable (botón Aa). |
| **Para llevar** | PDF A5 listo para imprimir y EPUB para Kindle y otros lectores. Los enlaces están en la última página del libro, junto al código QR. |
| **Código QR** | `docs/qr.svg` (vectorial, para el cuadro impreso) y `docs/qr.png`. |
| **Manuscrito** | [`content/libro.md`](content/libro.md), en Markdown. Reglas de escritura en [`content/instrucciones.md`](content/instrucciones.md). |

## Estado

- **Publicado:** libro web, PDF, EPUB y QR en GitHub Pages (rama `main`, carpeta `/docs`).
- **Verificado por el autor:** impresión en papel, celular físico, EPUB en un lector y escaneo del QR.
- **Requiere internet:** la animación de hojas (CDN jsDelivr) y la tipografía del tema (Google Fonts). Decisión aceptada: sin conexión, el libro se lee en modo texto.
- **Pendiente:** terminar el libro. Faltan 285 versos para los 1000; el recuento aparece al compilar.

---

> [!note] De aquí en adelante, el documento es genérico
> Las secciones técnicas describen **chillka**, la biblioteca que genera el libro, y pasarán a su propio README cuando se separe como biblioteca independiente.

## Instalación

**Requisitos**

| Herramienta | Para qué | Cómo instalarla |
| --- | --- | --- |
| [Node.js](https://nodejs.org) 20 o superior | Compilar el libro web y el EPUB | Instalador oficial |
| [uv](https://docs.astral.sh/uv/) | Generar el PDF y el QR (instala solo Python 3.12 y las dependencias de `pyproject.toml`) | `brew install uv` |

No hay que instalar nada más: el compilador y el generador de EPUB no tienen dependencias, y la tipografía del PDF (EB Garamond, licencia OFL) viene incluida en `chillka/fonts/`.

**Pasos**

1. Clonar el repositorio:

   ```bash
   git clone https://github.com/jpgil/1000-versos-por-roberto.git
   cd 1000-versos-por-roberto
   ```

2. Activar el hook de pre-commit (una vez por equipo; Git no instala los hooks por sí solo):

   ```bash
   git config core.hooksPath .githooks
   ```

3. Comprobar que todo funciona compilando el libro:

   ```bash
   node chillka/build.mjs
   ```

   La primera vez, `uv` descarga Python y las dependencias; las siguientes es inmediato.

## Uso

### Flujo de trabajo

1. Editar [`content/libro.md`](content/libro.md).
2. Revisar el resultado en local: `node chillka/build.mjs` y abrir `docs/index.html` en el navegador (doble clic; no hace falta servidor).
3. Hacer commit y push. Con el hook instalado, el commit regenera `docs/` solo.

### Comandos

```bash
node chillka/build.mjs             # genera todo lo que pida chillka.yml y muestra el recuento de versos
node chillka/build.mjs --sin-pdf   # igual, sin regenerar el PDF (más rápido)
node chillka/build.mjs --revisar   # solo el recuento de versos, sin escribir nada
uv run chillka/pdf.py              # solo el PDF, a partir de docs/index.html
uv run chillka/qr.py --url URL     # solo el QR (qr.svg y qr.png) de una dirección
```

### Hook de pre-commit

`.githooks/pre-commit` ejecuta `node chillka/build.mjs` y agrega `docs/` al commit cuando este incluye cambios en `content/`, `chillka/` o `chillka.yml`. Así lo publicado nunca queda desfasado del manuscrito.

- **Solo corre si hace falta:** un commit que no toca esas rutas (por ejemplo, solo el README) no compila nada.
- **Si la compilación falla, el commit se detiene** y muestra el error (manuscrito con problemas, Node o `uv` sin instalar). Para saltarlo en un commit puntual: `git commit --no-verify`.
- **Compila el directorio de trabajo**, no solo lo preparado con `git add`: conviene commitear los cambios del libro completos.
- **Es reproducible:** las fechas de los metadatos del EPUB y del PDF salen de la propiedad `fecha` de `content/libro.md`, no de la hora actual. Compilar dos veces sin cambios da archivos idénticos, así que el hook no ensucia los commits.
- **Sin el hook** el flujo sigue funcionando: basta ejecutar `node chillka/build.mjs` antes del commit y agregar `docs/` a mano.

## Configuración

Dos archivos, con responsabilidades distintas:

| Archivo | Qué decide |
| --- | --- |
| [`chillka.yml`](chillka.yml) | **Qué se genera y dónde:** manuscrito, carpeta de salida y artefactos. |
| Front matter de [`content/libro.md`](content/libro.md) | **Datos del libro:** título, subtítulo, URL pública, tema, titular y licencia, fecha, capítulos en prosa o fuera del recuento. |

Propiedades de `chillka.yml`:

| Propiedad | Para qué sirve |
| --- | --- |
| `libro` | Manuscrito (por defecto, `content/libro.md`). |
| `salida` | Carpeta publicada; todo lo generado va dentro (por defecto, `docs`). |
| `nombre` | Base del nombre de los archivos descargables (`nombre.pdf`, `nombre.epub`). |
| `artefactos` | Lo que se genera: `web` (siempre), `pdf`, `epub`, `qr`. |

La tabla completa de propiedades del libro está en [`content/instrucciones.md`](content/instrucciones.md). La última página del libro enlaza a los artefactos activados y firma «Generado con chillka».

## Cómo funciona

```mermaid
%%{init: {"flowchart": {"useMaxWidth": true}, "theme": "neutral", "themeVariables": {"fontSize": "11px"}}}%%
flowchart LR
    A[content/libro.md<br/>manuscrito] --> B[build.mjs<br/>compilador]
    K[chillka.yml<br/>qué se genera] --> B
    B --> C[docs/index.html<br/>libro web]
    B --> F[docs/nombre.epub<br/>Kindle y lectores]
    B --> Q[qr.py<br/>QR svg y png]
    C --> G[pdf.py<br/>PDF A5]
    G --> H[docs/nombre.pdf]
    C --> D[reader.js<br/>hojas en pantalla]
```

Es un sitio **estático**: no hay servidor ni `fetch`. El compilador embebe el texto completo en `docs/index.html` (con metadatos para buscadores, `robots.txt` y `sitemap.xml`) y `reader.js` lo pagina en el navegador. El PDF y el EPUB salen del mismo HTML compilado, así que el manuscrito se interpreta una sola vez.

### Estructura del repositorio

| Ruta | Rol |
| --- | --- |
| `content/` | Lo que se escribe: manuscrito e instrucciones. |
| `chillka.yml` | Configuración del libro. |
| `chillka/` | Biblioteca generadora: `build.mjs`, `epub.mjs`, `pdf.py`, `qr.py`, `reader.js`, `book.css`, `themes/` y `fonts/`. Ver [`chillka/README.md`](chillka/README.md). |
| `docs/` | **Generado y publicado.** No se edita a mano. Incluye un `.nojekyll` vacío para que GitHub Pages sirva los archivos tal cual, sin pasarlos por Jekyll. |
| `pyproject.toml`, `.python-version`, `uv.lock` | Proyecto `uv` del PDF y el QR. |
| `.githooks/` | Hook de pre-commit que regenera `docs/`. |
| `LICENSE.md` | Licencias del libro, del código y de la tipografía. |

## Publicación

GitHub Pages publica desde la rama `main`, carpeta `/docs`, sin paso de compilación en el servidor: lo que se publica es lo que se generó en el computador. Por eso el commit siempre incluye `docs/`, y publicar es hacer `git push`.

### Configurar GitHub Pages (una sola vez)

Requisitos: el repositorio en GitHub (público, en una cuenta gratuita) y `docs/` ya subido a `main`.

**Desde la web:** *Settings → Pages → Build and deployment*. En *Source* elegir **Deploy from a branch**; en *Branch*, `main` y la carpeta `/docs`; y guardar.

**Desde la terminal**, con [`gh`](https://cli.github.com):

```bash
# Si Pages ya está activado, cambia la fuente; si no lo está, usar -X POST para crearlo.
gh api -X PUT repos/jpgil/1000-versos-por-roberto/pages -f 'source[branch]=main' -f 'source[path]=/docs'

# Cambiar la fuente no lanza un despliegue: hay que pedir el primero a mano.
gh api -X POST repos/jpgil/1000-versos-por-roberto/pages/builds
```

Para comprobarlo:

```bash
gh api repos/jpgil/1000-versos-por-roberto/pages --jq .source                  # {"branch":"main","path":"/docs"}
gh api repos/jpgil/1000-versos-por-roberto/pages/builds/latest --jq .status    # building, luego built
```

La dirección resultante es `https://<usuario>.github.io/<repositorio>/` y tiene que coincidir con la propiedad `url` de `content/libro.md`: de ella salen el `canonical`, el `sitemap.xml` y el código QR.

### Cada publicación

- **Publicar:** `git push`. Pages construye solo.
- **Tiempo:** normalmente menos de un minuto; ocasionalmente varios minutos. Mientras tanto el sitio sigue sirviendo la versión anterior.
- **Estado del despliegue:** `gh api repos/jpgil/1000-versos-por-roberto/pages/builds/latest --jq .status`.
- **La dirección no puede cambiar** una vez impresa en el QR: renombrar el repositorio, cambiar la cuenta o desactivar Pages la rompe.

## Solución de problemas

| Síntoma | Causa y solución |
| --- | --- |
| «No se pudo generar el PDF» o «el QR» | Falta `uv`: instalarlo (`brew install uv`) o compilar con `--sin-pdf`. El libro web y el EPUB se generan igual. |
| El commit se detiene en el hook | La compilación falló: leer el error que muestra. Para saltarlo una vez, `git commit --no-verify`. |
| El hook no corre | No está activado en este equipo: `git config core.hooksPath .githooks`. |
| `docs/` cambia sin que haya tocado el libro | El build debería ser reproducible; revisar que `fecha` esté en `content/libro.md`. |
| Tras hacer push, el sitio no cambia | Esperar el despliegue (ver «Cada publicación»). Si cambió la fuente de Pages, pedir un build a mano. |
| El sitio da 404 tras mover o crear Pages | Falta el primer despliegue: `gh api -X POST repos/jpgil/1000-versos-por-roberto/pages/builds`. |
| El libro se ve sin hojas que se doblan | No hay conexión: la animación se carga desde un CDN. El texto se lee igual. |

## Licencia

| Qué | Licencia |
| --- | --- |
| **El libro** (textos, portada y libro generado) | [CC BY-NC-ND 4.0](https://creativecommons.org/licenses/by-nc-nd/4.0/deed.es): se comparte con atribución, sin fines comerciales y sin modificarlo. © 2026 Juan Pablo Gil. |
| **El código de chillka** | [Apache 2.0](chillka/LICENSE) |
| **La tipografía EB Garamond** | [SIL OFL 1.1](chillka/fonts/OFL.txt) |

Detalle y alcance en [`LICENSE.md`](LICENSE.md). La última página del libro (web, PDF y EPUB) muestra el titular y la licencia, que se configuran en el front matter de `content/libro.md` (`titular`, `licencia`, `licencia_url`).

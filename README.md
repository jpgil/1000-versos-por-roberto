# 1000 versos por Roberto

Libro homenaje para **Roberto Castillo**, que se jubila tras casi cuarenta años entre La Silla y Paranal. Reúne poesía criolla (sextillas, cuecas, décimas, un romance, un banquillo y un diálogo entre el espejo y la estrella), sonetos y cuentos breves, escritos por sus colegas y amigos con la meta de llegar a **1000 versos**.

Se presenta en la despedida del **21 de diciembre de 2026**, donde se entrega un cuadro impreso con la portada y un código QR que lleva al libro.

**Libro en línea:** <https://jpgil.github.io/1000-versos-por-roberto/>

> [!warning] La URL no puede cambiar
> La dirección va impresa en el cuadro (se imprime el 15 de diciembre de 2026). No renombrar el repositorio, no cambiar la cuenta ni desactivar GitHub Pages: cualquiera de esas acciones rompe el QR.

## El libro

| | |
| --- | --- |
| Contenido | Introducción, 11 capítulos de poesía y cuentos, y un cierre con los colaboradores. |
| Recuento | 715 de 1000 versos (674 en poemas y 41 líneas en cuentos). |
| Lectura en pantalla | Hojas que se doblan al pasar. Doble hoja en laptop; una hoja en celular, donde se toca el lado derecho o izquierdo, o las flechas. Tamaño de letra ajustable (botón Aa). |
| Para llevar | PDF A5 listo para imprimir y EPUB para Kindle y otros lectores, enlazados en la última página del libro. |
| Manuscrito | [content/libro.md](content/libro.md), en Markdown. Las reglas para escribirlo están en [content/instrucciones.md](content/instrucciones.md). |

### Estado

- Libro web, PDF y EPUB generados en local; el libro web ya está publicado en GitHub Pages (repositorio público: <https://github.com/jpgil/1000-versos-por-roberto>).
- Pendiente: publicar desde la carpeta `/docs` (hoy Pages sirve la raíz de `main`), para que los descargables queden en línea.
- Sin verificar: impresión en papel, un celular físico y el EPUB en un Kindle real. La animación de hojas se carga desde un CDN (jsDelivr), por lo que necesita conexión.

## Instalación y ejecución

> Esta sección es genérica: pasará al README de **chillka-js**, la biblioteca que genera el libro.

### Requisitos

| Herramienta | Para qué | Instalación |
| --- | --- | --- |
| Node.js 20 o superior | Compilar el libro web y el EPUB | <https://nodejs.org> |
| [uv](https://docs.astral.sh/uv/) | Generar el PDF: instala solo Python 3.12 y las dependencias de `pyproject.toml` | `brew install uv` |

No hay que instalar nada más: el compilador y el EPUB no tienen dependencias, y la tipografía del PDF (EB Garamond, licencia OFL) va incluida en `chillka-js/fonts/`. Sin `uv`, el libro web y el EPUB se generan igual y el PDF se omite con `--sin-pdf`.

### Ejecución

```bash
node chillka-js/build.mjs             # genera todo lo que pida chillka.yml y muestra el recuento de versos
node chillka-js/build.mjs --sin-pdf   # igual, sin regenerar el PDF (más rápido)
node chillka-js/build.mjs --revisar   # solo el recuento de versos, sin escribir nada
uv run chillka-js/pdf.py              # solo el PDF, a partir de docs/index.html
```

Para ver el libro en local basta abrir `docs/index.html` en el navegador (doble clic): no hace falta ningún servidor. Solo se necesita conexión para cargar la animación de hojas (CDN) y la tipografía del tema.

### Configuración: `chillka.yml`

El archivo `chillka.yml` de la raíz decide qué se genera:

| Propiedad | Para qué sirve |
| --- | --- |
| `libro` | Manuscrito (por defecto, `content/libro.md`). |
| `salida` | Carpeta publicada; todo lo generado va dentro (por defecto, `docs`). |
| `nombre` | Base del nombre de los archivos descargables (`nombre.pdf`, `nombre.epub`). |
| `artefactos` | Lista de lo que se genera: `web` (siempre), `pdf`, `epub`. |

Los datos del propio libro (título, subtítulo, URL, tema, capítulos en prosa…) van en el front matter de `content/libro.md`; la tabla completa está en [content/instrucciones.md](content/instrucciones.md). La última página del libro enlaza a los artefactos activados y firma «Generado con chillka-js».

### Cómo funciona

```mermaid
%%{init: {"flowchart": {"useMaxWidth": true}, "theme": "neutral", "themeVariables": {"fontSize": "11px"}}}%%
flowchart LR
    A[content/libro.md<br/>manuscrito] --> B[build.mjs<br/>compilador]
    K[chillka.yml<br/>qué se genera] --> B
    B --> C[docs/index.html<br/>libro web]
    B --> F[docs/nombre.epub<br/>Kindle y lectores]
    C --> G[pdf.py<br/>PDF A5]
    G --> H[docs/nombre.pdf]
    C --> D[reader.js<br/>hojas en pantalla]
```

Es un sitio **estático**: no hay servidor ni `fetch`. El compilador embebe el texto completo en `docs/index.html` (con metadatos para buscadores, `robots.txt` y `sitemap.xml`), y `reader.js` lo pagina en el navegador. El PDF y el EPUB salen del mismo HTML compilado, así que el manuscrito se interpreta una sola vez.

### Estructura del repositorio

| Ruta | Rol |
| --- | --- |
| `content/` | Lo que se escribe: manuscrito e instrucciones. |
| `chillka.yml` | Configuración del libro. |
| `chillka-js/` | Biblioteca generadora (fuente): `build.mjs`, `epub.mjs`, `pdf.py`, `reader.js`, `book.css`, `themes/` y `fonts/`. Ver [chillka-js/README.md](chillka-js/README.md). |
| `docs/` | **Generado y publicado.** No se edita a mano. |
| `pyproject.toml`, `.python-version`, `uv.lock` | Proyecto `uv` del PDF. |
| `.nojekyll` | Hace que GitHub Pages sirva los archivos tal cual. |

## Licencia

- **El libro** (textos, portada y el libro generado): [CC BY-NC-ND 4.0](https://creativecommons.org/licenses/by-nc-nd/4.0/deed.es). Se puede compartir con atribución, sin fines comerciales y sin modificarlo. © 2026 Juan Pablo Gil.
- **El código de chillka-js:** [Apache 2.0](chillka-js/LICENSE).
- **La tipografía EB Garamond:** [SIL OFL 1.1](chillka-js/fonts/OFL.txt).

Detalle y alcance en [LICENSE.md](LICENSE.md). La última página del libro (web, PDF y EPUB) muestra el titular y la licencia, que se configuran en el front matter de `content/libro.md` (`titular`, `licencia`, `licencia_url`).

## Flujo de trabajo

1. Editar `content/libro.md`.
2. Ejecutar `node chillka-js/build.mjs`.
3. Revisar el resultado en local.
4. Hacer commit de `docs/` junto con el manuscrito y hacer push.

## Publicación

GitHub Pages publica desde la rama `main` sin paso de compilación en el servidor: lo que se publica es lo ya generado en el computador. Por eso el commit siempre incluye `docs/`.

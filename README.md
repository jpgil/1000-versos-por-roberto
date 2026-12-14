# 1000 versos por Roberto

Libro homenaje de poesía criolla, sonetos y cuentos para **Roberto Castillo**, que se jubila tras casi cuarenta años entre La Silla y Paranal. Lo escriben sus colegas y amigos, con la meta de llegar a **1000 versos**, y se presenta en su despedida el **21 de diciembre de 2026**.

[**Leer en línea**](https://jpgil.github.io/1000-versos-por-roberto/) · [PDF para imprimir](https://jpgil.github.io/1000-versos-por-roberto/1000-versos-por-roberto.pdf) · [EPUB para Kindle](https://jpgil.github.io/1000-versos-por-roberto/1000-versos-por-roberto.epub)

**Contenido de este documento:** [El libro](#el-libro) · [Estado](#estado) · [Instalación](#instalación) · [Uso](#uso) · [Configuración](#configuración) · [Estructura](#estructura-del-repositorio) · [Publicación](#publicación) · [Solución de problemas](#solución-de-problemas) · [Sobre el autor](#sobre-el-autor) · [Licencia](#licencia)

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
- **Pendiente:** terminar el libro. Faltan 285 versos para los 1000.

---

## Instalación

El libro lo genera [chillka](https://github.com/pewma-ai/chillka) (PEWMA.AI), que se instala como dependencia con la versión fijada en `package.json`.

**Requisitos**

| Herramienta | Para qué | Cómo instalarla |
| --- | --- | --- |
| [Git](https://git-scm.com) | Clonar el repositorio; `npm` lo usa para descargar chillka desde GitHub | `brew install git` o el instalador oficial |
| [Node.js](https://nodejs.org) 20 o superior | Compilar el libro web y el EPUB, e instalar chillka | Instalador oficial |
| [uv](https://docs.astral.sh/uv/) | Generar el PDF y el QR (instala solo Python 3.11 o superior y las dependencias) | `brew install uv` |

**Pasos**

1. Clonar el repositorio e instalar chillka:

   ```bash
   git clone https://github.com/jpgil/1000-versos-por-roberto.git
   cd 1000-versos-por-roberto
   npm install
   ```

2. Activar el hook de pre-commit (una vez por equipo; Git no instala los hooks por sí solo):

   ```bash
   git config core.hooksPath .githooks
   ```

3. Comprobar que todo funciona compilando el libro:

   ```bash
   npm run build
   ```

   La primera vez, `uv` descarga Python y las dependencias; las siguientes es inmediato.

## Uso

### Flujo de trabajo

1. Editar [`content/libro.md`](content/libro.md).
2. Revisar el resultado en local: `npm run build` y abrir `docs/index.html` en el navegador (doble clic; no hace falta servidor).
3. Hacer commit y push. Con el hook instalado, el commit regenera `docs/` solo.

### Comandos

```bash
npm run build           # genera todo lo que pida chillka.yml
npm run build:rapido    # igual, sin regenerar el PDF (más rápido)
```

### Hook de pre-commit

`.githooks/pre-commit` ejecuta `npm run build` y agrega `docs/` al commit cuando este incluye cambios en `content/`, `temas/`, `chillka.yml` o `package.json`. Así lo publicado nunca queda desfasado del manuscrito.

- **Solo corre si hace falta:** un commit que no toca esas rutas (por ejemplo, solo el README) no compila nada.
- **Si la compilación falla, el commit se detiene** y muestra el error (manuscrito con problemas, falta `npm install`, `uv` sin instalar). Para saltarlo en un commit puntual: `git commit --no-verify`.
- **Compila el directorio de trabajo**, no solo lo preparado con `git add`: conviene commitear los cambios del libro completos.
- **Es reproducible:** las fechas de los metadatos del EPUB y del PDF salen de la propiedad `fecha` de `content/libro.md`, no de la hora actual. Compilar dos veces sin cambios da archivos idénticos, así que el hook no ensucia los commits.

## Configuración

Dos archivos, con responsabilidades distintas:

| Archivo | Qué decide |
| --- | --- |
| [`chillka.yml`](chillka.yml) | **Qué se genera y dónde:** manuscrito, carpeta de salida y artefactos (`web`, `pdf`, `epub`, `qr`). |
| Front matter de [`content/libro.md`](content/libro.md) | **Datos del libro:** título, subtítulo, URL pública, tema, titular y licencia, fecha, y qué capítulos son verso (`verso`) u omitidos (`omitir`). Los demás capítulos se componen como prosa. |

Las reglas de escritura están en [`content/instrucciones.md`](content/instrucciones.md) y, en detalle, en las guías de chillka: [escribir el manuscrito](https://github.com/pewma-ai/chillka/blob/main/docs/escribir-el-manuscrito.md) y [configuración y temas](https://github.com/pewma-ai/chillka/blob/main/docs/configuracion-y-temas.md).

## Estructura del repositorio

| Ruta | Rol |
| --- | --- |
| `content/` | Lo que se escribe: manuscrito e instrucciones. |
| `chillka.yml` | Configuración del libro. |
| `package.json`, `package-lock.json` | Fijan la versión de chillka (`v0.1.1`). Actualizarla es cambiar la etiqueta y ejecutar `npm install`. |
| `docs/` | **Generado y publicado.** No se edita a mano. Incluye un `.nojekyll` vacío para que GitHub Pages sirva los archivos tal cual, sin pasarlos por Jekyll. |
| `.githooks/` | Hook de pre-commit que regenera `docs/`. |
| `LICENSE.md` | Licencias del libro y de las herramientas. |

## Publicación

GitHub Pages publica desde la rama `main`, carpeta `/docs`, sin paso de compilación en el servidor: lo que se publica es lo que se generó en el computador. Por eso el commit siempre incluye `docs/`, y publicar es hacer `git push`. Paso a paso general: [publicar en GitHub Pages](https://github.com/pewma-ai/chillka/blob/main/docs/publicar-en-github-pages.md).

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
| «No se pudo generar el PDF» o «el QR» | Falta `uv`: instalarlo (`brew install uv`) o compilar con `npm run build:rapido`. El libro web y el EPUB se generan igual. |
| `chillka: command not found` o el build no encuentra chillka | Falta instalar las dependencias: `npm install`. |
| Aviso «`verso` menciona … pero el libro no tiene un capítulo con ese título» | Un título de la lista `verso` u `omitir` no coincide con el de un capítulo: copiar el título exacto del manuscrito. |
| El commit se detiene en el hook | La compilación falló: leer el error que muestra. Para saltarlo una vez, `git commit --no-verify`. |
| El hook no corre | No está activado en este equipo: `git config core.hooksPath .githooks`. |
| `docs/` cambia sin que haya tocado el libro | El build debería ser reproducible; revisar que `fecha` esté en `content/libro.md`. |
| Tras hacer push, el sitio no cambia | Esperar el despliegue (ver «Cada publicación»). Si cambió la fuente de Pages, pedir un build a mano. |
| El sitio da 404 tras mover o crear Pages | Falta el primer despliegue: `gh api -X POST repos/jpgil/1000-versos-por-roberto/pages/builds`. |
| El libro se ve sin hojas que se doblan | No hay conexión: la animación se carga desde un CDN. El texto se lee igual. |

## Sobre el autor

**Juan Pablo Gil Ramírez** — Ingeniero Acústico (UACH), Magíster en Modelación Matemática (UFRO). Deputy Manager of Paranal Software Group en el European Southern Observatory (ESO).

[![LinkedIn](https://img.shields.io/badge/LinkedIn-Juan_Pablo_Gil-0A66C2?style=flat-square&logo=linkedin)](https://www.linkedin.com/in/juan-gil-r/) [![ORCID](https://img.shields.io/badge/ORCID-0009--0003--6219--1818-A6CE39?style=flat-square&logo=orcid)](https://orcid.org/0009-0003-6219-1818) [![GitHub](https://img.shields.io/badge/GitHub-@jpgil-181717?style=flat-square&logo=github)](https://github.com/jpgil)

## Licencia

| Qué | Licencia |
| --- | --- |
| **El libro** (textos, portada y libro generado) | [CC BY-NC-ND 4.0](https://creativecommons.org/licenses/by-nc-nd/4.0/deed.es): se comparte con atribución, sin fines comerciales y sin modificarlo. © 2026 Juan Pablo Gil. |
| **El código de [chillka](https://github.com/pewma-ai/chillka)** (lector copiado en `docs/chillka/`) | [Apache 2.0](docs/chillka/LICENSE) |
| **La tipografía EB Garamond** (usada en el PDF) | [SIL OFL 1.1](https://github.com/pewma-ai/chillka/blob/main/fonts/OFL.txt) |

Detalle y alcance en [`LICENSE.md`](LICENSE.md). La última página del libro (web, PDF y EPUB) muestra el titular y la licencia, que se configuran en el front matter de `content/libro.md` (`titular`, `licencia`, `licencia_url`).

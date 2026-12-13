# 1000 versos por Roberto

Libro web homenaje de poesía criolla, sonetos y cuentos para la jubilación de Roberto Castillo (Paranal). Se presenta en la despedida del 21 de diciembre de 2026, donde se entrega un cuadro impreso con la portada y un código QR hacia este libro.

**URL pública prevista (la que irá en el QR):** <https://jpgil.github.io/1000-versos-por-roberto/>

> [!warning] URL fija
> Una vez impreso el cuadro (15 dic 2026), no renombrar el repositorio, no cambiar la cuenta ni desactivar GitHub Pages: cualquiera de esas acciones rompe el QR.

## Estado

- Portada provisoria («Próximamente») lista en local.
- Pendiente: crear el repositorio en GitHub (público), hacer push y activar Pages desde `main`, en la raíz. Hasta entonces la URL no responde.
- Pendiente (15–20 dic 2026): visor de doble hoja con paginación por estrofas y carga del manuscrito en `content/libro.md`.

## Estructura

Sitio estático sin compilación (HTML, CSS y JavaScript sin dependencias), con el contenido separado de la presentación.

| Archivo | Rol |
| --- | --- |
| `index.html` | Punto de entrada; trae la portada estática como respaldo. |
| `book.css` | Presentación: papel marfil `#f5efe2`, tinta `#2b241d`, serif EB Garamond. |
| `reader.js` | Lector: hoy aplica los textos de portada desde la configuración; luego, el visor. |
| `content/libro.md` | Texto del libro en Markdown. |
| `content/book.config.json` | Metadatos y textos de portada, y opciones del visor. |
| `.nojekyll` | Hace que GitHub Pages sirva los archivos tal cual, sin Jekyll. |

## Desarrollo local

`reader.js` usa `fetch`, así que hay que servir la carpeta por HTTP en lugar de abrir el archivo directamente:

```bash
python3 -m http.server 8000
```

Luego abrir <http://localhost:8000/>.

## Publicación

GitHub Pages publica desde la rama `main`, en la raíz. Cada push a `main` actualiza el sitio en uno o dos minutos.

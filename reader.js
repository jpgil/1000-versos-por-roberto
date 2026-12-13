// Lector del libro, sin compilación.
// Por ahora solo aplica los textos de portada desde content/book.config.json;
// el HTML ya trae los mismos textos, así que la portada se ve igual si la carga falla.
// El visor de doble hoja con paginación por estrofas (content/libro.md) se agrega después.

(async function () {
  "use strict";

  try {
    const respuesta = await fetch("content/book.config.json", { cache: "no-cache" });
    if (!respuesta.ok) return;
    const config = await respuesta.json();
    const portada = config.portada || {};

    if (config.titulo) document.title = config.titulo;

    for (const elemento of document.querySelectorAll("[data-campo]")) {
      const campo = elemento.dataset.campo;
      if (campo === "titulo") continue; // el título tiene composición tipográfica propia en el HTML
      if (typeof portada[campo] === "string") elemento.textContent = portada[campo];
    }
  } catch (error) {
    // Sin configuración se mantiene la portada estática.
  }
})();

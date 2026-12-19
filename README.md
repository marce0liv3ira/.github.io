# Hormiguear

Repositorio del sitio [hormigue.ar](https://hormigue.ar), una bitácora editorial autogestionada sobre la vida institucional y laboral en la UNaM.

## Cómo se publica

- El sitio se escribe y se genera con **Publii** y se publica en **GitHub Pages**.
- El dominio `hormigue.ar` lo define el archivo `CNAME` y pasa por **Cloudflare** (DNS, caché y correo).
- Los archivos HTML de las entradas son salida de Publii: no se editan a mano, se pierden en el próximo deploy.

## Automatización

El flujo `.github/workflows/CLU_agenda.yml` ("Motor del Tacurú") regenera `agenda/index.html` y `libroteca/index.html` cuando cambian `agenda/agendaCLU.json` o `libroteca/catalogo.json`. Para actualizar esas páginas, se edita el JSON y el resto es automático.

## Archivos propios fuera de Publii

- `robots.txt`: política de rastreo. Búsqueda y consulta por IA de usuarios permitidas; entrenamiento y cosecha, bloqueados.
- `.nojekyll`: indica a GitHub Pages que no procese el sitio con Jekyll.
- `404.html`: página de error. Se genera desde `404.hbs` en el tema de Publii; editar el original allí.

## Contenido

Los textos y las imágenes se pueden leer y citar con referencia al sitio. No se autoriza su extracción para entrenamiento de IA.

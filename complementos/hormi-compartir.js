/* HORMI-COMPARTIR: botón de compartir para las páginas hechas por fuera de Publii (carpeta complementos)

   Arma el mismo botón y el mismo menú que las entradas (Facebook, WhatsApp, Priorizar, Copiar).
   La estética sale de assets/css/style.css; abrir y cerrar el menú, de assets/js/main.min.js.

   Para usarlo en otra página:
   1. En el <head>: <link rel="canonical"> y <meta property="og:title"> propios. De ahí salen el enlace y el título.
   2. Donde va el botón: <div class="hormi-compartir"></div> (uno solo por página).
   3. Al final, ANTES de main.min.js: <script src="https://hormigue.ar/complementos/hormi-compartir.js"></script>
      Si va después, el botón aparece pero no responde. */
(function () {
    var lugar = document.querySelector('.hormi-compartir');
    if (!lugar) return;

    var canonica = document.querySelector('link[rel="canonical"]');
    var titular = document.querySelector('meta[property="og:title"]');
    var enlace = canonica ? canonica.href : location.href.split('#')[0];
    var titulo = titular ? titular.content : document.title;

    lugar.innerHTML =
        '<div class="post__share-tag-container"><div class="post__share">' +
            '<button type="button" class="post__share-button js-post__share-button icon" aria-label="Compartir" title="Compartir"><i class="fas fa-share-alt"></i></button>' +
            '<div class="post__share-popup js-post__share-popup">' +
                '<a href="https://www.facebook.com/sharer/sharer.php?u=' + encodeURIComponent(enlace) + '" class="js-share icon brands fa-facebook-f" rel="nofollow noopener noreferrer"><span class="label">Facebook</span></a>' +
                '<a href="https://api.whatsapp.com/send?text=' + encodeURIComponent(titulo + ' ' + enlace) + '" class="js-share icon brands fa-whatsapp" rel="nofollow noopener noreferrer"><span class="label">WhatsApp</span></a>' +
                /* Priorizar y Copiar reciben js-share más abajo */
                '<a href="https://www.google.com/preferences/source?q=hormigue.ar" target="_blank" class="icon js-google-source" rel="nofollow noopener noreferrer" title="Picá y dale lugar a Hormigue.ar en Google, agregala a tus fuentes de confianza"><i class="fa-solid fa-star"></i><span class="label">Priorizar</span></a>' +
                '<a href="#" class="icon js-copy-url" rel="nofollow"><i class="fa-solid fa-link"></i><span class="label">Copiar</span></a>' +
            '</div>' +
        '</div></div>';

    /* js-share les da el rojo al pasar el puntero. Se agrega cuando main.min.js ya corrió:
       si la tuvieran antes, los abriría en una ventanita, como a Facebook y WhatsApp */
    document.addEventListener('DOMContentLoaded', function () {
        lugar.querySelectorAll('.js-google-source, .js-copy-url').forEach(function (a) { a.classList.add('js-share'); });
    });

    var copiar = lugar.querySelector('.js-copy-url');
    copiar.addEventListener('click', function (e) {
        e.preventDefault();
        navigator.clipboard.writeText(enlace).then(function () {
            var icono = copiar.querySelector('i'), texto = copiar.querySelector('.label');
            icono.className = 'fa-solid fa-check';
            texto.textContent = '¡Copiado!';
            setTimeout(function () {
                icono.className = 'fa-solid fa-link';
                texto.textContent = 'Copiar';
            }, 2000);
        });
    });
})();

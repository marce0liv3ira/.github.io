/* ANUARIO: ubica los eslabones en el camino, hace caminar a las hormigas y abre las fichas de las destacadas */
(function () {
    var camino = document.querySelector('.anu-camino');
    if (!camino) return;
    var pasos = Array.from(camino.querySelectorAll('li'));
    var svg = camino.querySelector('.anu-hormigas');
    var huella = svg.querySelector('.anu-huella');
    var quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var puntos = [], largo = 0, hormigas = [], alto = 0, PASO = 4;

    /* ---------- 1. El camino: filas que van y vuelven ---------- */
    function trazar() {
        var ancho = camino.clientWidth, chico = ancho < 640;
        var porFila = chico ? 3 : Math.max(3, Math.min(6, Math.floor((ancho - 330) / 160) + 1));
        var margen = chico ? 56 : 165, fila = chico ? 138 : 190, vaiven = chico ? 9 : 18;
        var hueco = (ancho - margen * 2) / (porFila - 1);
        var sitios = pasos.map(function (li, i) {
            var f = Math.floor(i / porFila), c = i % porFila;
            if (f % 2) c = porFila - 1 - c;
            return { x: margen + c * hueco, y: (chico ? 90 : 115) + f * fila + Math.sin(i * 2.1) * vaiven, f: f };
        });
        alto = sitios[sitios.length - 1].f * fila + (chico ? 190 : 320);
        camino.style.height = alto + 'px';
        pasos.forEach(function (li, i) {
            li.style.left = sitios[i].x + 'px';
            li.style.top = sitios[i].y + 'px';
            /* en el teléfono, el eslabón elegido viene al centro para que el texto entre parejo */
            li.style.setProperty('--centro', (chico ? ancho / 2 - sitios[i].x : 0) + 'px');
        });
        var d = 'M' + sitios[0].x + ' ' + sitios[0].y, x0 = sitios[0].x, y0 = sitios[0].y;
        puntos = [[x0, y0]]; largo = 0;
        /* un punto cada PASO px a lo largo de la curva. Se calcula acá: getPointAtLength recorre todo
           el camino en cada consulta y trababa la página varios segundos */
        function medir(a, x1, x2, b) {
            for (var k = 1; k <= 100; k++) {
                var t = k / 100, u = 1 - t, m = 3 * u * u * t, n = 3 * u * t * t;
                var x = u * u * u * a.x + m * x1 + n * x2 + t * t * t * b.x, y = (u * u * u + m) * a.y + (n + t * t * t) * b.y;
                var tramo = Math.hypot(x - x0, y - y0);
                for (var s = puntos.length * PASO; s <= largo + tramo; s += PASO) { var q = (s - largo) / tramo; puntos.push([x0 + (x - x0) * q, y0 + (y - y0) * q]); }
                largo += tramo; x0 = x; y0 = y;
            }
        }
        for (var i = 1; i < sitios.length; i++) {
            var a = sitios[i - 1], b = sitios[i], lado = a.f % 2 ? -1 : 1;
            if (a.f !== b.f) { /* curva de vuelta */
                var panza = chico ? 62 : 170;
                d += ' C' + (a.x + lado * panza) + ' ' + a.y + ' ' + (b.x + lado * panza) + ' ' + b.y + ' ' + b.x + ' ' + b.y;
                medir(a, a.x + lado * panza, b.x + lado * panza, b);
            } else {
                var tira = (b.x - a.x) * .45;
                d += ' C' + (a.x + tira) + ' ' + a.y + ' ' + (b.x - tira) + ' ' + b.y + ' ' + b.x + ' ' + b.y;
                medir(a, a.x + tira, b.x - tira, b);
            }
        }
        huella.setAttribute('d', d);
        poblar();
    }

    /* ---------- 2. Las hormigas: se dibujan en un lienzo del alto de la pantalla que acompaña al desplazamiento.
       Una de cada cuatro vuelve por el otro carril ---------- */
    var dedo = matchMedia('(hover: none)').matches, DPR = Math.min(dedo ? 1.5 : 2, window.devicePixelRatio || 1), LADO = 40;
    var PATAS = new Path2D('M1 0 4-5 6-5.5M0 0-.5-5-2-6M-1 0-5-4.5-7-4.5M1 0 4 5 6 5.5M0 0-.5 5-2 6M-1 0-5 4.5-7 4.5M6 0 9-2.5M6 0 9 2.5'), CUERPO = [[-5, 3.6, 2.3], [0, 2.3, 1.3], [4.3, 1.9, 1.9]];
    function sello(color, carga, halo) {
        var c = document.createElement('canvas'), g = c.getContext('2d');
        c.width = c.height = LADO * DPR;
        g.setTransform(DPR, 0, 0, DPR, LADO / 2 * DPR, LADO / 2 * DPR);
        if (halo) {   /* 2025: las sueltas llevan un contorno claro finito, para verse sobre negro. El color no cambia */
            g.strokeStyle = g.fillStyle = halo; g.lineWidth = 2; g.lineCap = 'round'; g.stroke(PATAS);
            CUERPO.forEach(function (e) { g.beginPath(); g.ellipse(e[0], 0, e[1] + .8, e[2] + .8, 0, 0, 7); g.fill(); });
        }
        g.strokeStyle = g.fillStyle = color; g.lineWidth = .9; g.lineCap = 'round';
        g.stroke(PATAS);
        CUERPO.forEach(function (e) { g.beginPath(); g.ellipse(e[0], 0, e[1], e[2], 0, 0, 7); g.fill(); });
        if (carga) { g.fillStyle = '#C08081'; g.fill(new Path2D('M6-1C8-6 13-6 15-3 13 1 9 2 6-1Z')); }
        return c;
    }
    var negra = sello('#1A1A1A'), roja = sello('#FF2B2B'), cargada = sello('#1A1A1A', true);
    var lienzo = document.createElement('canvas'), pincel = lienzo.getContext('2d'), techo = 0, altura = 0;
    lienzo.className = 'anu-tropa';
    svg.after(lienzo);
    function poblar() {
        hormigas = [];
        for (var i = 0, n = Math.floor(largo / 21); i < n; i++) {
            var vuelve = i % 4 === 3;
            hormigas.push({ sello: i % 9 === 4 ? roja : i % 11 === 5 ? cargada : negra,   /* mayoría negra, alguna roja */
                s: i * 21 + (i * 7919 % 13), v: (vuelve ? -1 : 1) * (11 + i * 31 % 6), lado: vuelve ? -7 : 3 + (i * 17 % 5), fase: i });
        }
        medirLienzo();
        dibujar(0);
    }
    function medirLienzo() {
        altura = Math.min(alto, innerHeight + (dedo ? 260 : 500));
        lienzo.width = camino.clientWidth * DPR; lienzo.height = altura * DPR;
        lienzo.style.width = camino.clientWidth + 'px'; lienzo.style.height = altura + 'px';
    }
    function dibujar(dt, soloSiHaceFalta) {
        var arriba = -camino.getBoundingClientRect().top, fin = puntos.length - 2;
        /* el lienzo se corre de a saltos, solo cuando la pantalla se acerca a uno de sus bordes */
        if (arriba < techo + 30 || arriba + innerHeight > techo + altura - 30) {
            var nuevo = Math.max(0, Math.min(alto - altura, Math.round(arriba - (altura - innerHeight) / 2)));
            if (nuevo !== techo) { soloSiHaceFalta = false; techo = nuevo; lienzo.style.transform = 'translateY(' + techo + 'px)'; }
        }
        if (soloSiHaceFalta) return;
        pincel.setTransform(1, 0, 0, 1, 0, 0);
        pincel.clearRect(0, 0, lienzo.width, lienzo.height);
        for (var i = 0; i < hormigas.length; i++) {
            var h = hormigas[i];
            h.s = (h.s + h.v * dt + largo) % largo;
            var k = Math.min(fin, Math.floor(h.s / PASO)), t = h.s / PASO - k;
            var a = puntos[k], b = puntos[k + 1], y = a[1] + (b[1] - a[1]) * t - techo;
            if (y < -20 || y > altura + 20) continue;
            var x = a[0] + (b[0] - a[0]) * t, ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
            var corr = h.lado + Math.sin(h.s / 9 + h.fase) * 1.6;
            x -= Math.sin(ang) * corr; y += Math.cos(ang) * corr;
            var gira = ang + (h.v < 0 ? Math.PI : 0) + Math.sin(h.s / 5 + h.fase) * .12;
            var c = Math.cos(gira) * DPR, s = Math.sin(gira) * DPR;
            pincel.setTransform(c, s, -s, c, x * DPR, y * DPR);
            pincel.drawImage(h.sello, -LADO / 2, -LADO / 2, LADO, LADO);
        }
    }

    /* ---------- 2 bis. Las que se escapan: dejan el camino, cruzan la página por encima de todo y se van de la pantalla.
       Otras entran por el borde y vuelven al camino ---------- */
    var fuera = document.querySelector('.anu-fuera'), sueltas = [];
    function azar(a, b) { return a + Math.random() * (b - a); }
    function medirPagina() { fuera.style.height = '0'; fuera.style.height = document.documentElement.scrollHeight + 'px'; }
    function soltarHormigas() {
        document.body.appendChild(fuera);
        medirPagina();
        addEventListener('resize', medirPagina);
        addEventListener('load', medirPagina);
        for (var i = 0; i < (innerWidth < 640 ? 7 : 16); i++) {
            var u = sello(i % 6 === 5 ? '#FF2B2B' : '#1A1A1A', false, '#E9E4DA');
            u.style.width = u.style.height = LADO + 'px';
            fuera.appendChild(u);
            sueltas.push({ u: u, pausa: azar(0, 8), metas: null });
        }
    }
    function escapar(h) {
        var caja = camino.getBoundingClientRect(), sx = scrollX, sy = scrollY, W = document.documentElement.clientWidth, H = innerHeight;
        var cerca = puntos.filter(function (p) { var y = p[1] + caja.top; return y > -150 && y < H + 150; });
        if (!cerca.length) { h.pausa = 2; return; }
        var p = cerca[Math.floor(Math.random() * cerca.length)], px = p[0] + caja.left, py = p[1] + caja.top;
        /* borde de la pantalla: los costados, arriba o abajo */
        var r = Math.random(), borde = r < .36 ? [-30, azar(0, H)] : r < .72 ? [W + 30, azar(0, H)] : r < .88 ? [azar(0, W), -30] : [azar(0, W), H + 30];
        var medio = [(px + borde[0]) / 2 + azar(-120, 120), (py + borde[1]) / 2 + azar(-120, 120)];
        medio[0] = Math.max(15, Math.min(W - 15, medio[0]));
        var ruta = [[px, py], medio, borde];
        if (Math.random() < .4) ruta.reverse();
        ruta = ruta.map(function (q) { return [q[0] + sx, q[1] + sy]; });
        h.x = ruta[0][0]; h.y = ruta[0][1];
        h.ang = Math.atan2(ruta[1][1] - h.y, ruta[1][0] - h.x) + azar(-.7, .7);
        h.metas = ruta.slice(1); h.v = azar(34, 58); h.vida = 70; h.t = 0;
    }
    function pasear(dt) {
        sueltas.forEach(function (h) {
            if (!h.metas) {
                h.pausa -= dt;
                if (h.pausa <= 0) escapar(h);
                if (!h.metas) return;
            }
            var m = h.metas[0], dx = m[0] - h.x, dy = m[1] - h.y, dist = Math.hypot(dx, dy);
            h.t += dt; h.vida -= dt;
            if (dist < 12) h.metas.shift();
            if (!h.metas.length || h.vida < 0) { h.metas = null; h.pausa = azar(.5, 6); h.u.style.visibility = 'hidden'; h.visible = false; return; }
            var falta = Math.atan2(dy, dx) - h.ang;
            falta = Math.atan2(Math.sin(falta), Math.cos(falta));
            h.ang += falta * Math.min(1, dt * (dist < 60 ? 7 : 1.8)) + Math.sin(h.t * 2.3 + h.v) * dt * (dist < 60 ? .3 : 1.7);
            h.x += Math.cos(h.ang) * h.v * dt; h.y += Math.sin(h.ang) * h.v * dt;
            if (!h.visible) { h.visible = true; h.u.style.visibility = 'visible'; }
            h.u.style.transform = 'translate(' + (h.x - LADO / 2).toFixed(1) + 'px,' + (h.y - LADO / 2).toFixed(1) + 'px) rotate(' + (h.ang + Math.sin(h.t * 14) * .09).toFixed(3) + 'rad)';
        });
    }
    /* las del sendero van tan despacio que alcanza con pocos cuadros; en el teléfono, además, esperan mientras se desplaza la página */
    var antesTropa = 0, antesSueltas = 0, corrida = -1e4;
    addEventListener('scroll', function () { corrida = performance.now(); }, { passive: true });
    function andar(ahora) {
        requestAnimationFrame(andar);
        var pasea = ahora - antesSueltas > (dedo ? 45 : 30), marcha = ahora - antesTropa > (dedo ? 80 : 48);
        if (!pasea && !marcha) return;
        if (document.hidden || document.querySelector('dialog[open]')) { antesTropa = antesSueltas = ahora; return; }
        var caja = camino.getBoundingClientRect(), corriendo = dedo && ahora - corrida < 150;
        if (marcha) {
            if (caja.bottom > 0 && caja.top < innerHeight) dibujar(corriendo ? 0 : Math.min(.15, (ahora - antesTropa) / 1000), corriendo);
            antesTropa = ahora;
        }
        if (pasea) {
            if (!corriendo && caja.bottom > -400 && caja.top < innerHeight + 400) pasear(Math.min(.1, (ahora - antesSueltas) / 1000));
            antesSueltas = ahora;
        }
    }

    /* ---------- 3. Eslabones: mouse, dedo y teclado ---------- */
    var espera = 0, frenado = null, activo = null;
    function mirar(li) {
        if (activo === li) return;
        soltar();
        activo = li;
        li.classList.add('anu-activo');
        camino.classList.add('anu-mirando');
        fuera.classList.add('anu-quietas');
    }
    function soltar() {
        clearTimeout(espera); espera = 0;
        if (activo) activo.classList.remove('anu-activo');
        activo = null;
        camino.classList.remove('anu-mirando');
        fuera.classList.remove('anu-quietas');
    }
    pasos.forEach(function (li) {
        var a = li.querySelector('.anu-eslabon');
        if (!a) return;
        var ficha = li.dataset.ficha && document.getElementById(li.dataset.ficha);
        var tipo = 'mouse';
        a.addEventListener('pointerdown', function (e) { tipo = e.pointerType; });
        a.addEventListener('pointerenter', function (e) {
            if (e.pointerType !== 'mouse') return;
            if (frenado === li) return; /* recién se cerró su ficha: no la reabre hasta que el mouse salga */
            mirar(li);
        });
        /* la ficha se abre solo si el mouse se movió sobre el eslabón: al desplazar la página no salta nada */
        a.addEventListener('pointermove', function (e) {
            if (!ficha || e.pointerType !== 'mouse' || frenado === li || activo !== li || espera) return;
            if (!e.movementX && !e.movementY) return;
            espera = setTimeout(function () { abrir(ficha, a); }, 650);
        });
        /* se suelta al salir del eslabón y también del bloque de La risa, que tiene videos e imágenes para picar */
        li.addEventListener('pointerleave', function (e) {
            if (e.pointerType !== 'mouse') return;
            if (frenado === li) frenado = null;
            soltar();
        });
        a.addEventListener('focus', function () { if (a.matches(':focus-visible') && frenado !== li) mirar(li); });
        li.addEventListener('focusout', function (e) { if (li.contains(e.relatedTarget) || document.querySelector('dialog[open]')) return; if (frenado === li) frenado = null; soltar(); });
        a.addEventListener('click', function (e) {
            clearTimeout(espera); espera = 0;
            var teclado = e.detail === 0, dedo = !teclado && tipo !== 'mouse';
            if (ficha && (dedo || teclado)) { e.preventDefault(); abrir(ficha, a); }       /* destacada: abre la ficha */
            else if (dedo && activo !== li) { e.preventDefault(); mirar(li); }              /* común: 1.er toque, título; 2.º, enlace */
        });
    });
    document.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' && !e.target.closest('.anu-eslabon, .anu-gracia')) soltar(); });
    camino.addEventListener('click', function (e) { var b = e.target.closest('.anu-gracia button'); if (b) ampliar(b); });

    /* ---------- 4. Fichas ---------- */
    function abrir(ficha, a) {
        if (document.querySelector('dialog[open]')) return;
        var c = a.getBoundingClientRect();
        ficha.style.setProperty('--dx', (c.left + c.width / 2 - innerWidth / 2) + 'px');
        ficha.style.setProperty('--dy', (c.top + c.height / 2 - innerHeight / 2) + 'px');
        soltar();
        frenado = a.closest('li');
        ficha.showModal();
        ficha.tabIndex = -1; ficha.focus();   /* que la X no quede encendida al abrir */
        ajustar(ficha);
        document.documentElement.style.overflow = 'hidden';
    }
    /* todas las fichas miden lo mismo: la letra se agranda o se achica hasta que el texto entra entero */
    function ajustar(ficha) {
        var cuerpo = ficha.querySelector('.anu-ficha-cuerpo'), hijos = Array.from(cuerpo.children);
        cuerpo.classList.remove('anu-apretado');
        var letra = cuerpo.querySelector('.anu-texto p');
        /* alto de las imágenes de cada costado: lo que dejan libre los pies de foto */
        function repartir() {
            cuerpo.querySelectorAll('.anu-lado').forEach(function (lado) {
                var pies = 0, figuras = lado.children;
                lado.querySelectorAll('figcaption').forEach(function (p) { if (p.offsetHeight) pies += p.offsetHeight + 8; });
                lado.style.setProperty('--im', Math.floor((cuerpo.clientHeight - pies - 14 * (figuras.length - 1) - 14) / figuras.length) + 'px');
            });
        }
        function entra(t) {
            ficha.style.setProperty('--t', t.toFixed(2));
            repartir();
            var arriba = Math.min.apply(null, hijos.map(function (h) { return h.offsetTop; }));
            var abajo = Math.max.apply(null, hijos.map(function (h) { return h.offsetTop + h.offsetHeight; }));
            return abajo - arriba <= cuerpo.clientHeight - 6;
        }
        if (entra(1.04)) return;
        var bien = 0, mal = 1.04;
        for (var min = .4; mal - Math.max(bien, min) > .015;) { var t = (Math.max(bien, min) + mal) / 2; if (entra(t)) bien = t; else mal = t; }
        if (!bien || !entra(bien) || parseFloat(getComputedStyle(letra).fontSize) < 11.4) {
            /* último recurso: letra mínima legible y barra propia */
            ficha.style.setProperty('--t', '.62');
            cuerpo.classList.add('anu-apretado');
        }
    }
    addEventListener('resize', function () { var f = document.querySelector('.anu-ficha[open]'); if (f) ajustar(f); });
    document.querySelectorAll('.anu-ficha').forEach(function (ficha) {
        ficha.addEventListener('click', function (e) {
            if (e.target === ficha || e.target.closest('.anu-cerrar')) return ficha.close();
            var boton = e.target.closest('.anu-foto button, .anu-risa button');
            if (!boton) return;
            ampliar(boton);
        });
        ficha.addEventListener('close', function () {
            document.documentElement.style.overflow = '';
        });
    });

    /* Imágenes y videos se ven en grande, encima de la ficha. Los videos se cargan recién cuando alguien los pide */
    var lupa = document.querySelector('.anu-lupa'), marco = lupa.querySelector('div'), pie = lupa.querySelector('figcaption');
    lupa.addEventListener('click', function (e) { if (!e.target.closest('video')) lupa.close(); });
    lupa.addEventListener('close', function () { marco.textContent = ''; });
    document.querySelectorAll('button.anu-portada').forEach(function (b) { b.addEventListener('click', function () { ampliar(b); }); });
    function ampliar(boton) {
        var img = boton.querySelector('img'), dato = boton.dataset, m;
        function aviso() {
            var p = document.createElement('div');
            p.className = 'anu-aviso';
            p.innerHTML = 'El video no se pudo cargar acá. <a target="_blank" rel="noopener">Está en la publicación</a>.';
            p.querySelector('a').href = dato.nota;
            m.replaceWith(p);
        }
        if (dato.youtube) {
            m = document.createElement('iframe');
            m.src = 'https://www.youtube.com/embed/' + dato.youtube + '?autoplay=1';
            m.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
            m.allowFullscreen = true;
            m.referrerPolicy = 'strict-origin-when-cross-origin';
            m.title = img.alt;
        } else if (dato.video) {
            m = document.createElement('video');
            m.controls = m.autoplay = m.playsInline = true;
            m.poster = img.src;
            m.addEventListener('error', function () { if (m.isConnected) aviso(); });
            m.src = dato.video;
        } else {
            m = document.createElement('img');
            m.src = dato.grande || img.src; m.alt = img.alt;
        }
        marco.replaceChildren(m);
        pie.textContent = img.alt;
        lupa.showModal();
        if (dato.youtube && location.protocol === 'file:') aviso();
    }

    /* ---------- Arranque ---------- */
    camino.classList.add('anu-listo');
    trazar();
    /* las portadas arrancan a 12 px del logo y a 16 px del boletín, en cualquier ancho */
    function acomodarPortadas() {
        [['.logo img', '.anu-tapa .anu-portada', '.anu-tapa', 12], ['.anu-panel-chico', '.anu-final .anu-portada', '.anu-final .anu-portada', 16]].forEach(function (x) {
            var arriba = document.querySelector(x[0]), foto = document.querySelector(x[1]), mueve = document.querySelector(x[2]);
            if (!arriba || !foto) return;
            var falta = x[3] - (foto.getBoundingClientRect().top - arriba.getBoundingClientRect().bottom);
            if (Math.abs(falta) > 1) mueve.style.marginTop = parseFloat(getComputedStyle(mueve).marginTop) + falta + 'px';
        });
    }
    acomodarPortadas();
    addEventListener('load', acomodarPortadas);
    var anchoAntes = camino.clientWidth;
    new ResizeObserver(function () {
        if (camino.clientWidth !== anchoAntes) { anchoAntes = camino.clientWidth; trazar(); acomodarPortadas(); medirPagina(); }
    }).observe(camino);
    if (quieto) addEventListener('scroll', function () { dibujar(0); }, { passive: true });
    else { soltarHormigas(); requestAnimationFrame(andar); }
})();

/* El tema (main.min.js) arma un botón MENÚ y un panel que en esta página quedan vacíos: se quitan */
window.addEventListener('load', function () {
    document.querySelectorAll('#navPanelToggle, #navPanel').forEach(function (e) { e.remove(); });
});

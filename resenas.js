/* Primer gesto de una persona: recién ahí se consulta a Google (los robots no gastan consultas) */
(function(){var g=['pointerdown','pointermove','touchstart','wheel','keydown'];
function h(e){if(!e.isTrusted||navigator.webdriver)return;g.forEach(function(x){removeEventListener(x,h,true)});document.dispatchEvent(new Event('zn-humano'))}
g.forEach(function(x){addEventListener(x,h,{capture:true,passive:true})})})();

/* Reseñas de Google en vivo. La clave es pública a propósito: solo sirve desde este dominio y solo para Places.
   Se consulta una vez por visita, recién cuando hay una persona (los robots no gastan consultas). */
var GOOGLE = { clave: 'AIzaSyDw4Vxcjx1aZmePzRHxChQL-KjFda_5tL8', lugar: 'ChIJlyiyjXK2vJURjKUVy-2hxqs' };
(function(){
  var sec = document.getElementById('resenas'), pista = sec.querySelector('.tira'), boton = sec.querySelector('.pausa');
  var parada = matchMedia('(prefers-reduced-motion:reduce)').matches, encima = false, visible = false, ultimo = 0;
  function el(tag, clase, texto){ var e = document.createElement(tag); if (clase) e.className = clase; if (texto) e.textContent = texto; return e; }
  function link(clase, texto, url){ var a = el('a', clase, texto); if (/^https:\/\//.test(url || '')) a.href = url; a.target = '_blank'; a.rel = 'noopener'; return a; }
  function sinTextos(){ pista.hidden = true; pista.style.display = 'none'; boton.style.display = 'none'; }

  function mostrar(d){
    if (d.rating) {
      var nota = d.rating.toFixed(1).replace('.', ',');
      document.getElementById('g-nota').textContent = nota;
      document.getElementById('g-estrellas').setAttribute('aria-label', nota + ' de 5 estrellas');
    }
    if (d.userRatingCount) document.getElementById('g-total').textContent = String(d.userRatingCount).replace(/\B(?=(\d{3})+$)/g, '.');
    var lista = (d.reviews || []).filter(function(r){ return r.rating === 5 && (r.originalText || r.text); });
    if (!lista.length) return sinTextos();
    pista.textContent = '';
    lista.forEach(function(r){
      var li = el('li'), e = el('div', 'estrellas', '★★★★★'), quien = r.authorAttribution || {}, autor = el('div', 'autor');
      e.setAttribute('role', 'img'); e.setAttribute('aria-label', '5 estrellas');
      autor.append(link('', quien.displayName || 'Usuario de Google', quien.uri), el('div', '', r.relativePublishTimeDescription));
      var texto = el('p', 'texto', (r.originalText || r.text).text), mas = el('button', 'mas', 'Ver más');
      mas.type = 'button'; mas.setAttribute('aria-expanded', 'false'); mas.setAttribute('aria-label', 'Ver más de la reseña de ' + (quien.displayName || 'Google'));
      mas.addEventListener('click', function(){ abrir(li, !li.classList.contains('abierta')); });
      autor.append(link('leer', 'Ver en Google Maps', r.googleMapsUri));
      li.append(e, texto, mas, autor);
      pista.appendChild(li);
    });
    cortes();
    addEventListener('resize', cortes);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(cortes);
    boton.style.visibility = '';
    pasar();
  }

  /* Abre una reseña en su lugar y cierra la que estuviera abierta. Mientras hay una abierta, no pasan solas. */
  function abrir(li, si){
    [].forEach.call(pista.children, function(o){
      var a = o === li && si, m = o.querySelector('.mas');
      o.classList.toggle('abierta', a);
      m.textContent = a ? 'Ver menos' : 'Ver más';
      m.setAttribute('aria-expanded', a ? 'true' : 'false');
      m.setAttribute('aria-label', m.textContent + ' de la reseña de ' + o.querySelector('.autor a').textContent);
    });
    ultimo = Date.now();
    if (si) li.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
  }
  /* El botón aparece solo si el texto quedó cortado */
  function cortes(){
    [].forEach.call(pista.children, function(o){
      if (o.classList.contains('abierta')) return;
      var t = o.querySelector('.texto');
      o.querySelector('.mas').hidden = t.scrollHeight <= t.clientHeight + 2;
    });
  }

  document.addEventListener('zn-humano', function(){
    fetch('https://places.googleapis.com/v1/places/' + GOOGLE.lugar + '?languageCode=es-419', {
      headers: { 'X-Goog-Api-Key': GOOGLE.clave, 'X-Goog-FieldMask': 'rating,userRatingCount,reviews' }
    }).then(function(r){ if (!r.ok) throw r.status; return r.json(); }).then(mostrar).catch(sinTextos);
  }, { once: true });

  function pasar(){
    function rotulo(){ boton.textContent = parada ? '▶ Que pasen solas' : '⏸ Pausar'; }
    rotulo();
    boton.addEventListener('click', function(){ parada = !parada; rotulo(); });
    pista.addEventListener('pointerenter', function(e){ if (e.pointerType === 'mouse') encima = true; });
    pista.addEventListener('pointerleave', function(){ encima = false; });
    ['touchstart', 'touchmove', 'wheel', 'keydown', 'focusin'].forEach(function(g){ pista.addEventListener(g, function(){ ultimo = Date.now(); }, { passive: true }); });
    if (window.IntersectionObserver) new IntersectionObserver(function(e){ visible = e[0].isIntersecting; }, { threshold: .4 }).observe(pista);
    setInterval(function(){
      if (parada || encima || pista.querySelector('.abierta') || !visible || document.hidden || Date.now() - ultimo < 6000) return;
      var paso = pista.children[0].offsetWidth + 16, fin = pista.scrollWidth - pista.clientWidth;
      pista.scrollTo({ left: pista.scrollLeft >= fin - 8 ? 0 : pista.scrollLeft + paso, behavior: 'smooth' });
    }, 4500);
  }
})();


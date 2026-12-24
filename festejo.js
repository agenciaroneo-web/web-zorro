/* Destello al tocar "Calculá tu festejo" y lluvia de zorritos al mandar la consulta.
   Mismo archivo en la web y en la landing. No se mueve nada si la persona pidió menos animaciones. */
(function(){
  var quieto = matchMedia('(prefers-reduced-motion:reduce)').matches, lienzo, cx, cosas = [], ultimo = 0, corriendo = false, dibujos = {};
  var COLORES = ['#F66C2B', '#FFC23C', '#ECD5A7', '#1AA7B5', '#FFFFFF'];
  function az(a, b){ return a + Math.random() * (b - a); }
  function emoji(e){
    if (dibujos[e]) return dibujos[e];
    var c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 128;
    x.font = '96px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(e, 64, 70);
    return dibujos[e] = c;
  }
  function preparar(){
    if (!lienzo) {
      lienzo = document.createElement('canvas'); lienzo.setAttribute('aria-hidden', 'true');
      if (lienzo.showPopover) lienzo.setAttribute('popover', 'manual'); /* así queda por encima de la ventana de la calculadora */
      lienzo.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;max-width:none;max-height:none;margin:0;padding:0;border:0;background:none;pointer-events:none;z-index:9999';
      cx = lienzo.getContext('2d');
    }
    var r = Math.min(devicePixelRatio || 1, 2);
    lienzo.width = innerWidth * r; lienzo.height = innerHeight * r; cx.setTransform(r, 0, 0, r, 0, 0);
    document.body.appendChild(lienzo);
    if (lienzo.showPopover) try { if (lienzo.matches(':popover-open')) lienzo.hidePopover(); lienzo.showPopover(); } catch(e){}
  }
  function estrella(t){ cx.beginPath(); for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4, r = i % 2 ? t * .28 : t; cx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } cx.closePath(); cx.fill(); }
  function cuadro(ahora){
    var dt = Math.min((ahora - ultimo) / 1000 || 0, .1); ultimo = ahora;
    cx.clearRect(0, 0, innerWidth, innerHeight);
    cosas = cosas.filter(function(p){ return p.edad < p.vida && p.y < innerHeight + 80; });
    cosas.forEach(function(p){
      p.edad += dt; if (p.edad < 0) return;
      p.vy += p.g * dt; p.vx *= 1 - p.roce * dt; p.vy *= 1 - p.roce * dt * .5; p.x += p.vx * dt; p.y += p.vy * dt; p.giro += p.vg * dt;
      var resto = p.vida - p.edad;
      cx.save(); cx.globalAlpha = Math.max(0, Math.min(1, resto / (p.vida * .35))); cx.translate(p.x, p.y); cx.rotate(p.giro); cx.fillStyle = p.color;
      if (p.que === 'anillo') { cx.globalAlpha *= .8; cx.strokeStyle = p.color; cx.lineWidth = 6 * resto / p.vida; cx.beginPath(); cx.arc(0, 0, p.t * p.edad / p.vida, 0, 7); cx.stroke(); }
      else if (p.que === 'estrella') estrella(p.t * Math.min(1, p.edad * 12));
      else if (p.que === 'papel') { cx.scale(1, Math.cos(p.edad * p.vg * 1.6)); cx.fillRect(-p.t / 2, -p.t / 4, p.t, p.t / 2); }
      else cx.drawImage(emoji(p.que), -p.t / 2, -p.t / 2, p.t, p.t);
      cx.restore();
    });
    if (cosas.length) requestAnimationFrame(cuadro);
    else { corriendo = false; if (lienzo.hidePopover) try { lienzo.hidePopover(); } catch(e){} lienzo.remove(); }
  }
  function sumar(p){ cosas.push(Object.assign({ edad: 0, giro: 0, vg: 0, vx: 0, vy: 0, g: 0, roce: 0, color: '#FFC23C' }, p)); }
  function largar(){ if (!corriendo) { corriendo = true; ultimo = performance.now(); requestAnimationFrame(cuadro); } }

  window.destello = function(el){
    if (quieto || !el) return;
    preparar();
    var r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    sumar({ que: 'anillo', x: x, y: y, t: Math.max(90, r.width * .8), vida: .5, color: '#FFD98A' });
    for (var i = 0; i < 26; i++) {
      var a = az(0, 6.28), v = az(140, 420);
      sumar({ que: i % 9 ? 'estrella' : '🦊', x: x + Math.cos(a) * r.width * .4, y: y + Math.sin(a) * r.height * .4, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 260, roce: 2.2, giro: az(-.4, .4), vg: az(-4, 4), t: i % 9 ? az(6, 15) : 30, vida: az(.55, .95), color: COLORES[i % 5] });
    }
    largar();
  };
  window.zorritos = function(){
    if (quieto) return;
    preparar();
    var chico = innerWidth < 700, n = chico ? 70 : 120, w = innerWidth, h = innerHeight;
    for (var i = 0; i < n; i++) { /* dos cañones desde abajo */
      var izq = i % 2, fuerza = az(.75, 1.25) * Math.sqrt(h) * 45, a = izq ? az(-1.45, -.95) : az(-2.19, -1.69), zorro = i % 5 < 2;
      sumar({ que: zorro ? '🦊' : i % 5 === 2 ? 'estrella' : 'papel', x: izq ? -10 : w + 10, y: h + 10, vx: Math.cos(a) * fuerza * (chico ? .55 : 1), vy: Math.sin(a) * fuerza, g: 950, roce: .5, giro: az(0, zorro ? .6 : 6), vg: zorro ? az(-2, 2) : az(-6, 6), t: zorro ? az(28, chico ? 46 : 62) : az(8, 16), vida: az(2.4, 3.8), color: COLORES[i % 5], edad: -Math.floor(i / 20) * .07 });
    }
    for (var j = 0; j < (chico ? 16 : 34); j++) /* y otros que caen de arriba */
      sumar({ que: j % 3 ? '🦊' : '🍂', x: az(0, w), y: -50, vy: az(220, 420), g: 190, giro: az(-.6, .6), vg: az(-1.6, 1.6), t: az(26, 50), vida: 5, edad: -az(.05, 1.4) });
    largar();
  };
})();

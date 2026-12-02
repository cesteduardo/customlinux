/* GR Brands: a gota (a mesma do iPiscinas e do PT/EN da página inicial).
   Em qualquer grupo marcado com data-gota, uma pílula de vidro corre até a
   opção escolhida com mola subamortecida: passa um tico do ponto, assenta,
   e estica conforme a velocidade. A opção ativa é a que tiver
   aria-pressed / aria-checked / aria-selected = "true" ou a classe
   selected / active / is-active / on. O script só acompanha: quem escolhe
   continua sendo o código de cada app. */
(function () {
  'use strict';
  if (!window.requestAnimationFrame) return;
  var calmo = false;
  try { calmo = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  var css = document.createElement('style');
  css.textContent =
    '[data-gota]{position:relative;isolation:isolate}' +
    '[data-gota]>.gr-gota{position:absolute;z-index:-1;left:0;top:0;pointer-events:none;opacity:0;' +
    'width:var(--gw,0);height:var(--gh,0);border-radius:var(--gr,999px);' +
    'transform:translate3d(var(--gx,0),var(--gy,0),0) scale(var(--gsx,1),var(--gsy,1));' +
    'background:rgba(255,255,255,.92);box-shadow:inset 0 0 0 1px rgba(255,255,255,.6),0 1px 2px rgba(14,14,16,.08),0 4px 12px -6px rgba(14,14,16,.22);' +
    'transition:opacity .25s ease,background-color .3s ease}' +
    '[data-theme=dark] [data-gota]>.gr-gota{background:rgba(255,255,255,.14);box-shadow:inset 0 0 0 1px rgba(255,255,255,.12),0 6px 16px -8px rgba(0,0,0,.8)}' +
    '[data-gota].is-gota>.gr-gota{opacity:1}' +
    '[data-gota].is-gota>:not(.gr-gota){background:transparent!important;box-shadow:none!important;border-color:transparent!important}';
  document.head.appendChild(css);

  var ATIVO = '[aria-pressed="true"],[aria-checked="true"],[aria-selected="true"],.selected,.active,.is-active,.on';

  function gota(box) {
    var drop = document.createElement('span');
    drop.className = 'gr-gota';
    drop.setAttribute('aria-hidden', 'true');
    box.insertBefore(drop, box.firstChild);
    var e = { x: 0, y: 0, w: 0, h: 0, vx: 0, vy: 0, vw: 0, vh: 0, tx: 0, ty: 0, tw: 0, th: 0, raf: 0, last: 0, ok: false };

    function ativo() {
      var kids = box.children;
      for (var i = 0; i < kids.length; i++) if (kids[i] !== drop && kids[i].matches(ATIVO)) return kids[i];
      return null;
    }
    function paint() {
      var v = Math.min(Math.abs(e.vx) / 2600, 0.22);
      box.style.setProperty('--gx', e.x.toFixed(2) + 'px');
      box.style.setProperty('--gy', e.y.toFixed(2) + 'px');
      box.style.setProperty('--gw', Math.max(0, e.w).toFixed(2) + 'px');
      box.style.setProperty('--gh', Math.max(0, e.h).toFixed(2) + 'px');
      box.style.setProperty('--gsx', (1 + v).toFixed(4));
      box.style.setProperty('--gsy', (1 - v * 0.55).toFixed(4));
    }
    function step(now) {
      var dt = Math.min((now - (e.last || now)) / 1000, 1 / 30);
      e.last = now;
      var k = 260, c = 24;
      ['x', 'y', 'w', 'h'].forEach(function (a) {
        e['v' + a] += (k * (e['t' + a] - e[a]) - c * e['v' + a]) * dt;
        e[a] += e['v' + a] * dt;
      });
      paint();
      var parado = ['x', 'y', 'w', 'h'].every(function (a) { return Math.abs(e['t' + a] - e[a]) < 0.3 && Math.abs(e['v' + a]) < 4; });
      if (parado) { e.x = e.tx; e.y = e.ty; e.w = e.tw; e.h = e.th; e.vx = e.vy = e.vw = e.vh = 0; paint(); e.raf = 0; e.last = 0; return; }
      e.raf = requestAnimationFrame(step);
    }
    function go(salto) {
      var a = ativo();
      if (!a || !a.offsetWidth) { if (box.classList.contains('is-gota')) box.classList.remove('is-gota'); e.ok = false; return; }
      e.tx = a.offsetLeft; e.ty = a.offsetTop; e.tw = a.offsetWidth; e.th = a.offsetHeight;
      var r = getComputedStyle(a).borderTopLeftRadius;
      if (r && r !== '0px') box.style.setProperty('--gr', r);
      if (!box.classList.contains('is-gota')) box.classList.add('is-gota');
      if (salto || calmo || !e.ok) {
        e.x = e.tx; e.y = e.ty; e.w = e.tw; e.h = e.th; e.vx = e.vy = e.vw = e.vh = 0; e.ok = true; paint(); return;
      }
      if (!e.raf) e.raf = requestAnimationFrame(step);
    }
    go(true);
    // A própria caixa muda de classe (is-gota): essa mudança não conta.
    new MutationObserver(function (lista) {
      if (lista.some(function (m) { return m.target !== box; })) go(false);
    }).observe(box, { subtree: true, attributes: true, attributeFilter: ['aria-pressed', 'aria-checked', 'aria-selected', 'class'] });
    try { new ResizeObserver(function () { go(true); }).observe(box); } catch (err) {}
  }

  function iniciar() { document.querySelectorAll('[data-gota]').forEach(gota); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar); else iniciar();
})();

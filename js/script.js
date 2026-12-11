/* ==========================================================================
   Kõan Web Studio · Landing Pages — interações leves.
   O site funciona sem JavaScript; aqui só entram melhorias.
   ========================================================================== */
(function () {
  'use strict';

  /* ---------- Medição (opcional) ----------
     Para medir visitas e cliques no WhatsApp, cole seus IDs entre as aspas:
       GA4_ID        = 'G-XXXXXXXXXX'      (Google Analytics 4)
       META_PIXEL_ID = '123456789012345'   (Pixel do Meta)
     Ao ativar, atualize também a página privacidade.html. */
  var GA4_ID = '';
  var META_PIXEL_ID = '';

  if (GA4_ID) {
    var tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA4_ID);
    document.head.appendChild(tag);
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', GA4_ID);
  }

  if (META_PIXEL_ID) {
    /* código padrão do Pixel do Meta */
    !function (f, b, e, v, n, t, s) {
      if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = [];
      t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', META_PIXEL_ID);
    window.fbq('track', 'PageView');
  }

  /* ---------- Cada clique no WhatsApp vira um evento (se a medição estiver ativa) ---------- */
  document.addEventListener('click', function (evento) {
    var link = evento.target.closest ? evento.target.closest('a[href*="wa.me/"]') : null;
    if (!link) return;
    var origem = link.getAttribute('data-plano') || 'outro';
    if (typeof window.gtag === 'function') {
      window.gtag('event', 'generate_lead', { method: 'WhatsApp', origem: origem });
    }
    if (typeof window.fbq === 'function') {
      window.fbq('track', 'Contact', { content_name: origem });
    }
  });

  /* ---------- Ano atual no rodapé ---------- */
  var anos = document.querySelectorAll('[data-ano]');
  for (var i = 0; i < anos.length; i++) anos[i].textContent = String(new Date().getFullYear());

  /* ---------- Sombra no topo ao rolar ---------- */
  var topo = document.querySelector('.topo');
  if (topo) {
    var marcarTopo = function () { topo.classList.toggle('rolou', window.scrollY > 8); };
    window.addEventListener('scroll', marcarTopo, { passive: true });
    window.addEventListener('load', marcarTopo); // depois do carregamento, para não travar a 1ª pintura
  }

  /* ---------- Dúvidas: uma resposta aberta por vez ---------- */
  var perguntas = document.querySelectorAll('.faq__item');
  Array.prototype.forEach.call(perguntas, function (item) {
    item.addEventListener('toggle', function () {
      if (!item.open) return;
      Array.prototype.forEach.call(perguntas, function (outro) {
        if (outro !== item && outro.open) outro.open = false;
      });
    });
  });

  if (!('IntersectionObserver' in window)) return;

  /* ---------- Botão flutuante: aparece depois do topo e some na chamada final ---------- */
  var flutuante = document.querySelector('.wa-flutuante');
  var hero = document.querySelector('.hero');
  var final = document.querySelector('.cta');
  if (flutuante && hero) {
    var heroNaTela = true;
    var finalNaTela = false;
    var atualizar = function () { flutuante.classList.toggle('visivel', !heroNaTela && !finalNaTela); };
    new IntersectionObserver(function (e) { heroNaTela = e[0].isIntersecting; atualizar(); }).observe(hero);
    if (final) new IntersectionObserver(function (e) { finalNaTela = e[0].isIntersecting; atualizar(); }).observe(final);
  }

  /* ---------- Menu: destaca a seção que está na tela ---------- */
  var linksMenu = document.querySelectorAll('.menu a[href^="#"]');
  var porSecao = {};
  Array.prototype.forEach.call(linksMenu, function (link) {
    var secao = document.getElementById(link.getAttribute('href').slice(1));
    if (secao) porSecao[secao.id] = link;
  });
  var ids = Object.keys(porSecao);
  if (ids.length) {
    var observaMenu = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (entrada) {
        var link = porSecao[entrada.target.id];
        if (entrada.isIntersecting) {
          Array.prototype.forEach.call(linksMenu, function (l) { l.removeAttribute('aria-current'); });
          link.setAttribute('aria-current', 'true');
        } else if (link.hasAttribute('aria-current')) {
          link.removeAttribute('aria-current');
        }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    ids.forEach(function (id) { observaMenu.observe(document.getElementById(id)); });
  }
})();

/* ---------- Luz que segue o mouse nos cartões (só em computador) ---------- */
(function () {
  'use strict';
  if (!window.matchMedia || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  var seletor = '.motivo, .plano, .google__lista li, .garantias li, .faq__item, .etapas__lista, .etapas__extra, .vitrine, .busca';
  document.addEventListener('pointermove', function (e) {
    var cartao = e.target.closest ? e.target.closest(seletor) : null;
    if (!cartao) return;
    var r = cartao.getBoundingClientRect();
    cartao.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    cartao.style.setProperty('--my', (e.clientY - r.top) + 'px');
  }, { passive: true });
})();

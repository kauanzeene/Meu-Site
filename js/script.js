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

/* ---------- Fogo vermelho no fundo ----------
   Chamas e faíscas subindo do rodapé da tela, desenhadas num <canvas> pequeno
   e esticado (fica leve até no celular). Para nos detalhes:
   - quem pede "menos movimento" no aparelho vê só o brilho parado do CSS;
   - a animação pausa quando a aba não está visível. */
(function () {
  'use strict';
  var tela = document.querySelector('.fogo');
  if (!tela || !tela.getContext) return;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var ctx = tela.getContext('2d');
  var celular = window.matchMedia && window.matchMedia('(max-width: 760px), (pointer: coarse)').matches;
  var ESCALA = celular ? 0.3 : 0.4;           // resolução do desenho (menor = mais leve)
  var INTERVALO = 1000 / (celular ? 30 : 60); // quadros por segundo
  var INTENSIDADE = 1;                        // aumente (ex.: 1.3) para mais fogo

  /* cores do fogo: do miolo amarelado ao vermelho escuro das pontas */
  var cores = ['255,214,140', '255,140,60', '247,70,70', '220,26,74', '140,10,40'];
  var sprites = cores.map(function (cor) {
    var c = document.createElement('canvas');
    c.width = c.height = 64;
    var g = c.getContext('2d');
    var grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(' + cor + ',1)');
    grad.addColorStop(0.35, 'rgba(' + cor + ',.55)');
    grad.addColorStop(0.7, 'rgba(' + cor + ',.15)');
    grad.addColorStop(1, 'rgba(' + cor + ',0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, 64, 64);
    return c;
  });

  var L = 0, A = 0, larguraCss = 0, alturaCss = 0;
  var chamas = [], faiscas = [];

  function medir() {
    var w = window.innerWidth, h = window.innerHeight;
    /* no celular a barra de endereço muda a altura ao rolar: ignora mudanças pequenas */
    if (w === larguraCss && Math.abs(h - alturaCss) < 120) return;
    larguraCss = w; alturaCss = h;
    L = tela.width = Math.max(1, Math.round(w * ESCALA));
    A = tela.height = Math.max(1, Math.round(h * ESCALA));
  }

  function novaChama() {
    var tam = (34 + Math.random() * 46) * ESCALA * (larguraCss < 500 ? 1.1 : 1);
    chamas.push({
      x: Math.random() * L,
      y: A + tam * 0.3,
      vx: (Math.random() - 0.5) * 0.25,
      vy: -(0.6 + Math.random() * 0.8) * A / 380,
      r: tam,
      vida: 1,
      perda: 0.012 + Math.random() * 0.014,
      fase: Math.random() * 6.28
    });
  }

  function novaFaisca() {
    faiscas.push({
      x: Math.random() * L,
      y: A,
      vx: (Math.random() - 0.5) * 0.4,
      vy: -(0.6 + Math.random() * 1.2) * A / 500,
      r: (0.8 + Math.random() * 1.4) * (ESCALA * 2),
      vida: 1,
      perda: 0.002 + Math.random() * 0.004,
      fase: Math.random() * 6.28
    });
  }

  var rodando = false, ultimo = 0, t = 0;

  function quadro(agora) {
    if (!rodando) return;
    requestAnimationFrame(quadro);
    if (agora - ultimo < INTERVALO - 1) return;
    var passo = Math.min(3, (agora - ultimo) / 16.7 || 1);
    ultimo = agora;
    t += 0.016 * passo;

    /* quantas chamas nascem por quadro, proporcional à largura da tela */
    var nascem = (larguraCss / 40) * 0.16 * INTENSIDADE * passo;
    while (nascem > 0) { if (Math.random() < nascem) novaChama(); nascem -= 1; }
    if (Math.random() < 0.1 * INTENSIDADE * passo && faiscas.length < 40) novaFaisca();

    ctx.clearRect(0, 0, L, A);
    ctx.globalCompositeOperation = 'lighter';

    for (var i = chamas.length - 1; i >= 0; i--) {
      var p = chamas[i];
      p.vida -= p.perda * passo;
      if (p.vida <= 0) { chamas.splice(i, 1); continue; }
      p.x += (p.vx + Math.sin(t * 2 + p.fase) * 0.18) * passo;
      p.y += p.vy * passo;
      var cor = Math.min(sprites.length - 1, Math.floor((1 - p.vida) * sprites.length));
      var raio = p.r * (0.35 + p.vida * 0.75);
      /* cada chama é uma "gota" mais alta que larga, para parecer labareda */
      ctx.globalAlpha = p.vida * 0.2;
      ctx.drawImage(sprites[cor], p.x - raio * 0.7, p.y - raio * 1.3, raio * 1.4, raio * 2.6);
    }

    for (var j = faiscas.length - 1; j >= 0; j--) {
      var f = faiscas[j];
      f.vida -= f.perda * passo;
      if (f.vida <= 0 || f.y < -10) { faiscas.splice(j, 1); continue; }
      f.x += (f.vx + Math.sin(t * 3 + f.fase) * 0.35) * passo;
      f.y += f.vy * passo;
      ctx.globalAlpha = f.vida * (0.55 + Math.sin(t * 12 + f.fase) * 0.35);
      ctx.drawImage(sprites[1], f.x - f.r * 2, f.y - f.r * 2, f.r * 4, f.r * 4);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }

  function ligar() {
    if (rodando || document.hidden) return;
    rodando = true; ultimo = performance.now();
    requestAnimationFrame(quadro);
  }
  function desligar() { rodando = false; }

  medir();
  tela.classList.add('aceso');
  window.addEventListener('resize', medir, { passive: true });
  document.addEventListener('visibilitychange', function () { document.hidden ? desligar() : ligar(); });
  ligar();
})();

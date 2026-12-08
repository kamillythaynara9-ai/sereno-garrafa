/* Sereno · Página de Divulgação (portfólio DERS, marca fictícia).
   Tudo o que muda de um cliente para outro fica nestes objetos do topo. */
(function () {
  'use strict';

  // ===== Conteúdo (trocar pelos dados do cliente) =====
  var EMPRESA = {
    nome: 'Sereno',
    produto: 'Garrafa Térmica Sereno 750 ml',
    whatsapp: '5500000000000', // exemplo: trocar pelo número real
    fimOferta: 'domingo' // a contagem vai até o próximo domingo, 23h59
  };

  var DORES = [
    { t: 'O café esfria antes da segunda reunião.', s: 'E você toma frio ou joga fora.' },
    { t: 'A água vira chá quente dentro do carro.', s: 'Meia hora no sol e acabou o gelo.' },
    { t: 'A garrafa vaza dentro da bolsa.', s: 'Celular, documentos e caderno molhados.' }
  ];

  var BENEFICIOS = [
    { t: 'Quente por 12 h, gelada por 24 h', d: 'Parede dupla com vácuo no meio. O calor não atravessa, nem para entrar, nem para sair.', img: 'mao.webp' },
    { t: 'Pode ir deitada na bolsa', d: 'Tampa de rosca com anel de silicone. Fechou, não pinga.', img: 'bolsa.webp' },
    { t: 'Não pega gosto nem cheiro', d: 'Aço inox 304 por dentro. Café de manhã, água à tarde, e um não lembra o outro.', img: 'beber.webp' },
    { t: 'Não molha a mesa', d: 'Por fora ela fica seca, mesmo com gelo dentro. Nada de rodinha de água no móvel.', img: 'frio.webp' },
    { t: 'Vai com você para qualquer lugar', d: '750 ml, cabe no porta-copos do carro e na lateral da mochila.', img: 'trilha.webp' }
  ];

  var CORES = [
    { id: 'inox', nome: 'Inox escovado', cor: 'linear-gradient(135deg,#e9edf0,#9aa5ae)' },
    { id: 'grafite', nome: 'Grafite', cor: 'linear-gradient(135deg,#5a6470,#1f262e)' },
    { id: 'areia', nome: 'Areia', cor: 'linear-gradient(135deg,#f3e6d2,#cdb592)' },
    { id: 'gelo', nome: 'Azul-gelo', cor: 'linear-gradient(135deg,#cfe9ff,#6fb0ea)' }
  ];

  var INCLUI = [
    'Garrafa Sereno 750 ml na cor que você escolher',
    'Tampa extra com canudo',
    'Escova de limpeza',
    'Garantia de 1 ano contra defeito de fábrica'
  ];

  var FAQ = [
    { p: 'Posso colocar bebida com gás?', r: 'Pode. Só não encha até a boca e abra devagar, como qualquer garrafa fechada.' },
    { p: 'Vai na máquina de lavar louça?', r: 'O corpo e a tampa vão. Para durar mais, lave à mão com a escovinha que vem junto.' },
    { p: 'Ela amassa se cair?', r: 'O aço é resistente, mas uma queda forte pode amassar. Se amassar, ela continua funcionando.' },
    { p: 'Qual é o prazo de entrega?', r: 'Depende do seu CEP. No WhatsApp a gente informa o frete e o prazo antes de você pagar.' },
    { p: 'Como funciona a troca?', r: 'Você tem 7 dias depois de receber para devolver, e 1 ano de garantia contra defeito de fábrica.' }
  ];

  // ===== Ajudantes =====
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var calmo = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var toque = window.matchMedia('(hover: none)').matches;
  function ler(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function guardar(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
  var corEscolhida = CORES[0];

  // ===== WhatsApp com mensagem pronta =====
  function linkWhats() {
    var msg = 'Oi! Quero a ' + EMPRESA.produto + ' na cor ' + corEscolhida.nome + ', no preço de lançamento.';
    return 'https://wa.me/' + EMPRESA.whatsapp + '?text=' + encodeURIComponent(msg);
  }
  function atualizaWhats() {
    $$('.js-whats').forEach(function (a) { a.href = linkWhats(); a.target = '_blank'; a.rel = 'noopener'; });
  }

  // ===== Intro: aparece em toda abertura e atualização da página =====
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  var intro = $('#intro');
  if (intro) {
    if (!location.hash) window.scrollTo(0, 0);
    var acabou = false;
    var terminar = function () {
      if (acabou) return; acabou = true;
      intro.classList.add('saindo');
      document.body.classList.remove('com-intro');
      setTimeout(function () { intro.classList.add('fim'); }, 750);
    };
    if (location.hash) { intro.classList.add('fim'); document.body.classList.remove('com-intro'); acabou = true; }
    else {
      intro.addEventListener('click', terminar);
      setTimeout(terminar, calmo ? 300 : 2000);
    }
  }

  // ===== Topo vira vidro ao rolar =====
  var topo = $('#topo');
  function aoRolar() { if (topo) topo.classList.toggle('rolou', window.scrollY > 40); }
  window.addEventListener('scroll', aoRolar, { passive: true }); aoRolar();

  // ===== Abertura: tela dividida que segue o mouse ou o dedo =====
  var split = $('#split');
  if (split) {
    var alvo = 50, atual = 50, tocou = false, t0 = performance.now();
    var mover = function (clientX) {
      var r = split.getBoundingClientRect();
      alvo = Math.max(8, Math.min(92, (clientX - r.left) / r.width * 100));
    };
    $('#abertura').addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse' || e.buttons) { tocou = true; mover(e.clientX); } });
    split.addEventListener('pointerdown', function (e) { tocou = true; mover(e.clientX); });
    var seloQ = $('.selo-quente'), seloF = $('.selo-frio');
    (function laco(t) {
      if (!tocou && !calmo) alvo = 50 + Math.sin((t - t0) / 1400) * 16; // balança sozinha até a pessoa mexer
      atual += (alvo - atual) * 0.12;
      split.style.setProperty('--x', atual.toFixed(2) + '%');
      seloQ.style.opacity = atual < 22 ? 0 : 1;
      seloF.style.opacity = atual > 78 ? 0 : 1;
      requestAnimationFrame(laco);
    })(t0);
  }

  // ===== Movimento contínuo: vapor subindo no lado quente, cristais de gelo no lado frio =====
  var cv = $('#vapor');
  if (cv && !calmo) {
    var cx = cv.getContext('2d'), W, H, dpr = Math.min(window.devicePixelRatio || 1, 2), parts = [];
    var medir = function () { W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; cx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    medir(); window.addEventListener('resize', medir);
    var nova = function () {
      var quente = Math.random() < .5;
      return quente
        ? { q: 1, x: Math.random() * W, y: H + 20, r: 30 + Math.random() * 60, v: .35 + Math.random() * .5, a: 0, ph: Math.random() * 6 }
        : { q: 0, x: Math.random() * W, y: -10, r: 1 + Math.random() * 2.2, v: .4 + Math.random() * .8, a: 0, ph: Math.random() * 6 };
    };
    for (var i = 0; i < 46; i++) { var p = nova(); p.y = Math.random() * H; parts.push(p); }
    (function desenha() {
      var x = parseFloat(getComputedStyle(split).getPropertyValue('--x')) / 100 * W;
      cx.clearRect(0, 0, W, H);
      parts.forEach(function (p, k) {
        p.ph += .02;
        if (p.q) { p.y -= p.v; p.x += Math.sin(p.ph) * .4; p.a = Math.min(.16, p.a + .004); }
        else { p.y += p.v; p.x += Math.sin(p.ph) * .3; p.a = Math.min(.9, p.a + .02); }
        var dentro = p.q ? p.x < x : p.x > x;
        if (dentro) {
          cx.beginPath();
          if (p.q) {
            var g = cx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r);
            g.addColorStop(0, 'rgba(255,255,255,' + p.a + ')'); g.addColorStop(1, 'rgba(255,255,255,0)');
            cx.fillStyle = g; cx.arc(p.x, p.y, p.r, 0, 7);
          } else { cx.fillStyle = 'rgba(220,240,255,' + p.a * .8 + ')'; cx.arc(p.x, p.y, p.r, 0, 7); }
          cx.fill();
        }
        if (p.y < -p.r * 2 || p.y > H + 20) parts[k] = nova();
      });
      requestAnimationFrame(desenha);
    })();
  }

  // ===== Problema =====
  var dores = $('#dores');
  dores.innerHTML = DORES.map(function (d) { return '<li>' + d.t + '<small>' + d.s + '</small></li>'; }).join('');

  // ===== Benefícios: a foto troca conforme o item ativo =====
  var lista = $('#ben-lista'), benImg = $('#ben-img');
  lista.innerHTML = BENEFICIOS.map(function (b, i) { return '<li data-i="' + i + '"><h3>' + b.t + '</h3><p>' + b.d + '</p></li>'; }).join('');
  var benAtivo = -1;
  function ativaBen(i) {
    if (i === benAtivo) return; benAtivo = i;
    $$('li', lista).forEach(function (li, k) { li.classList.toggle('ativo', k === i); });
    benImg.classList.add('troca');
    setTimeout(function () { benImg.src = BENEFICIOS[i].img; benImg.onload = function () { benImg.classList.remove('troca'); }; if (benImg.complete) benImg.classList.remove('troca'); }, 220);
  }
  ativaBen(0);
  window.addEventListener('scroll', function () {
    var meio = window.innerHeight * (window.innerWidth < 860 ? .62 : .5), melhor = 0, dist = 1e9;
    $$('li', lista).forEach(function (li, k) {
      var r = li.getBoundingClientRect(), d = Math.abs(r.top + r.height / 2 - meio);
      if (d < dist) { dist = d; melhor = k; }
    });
    ativaBen(melhor);
  }, { passive: true });
  $$('li', lista).forEach(function (li, k) { li.addEventListener('mouseenter', function () { ativaBen(k); }); });

  // ===== Teste do dia (simulação ilustrativa) =====
  var AMB = 25;
  function temp(ini, h, tau) { return AMB + (ini - AMB) * Math.exp(-h / tau); }
  var faixa = $('#faixa');
  function teste() {
    var h = parseFloat(faixa.value);
    var min = Math.round((7 * 60 + h * 60)) % (24 * 60);
    $('#hora').textContent = String(Math.floor(min / 60)).padStart(2, '0') + ':' + String(min % 60).padStart(2, '0');
    var cs = temp(90, h, 42), cc = temp(90, h, .55), as = temp(3, h, 95), ac = temp(3, h, 1.1);
    $('#c-sereno').textContent = Math.round(cs) + '°'; $('#c-comum').textContent = Math.round(cc) + '°';
    $('#a-sereno').textContent = Math.round(as) + '°'; $('#a-comum').textContent = Math.round(ac) + '°';
    $('#cb-sereno').style.width = ((cs - 20) / 70 * 100) + '%'; $('#cb-comum').style.width = Math.max(2, (cc - 20) / 70 * 100) + '%';
    $('#ab-sereno').style.width = ((30 - as) / 27 * 100) + '%'; $('#ab-comum').style.width = Math.max(2, (30 - ac) / 27 * 100) + '%';
    $('#v-cafe').textContent = h < .5 ? 'Recém-passado.' : h <= 12 ? 'Na Sereno, ainda bom de tomar quente.' : 'Morno na Sereno. Na caneca, já frio faz tempo.';
    $('#v-agua').textContent = h < .5 ? 'Trincando.' : h <= 24 ? 'Na Sereno, ainda gelada.' : '';
  }
  faixa.addEventListener('input', teste); teste();
  // Demonstração: a faixa anda sozinha uma vez quando a seção aparece
  var demoFeita = false;
  if ('IntersectionObserver' in window && !calmo) {
    new IntersectionObserver(function (es, ob) {
      es.forEach(function (e) {
        if (!e.isIntersecting || demoFeita) return; demoFeita = true; ob.disconnect();
        var ini = performance.now(), mexeu = false;
        faixa.addEventListener('pointerdown', function () { mexeu = true; }, { once: true });
        (function anda(t) {
          if (mexeu) return;
          var k = Math.min(1, (t - ini) / 2600), v = (1 - Math.cos(k * Math.PI)) / 2 * 12;
          faixa.value = v; teste();
          if (k < 1) requestAnimationFrame(anda);
        })(ini);
      });
    }, { threshold: .5 }).observe($('.relogio'));
  }

  // ===== Cores =====
  var cores = $('#cores');
  cores.innerHTML = CORES.map(function (c, i) { return '<button type="button" class="cor" role="radio" aria-checked="' + (i === 0) + '" aria-label="' + c.nome + '" data-i="' + i + '" style="background:' + c.cor + '"></button>'; }).join('');
  cores.addEventListener('click', function (e) {
    var b = e.target.closest('.cor'); if (!b) return;
    corEscolhida = CORES[+b.dataset.i];
    $$('.cor', cores).forEach(function (x) { x.setAttribute('aria-checked', x === b); });
    $('#cor-nome').textContent = corEscolhida.nome;
    atualizaWhats();
  });

  // ===== Oferta =====
  var check = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
  $('#inclui').innerHTML = INCLUI.map(function (t) { return '<li>' + check + '<span>' + t + '</span></li>'; }).join('');
  function fimDaOferta() {
    var d = new Date(), f = new Date(d);
    f.setDate(d.getDate() + ((7 - d.getDay()) % 7)); f.setHours(23, 59, 59, 0);
    if (f < d) f.setDate(f.getDate() + 7);
    return f;
  }
  var alvoOferta = fimDaOferta(), caixas = $$('#contagem b');
  function contar() {
    var s = Math.max(0, Math.floor((alvoOferta - new Date()) / 1000));
    var v = [Math.floor(s / 86400), Math.floor(s % 86400 / 3600), Math.floor(s % 3600 / 60), s % 60];
    v.forEach(function (n, i) { caixas[i].textContent = i ? String(n).padStart(2, '0') : n; });
  }
  contar(); setInterval(contar, 1000);

  // ===== Perguntas =====
  $('#faq').innerHTML = FAQ.map(function (f) { return '<details><summary>' + f.p + '</summary><div class="resp"><p>' + f.r + '</p></div></details>'; }).join('');
  $$('#faq details').forEach(function (d) {
    d.addEventListener('toggle', function () { if (d.open) $$('#faq details').forEach(function (o) { if (o !== d) o.open = false; }); });
  });

  // ===== Revelar ao rolar =====
  $$('.passos li').forEach(function (li, i) { li.style.setProperty('--i', i); });
  var alvos = $$('.revela, .dores li');
  if ('IntersectionObserver' in window && !calmo) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('visivel'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -12% 0px' });
    alvos.forEach(function (el) { io.observe(el); });
  } else alvos.forEach(function (el) { el.classList.add('visivel'); });

  // ===== Botões magnéticos (só com mouse) =====
  if (!toque && !calmo) {
    $$('.magnetico').forEach(function (b) {
      b.addEventListener('mousemove', function (e) {
        var r = b.getBoundingClientRect();
        b.style.transform = 'translate(' + ((e.clientX - r.left - r.width / 2) * .25) + 'px,' + ((e.clientY - r.top - r.height / 2) * .3) + 'px)';
      });
      b.addEventListener('mouseleave', function () { b.style.transform = ''; });
    });
  }

  // ===== Cookies =====
  var ck = $('#cookies');
  if (ck && !ler('sereno-cookies')) { ck.hidden = false; $('#cookies-ok').addEventListener('click', function () { guardar('sereno-cookies', '1'); ck.hidden = true; }); }

  $('#ano').textContent = new Date().getFullYear();
  atualizaWhats();
})();

/* Guia Cidadão — protótipo funcional (Fase 2). Sem bibliotecas e sem servidor de dados:
   tudo o que a pessoa faz fica apenas no aparelho dela (localStorage). */
(function () {
  'use strict';

  var C = window.CONTEUDO;
  var tela = document.getElementById('tela');
  var aviso = document.getElementById('aviso');

  /* ---------- armazenamento ---------- */
  var memoria = {};
  var guardar = function (k, v) {
    memoria[k] = v;
    try { localStorage.setItem('gc.' + k, JSON.stringify(v)); } catch (e) { /* modo privado */ }
  };
  var ler = function (k, padrao) {
    try {
      var v = localStorage.getItem('gc.' + k);
      if (v !== null) return JSON.parse(v);
    } catch (e) { /* segue com a memória */ }
    return k in memoria ? memoria[k] : padrao;
  };

  var esc = function (s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  };
  var anunciar = function (txt) {
    aviso.textContent = '';
    setTimeout(function () { aviso.textContent = txt; }, 60);
  };
  var servico = function (id) {
    return C.servicos.filter(function (s) { return s.id === id; })[0];
  };
  var mapa = function (q) {
    return 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(q);
  };
  var externo = function (url, rotulo, classe) {
    return '<a class="' + classe + '" href="' + url + '" target="_blank" rel="noopener noreferrer">' +
      window.icone('externo') + '<span>' + rotulo + '<span class="so-leitor"> (abre em outra janela)</span></span></a>';
  };

  /* ---------- ajustes de leitura ---------- */
  var PADRAO = { escala: 1, contraste: false, devagar: false };
  var ajustes = ler('ajustes', PADRAO);
  var aplicarAjustes = function () {
    document.documentElement.style.setProperty('--escala', ajustes.escala);
    document.documentElement.classList.toggle('contraste', !!ajustes.contraste);
    document.documentElement.classList.toggle('letra-grande', ajustes.escala >= 1.5);
    document.querySelectorAll('input[name=escala]').forEach(function (i) {
      i.checked = Number(i.value) === Number(ajustes.escala);
    });
    document.getElementById('contraste').checked = !!ajustes.contraste;
    document.getElementById('devagar').checked = !!ajustes.devagar;
  };
  var painel = document.getElementById('painel-ajustes');
  document.getElementById('abrir-ajustes').addEventListener('click', function () {
    if (painel.showModal) painel.showModal(); else painel.setAttribute('open', '');
  });
  painel.addEventListener('change', function (e) {
    if (e.target.name === 'escala') ajustes.escala = Number(e.target.value);
    if (e.target.id === 'contraste') ajustes.contraste = e.target.checked;
    if (e.target.id === 'devagar') ajustes.devagar = e.target.checked;
    guardar('ajustes', ajustes);
    aplicarAjustes();
    anunciar('Ajuste aplicado');
  });

  /* ---------- leitura em voz alta (RF03) ---------- */
  var temVoz = 'speechSynthesis' in window;
  var falando = null;
  var calar = function () {
    if (temVoz) window.speechSynthesis.cancel();
    if (falando) {
      falando.setAttribute('aria-pressed', 'false');
      falando.innerHTML = window.icone('som') + '<span>Ouvir</span>';
      falando = null;
    }
  };
  var ouvir = function (botao) {
    var mesmo = falando === botao;
    calar();
    if (mesmo) return;
    var alvo = document.querySelector('[data-leitura]');
    if (!alvo) return;
    var f = new SpeechSynthesisUtterance(alvo.getAttribute('data-leitura'));
    f.lang = 'pt-BR';
    f.rate = ajustes.devagar ? 0.75 : 1;
    var voz = window.speechSynthesis.getVoices().filter(function (v) { return /^pt[-_]BR/i.test(v.lang); })[0];
    if (voz) f.voice = voz;
    f.onend = f.onerror = function () { if (falando === botao) calar(); };
    falando = botao;
    botao.setAttribute('aria-pressed', 'true');
    botao.innerHTML = window.icone('parar') + '<span>Parar</span>';
    window.speechSynthesis.speak(f);
  };
  var botaoOuvir = function () {
    return temVoz
      ? '<button type="button" class="btn btn-claro" data-acao="ouvir" aria-pressed="false">' + window.icone('som') + '<span>Ouvir</span></button>'
      : '';
  };

  /* ---------- busca (texto e voz) ---------- */
  var limpar = function (s) {
    return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  };
  var VAZIAS = ['de', 'da', 'do', 'o', 'a', 'um', 'uma', 'no', 'na', 'meu', 'minha', 'quero', 'preciso', 'para', 'ver', 'tirar', 'como', 'em', 'e'];
  var buscar = function (q) {
    var palavras = limpar(q).split(/[^a-z0-9]+/).filter(function (p) { return p && VAZIAS.indexOf(p) < 0; });
    if (!palavras.length) return C.servicos;
    return C.servicos.filter(function (s) {
      var base = limpar(s.busca + ' ' + s.nome + ' ' + s.situacao);
      return palavras.some(function (p) { return base.indexOf(p) >= 0; });
    });
  };
  var cartoes = function (lista) {
    if (!lista.length) {
      return '<li class="vazio"><p><strong>Não achei esse serviço.</strong></p>' +
        '<p>Tente outra palavra, como "INSS", "identidade" ou "consulta". Você também pode <a href="#/ajuda">pedir ajuda</a>.</p></li>';
    }
    return lista.map(function (s) {
      return '<li><a class="cartao" href="#/servico/' + s.id + '">' +
        '<span class="selo">' + window.icone(s.icone) + '</span>' +
        '<span class="cartao-texto"><strong>' + s.situacao + '</strong><span>' + s.nome + '</span></span>' +
        window.icone('avancar') + '</a></li>';
    }).join('');
  };

  var Reconhecimento = window.SpeechRecognition || window.webkitSpeechRecognition;

  /* ---------- telas ---------- */
  var telas = {};

  telas.inicio = function () {
    var progresso = ler('progresso', null);
    var retomar = '';
    if (progresso && servico(progresso.id)) {
      var s = servico(progresso.id);
      retomar = '<a class="retomar" href="#/servico/' + s.id + '/passo/' + progresso.passo + '">' +
        '<span><strong>Continuar de onde parei</strong><span>' + s.nome + ' · passo ' + progresso.passo + ' de ' + s.passos.length + '</span></span>' +
        window.icone('avancar') + '</a>';
    }
    return {
      titulo: 'Início',
      html:
        '<section class="abertura"><h1>O que você precisa fazer hoje?</h1>' +
        '<p>Explico um passo de cada vez. Não peço senha.</p></section>' +
        retomar +
        '<form class="busca" id="form-busca" role="search"><label for="q">Procurar um serviço</label>' +
        '<div class="busca-linha"><input id="q" type="search" autocomplete="off" placeholder="Ex.: identidade">' +
        (Reconhecimento ? '<button type="button" class="btn btn-claro btn-icone" data-acao="falar">' + window.icone('microfone') + '<span class="so-leitor">Procurar falando</span></button>' : '') +
        '</div>' + (Reconhecimento ? '<p class="dica">Pelo microfone, a sua voz é processada pelo navegador.</p>' : '') + '</form>' +
        '<ul class="lista" id="resultados">' + cartoes(C.servicos) + '</ul>' +
        '<div class="atalhos">' +
        '<a class="atalho" href="#/golpes">' + window.icone('escudo') + '<span>É golpe?</span></a>' +
        '<a class="atalho" href="#/apoiador">' + window.icone('pessoas') + '<span>Vou ajudar alguém</span></a>' +
        '</div>' +
        '<p class="rodape-nota">O Guia Cidadão é um guia independente de estudantes. <strong>Não é um canal do governo.</strong> <a href="#/sobre">Saiba mais</a></p>'
    };
  };

  telas.servico = function (s) {
    var marcados = ler('lista.' + s.id, []);
    var leitura = s.nome + '. ' + s.resumo + ' Custo: ' + s.custo + '. Onde: ' + s.onde + '. Antes de começar, separe: ' + s.itens.join('; ') + '.';
    return {
      titulo: s.nome,
      html:
        '<article data-leitura="' + esc(leitura) + '">' +
        '<h1>' + s.nome + '</h1><p class="resumo">' + s.resumo + '</p>' + botaoOuvir() +
        '<dl class="fatos"><div><dt>Custo</dt><dd>' + s.custo + '</dd></div><div><dt>Onde</dt><dd>' + s.onde + '</dd></div><div><dt>Tempo</dt><dd>' + s.tempo + '</dd></div></dl>' +
        '<fieldset class="checklist"><legend>Antes de começar, separe</legend>' +
        s.itens.map(function (item, i) {
          return '<label><input type="checkbox" data-item="' + i + '" data-servico="' + s.id + '"' + (marcados.indexOf(i) >= 0 ? ' checked' : '') + '><span>' + item + '</span></label>';
        }).join('') +
        '<p class="contagem" id="contagem">' + marcados.length + ' de ' + s.itens.length + ' separados</p></fieldset>' +
        '<a class="btn btn-principal" href="#/servico/' + s.id + '/passo/1"><span>Começar o passo a passo</span>' + window.icone('avancar') + '</a>' +
        '<p class="fonte"><strong>' + s.fonte.tipo + ':</strong> ' +
        (s.fonte.url ? '<a href="' + s.fonte.url + '" target="_blank" rel="noopener noreferrer">' + s.fonte.nome + '</a>' : s.fonte.nome) +
        '. Conferido em ' + C.conferidoEm + '.</p></article>'
    };
  };

  telas.passo = function (s, n) {
    var p = s.passos[n - 1];
    var ultimo = n === s.passos.length;
    guardar('progresso', { id: s.id, passo: n });
    var termo = p.termo ? C.termos[p.termo] : null;
    var extra = '';
    if (p.figura === 'predio') extra = externo(mapa(s.mapa + ' perto de mim'), 'Ver no mapa', 'btn btn-claro');
    return {
      titulo: 'Passo ' + n + ': ' + p.titulo,
      html:
        '<article class="passo" data-leitura="' + esc('Passo ' + n + ' de ' + s.passos.length + '. ' + p.titulo + '. ' + p.texto + ' ' + p.detalhe) + '">' +
        '<p class="migalha">' + s.nome + '</p>' +
        '<p class="contador">Passo ' + n + ' de ' + s.passos.length + '</p>' +
        '<div class="barra" role="progressbar" aria-label="Andamento" aria-valuemin="0" aria-valuemax="' + s.passos.length + '" aria-valuenow="' + n + '">' +
        s.passos.map(function (_, i) { return '<span class="' + (i < n ? 'feito' : '') + '"></span>'; }).join('') + '</div>' +
        window.figura(p.figura) +
        '<h1>' + p.titulo + '</h1><p class="texto-passo">' + p.texto + '</p>' +
        '<p class="detalhe">' + p.detalhe + '</p>' +
        (termo ? '<details class="termo"><summary>O que é ' + termo.nome + '?</summary><p>' + termo.texto + '</p></details>' : '') +
        '<div class="linha-botoes">' + botaoOuvir() + extra + '</div>' +
        '<div class="navegacao-passo">' +
        '<a class="btn btn-claro" href="#/servico/' + s.id + (n > 1 ? '/passo/' + (n - 1) : '') + '">' + window.icone('voltar') + '<span>Voltar</span></a>' +
        '<a class="btn btn-principal" href="#/servico/' + s.id + (ultimo ? '/pronto' : '/passo/' + (n + 1)) + '"><span>' + (ultimo ? 'Terminar' : 'Próximo passo') + '</span>' + window.icone('avancar') + '</a>' +
        '</div>' +
        '<a class="travei" href="#/pedir/' + s.id + '/' + n + '">' + window.icone('ajuda') + '<span>Não consegui. Preciso de ajuda</span></a>' +
        '</article>'
    };
  };

  telas.pronto = function (s) {
    guardar('progresso', null);
    var leitura = 'Você chegou ao fim. ' + s.pronto + ' ' + s.depois;
    return {
      titulo: 'Fim do passo a passo',
      html:
        '<article data-leitura="' + esc(leitura) + '">' +
        '<p class="selo-grande">' + window.icone('certo') + '</p>' +
        '<h1>Você chegou ao fim</h1><p class="texto-passo">' + s.pronto + '</p><p>' + s.depois + '</p>' + botaoOuvir() +
        '<section class="saida" aria-labelledby="t-oficial"><h2 id="t-oficial">Agora vá para o canal oficial</h2>' +
        '<p>Você vai sair do Guia Cidadão. Confira o endereço: <strong>' + s.oficial.endereco + '</strong></p>' +
        externo(s.oficial.url, s.oficial.rotulo, 'btn btn-principal') +
        (s.telefone ? '<a class="btn btn-claro" href="tel:' + s.telefone.numero + '">' + window.icone('telefone') + '<span>Ligar ' + s.telefone.numero + '</span></a><p class="dica">' + s.telefone.rotulo + '. ' + s.telefone.horario + '.</p>' : '') +
        '</section><a class="btn btn-claro" href="#/">' + window.icone('casa') + '<span>Voltar ao início</span></a></article>'
    };
  };

  /* Formulário com rótulos, instruções e erros que ensinam a corrigir. */
  telas.pedir = function (s, n) {
    var p = s.passos[n - 1];
    return {
      titulo: 'Pedir ajuda',
      html:
        '<h1>Pedir ajuda neste passo</h1>' +
        '<p>Você está em: <strong>' + s.nome + '</strong>, passo ' + n + ' (' + p.titulo + ').</p>' +
        '<form id="form-ajuda" novalidate data-servico="' + s.id + '" data-passo="' + n + '">' +
        '<p class="dica">Os campos com (obrigatório) precisam ser preenchidos.</p>' +
        '<div class="campo-grupo"><label for="nome">Nome de quem vai ajudar</label><input id="nome" autocomplete="off"></div>' +
        '<div class="campo-grupo"><label for="fone">WhatsApp com DDD (obrigatório)</label>' +
        '<p class="dica" id="dica-fone">Só números. Exemplo: 83 98888 7777</p>' +
        '<input id="fone" type="tel" inputmode="numeric" autocomplete="off" required aria-describedby="dica-fone erro-fone">' +
        '<p class="erro" id="erro-fone" hidden></p></div>' +
        '<button class="btn btn-principal" type="submit">' + window.icone('enviar') + '<span>Abrir o WhatsApp</span></button></form>' +
        '<p class="alerta">' + window.icone('alerta') + '<span>Quem ajuda <strong>nunca</strong> precisa da sua senha. Não envie senha nem código.</span></p>' +
        (s.telefone ? '<a class="btn btn-claro" href="tel:' + s.telefone.numero + '">' + window.icone('telefone') + '<span>Ligar ' + s.telefone.numero + '</span></a>' : '') +
        externo(mapa(s.mapa + ' perto de mim'), 'Achar atendimento presencial', 'btn btn-claro') +
        '<a class="btn btn-claro" href="#/servico/' + s.id + '/passo/' + n + '">' + window.icone('voltar') + '<span>Voltar ao passo</span></a>'
    };
  };

  telas.golpes = function () {
    return {
      titulo: 'É golpe?',
      html:
        '<h1>É golpe?</h1>' +
        '<section aria-labelledby="t-regras" data-leitura="' + esc('Cuidado com golpes. ' + C.golpes.regras.join(' ')) + '"><h2 id="t-regras">Cinco regras para se proteger</h2>' + botaoOuvir() +
        '<ol class="regras">' + C.golpes.regras.map(function (r) { return '<li>' + r + '</li>'; }).join('') + '</ol></section>' +
        '<section aria-labelledby="t-treino"><h2 id="t-treino">Treine: esta mensagem é golpe?</h2>' +
        C.golpes.quiz.map(function (q, i) {
          return '<div class="quiz" role="group" aria-label="Mensagem ' + (i + 1) + '"><p class="mensagem">' + q.mensagem + '</p>' +
            '<div class="linha-botoes"><button type="button" class="btn btn-claro" data-acao="quiz" data-i="' + i + '" data-r="1">É golpe</button>' +
            '<button type="button" class="btn btn-claro" data-acao="quiz" data-i="' + i + '" data-r="0">Parece seguro</button></div>' +
            '<p class="resposta" id="resposta-' + i + '" role="status"></p></div>';
        }).join('') + '</section>' +
        '<section class="saida"><h2>Caiu em um golpe?</h2><p>Troque a senha gov.br, avise o seu banco e registre um boletim de ocorrência.</p></section>'
    };
  };

  telas.ajuda = function () {
    var fones = [['135', 'INSS'], ['121', 'Cadastro Único e programas sociais'], ['136', 'Disque Saúde'], ['192', 'SAMU (urgência de saúde)'], ['100', 'Disque Direitos Humanos']];
    return {
      titulo: 'Ajuda',
      html:
        '<h1>Onde pedir ajuda</h1><h2>Telefones</h2><ul class="lista">' +
        fones.map(function (f) {
          return '<li><a class="cartao" href="tel:' + f[0] + '"><span class="selo">' + window.icone('telefone') + '</span><span class="cartao-texto"><strong>Ligar ' + f[0] + '</strong><span>' + f[1] + '</span></span></a></li>';
        }).join('') + '</ul>' +
        '<h2>Atendimento presencial</h2><p>Toque para ver os lugares perto de você no mapa.</p>' +
        externo(mapa('CRAS perto de mim'), 'CRAS', 'btn btn-claro') +
        externo(mapa('posto de saúde UBS perto de mim'), 'Posto de saúde', 'btn btn-claro') +
        externo(mapa('agência do INSS perto de mim'), 'Agência do INSS', 'btn btn-claro') +
        externo(mapa('biblioteca pública perto de mim'), 'Biblioteca pública', 'btn btn-claro')
    };
  };

  telas.apoiador = function () {
    return {
      titulo: 'Modo apoiador',
      html:
        '<h1>Vou ajudar alguém</h1><p class="resumo">Ensine, não faça no lugar. A pessoa continua dona da conta.</p>' +
        '<p class="alerta">' + window.icone('alerta') + '<span><strong>Nunca</strong> peça, anote ou guarde a senha de quem você ajuda.</span></p>' +
        '<ol class="regras"><li>Peça para a própria pessoa tocar na tela.</li><li>Leia o passo em voz alta e espere.</li><li>Na hora da senha, olhe para o outro lado.</li><li>Não salve a senha no seu celular.</li><li>No fim, ajude a pessoa a sair da conta, se o celular não for dela.</li></ol>' +
        '<h2>Enviar um passo a passo</h2><p>Mande o link para a pessoa seguir no próprio celular.</p><ul class="lista">' +
        C.servicos.map(function (s) {
          return '<li><button type="button" class="cartao" data-acao="compartilhar" data-servico="' + s.id + '"><span class="selo">' + window.icone('enviar') + '</span><span class="cartao-texto"><strong>' + s.nome + '</strong><span>Compartilhar</span></span></button></li>';
        }).join('') + '</ul>'
    };
  };

  telas.sobre = function () {
    return {
      titulo: 'Sobre',
      html:
        '<h1>Sobre o Guia Cidadão</h1>' +
        '<p>Protótipo acadêmico da disciplina Prototipar Software de Apoio à Cidadania, Campina Grande (PB).</p>' +
        '<p><strong>Não é um canal do governo</strong> e não faz o serviço por você. Ele explica o caminho e leva até o canal oficial.</p>' +
        '<h2>Seus dados</h2><p>O Guia não pede senha, não tem cadastro e não envia seus dados para a equipe. O que você marca fica só neste aparelho.</p>' +
        '<button type="button" class="btn btn-claro" data-acao="apagar">Apagar meu histórico</button>' +
        '<h2>Para a equipe</h2><a class="btn btn-claro" href="#/avaliacao">Modo avaliação com usuários</a>'
    };
  };

  /* ---------- rotas ---------- */
  var primeira = true;
  var desenhar = function () {
    calar();
    var partes = location.hash.replace(/^#\/?/, '').split('/');
    var r = partes[0] || 'inicio';
    var d;
    var s = servico(partes[1]);
    var n = Number(partes[3]);
    if (r === 'servico' && s && partes[2] === 'passo' && s.passos[n - 1]) d = telas.passo(s, n);
    else if (r === 'servico' && s && partes[2] === 'pronto') d = telas.pronto(s);
    else if (r === 'servico' && s) d = telas.servico(s);
    else if (r === 'pedir' && s && s.passos[Number(partes[2]) - 1]) d = telas.pedir(s, Number(partes[2]));
    else if (r === 'avaliacao' && window.Avaliacao) d = window.Avaliacao.tela();
    else if (telas[r] && ['inicio', 'golpes', 'ajuda', 'apoiador', 'sobre'].indexOf(r) >= 0) d = telas[r]();
    else d = telas.inicio();

    tela.innerHTML = d.html;
    document.title = d.titulo + ' · Guia Cidadão';
    document.querySelectorAll('.menu a').forEach(function (a) {
      if (a.getAttribute('data-rota') === r) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    if (window.Avaliacao) window.Avaliacao.barra();
    window.scrollTo(0, 0);
    if (!primeira) {
      var h = tela.querySelector('h1');
      if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
    }
    primeira = false;
  };

  /* ---------- eventos ---------- */
  tela.addEventListener('click', function (e) {
    var b = e.target.closest('[data-acao]');
    if (!b) return;
    var acao = b.getAttribute('data-acao');
    if (acao === 'ouvir') ouvir(b);
    if (acao === 'falar') {
      var rec = new Reconhecimento();
      rec.lang = 'pt-BR';
      rec.onresult = function (ev) {
        var q = document.getElementById('q');
        if (!q) return;
        q.value = ev.results[0][0].transcript;
        q.dispatchEvent(new Event('input', { bubbles: true }));
      };
      rec.onerror = function () { anunciar('Não consegui ouvir. Tente digitar.'); };
      rec.start();
      anunciar('Pode falar');
    }
    if (acao === 'quiz') {
      var q = C.golpes.quiz[Number(b.getAttribute('data-i'))];
      var acertou = (b.getAttribute('data-r') === '1') === q.golpe;
      var alvo = document.getElementById('resposta-' + b.getAttribute('data-i'));
      alvo.className = 'resposta ' + (acertou ? 'certa' : 'errada');
      alvo.innerHTML = window.icone(acertou ? 'certo' : 'alerta') + '<span><strong>' + (acertou ? 'Isso mesmo.' : 'Atenção.') + '</strong> ' + (q.golpe ? 'É golpe. ' : 'Parece seguro. ') + q.porque + '</span>';
    }
    if (acao === 'compartilhar') {
      var s = servico(b.getAttribute('data-servico'));
      var url = location.href.split('#')[0] + '#/servico/' + s.id;
      var texto = 'Passo a passo no Guia Cidadão: ' + s.nome + '. Você mesmo digita sua senha, não me envie.';
      if (navigator.share) navigator.share({ title: 'Guia Cidadão', text: texto, url: url }).catch(function () {});
      else window.open('https://wa.me/?text=' + encodeURIComponent(texto + ' ' + url), '_blank', 'noopener');
    }
    if (acao === 'apagar') {
      try {
        Object.keys(localStorage).forEach(function (k) {
          if (k === 'gc.progresso' || k.indexOf('gc.lista.') === 0) localStorage.removeItem(k);
        });
      } catch (err) { /* nada gravado */ }
      Object.keys(memoria).forEach(function (k) { if (k === 'progresso' || k.indexOf('lista.') === 0) delete memoria[k]; });
      b.textContent = 'Histórico apagado';
      anunciar('Histórico apagado');
    }
  });

  tela.addEventListener('change', function (e) {
    var item = e.target.getAttribute('data-item');
    if (item === null) return;
    var s = servico(e.target.getAttribute('data-servico'));
    var marcados = Array.prototype.map.call(tela.querySelectorAll('[data-item]:checked'), function (i) { return Number(i.getAttribute('data-item')); });
    guardar('lista.' + s.id, marcados);
    document.getElementById('contagem').textContent = marcados.length + ' de ' + s.itens.length + ' separados';
    anunciar(marcados.length + ' de ' + s.itens.length + ' separados');
  });

  tela.addEventListener('input', function (e) {
    if (e.target.id !== 'q') return;
    var lista = buscar(e.target.value);
    document.getElementById('resultados').innerHTML = cartoes(lista);
    anunciar(lista.length ? lista.length + ' serviços na lista' : 'Nenhum serviço encontrado');
  });

  tela.addEventListener('submit', function (e) {
    if (e.target.id === 'form-busca') {
      e.preventDefault();
      var a = document.querySelector('#resultados a.cartao');
      if (a) a.focus();
      return;
    }
    if (e.target.id !== 'form-ajuda') return;
    e.preventDefault();
    var campo = document.getElementById('fone');
    var erro = document.getElementById('erro-fone');
    var d = campo.value.replace(/\D/g, '');
    var msg = '';
    if (!d) msg = 'Escreva o número do WhatsApp de quem vai ajudar, com o DDD.';
    else if (d.length < 10) msg = 'Faltam números. Escreva o DDD e o número. Exemplo: 83 98888 7777.';
    else if (d.length > 11) msg = 'Há números a mais. Escreva só o DDD e o número, sem o 55.';
    erro.hidden = !msg;
    erro.textContent = msg ? 'Erro: ' + msg : '';
    campo.setAttribute('aria-invalid', msg ? 'true' : 'false');
    if (msg) { campo.focus(); anunciar(msg); return; }
    var s = servico(e.target.getAttribute('data-servico'));
    var n = Number(e.target.getAttribute('data-passo'));
    var nome = document.getElementById('nome').value.trim();
    var link = location.href.split('#')[0] + '#/servico/' + s.id + '/passo/' + n;
    var texto = (nome ? nome + ', ' : '') + 'preciso de ajuda no passo ' + n + ' de "' + s.nome + '". Veja: ' + link + ' (não vou enviar minha senha)';
    window.open('https://wa.me/55' + d + '?text=' + encodeURIComponent(texto), '_blank', 'noopener');
    anunciar('Abrindo o WhatsApp');
  });

  document.getElementById('pular').addEventListener('click', function (e) {
    e.preventDefault();
    tela.focus();
  });

  window.App = {
    ler: ler, guardar: guardar, esc: esc, anunciar: anunciar, desenhar: desenhar,
    reiniciarParticipante: function () {
      ajustes = { escala: 1, contraste: false, devagar: false };
      guardar('ajustes', ajustes);
      aplicarAjustes();
      guardar('progresso', null);
      C.servicos.forEach(function (s) { guardar('lista.' + s.id, []); });
    },
    ajustes: function () { return ajustes; }
  };

  aplicarAjustes();
  window.addEventListener('hashchange', desenhar);
  document.addEventListener('DOMContentLoaded', desenhar);
  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
    navigator.serviceWorker.register('sw.js').catch(function () {});
  }
})();

/* Modo avaliação: roteiro de teste com usuários dentro do próprio protótipo.
   Registra código do participante (nunca o nome), tarefas, tempo e questionário SUS.
   Nada é enviado: a equipe baixa um arquivo no fim. */
(function () {
  'use strict';

  var TAREFAS = [
    { id: 'T1', texto: 'Você quer se inscrever em um programa social. Descubra quais documentos precisa levar.', meta: 'Chegar à lista de documentos do Cadastro Único.' },
    { id: 'T2', texto: 'Você quer ver quanto vai receber do INSS. Siga o passo a passo até chegar ao botão do site oficial.', meta: 'Chegar à tela final do extrato do INSS.' },
    { id: 'T3', texto: 'As letras estão pequenas. Deixe o texto maior.', meta: 'Alterar o tamanho do texto em Ajustes.' },
    { id: 'T4', texto: 'Chegou uma mensagem estranha no celular. Descubra no Guia como saber se é golpe.', meta: 'Abrir "É golpe?" e responder pelo menos uma mensagem.' }
  ];

  var SUS = [
    'Eu usaria este guia com frequência.',
    'Achei o guia complicado sem necessidade.',
    'Achei o guia fácil de usar.',
    'Eu precisaria de ajuda de outra pessoa para usar este guia.',
    'As partes do guia funcionam bem juntas.',
    'Achei muita coisa confusa ou sem padrão no guia.',
    'Acho que a maioria das pessoas aprende a usar este guia rápido.',
    'Achei o guia muito atrapalhado de usar.',
    'Eu me senti seguro(a) usando o guia.',
    'Precisei aprender muitas coisas antes de conseguir usar o guia.'
  ];

  var atual = function () { return window.App.ler('sessao', null); };
  var salvar = function (s) { window.App.guardar('sessao', s); };
  var concluidas = function () { return window.App.ler('avaliacoes', []); };

  var pontuarSUS = function (r) {
    return r.reduce(function (soma, v, i) { return soma + (i % 2 === 0 ? v - 1 : 5 - v); }, 0) * 2.5;
  };

  var opcoes = function (lista) {
    return '<option value="">Escolha</option>' + lista.map(function (o) { return '<option>' + o + '</option>'; }).join('');
  };

  var campo = function (id, rotulo, lista) {
    return '<div class="campo-grupo"><label for="' + id + '">' + rotulo + ' (obrigatório)</label><select id="' + id + '" required>' + opcoes(lista) + '</select></div>';
  };

  var telaInicio = function () {
    var feitas = concluidas();
    return '<h1>Avaliação com usuários</h1>' +
      '<p>Área da equipe. Use uma vez para cada participante, no mesmo aparelho.</p>' +
      '<form id="form-participante" novalidate>' +
      '<fieldset class="consentimento"><legend>Leia em voz alta para a pessoa</legend>' +
      '<p>Somos estudantes testando um guia de serviços públicos. <strong>Quem está sendo testado é o guia, não você.</strong> Não vamos pedir senha, CPF nem dados da sua conta. Vamos anotar sua faixa de idade, o que você fez nas tarefas, o tempo e suas opiniões, sem o seu nome. Participar é livre e você pode parar quando quiser.</p>' +
      '<label class="marca"><input type="checkbox" id="consentiu" required><span>A pessoa ouviu e concordou em participar.</span></label></fieldset>' +
      '<div class="campo-grupo"><label for="codigo">Código do participante (obrigatório)</label><input id="codigo" value="P' + (feitas.length + 1) + '" required></div>' +
      campo('idade', 'Faixa de idade', ['18 a 29', '30 a 44', '45 a 59', '60 a 74', '75 ou mais']) +
      campo('perfil', 'Perfil', ['Pessoa idosa', 'Baixa escolaridade', 'Deficiência visual', 'Deficiência auditiva', 'Deficiência motora', 'Deficiência cognitiva', 'Apoiador', 'Atendente de serviço público', 'Outro']) +
      campo('familiaridade', 'Familiaridade com o celular', ['Pouca', 'Média', 'Muita']) +
      campo('recurso', 'Recurso de acessibilidade usado', ['Nenhum', 'Letra ampliada', 'Leitor de tela', 'Teclado ou outro acionador', 'Óculos ou lupa', 'Outro']) +
      '<p class="erro" id="erro-participante" role="alert" hidden></p>' +
      '<button type="submit" class="btn btn-principal">Começar a sessão</button></form>' +
      '<h2>Sessões guardadas neste aparelho: ' + feitas.length + '</h2>' +
      (feitas.length
        ? '<ul>' + feitas.map(function (s) { return '<li>' + window.App.esc(s.codigo) + ' · ' + s.perfil + ' · SUS ' + s.susPontos + '</li>'; }).join('') + '</ul>' +
          '<button type="button" class="btn btn-principal" data-av="baixar">Baixar resultados</button>' +
          '<button type="button" class="btn btn-claro" data-av="limpar">Apagar sessões guardadas</button>'
        : '<p>Nenhuma sessão ainda.</p>');
  };

  var telaTarefa = function (s) {
    var t = TAREFAS[s.i];
    if (s.fase === 'registrar') {
      return '<h1>Registrar ' + t.id + '</h1><p>' + t.texto + '</p><p class="dica">Tempo: ' + s.tempo + ' s</p>' +
        '<form id="form-tarefa" novalidate>' +
        campo('resultado', 'Como foi', ['Conseguiu sozinho', 'Conseguiu com ajuda', 'Não conseguiu']) +
        '<div class="campo-grupo"><label for="erros">Toques errados ou voltas</label><input id="erros" type="number" min="0" value="0" inputmode="numeric"></div>' +
        '<div class="campo-grupo"><label for="obs">O que a pessoa disse ou onde travou</label><textarea id="obs" rows="3"></textarea></div>' +
        '<p class="erro" id="erro-tarefa" role="alert" hidden></p>' +
        '<button type="submit" class="btn btn-principal">Salvar e continuar</button></form>';
    }
    return '<h1>Tarefa ' + (s.i + 1) + ' de ' + TAREFAS.length + '</h1>' +
      '<p class="texto-passo">' + t.texto + '</p>' +
      '<p class="dica">Para a equipe: ' + t.meta + '</p>' +
      '<button type="button" class="btn btn-principal" data-av="iniciar">Começar a tarefa</button>' +
      '<button type="button" class="btn btn-claro" data-av="cancelar">Cancelar a sessão</button>';
  };

  var telaSUS = function () {
    var escala = ['Discordo muito', 'Discordo', 'Mais ou menos', 'Concordo', 'Concordo muito'];
    return '<h1>O que você achou?</h1><p>Marque uma resposta em cada frase. Não há certo nem errado.</p>' +
      '<form id="form-sus" novalidate>' +
      SUS.map(function (frase, i) {
        return '<fieldset class="sus"><legend>' + (i + 1) + '. ' + frase + '</legend>' + escala.map(function (rot, v) {
          return '<label class="marca"><input type="radio" name="s' + i + '" value="' + (v + 1) + '"><span>' + rot + '</span></label>';
        }).join('') + '</fieldset>';
      }).join('') +
      '<div class="campo-grupo"><label for="dificil">O que foi mais difícil?</label><textarea id="dificil" rows="3"></textarea></div>' +
      '<div class="campo-grupo"><label for="ajudou">O que mais ajudou?</label><textarea id="ajudou" rows="3"></textarea></div>' +
      '<p class="erro" id="erro-sus" role="alert" hidden></p>' +
      '<button type="submit" class="btn btn-principal">Terminar a sessão</button></form>';
  };

  var mostrarErro = function (id, msg) {
    var e = document.getElementById(id);
    e.textContent = 'Erro: ' + msg;
    e.hidden = false;
  };
  var val = function (id) { return document.getElementById(id).value.trim(); };

  var redesenhar = function () {
    if (location.hash === '#/avaliacao') window.App.desenhar();
    else location.hash = '#/avaliacao';
  };

  var encerrarTarefa = function () {
    var s = atual();
    if (!s || s.fase !== 'rodando') return;
    s.tempo = Math.round((Date.now() - s.inicio) / 1000);
    s.fase = 'registrar';
    salvar(s);
    redesenhar();
  };

  window.Avaliacao = {
    TAREFAS: TAREFAS,
    tela: function () {
      var s = atual();
      var html = !s ? telaInicio() : s.fase === 'sus' ? telaSUS() : telaTarefa(s);
      return { titulo: 'Avaliação', html: html };
    },
    /* Barra que acompanha a pessoa enquanto ela faz a tarefa. */
    barra: function () {
      var barra = document.getElementById('barra-tarefa');
      var s = atual();
      var ativa = s && s.fase === 'rodando';
      barra.hidden = !ativa;
      if (ativa) {
        document.getElementById('texto-tarefa').textContent = TAREFAS[s.i].id + ': ' + TAREFAS[s.i].texto;
      }
    }
  };

  document.getElementById('fim-tarefa').addEventListener('click', encerrarTarefa);

  var tela = document.getElementById('tela');
  tela.addEventListener('click', function (e) {
    var b = e.target.closest('[data-av]');
    if (!b) return;
    var acao = b.getAttribute('data-av');
    var s = atual();
    if (acao === 'iniciar') {
      s.fase = 'rodando';
      s.inicio = Date.now();
      salvar(s);
      location.hash = '#/';
    }
    if (acao === 'cancelar' && window.confirm('Cancelar esta sessão? O que foi anotado nela será perdido.')) {
      salvar(null);
      window.App.desenhar();
    }
    if (acao === 'baixar') {
      var blob = new Blob([JSON.stringify({ projeto: 'Guia Cidadão', tarefas: TAREFAS, sessoes: concluidas() }, null, 2)], { type: 'application/json' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'avaliacao-guia-cidadao-' + new Date().toISOString().slice(0, 10) + '.json';
      document.body.appendChild(a);
      a.click();
      a.remove();
    }
    if (acao === 'limpar' && window.confirm('Apagar todas as sessões guardadas neste aparelho? Baixe os resultados antes.')) {
      window.App.guardar('avaliacoes', []);
      window.App.desenhar();
    }
  });

  tela.addEventListener('submit', function (e) {
    var id = e.target.id;
    if (id === 'form-participante') {
      e.preventDefault();
      if (!document.getElementById('consentiu').checked) return mostrarErro('erro-participante', 'leia o texto e marque que a pessoa concordou.');
      var faltam = ['codigo', 'idade', 'perfil', 'familiaridade', 'recurso'].filter(function (c) { return !val(c); });
      if (faltam.length) { document.getElementById(faltam[0]).focus(); return mostrarErro('erro-participante', 'preencha todos os campos obrigatórios.'); }
      var nova = {
        codigo: val('codigo'), idade: val('idade'), perfil: val('perfil'), familiaridade: val('familiaridade'), recurso: val('recurso'),
        data: new Date().toISOString().slice(0, 10), aparelho: window.innerWidth + 'x' + window.innerHeight,
        i: 0, fase: 'pronta', tarefas: []
      };
      window.App.reiniciarParticipante();
      salvar(nova);
      window.App.desenhar();
    }
    if (id === 'form-tarefa') {
      e.preventDefault();
      if (!val('resultado')) return mostrarErro('erro-tarefa', 'escolha como foi a tarefa.');
      var s = atual();
      s.tarefas.push({ id: TAREFAS[s.i].id, resultado: val('resultado'), segundos: s.tempo, erros: Number(val('erros')) || 0, obs: val('obs') });
      s.i += 1;
      s.fase = s.i < TAREFAS.length ? 'pronta' : 'sus';
      salvar(s);
      window.App.desenhar();
    }
    if (id === 'form-sus') {
      e.preventDefault();
      var r = SUS.map(function (_, i) {
        var m = document.querySelector('input[name=s' + i + ']:checked');
        return m ? Number(m.value) : null;
      });
      var falta = r.indexOf(null);
      if (falta >= 0) {
        document.querySelector('input[name=s' + falta + ']').focus();
        return mostrarErro('erro-sus', 'falta responder a frase ' + (falta + 1) + '.');
      }
      var fim = atual();
      var registro = {
        codigo: fim.codigo, idade: fim.idade, perfil: fim.perfil, familiaridade: fim.familiaridade, recurso: fim.recurso,
        data: fim.data, aparelho: fim.aparelho, tamanhoTexto: window.App.ajustes().escala, tarefas: fim.tarefas,
        sus: r, susPontos: pontuarSUS(r), maisDificil: val('dificil'), maisAjudou: val('ajudou')
      };
      window.App.guardar('avaliacoes', concluidas().concat([registro]));
      salvar(null);
      window.App.anunciar('Sessão salva');
      window.App.desenhar();
    }
  });
})();

/* Ícones e ilustrações desenhados em SVG (sem imagens externas: leve e offline). */
(function () {
  var I = {
    casa: '<path d="M3 11l9-8 9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/>',
    ajustes: '<path d="M3 18l5-12 5 12M4.7 14h6.6"/><path d="M15 18l3-7 3 7M16 15.7h4"/>',
    escudo: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.500-1-8-4-8-9V6z"/><path d="M8.5 12l2.5 2.500 4.500-5"/>',
    ajuda: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.500a2.500 2.500 0 114 2c-1 .700-1.500 1.200-1.500 2.500"/><path d="M12 17.500h.010"/>',
    voltar: '<path d="M19 12H5M11 5l-7 7 7 7"/>',
    avancar: '<path d="M5 12h14M13 5l7 7-7 7"/>',
    som: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.500 8.500a5 5 0 010 7M19 6a8.500 8.500 0 010 12"/>',
    parar: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
    microfone: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3M8 21h8"/>',
    lupa: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/>',
    telefone: '<path d="M5 3h4l2 5-2.500 1.500a11 11 0 006 6L16 13l5 2v4a2 2 0 01-2 2C10.700 21 3 13.300 3 5a2 2 0 012-2z"/>',
    mapa: '<path d="M12 21s-7-6.200-7-11.500a7 7 0 0114 0C19 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>',
    pessoas: '<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20a6.500 6.500 0 0113 0"/><path d="M16 5a3.500 3.500 0 010 6.500M18 14.500a6.500 6.500 0 013.500 5.500"/>',
    externo: '<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1h5"/>',
    certo: '<path d="M5 12.500l4.500 4.500L19 7.500"/>',
    alerta: '<path d="M12 4l9 16H3z"/><path d="M12 10v4M12 17h.010"/>',
    enviar: '<path d="M21 3L3 10.500l7 2.500 2.500 7z"/><path d="M10 13l11-10"/>',
    dinheiro: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M6.500 9.500h.010M17.500 14.500h.010"/>',
    familia: '<circle cx="8" cy="7" r="3"/><circle cx="17" cy="9" r="2.500"/><path d="M2.500 20a5.500 5.500 0 0111 0M13.500 20a4.200 4.200 0 018 0"/>',
    documento: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.500" cy="11" r="2"/><path d="M5.500 16a3 3 0 016 0M14 10h4M14 14h4"/>',
    saude: '<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z"/>'
  };

  window.icone = function (nome) {
    return '<svg class="icone" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + (I[nome] || '') + '</svg>';
  };

  /* Ilustrações: cada uma tem descrição em texto (RF/WCAG 1.1.1). */
  var folha = function (x, y, g) {
    return '<g transform="translate(' + x + ' ' + y + ') rotate(' + g + ')"><rect class="papel" width="70" height="92" rx="8"/><path class="traco" d="M14 22h42M14 38h42M14 54h28"/></g>';
  };
  var fone = '<rect class="papel" x="112" y="14" width="96" height="152" rx="16"/><path class="traco" d="M146 28h28"/><circle class="cheio" cx="160" cy="150" r="5"/>';
  var F = {
    documentos: ['Documentos separados, um sobre o outro', folha(86, 44, -10) + folha(128, 32, 0) + folha(172, 38, 10) + '<circle class="destaque" cx="238" cy="130" r="26"/><path class="claro" d="M226 130l9 9 16-18"/>'],
    celular: ['Celular com o aplicativo aberto', fone + '<rect class="destaque" x="130" y="48" width="60" height="44" rx="10"/><path class="claro" d="M144 70h32M160 56v28"/><path class="traco" d="M132 112h56M142 126h36"/>'],
    senha: ['Tela de celular pedindo CPF e senha, com um cadeado', fone + '<rect class="campo" x="126" y="52" width="68" height="18" rx="5"/><rect class="campo" x="126" y="80" width="68" height="18" rx="5"/><path class="traco" d="M134 89h.01M146 89h.01M158 89h.01M170 89h.01"/><rect class="destaque" x="222" y="94" width="48" height="40" rx="8"/><path class="traco" d="M232 94V82a14 14 0 0128 0v12"/>'],
    busca: ['Lupa procurando o serviço na tela', fone + '<rect class="campo" x="124" y="48" width="72" height="20" rx="10"/><path class="traco" d="M132 90h56M132 108h40"/><circle class="aro" cx="224" cy="102" r="30"/><path class="aro" d="M246 124l24 24"/>'],
    baixar: ['Documento sendo guardado no celular', folha(125, 18, 0) + '<circle class="destaque" cx="218" cy="112" r="32"/><path class="claro" d="M218 96v28M206 114l12 12 12-12M204 134h28"/>'],
    predio: ['Prédio de atendimento público com a porta aberta', '<path class="papel" d="M90 166V70l70-46 70 46v96z"/><rect class="destaque" x="142" y="112" width="36" height="54" rx="4"/><path class="traco" d="M112 90h24M184 90h24M112 118h14M194 118h14M150 62h20M160 52v20M56 166h208"/>'],
    balcao: ['Duas pessoas conversando no balcão de atendimento', '<circle class="papel" cx="102" cy="64" r="24"/><path class="papel" d="M62 138a40 40 0 0180 0z"/><circle class="destaque" cx="222" cy="64" r="24"/><path class="destaque" d="M182 138a40 40 0 0180 0z"/><path class="traco" d="M40 140h240M60 140v28M260 140v28"/>'],
    familia: ['Uma família: dois adultos e uma criança', '<circle class="destaque" cx="104" cy="58" r="22"/><path class="destaque" d="M68 166v-40a36 36 0 0172 0v40z"/><circle class="papel" cx="216" cy="58" r="22"/><path class="papel" d="M180 166v-40a36 36 0 0172 0v40z"/><circle class="papel" cx="160" cy="104" r="16"/><path class="papel" d="M136 166v-18a24 24 0 0148 0v18z"/>'],
    agenda: ['Calendário com um dia marcado', '<rect class="papel" x="80" y="32" width="160" height="134" rx="14"/><path class="traco" d="M80 68h160M118 20v26M202 20v26M108 94h20M150 94h20M192 94h20M108 128h20M192 128h20"/><circle class="destaque" cx="160" cy="128" r="20"/><path class="claro" d="M151 128l7 7 12-14"/>'],
    telefone: ['Pessoa ligando para o atendimento', '<path class="destaque" d="M104 34h30l14 36-19 12a82 82 0 0049 49l12-19 36 14v30a14 14 0 01-14 14c-62 0-122-60-122-122a14 14 0 0114-14z"/><path class="aro" d="M180 50a42 42 0 0138 38M182 24a68 68 0 0162 62"/>']
  };

  window.figura = function (nome) {
    var f = F[nome];
    if (!f) return '';
    return '<svg class="ilustracao" viewBox="0 0 320 180" role="img" aria-label="' + f[0] + '">' + f[1] + '</svg>';
  };
})();

/* Conteúdo do Guia Cidadão.
   Regra do projeto (RNF06): todo serviço tem fonte e data de conferência. */
window.CONTEUDO = {
  conferidoEm: '10/12/2026',

  servicos: [
    {
      id: 'inss',
      situacao: 'Quero ver meu pagamento do INSS',
      nome: 'Extrato de pagamento do INSS',
      icone: 'dinheiro',
      busca: 'inss beneficio aposentadoria pensao pagamento extrato dinheiro salario aposentado',
      resumo: 'É o comprovante que mostra quanto você recebe, em que dia e em qual banco.',
      custo: 'De graça',
      onde: 'Pelo celular ou computador',
      tempo: 'O documento sai na hora',
      itens: [
        'Seu CPF',
        'Sua senha da conta gov.br',
        'Um documento com foto (identidade, CNH ou carteira de trabalho)'
      ],
      passos: [
        {
          titulo: 'Separe o CPF e a senha',
          texto: 'Deixe seu CPF por perto. Você também vai precisar da sua senha gov.br.',
          detalhe: 'Só você digita a senha. Ninguém precisa saber qual é.',
          figura: 'documentos',
          termo: 'govbr'
        },
        {
          titulo: 'Abra o Meu INSS',
          texto: 'Abra o aplicativo Meu INSS no celular. Se não tiver o aplicativo, entre no endereço gov.br/meuinss.',
          detalhe: 'O endereço certo sempre tem gov.br.',
          figura: 'celular',
          termo: 'meuinss'
        },
        {
          titulo: 'Entre com CPF e senha',
          texto: 'Toque em entrar. Digite o seu CPF e depois a sua senha.',
          detalhe: 'Esqueceu a senha? A própria tela oferece criar outra. Se não conseguir, ligue 135.',
          figura: 'senha',
          termo: 'nivel'
        },
        {
          titulo: 'Procure o extrato',
          texto: 'No campo "Do que você precisa?", escreva: Extrato de pagamento. Depois toque nesse serviço.',
          detalhe: 'Não precisa escrever certinho. Comece a digitar e a opção aparece.',
          figura: 'busca'
        },
        {
          titulo: 'Guarde o documento',
          texto: 'Siga o que a tela pedir. Quando o extrato aparecer, baixe e guarde no celular.',
          detalhe: 'O extrato tem seus dados. Envie só para quem você confia.',
          figura: 'baixar'
        }
      ],
      oficial: { rotulo: 'Abrir o Meu INSS', url: 'https://www.gov.br/meuinss', endereco: 'gov.br/meuinss' },
      pronto: 'Deu certo quando o extrato aparece na tela com o seu nome e o valor.',
      depois: 'Confira o valor e o banco. Se algo estiver estranho, ligue 135.',
      telefone: { numero: '135', rotulo: 'Central do INSS', horario: 'Segunda a sábado, das 7h às 22h (horário de Brasília)' },
      mapa: 'agência do INSS',
      fonte: { nome: 'gov.br — Emitir Extrato de Pagamento de Benefício do INSS', url: 'https://www.gov.br/pt-br/servicos/emitir-extrato-de-pagamento-de-beneficio', tipo: 'Fonte oficial' }
    },

    {
      id: 'cadunico',
      situacao: 'Preciso entrar em um programa social',
      nome: 'Cadastro Único (CadÚnico)',
      icone: 'familia',
      busca: 'cadunico cadastro unico bolsa familia programa social beneficio cras baixa renda tarifa social',
      resumo: 'É o cadastro das famílias de baixa renda. Muitos programas sociais pedem esse cadastro.',
      custo: 'De graça',
      onde: 'No CRAS ou posto de cadastro da sua cidade',
      tempo: 'A entrevista leva cerca de 1 hora',
      itens: [
        'CPF (ou título de eleitor) de quem vai fazer o cadastro',
        'Documento com foto de quem vai fazer o cadastro',
        'Comprovante de endereço (ou uma declaração assinada)',
        'Um documento de cada pessoa da casa (CPF, certidão, identidade, título ou carteira de trabalho)'
      ],
      passos: [
        {
          titulo: 'Veja quem vai ao atendimento',
          texto: 'Vai uma pessoa da casa, com 16 anos ou mais. De preferência, uma mulher. Os outros não precisam ir.',
          detalhe: 'Em geral, o cadastro é para famílias com renda de até meio salário mínimo por pessoa.',
          figura: 'familia',
          termo: 'rf'
        },
        {
          titulo: 'Junte os documentos',
          texto: 'Separe os seus documentos e um documento de cada pessoa que mora com você.',
          detalhe: 'Marque a lista antes de sair de casa.',
          figura: 'documentos'
        },
        {
          titulo: 'Ache o CRAS',
          texto: 'Procure o CRAS mais perto da sua casa.',
          detalhe: 'Em algumas cidades há outros postos de cadastro. Pergunte no CRAS.',
          figura: 'predio',
          termo: 'cras'
        },
        {
          titulo: 'Faça a entrevista',
          texto: 'No atendimento, responda as perguntas sobre sua casa, sua família e sua renda.',
          detalhe: 'Diga a verdade. Se não entender uma pergunta, peça para repetir.',
          figura: 'balcao'
        },
        {
          titulo: 'Mantenha o cadastro em dia',
          texto: 'Volte para atualizar a cada 2 anos, ou antes, se algo mudar na família.',
          detalhe: 'Mudou de casa, nasceu alguém ou a renda mudou? Atualize.',
          figura: 'agenda'
        }
      ],
      oficial: { rotulo: 'Ver a página oficial', url: 'https://www.gov.br/pt-br/servicos/inscrever-se-no-cadastro-unico-para-programas-sociais-do-governo-federal', endereco: 'gov.br' },
      pronto: 'Deu certo quando o atendimento termina e seus dados são registrados. Peça um comprovante.',
      depois: 'O cadastro não libera um benefício sozinho. Cada programa tem suas regras.',
      telefone: { numero: '121', rotulo: 'Ministério do Desenvolvimento Social', horario: 'Ligação de graça' },
      mapa: 'CRAS',
      fonte: { nome: 'gov.br — Inscrever-se no Cadastro Único', url: 'https://www.gov.br/pt-br/servicos/inscrever-se-no-cadastro-unico-para-programas-sociais-do-governo-federal', tipo: 'Fonte oficial' }
    },

    {
      id: 'identidade',
      situacao: 'Preciso tirar a identidade nova',
      nome: 'Carteira de Identidade Nacional (Paraíba)',
      icone: 'documento',
      busca: 'identidade rg cin documento carteira agendar casa da cidadania',
      resumo: 'É a identidade nova, que usa o número do CPF. A primeira é de graça.',
      custo: 'A primeira via é de graça',
      onde: 'Casa da Cidadania, com horário marcado',
      tempo: 'Marque antes de ir',
      itens: [
        'Certidão de nascimento ou de casamento (original ou cópia autenticada)',
        'Comprovante de residência',
        'CPF regular na Receita Federal',
        'Identidade antiga, se você tiver'
      ],
      passos: [
        {
          titulo: 'Separe os documentos',
          texto: 'Pegue a certidão, o comprovante de residência, o CPF e a identidade antiga.',
          detalhe: 'A identidade antiga ainda vale até 28/02/2032. Não precisa correr.',
          figura: 'documentos',
          termo: 'autenticada'
        },
        {
          titulo: 'Abra o Portal Paraíba Digital',
          texto: 'Entre em paraibadigital.pb.gov.br e procure: Carteira de Identidade Nacional.',
          detalhe: 'No Citymix existe o Balcão Paraíba Digital, que ajuda de graça a marcar.',
          figura: 'celular'
        },
        {
          titulo: 'Escolha o lugar e o horário',
          texto: 'Escolha a Casa da Cidadania, o dia e a hora.',
          detalhe: 'As vagas abrem de segunda a sexta, a partir das 9h, para o próximo dia útil.',
          figura: 'agenda'
        },
        {
          titulo: 'Vá no dia marcado',
          texto: 'Em Campina Grande: Casa da Cidadania do Citymix, Av. Presidente Getúlio Vargas, 575, Centro. Leve os originais.',
          detalhe: 'Chegue um pouco antes do horário.',
          figura: 'predio'
        }
      ],
      oficial: { rotulo: 'Abrir o Paraíba Digital', url: 'https://paraibadigital.pb.gov.br', endereco: 'paraibadigital.pb.gov.br' },
      pronto: 'Deu certo quando você tem o dia e a hora marcados. Anote ou tire uma foto da tela.',
      depois: 'No atendimento, pergunte quando e onde pegar a identidade pronta.',
      telefone: null,
      mapa: 'Casa da Cidadania Campina Grande',
      fonte: { nome: 'Paraíba Business, reportagem de 28/10/2026', url: 'https://paraibabusiness.com.br/carteira-de-identidade-cin-em-joao-pessoa-e-campina-grande-onde-tirar-como-agendar-e-documentos/', tipo: 'Fonte jornalística: confirme no portal oficial' }
    },

    {
      id: 'posto',
      situacao: 'Quero marcar consulta no posto',
      nome: 'Consulta no posto de saúde (UBS)',
      icone: 'saude',
      busca: 'consulta posto saude ubs medico sus cartao sus enfermeiro vacina agendar',
      resumo: 'A UBS é o posto de saúde do bairro. É por ela que começa o atendimento no SUS.',
      custo: 'De graça',
      onde: 'No posto do seu bairro',
      tempo: 'Cada posto tem seus dias de marcação',
      itens: [
        'Cartão SUS ou CPF',
        'Documento com foto',
        'Comprovante de residência'
      ],
      passos: [
        {
          titulo: 'Descubra qual é o seu posto',
          texto: 'O seu posto é o que atende a rua onde você mora. Pergunte a um vizinho ou a um agente de saúde.',
          detalhe: 'Urgência não é no posto: em caso grave, ligue 192 (SAMU).',
          figura: 'predio',
          termo: 'ubs'
        },
        {
          titulo: 'Separe os documentos',
          texto: 'Leve o Cartão SUS ou CPF, um documento com foto e um comprovante de residência.',
          detalhe: 'Leve também receitas e exames antigos, se tiver.',
          figura: 'documentos'
        },
        {
          titulo: 'Pergunte como marcar',
          texto: 'Ligue ou vá ao posto e pergunte: "Em que dia e hora se marca consulta?"',
          detalhe: 'Cada posto marca de um jeito. Esta é uma orientação geral.',
          figura: 'telefone'
        },
        {
          titulo: 'Anote a data',
          texto: 'Anote o dia, a hora e o nome de quem vai atender.',
          detalhe: 'Se não puder ir, avise o posto. Sua vaga passa para outra pessoa.',
          figura: 'agenda'
        }
      ],
      oficial: { rotulo: 'Conhecer o Meu SUS Digital', url: 'https://meususdigital.saude.gov.br', endereco: 'meususdigital.saude.gov.br' },
      pronto: 'Deu certo quando você tem a data da consulta anotada.',
      depois: 'No dia, chegue cedo e leve os documentos de novo.',
      telefone: { numero: '136', rotulo: 'Disque Saúde', horario: 'Ligação de graça' },
      mapa: 'UBS posto de saúde',
      fonte: { nome: 'Orientação geral elaborada pela equipe', url: null, tipo: 'Confirme no seu posto' }
    }
  ],

  termos: {
    govbr: { nome: 'conta gov.br', texto: 'É um cadastro único para entrar nos serviços do governo pela internet. Usa o CPF e uma senha que você cria.' },
    meuinss: { nome: 'Meu INSS', texto: 'É o aplicativo e o site oficial do INSS. Nele se veem benefícios, pagamentos e pedidos.' },
    nivel: { nome: 'nível da conta (bronze, prata, ouro)', texto: 'Mostra o quanto o governo confirmou que a conta é sua. Para o extrato, bronze já serve.' },
    rf: { nome: 'responsável familiar', texto: 'É a pessoa da casa que responde pelo cadastro da família.' },
    cras: { nome: 'CRAS', texto: 'Centro de Referência de Assistência Social. É onde a família recebe orientação e faz o cadastro.' },
    autenticada: { nome: 'cópia autenticada', texto: 'Cópia que um cartório carimbou, confirmando que é igual ao documento original.' },
    ubs: { nome: 'UBS', texto: 'Unidade Básica de Saúde. É o posto de saúde.' }
  },

  golpes: {
    regras: [
      'Nunca diga sua senha nem o código que chega por SMS. Nem para quem diz ser do governo.',
      'Os serviços deste guia são de graça. Pedido de Pix para "liberar" benefício é golpe.',
      'Endereço oficial termina em gov.br. Desconfie de nomes parecidos.',
      'Pressa é sinal de golpe: "hoje", "agora", "vai bloquear".',
      'Recebeu um link? Não toque. Abra você mesmo o aplicativo oficial.'
    ],
    quiz: [
      {
        mensagem: 'INSS: seu benefício será BLOQUEADO hoje! Acesse inss-recadastro.net e informe sua senha.',
        golpe: true,
        porque: 'Tem pressa, ameaça, pede senha e o endereço não termina em gov.br.'
      },
      {
        mensagem: 'Seu valor está liberado. Para receber, envie uma taxa de R$ 49 por Pix.',
        golpe: true,
        porque: 'Cobrança para liberar dinheiro é golpe.'
      },
      {
        mensagem: 'Lembrete da sua neta: vó, para ver o extrato, abra o aplicativo Meu INSS que já está no seu celular.',
        golpe: false,
        porque: 'Não pede senha, não pede dinheiro e não manda link. Mesmo assim, só você digita a senha.'
      }
    ]
  }
};

"""Gera Guia_Cidadao_Fase2.pdf.

    python gerar_documento.py

Lê, quando existirem:
  ../testes/resultado-verificacao.json   (verificação técnica)
  ../capturas/*.png                      (telas do protótipo)
  ../validacao/*.json                    (sessões baixadas do Modo avaliação)
Sem sessões na pasta validacao, a seção de resultados sai marcada como pendente.
"""
import glob
import json
import os
import statistics
import sys

from reportlab.graphics.shapes import Circle, Drawing, Line, Rect, String
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import cm
from reportlab.platypus import (CondPageBreak, Image, KeepTogether, PageBreak, Paragraph,
                                SimpleDocTemplate, Spacer, Table, TableStyle)

AQUI = os.path.dirname(os.path.abspath(__file__))
FASE2 = os.path.dirname(AQUI)
SAIDA = os.path.join(FASE2, "Guia_Cidadao_Fase2.pdf")
LINK_DO_PROTOTIPO = "https://guia-cidadao-unifacisa.vercel.app/"

MARINHO = colors.HexColor("#17375E")
VERDE = colors.HexColor("#23807C")
CLARO = colors.HexColor("#E9F0F2")
LINHA = colors.HexColor("#D5DEE4")
CINZA = colors.HexColor("#555F6B")

base = dict(fontName="Helvetica", fontSize=10, leading=14, textColor=colors.HexColor("#222222"))
P = ParagraphStyle("p", **base, spaceAfter=7)
H1 = ParagraphStyle("h1", fontName="Helvetica-Bold", fontSize=17, leading=21, textColor=MARINHO, spaceBefore=6, spaceAfter=10)
H2 = ParagraphStyle("h2", fontName="Helvetica-Bold", fontSize=12.5, leading=16, textColor=VERDE, spaceBefore=8, spaceAfter=6)
CEL = ParagraphStyle("cel", fontName="Helvetica", fontSize=8.6, leading=11.2)
CAB = ParagraphStyle("cab", parent=CEL, fontName="Helvetica-Bold", textColor=colors.white)
LEG = ParagraphStyle("leg", fontName="Helvetica-Oblique", fontSize=8.5, leading=11, textColor=CINZA, alignment=TA_CENTER)
ITEM = ParagraphStyle("item", parent=P, leftIndent=12, bulletIndent=2, spaceAfter=3)
NOTA = ParagraphStyle("nota", parent=P, fontSize=9, leading=12.5, backColor=colors.HexColor("#FFF3D6"),
                      borderColor=colors.HexColor("#F2B441"), borderWidth=1, borderPadding=7, spaceBefore=8, spaceAfter=14)

LARGURA = A4[0] - 4 * cm


def p(texto, estilo=P):
    return Paragraph(texto, estilo)


def lista(*itens):
    return [Paragraph(t, ITEM, bulletText="•") for t in itens]


def tabela(linhas, larguras, cabecalho=True):
    dados = [[Paragraph(str(c), CAB if cabecalho and i == 0 else CEL) for c in linha] for i, linha in enumerate(linhas)]
    t = Table(dados, colWidths=[l * LARGURA for l in larguras], repeatRows=1 if cabecalho else 0)
    estilo = [("VALIGN", (0, 0), (-1, -1), "TOP"), ("GRID", (0, 0), (-1, -1), 0.5, LINHA),
              ("TOPPADDING", (0, 0), (-1, -1), 4), ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
              ("ROWBACKGROUNDS", (0, 1 if cabecalho else 0), (-1, -1), [colors.white, CLARO])]
    if cabecalho:
        estilo.append(("BACKGROUND", (0, 0), (-1, 0), MARINHO))
    t.setStyle(TableStyle(estilo))
    return t


def telas(*itens, largura=4.9 * cm):
    """Linha de capturas com legenda. itens = (arquivo, legenda)."""
    celulas, legendas = [], []
    for arquivo, legenda in itens:
        caminho = os.path.join(FASE2, "capturas", arquivo + ".png")
        if not os.path.exists(caminho):
            sys.exit("Falta a captura " + caminho + " — rode testes/verificar.py antes.")
        img = Image(caminho)
        proporcao = img.imageHeight / img.imageWidth
        altura = min(largura * proporcao, 13.5 * cm)
        img.drawWidth, img.drawHeight = altura / proporcao, altura
        moldura = Table([[img]], style=[("BOX", (0, 0), (-1, -1), 0.8, CINZA), ("LEFTPADDING", (0, 0), (-1, -1), 0),
                                        ("RIGHTPADDING", (0, 0), (-1, -1), 0), ("TOPPADDING", (0, 0), (-1, -1), 0),
                                        ("BOTTOMPADDING", (0, 0), (-1, -1), 0)], colWidths=[img.drawWidth])
        celulas.append(moldura)
        legendas.append(p(legenda, LEG))
    t = Table([celulas, legendas], colWidths=[LARGURA / len(itens)] * len(itens))
    t.setStyle(TableStyle([("ALIGN", (0, 0), (-1, -1), "CENTER"), ("VALIGN", (0, 0), (-1, -1), "TOP")]))
    return KeepTogether([t, Spacer(1, 8)])


def esboco(titulo, blocos):
    """Wireframe de baixa fidelidade. blocos = (tipo, altura, rótulo)."""
    w, h = 108, 190
    d = Drawing(w, h + 14)
    d.add(Rect(0, 14, w, h, rx=9, ry=9, fillColor=colors.white, strokeColor=CINZA, strokeWidth=1.2))
    y = 14 + h - 6
    for tipo, alt, rotulo in blocos:
        y -= alt
        if tipo == "barra":
            d.add(Rect(6, y, w - 12, alt - 4, fillColor=colors.HexColor("#C9CED4"), strokeColor=None))
        elif tipo == "figura":
            d.add(Rect(8, y, w - 16, alt - 4, fillColor=None, strokeColor=CINZA))
            d.add(Line(8, y, w - 8, y + alt - 4, strokeColor=LINHA))
            d.add(Line(8, y + alt - 4, w - 8, y, strokeColor=LINHA))
        elif tipo == "texto":
            for i in range(int((alt - 4) // 7)):
                d.add(Line(10, y + alt - 9 - i * 7, w - 10 - (i % 3) * 14, y + alt - 9 - i * 7, strokeColor=colors.HexColor("#AAB1BA"), strokeWidth=2.5))
        elif tipo == "cartao":
            d.add(Rect(8, y, w - 16, alt - 4, rx=4, ry=4, fillColor=None, strokeColor=CINZA))
            d.add(Circle(19, y + (alt - 4) / 2, 6, fillColor=colors.HexColor("#C9CED4"), strokeColor=None))
        elif tipo == "botao":
            d.add(Rect(8, y, w - 16, alt - 4, rx=5, ry=5, fillColor=colors.HexColor("#8D96A0"), strokeColor=None))
        if rotulo:
            if tipo == "cartao":
                d.add(String(30, y + (alt - 4) / 2 - 2.5, rotulo, fontName="Helvetica", fontSize=6.5, fillColor=colors.black))
            else:
                cor = colors.white if tipo == "botao" else colors.black
                d.add(String(w / 2, y + (alt - 4) / 2 - 2.5, rotulo, fontName="Helvetica", fontSize=6.5, fillColor=cor, textAnchor="middle"))
    d.add(String(w / 2, 3, titulo, fontName="Helvetica-Bold", fontSize=7.5, fillColor=MARINHO, textAnchor="middle"))
    return d


def carregar_sessoes():
    sessoes = {}
    for arquivo in sorted(glob.glob(os.path.join(FASE2, "validacao", "*.json"))):
        with open(arquivo, encoding="utf-8") as f:
            for s in json.load(f).get("sessoes", []):
                sessoes[(s["codigo"], s["data"], s["idade"], s["perfil"])] = s
    return list(sessoes.values())


TAREFAS = [
    ["T1", "Descobrir os documentos para se inscrever no Cadastro Único.", "RF01, RF04"],
    ["T2", "Seguir o passo a passo do extrato do INSS até o botão do site oficial.", "RF02, RF08"],
    ["T3", "Deixar o texto maior.", "RNF05, RS03"],
    ["T4", "Descobrir no Guia como saber se uma mensagem é golpe.", "RF05"],
]


def achados_simulados():
    linhas = []
    for arquivo in sorted(glob.glob(os.path.join(FASE2, "validacao", "*.json"))):
        with open(arquivo, encoding="utf-8") as f:
            linhas += json.load(f).get("achados", [])
    return linhas


def escapar(t):
    return str(t).replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")


def resultados(sessoes):
    reais = [s for s in sessoes if not s.get("simulado")]
    simuladas = [s for s in sessoes if s.get("simulado")]
    saida = bloco_resultados(reais) if reais or not simuladas else []
    if simuladas:
        saida += [p("Simulação com perfis fictícios", H2),
                  p("Conforme orientação do professor, o instrumento foi demonstrado com sessões simuladas, sem participantes reais.")]
        saida += bloco_resultados(simuladas, simulado=True)
    return saida


def bloco_resultados(sessoes, simulado=False):
    if not sessoes:
        vazio = [["Participante", "Perfil / idade", "T1", "T2", "T3", "T4", "SUS"]] + [["P%d" % i, "", "", "", "", "", ""] for i in range(1, 6)]
        return [
            p("<b>Situação nesta versão: os testes com pessoas reais ainda não foram aplicados.</b> Nenhum resultado é apresentado "
              "como obtido de participantes. O instrumento está pronto no protótipo (endereço do protótipo seguido de #/avaliacao; na tela inicial, Saiba mais, no fim da página) e, em papel, no Apêndice A. "
              "Depois das sessões, os arquivos baixados vão para a pasta <i>validacao</i> e este documento é gerado de novo, "
              "preenchendo automaticamente esta seção.", NOTA),
            tabela(vazio, [0.15, 0.31, 0.09, 0.09, 0.09, 0.09, 0.18]),
        ]
    curto = {"Conseguiu sozinho": "Sozinho", "Conseguiu com ajuda": "Com ajuda", "Não conseguiu": "Não"}
    linhas = [["Participante", "Perfil fictício / idade" if simulado else "Perfil / idade", "T1", "T2", "T3", "T4", "SUS"]]
    for s in sessoes:
        t = {x["id"]: "%s<br/>%d s" % (curto.get(x["resultado"], x["resultado"]), x["segundos"]) for x in s["tarefas"]}
        linhas.append([escapar(s["codigo"]), escapar("%s, %s" % (s["perfil"], s["idade"]))]
                      + [t.get(i, "-") for i, _, _ in TAREFAS] + ["%.1f" % s["susPontos"]])
    resumo = [["Tarefa", "Sem ajuda", "Com ajuda", "Não concluiu", "Tempo mediano", "Erros (média)"]]
    for tid, _, _ in TAREFAS:
        r = [x for s in sessoes for x in s["tarefas"] if x["id"] == tid]
        if not r:
            continue
        n = lambda v: "%d de %d" % (sum(x["resultado"] == v for x in r), len(r))
        resumo.append([tid, n("Conseguiu sozinho"), n("Conseguiu com ajuda"), n("Não conseguiu"),
                       "%.0f s" % statistics.median(x["segundos"] for x in r), "%.1f" % statistics.mean(x["erros"] for x in r)])
    todas = [x for s in sessoes for x in s["tarefas"]]
    taxa = 100 * sum(x["resultado"] == "Conseguiu sozinho" for x in todas) / len(todas)
    sus = statistics.mean(s["susPontos"] for s in sessoes)
    obs = []
    for s in sessoes:
        for x in s["tarefas"]:
            if x["obs"]:
                obs.append([escapar(s["codigo"]), x["id"], escapar(x["obs"])])
        for chave, rotulo in (("maisDificil", "Mais difícil"), ("maisAjudou", "Mais ajudou")):
            if s.get(chave):
                obs.append([escapar(s["codigo"]), rotulo, escapar(s[chave])])
    saida = [
        p(("Perfis simulados: <b>%d</b>." if simulado else "Participantes: <b>%d</b>.") % len(sessoes)
          + " Conclusão sem ajuda: <b>%.0f%%</b> das tarefas (meta: 80%%). SUS médio: <b>%.1f</b> (meta: 68)." % (taxa, sus)),
        p("Os valores são ilustrativos e servem para mostrar como a análise é feita." if simulado else "A amostra é pequena: os números orientam melhorias e não representam toda a população.", P),
        tabela(linhas, [0.14, 0.26, 0.12, 0.12, 0.12, 0.12, 0.12]), Spacer(1, 8),
        tabela(resumo, [0.12, 0.17, 0.17, 0.18, 0.18, 0.18]),
    ]
    if obs:
        saida += [p("Observações simuladas" if simulado else "Observações registradas", H2), tabela([["Participante", "Onde", "Anotação"]] + obs, [0.15, 0.16, 0.69])]
    return saida


def rodape(canv, doc):
    if doc.page == 1:
        return
    canv.setStrokeColor(LINHA)
    canv.line(2 * cm, 1.6 * cm, A4[0] - 2 * cm, 1.6 * cm)
    canv.setFont("Helvetica", 8)
    canv.setFillColor(CINZA)
    canv.drawString(2 * cm, 1.2 * cm, "Prototipar Software de Apoio à Cidadania – Guia Cidadão (Fase 2)")
    canv.drawRightString(A4[0] - 2 * cm, 1.2 * cm, "Página %d" % doc.page)


def montar():
    with open(os.path.join(FASE2, "testes", "resultado-verificacao.json"), encoding="utf-8") as f:
        v = json.load(f)
    c = v["cenarios"]
    sessoes = carregar_sessoes()
    reais = [s for s in sessoes if not s.get("simulado")]
    h = []

    # ----- capa -----
    centro = ParagraphStyle("c", parent=P, alignment=TA_CENTER)
    h += [Spacer(1, 3.2 * cm),
          p("Guia Cidadão", ParagraphStyle("t", fontName="Helvetica-Bold", fontSize=28, leading=34, textColor=MARINHO, alignment=TA_CENTER)),
          p("Apoio ao acesso a serviços públicos digitais para pessoas com baixa familiaridade tecnológica e pessoas com deficiência",
            ParagraphStyle("s", parent=centro, fontSize=13, leading=18, textColor=VERDE)),
          Spacer(1, 1.2 * cm),
          p("<b>Entrega da Fase 2</b><br/>Protótipo Funcional e Validação da Solução", centro),
          Spacer(1, 1.2 * cm),
          tabela([["<b>Disciplina</b>", "224466 – Prototipar Software de Apoio à Cidadania (Noite)"],
                  ["<b>Autor(es)</b>", "Pedro Henrique de Almeida Peixoto<br/>Washingtton Lucena Bandeira Filho"],
                  ["<b>Fase</b>", "2 – Protótipo funcional, experiência do usuário, validação e impacto social"],
                  ["<b>Protótipo</b>", LINK_DO_PROTOTIPO or "Pasta Fase2/prototipo (aplicativo web que funciona no celular)"]],
                 [0.22, 0.78], cabecalho=False),
          Spacer(1, 5 * cm), p("Campina Grande – PB<br/>2026", centro), PageBreak()]

    # ----- 1. evolução -----
    h += [p("1. Evolução do projeto", H1),
          p("A Fase 1 definiu o problema: pessoas idosas, com baixa escolaridade ou com deficiência encontram barreiras para usar "
            "serviços públicos digitais e acabam dependendo de terceiros ou desistindo. Propôs o Guia Cidadão, um guia independente "
            "que explica cada serviço em linguagem simples e leva a pessoa ao canal oficial. A Fase 2 transforma essa proposta em "
            "um protótipo que funciona e prepara a validação."),
          p("1.1 Do plano da Fase 1 ao que foi feito", H2),
          tabela([["Etapa prevista", "Situação", "O que existe"],
                  ["Protótipos de baixa e alta fidelidade", "Feito", "Esboços das telas principais e protótipo funcional (seções 2 e 3)."],
                  ["Escopo mínimo (MVP)", "Feito", "4 serviços, passo a passo, voz, checklist, ajustes de leitura, golpes, ajuda e modo apoiador."],
                  ["Testes de acessibilidade", "Parcial", "Verificação técnica automatizada. Falta leitor de tela e usuários com deficiência."],
                  ["Testes de usabilidade com usuários", "Feito" if reais else ("Simulado" if sessoes else "Preparado"), "Roteiro, consentimento, tarefas e questionário dentro do protótipo (seção 6)."],
                  ["Entrevistas, observação e workshops", "Não realizado", "Continuam pendentes; as personas seguem como hipóteses."],
                  ["Refinamento", "Parcial", "Corrigidos os problemas achados na verificação técnica."]],
                 [0.32, 0.15, 0.53]),
          p("1.2 Decisões tomadas nesta fase", H2)]
    h += lista("<b>Quatro serviços</b>: extrato do INSS, Cadastro Único, Carteira de Identidade Nacional na Paraíba e consulta na UBS. "
               "São necessidades de renda, assistência, documentação e saúde, com canais diferentes (internet, presencial e telefone).",
               "<b>Entrada por situação de vida</b> (“Quero ver meu pagamento do INSS”), e não pelo nome do órgão.",
               "<b>Sem cadastro e sem servidor de dados</b>: nada pessoal sai do aparelho, o que reduz risco e custo.",
               "<b>Aplicativo web instalável (PWA)</b>, sem bibliotecas externas: %s KB no total e funciona sem internet depois da primeira visita." % str(v["pesoKB"]).replace(".", ","),
               "<b>Modo avaliação</b> embutido, para que o teste com usuários gere dados padronizados.")
    h += [p("1.3 Revisão de um dado da Fase 1", H2),
          p("A Fase 1 citou “18,6 milhões (9,1%)” de pessoas com deficiência e marcou o número para conferência. A revisão mostrou que "
            "há duas pesquisas do IBGE, que não devem ser comparadas entre si: a <b>PNAD Contínua 2022</b> estimou 18,6 milhões de "
            "pessoas de 2 anos ou mais (<b>8,9%</b>), e o <b>Censo 2022</b> apontou 14,4 milhões (<b>7,3%</b>). O par correto é 18,6 milhões "
            "e 8,9%; o projeto passa a citar o Censo 2022 como referência principal."),
          PageBreak()]

    # ----- 2. baixa fidelidade -----
    topo = ("barra", 20, "Guia Cidadão | Aa")
    menu = ("barra", 18, "Início | Golpes | Ajuda")
    esbocos = [
        esboco("Início", [topo, ("texto", 22, ""), ("botao", 16, "Procurar"), ("cartao", 24, "Meu INSS"), ("cartao", 24, "Programa social"),
                          ("cartao", 24, "Identidade"), ("cartao", 24, "Posto"), menu]),
        esboco("Serviço", [topo, ("texto", 22, ""), ("botao", 16, "Ouvir"), ("figura", 34, "custo / onde"), ("texto", 36, ""),
                           ("botao", 22, "Começar"), ("texto", 14, ""), menu]),
        esboco("Passo", [topo, ("barra", 10, ""), ("figura", 48, "ilustração"), ("texto", 36, ""), ("botao", 18, "Ouvir"),
                         ("botao", 22, "Voltar | Próximo"), ("texto", 10, ""), menu]),
        esboco("É golpe?", [topo, ("texto", 44, ""), ("figura", 40, "mensagem"), ("botao", 18, "É golpe"), ("botao", 18, "Parece seguro"),
                            ("texto", 14, ""), menu]),
    ]
    h += [p("2. Do esboço ao protótipo", H1),
          p("Os esboços de baixa fidelidade mostram a estrutura das quatro telas principais, sem cores nem textos finais: uma tarefa "
            "por tela, um botão principal e o mesmo menu em todas."),
          Table([esbocos], colWidths=[LARGURA / 4] * 4, style=[("ALIGN", (0, 0), (-1, -1), "CENTER")]),
          p("Figura 1 – Esboços de baixa fidelidade das quatro telas principais.", LEG),
          p("2.1 Identidade visual", H2),
          tabela([["Elemento", "Escolha", "Motivo"],
                  ["Azul-marinho e verde-escuro", "Cabeçalho, botões e links", "Contraste alto com branco e aparência de serviço, sem imitar o portal do governo."],
                  ["Amarelo", "Destaque e “continuar de onde parei”", "Chama atenção sem indicar erro."],
                  ["Fonte do próprio aparelho", "Texto base de 18 px", "Leitura confortável e nada para baixar."],
                  ["Ícones sempre com texto", "Menu, cartões e botões", "Reconhecer em vez de memorizar."]],
                 [0.27, 0.28, 0.45]),
          PageBreak()]

    # ----- 3. protótipo -----
    h += [p("3. Protótipo funcional", H1),
          p("O protótipo é um aplicativo web em HTML, CSS e JavaScript. Para abrir: servir a pasta <i>Fase2/prototipo</i> "
            "(por exemplo, <font face='Courier'>python -m http.server 5380 --bind 127.0.0.1</font>) e acessar "
            "<font face='Courier'>http://127.0.0.1:5380</font>. "
            + ("Versão publicada: <link href='%s' color='#23807C'>%s</link>." % (LINK_DO_PROTOTIPO, LINK_DO_PROTOTIPO) if LINK_DO_PROTOTIPO
               else "Para usar no celular, a pasta precisa ser publicada em uma hospedagem estática com HTTPS.")),
          telas(("01-inicio", "Início: busca por texto ou voz e serviços por situação de vida."),
                ("02-servico", "Serviço: custo, local, tempo, lista do que separar e fonte."),
                ("03-passo", "Passo: ilustração, texto curto, voz e termo explicado.")),
          telas(("07-fim", "Fim: como saber se deu certo e saída avisada para o canal oficial."),
                ("05-formulario-erro", "Pedir ajuda: formulário com erro que diz como corrigir."),
                ("06-golpes", "É golpe?: regras e treino com retorno imediato.")),
          telas(("11-apoiador", "Modo apoiador: ensinar sem receber a senha."),
                ("10-ajuda", "Ajuda: telefones oficiais e atendimento presencial no mapa."),
                ("09-contraste-200", "Alto contraste com texto em 200%.")),
          PageBreak()]

    # ----- 4. experiência -----
    h += [p("4. Experiência do usuário", H1),
          p("4.1 Jornada de Dona Maria (persona)", H2),
          tabela([["Momento", "Dificuldade prevista", "Resposta no protótipo"],
                  ["Chegar", "Não sabe o nome do serviço.", "Cartões escritos como a pessoa fala; busca por voz quando o navegador permite."],
                  ["Preparar", "Descobre no meio que falta um documento.", "Lista para marcar antes de começar, guardada no aparelho."],
                  ["Fazer", "Perde-se entre muitos passos.", "Um passo por tela, contador, barra de andamento e botão Voltar."],
                  ["Travar", "Entrega o celular e a senha a alguém.", "“Não consegui”: pede ajuda do passo exato, sem senha, ou liga para a central."],
                  ["Interromper", "Precisa recomeçar do zero.", "“Continuar de onde parei” na tela inicial."],
                  ["Terminar", "Não sabe se deu certo.", "Tela final com o sinal de sucesso e o próximo passo."]],
                 [0.14, 0.34, 0.52]),
          p("4.2 Jornada de José (persona apoiadora)", H2),
          tabela([["Momento", "Dificuldade prevista", "Resposta no protótipo"],
                  ["Começar a ajudar", "Acaba fazendo tudo no lugar da avó.", "Modo apoiador: ensinar sem tomar o celular, com cinco orientações."],
                  ["Senha", "Pede ou guarda a senha para agilizar.", "Aviso para nunca pedir, anotar ou guardar a senha."],
                  ["Ajudar à distância", "Explica por telefone e a pessoa se perde.", "Envia o link do serviço; o pedido de ajuda chega com o passo exato."],
                  ["Repetir depois", "Precisa explicar tudo de novo.", "O passo a passo fica disponível e é retomado no aparelho de quem usa."],
                  ["O que ainda falta", "Queria um histórico das orientações.", "Não implementado nesta fase."]],
                 [0.17, 0.33, 0.50]),
          p("4.3 Jornada de Ana (persona com deficiência visual)", H2),
          tabela([["Momento", "Dificuldade prevista", "Resposta no protótipo"],
                  ["Abrir", "Percorre muita coisa até chegar ao conteúdo.", "Link para pular ao conteúdo e um título principal por tela."],
                  ["Navegar", "Botões sem nome e ordem de leitura confusa.", "Controles com nome em texto e ordem igual à da tela."],
                  ["Mudar de tela", "Não percebe que a tela mudou.", "O foco vai para o título e as mudanças são anunciadas."],
                  ["Imagens", "Figura sem descrição.", "Ilustrações com texto alternativo; ícones decorativos ignorados."],
                  ["Preencher", "Não sabe qual campo está errado.", "Rótulo, instrução e mensagem de erro ligados ao campo."],
                  ["O que ainda falta", "Confirmar que tudo funciona com o leitor de tela.", "Não testado com TalkBack nem NVDA."]],
                 [0.17, 0.33, 0.50]),
          CondPageBreak(8 * cm),
          p("4.4 Heurísticas de Nielsen aplicadas", H2),
          tabela([["Heurística", "Aplicação"],
                  ["Visibilidade do estado", "Passo atual, barra de andamento, contagem de documentos."],
                  ["Linguagem do mundo real", "Situações de vida, frases curtas e glossário no próprio passo."],
                  ["Controle e liberdade", "Voltar em todos os passos; histórico pode ser apagado."],
                  ["Consistência", "Mesmo cabeçalho, menu e posição dos botões."],
                  ["Prevenção de erros", "Aviso antes de sair para o site oficial e sobre a senha."],
                  ["Reconhecer em vez de lembrar", "Menu sempre à vista, ícones com rótulo."],
                  ["Recuperação de erros", "Mensagem diz o que faltou e dá um exemplo."],
                  ["Ajuda", "“Não consegui” em todos os passos e tela de ajuda."]],
                 [0.32, 0.68]),
          CondPageBreak(15 * cm),
          p("4.5 Retomar e ajustar", H2),
          telas(("04-retomar", "Retomada do último passo visto."),
                ("08-ajustes", "Ajustes disponíveis em todas as telas."),
                ("12-tarefa-em-andamento", "Modo avaliação: a tarefa acompanha a pessoa."))]

    # ----- 5. acessibilidade -----
    textos_telas = v["rotas"]
    normal, grande, contraste = c["padrao_390px"], c["texto_200_320px"], c["alto_contraste_390px"]
    fl = v["fluxos"]
    ok = lambda b: "Passou" if b else "<b>Falhou</b>"
    n = lambda x: "%.2f" % x
    h += [PageBreak(), p("5. Acessibilidade", H1),
          p("5.1 O que foi implementado (WCAG 2.2)", H2),
          tabela([["Princípio", "No protótipo"],
                  ["Perceptível", "Contraste alto, tema de alto contraste, texto até 200%, ilustrações com descrição, informação nunca só por cor."],
                  ["Operável", "Tudo por teclado, foco visível, link para pular ao conteúdo, alvos de toque de pelo menos 44 px, sem gestos obrigatórios nem tempo limite nas tarefas."],
                  ["Compreensível", "Idioma declarado (pt-BR), linguagem simples, navegação igual em todas as telas, rótulos e erros nos formulários."],
                  ["Robusto", "HTML semântico (títulos, listas, formulários, diálogo nativo) e avisos de mudança para leitores de tela."]],
                 [0.2, 0.8]),
          p("5.2 Verificação técnica realizada", H2),
          p("Script próprio (<i>testes/verificar.py</i>) no navegador Microsoft Edge, percorrendo %d telas em três situações." % textos_telas),
          tabela([["Verificação", "Padrão (390 px)", "Texto 200% (320 px)", "Alto contraste"],
                  ["Menor contraste de texto (mínimo 4,5:1)"] + [n(x["menorContraste"]) + ":1" for x in (normal, grande, contraste)],
                  ["Textos abaixo do mínimo"] + [len(x["contrasteBaixo"]) for x in (normal, grande, contraste)],
                  ["Alvos menores que 44 px"] + [len(x["alvosPequenos"]) for x in (normal, grande, contraste)],
                  ["Controles sem nome acessível"] + [len(x["semNome"]) for x in (normal, grande, contraste)],
                  ["Imagens sem descrição"] + [x["semAlt"] for x in (normal, grande, contraste)],
                  ["Telas com rolagem lateral"] + [len(x["telasComRolagemLateral"]) for x in (normal, grande, contraste)]],
                 [0.46, 0.18, 0.18, 0.18]),
          Spacer(1, 8),
          tabela([["Fluxo testado", "Resultado"],
                  ["Extrato do INSS do início ao fim usando só o teclado", ok(fl["extrato_so_com_teclado"])],
                  ["Busca encontra o serviço e orienta quando não acha", ok(fl["busca_encontra_inss"] and fl["busca_sem_resultado_orienta"])],
                  ["Checklist, retomada e ajustes permanecem salvos", ok(fl["checklist_permanece"] and fl["retomar_de_onde_parou"] and fl["ajustes_permanecem"])],
                  ["Formulário explica campo vazio e número incompleto", ok(fl["erro_campo_vazio"] and fl["erro_numero_curto"])],
                  ["Modo avaliação exige consentimento, calcula o SUS e gera o arquivo", ok(fl["avaliacao_exige_consentimento"] and fl["avaliacao_salva_sessao_e_sus"] and fl["avaliacao_baixa_arquivo"])],
                  ["Abre sem internet depois da primeira visita", ok(fl["funciona_sem_internet"])]],
                 [0.8, 0.2]),
          Spacer(1, 8),
          p("<b>Problema encontrado e corrigido:</b> com texto em 200% numa tela de 320 px, a lista de documentos empurrava a página "
            "para o lado nas telas de serviço. O layout foi ajustado e a verificação repetida.", P),
          p("<b>Limites desta verificação:</b> ela não prova conformidade AA. Não houve teste com leitor de tela (TalkBack ou NVDA), "
            "em aparelho Android simples, nem com pessoas com deficiência. A voz depende das vozes instaladas no aparelho.", NOTA)]

    # ----- 6. validação -----
    h += [PageBreak(), p("6. Validação com usuários", H1),
          p("6.1 Método", H2),
          p("Teste de usabilidade moderado e individual, de cerca de 20 minutos, no celular. Quem aplica lê o consentimento, apresenta "
            "uma tarefa por vez, observa sem ensinar e registra o resultado. No fim, a pessoa responde ao SUS (System Usability Scale), "
            "10 frases com notas de 1 a 5 que viram uma pontuação de 0 a 100, e a duas perguntas abertas."),
          tabela([["Item", "Definição"],
                  ["Participantes", "Pelo menos 5: duas pessoas idosas, uma com baixa escolaridade, uma com deficiência e um apoiador."],
                  ["Medidas", "Conclusão sem ajuda, com ajuda ou não concluída; tempo; toques errados; comentários; SUS."],
                  ["Metas", "Pelo menos 80% das tarefas concluídas sem ajuda e SUS médio de pelo menos 68, valor usado como média de referência."],
                  ["Ética", "Participação voluntária, sem nome, CPF ou senha; apenas código, faixa de idade e perfil."]],
                 [0.2, 0.8]),
          p("6.2 Tarefas", H2),
          tabela([["Tarefa", "O que a pessoa precisa fazer", "Requisitos"]] + TAREFAS, [0.1, 0.7, 0.2]),
          p("6.3 Resultados", H2)]
    h += resultados(sessoes)
    h += [p("6.4 Como os achados viram mudanças", H2),
          p("Cada problema observado recebe gravidade: <b>alta</b> (impede a tarefa), <b>média</b> (atrasa ou exige ajuda) ou "
            "<b>baixa</b> (incomoda). Corrigem-se primeiro os de gravidade alta, e a tarefa é testada de novo.")]
    if reais or not achados_simulados():
        h += [tabela([["Problema observado", "Gravidade", "Mudança feita", "Retestado?"], ["<br/>", "", "", ""], ["<br/>", "", "", ""]],
                     [0.4, 0.14, 0.32, 0.14])]
    if achados_simulados():
        h += [Spacer(1, 10), KeepTogether([p("Exemplo de análise a partir da simulação (mudanças propostas):"),
                                           tabela([["Problema na simulação", "Gravidade", "Mudança proposta", "Retestado?"]] + achados_simulados(),
                                                  [0.4, 0.14, 0.32, 0.14])])]

    # ----- 7. rastreabilidade -----
    h += [PageBreak(), p("7. Requisitos da Fase 1 no protótipo", H1),
          tabela([["ID", "Requisito (resumo)", "Situação", "Evidência ou o que falta"],
                  ["RF01", "Catálogo por situações de vida", "Atendido", "4 serviços na tela inicial."],
                  ["RF02", "Um passo por tela, ilustrado", "Atendido", "4 a 5 passos por serviço."],
                  ["RF03", "Leitura em voz alta e busca por voz", "Parcial", "Usa recursos do navegador; falta testar em aparelhos reais."],
                  ["RF04", "Lista de documentos", "Atendido", "Lista marcável por serviço."],
                  ["RF05", "Alertas contra golpes", "Atendido", "Cinco regras e treino."],
                  ["RF06", "Modo apoiador sem senhas", "Atendido", "Orientações e envio do link."],
                  ["RF07", "Pontos presenciais e contatos", "Parcial", "Telefones e busca no mapa; sem lista própria de endereços."],
                  ["RF08", "Histórico e retomada", "Parcial", "Retoma o último passo; não lista todos os serviços vistos."],
                  ["RNF01", "WCAG 2.2 AA e eMAG", "Parcial", "Seção 5; falta avaliação manual completa."],
                  ["RNF02", "Celular simples e conexão lenta", "Parcial", "Leve e offline; falta testar em aparelho de entrada."],
                  ["RNF03", "Sem senhas, coleta mínima, LGPD", "Atendido", "Dados ficam no aparelho."],
                  ["RNF04", "Linguagem simples", "Parcial", "Falta teste de compreensão."],
                  ["RNF05", "Fonte e contraste ajustáveis", "Atendido", "Painel Ajustes."],
                  ["RNF06", "Data e fonte do conteúdo", "Parcial", "Identidade usa fonte jornalística; UBS é orientação geral."],
                  ["RS01", "Uso sem mouse", "Atendido", "Fluxo testado por teclado."],
                  ["RS02", "Leitor de tela", "Parcial", "Estrutura pronta; falta testar com leitor."],
                  ["RS03", "Texto em 200%", "Atendido", "Sem rolagem lateral em 320 px."],
                  ["RS04", "Legendas e transcrições", "Atendido", "Não há vídeo; tudo o que é falado está escrito na tela."],
                  ["RS05", "Compreensão por vários níveis de escolaridade", "Pendente", "Depende do teste com usuários."],
                  ["RS06", "Autonomia de pessoas com deficiência", "Pendente", "Depende de teste com esse público."],
                  ["RS07", "Privacidade e dignidade", "Atendido", "Ajuda sem compartilhar credenciais."],
                  ["RS08", "Participação de pessoas afetadas", "Parcial" if reais else "Pendente", "Começa nas sessões de teste; falta a cocriação."]],
                 [0.09, 0.34, 0.12, 0.45])]

    # ----- 8. impacto -----
    h += [PageBreak(), p("8. Impacto social", H1),
          p("O Guia Cidadão não executa o serviço: ele reduz a distância entre a pessoa e o canal oficial. O impacto esperado é mais "
            "autonomia, menos exposição de senhas e menos viagens perdidas por falta de documento. <b>Esses efeitos são hipóteses</b>: "
            "só podem ser afirmados depois de medidos."),
          tabela([["Quem", "Barreira hoje", "Contribuição esperada", "Como medir"],
                  ["Pessoa idosa ou com baixa escolaridade", "Linguagem difícil e medo de errar", "Fazer com mais confiança e menos dependência", "Tarefas sem ajuda; pergunta de segurança do SUS"],
                  ["Pessoa com deficiência", "Interfaces incompatíveis ou confusas", "Orientação perceptível e operável", "Testes com leitor de tela e outras tecnologias"],
                  ["Apoiador", "Acaba ficando com a senha", "Ensinar preservando a conta", "Observar se a senha é pedida"],
                  ["CRAS, UBS, biblioteca", "Atendimento repetido de dúvidas", "Material pronto para orientar", "Entrevista com atendentes após uso"],
                  ["Famílias de baixa renda", "Não sabem que documentos levar", "Menos idas repetidas", "Retorno por documento faltante"]],
                 [0.22, 0.23, 0.29, 0.26]),
          p("8.1 Objetivos de Desenvolvimento Sustentável", H2)]
    h += lista("<b>ODS 10</b> (redução das desigualdades): acesso a direitos para quem fica de fora do digital.",
               "<b>ODS 4</b> (educação): a pessoa aprende o caminho, em vez de só ter o serviço feito por outro.",
               "<b>ODS 9</b> (inovação): solução leve, que funciona sem internet depois da primeira visita.",
               "<b>ODS 16</b> (instituições eficazes): informação clara com fonte e data.")
    h += [p("8.2 Sustentabilidade e cuidados", H2)]
    h += lista("Custo baixo de manutenção: arquivos estáticos, sem banco de dados.",
               "Conteúdo muda: é preciso nomear quem revisa os serviços e com que frequência (proposta: a cada três meses).",
               "Parceria com CRAS, bibliotecas e UBS para divulgar e apontar erros.",
               "O guia deve sempre se apresentar como independente, para não ser confundido com canal oficial.",
               "Quem não tem celular ou internet continua precisando do atendimento presencial: o guia não o substitui.")
    h += [p("9. Próximos passos", H1)]
    h += lista(*([] if LINK_DO_PROTOTIPO else ["Publicar o protótipo em hospedagem com HTTPS para testar no celular."]),
               "Aplicar o teste com pelo menos 5 pessoas e registrar as correções (seção 6).",
               "Testar com TalkBack e NVDA e em um Android de entrada.",
               "Conferir em fonte oficial o conteúdo da identidade e confirmar na Secretaria de Saúde como se marca consulta.",
               "Realizar a conversa de cocriação com um CRAS ou uma biblioteca.")
    h += [CondPageBreak(7 * cm), p("Referências", H2)]
    h += lista("W3C. Web Content Accessibility Guidelines (WCAG) 2.2.",
               "BRASIL. eMAG: Modelo de Acessibilidade em Governo Eletrônico.",
               "BRASIL. Lei nº 13.146/2015 (Lei Brasileira de Inclusão) e Lei nº 13.709/2018 (LGPD).",
               "ISO 9241-210. Design centrado no ser humano para sistemas interativos.",
               "BROOKE, J. SUS: a quick and dirty usability scale. In: Usability Evaluation in Industry. 1996.",
               "NIELSEN, J. 10 Usability Heuristics for User Interface Design. Nielsen Norman Group.",
               "IBGE. Censo Demográfico 2022: pessoas com deficiência; PNAD Contínua 2022. Agência de Notícias IBGE.",
               "gov.br. Emitir Extrato de Pagamento de Benefício do INSS (modificado em 15/12/2025; consulta em 10/12/2026).",
               "gov.br. Inscrever-se no Cadastro Único (modificado em 15/12/2025; consulta em 10/12/2026).",
               "Paraíba Business. Carteira de identidade (CIN) em João Pessoa e Campina Grande, 28/10/2026.")

    # ----- apêndice -----
    h += [PageBreak(), p("Apêndice A – Ficha de teste em papel", H1),
          p("Participante: P____   Faixa de idade: ______________   Perfil: ____________________   Data: ___/___/______"),
          p("[  ] Ouviu a explicação e concordou em participar. Quem é testado é o guia, não a pessoa; ela pode parar quando quiser."),
          tabela([["Tarefa", "Sozinho / com ajuda / não", "Tempo", "Erros", "O que disse ou onde travou"]]
                 + [[t[0] + " – " + t[1], "", "", "", "<br/><br/><br/>"] for t in TAREFAS],
                 [0.29, 0.17, 0.10, 0.09, 0.35]),
          p("Questionário SUS (1 = discordo muito, 5 = concordo muito)", H2)]
    frases = ["Eu usaria este guia com frequência.", "Achei o guia complicado sem necessidade.", "Achei o guia fácil de usar.",
              "Eu precisaria de ajuda de outra pessoa para usar este guia.", "As partes do guia funcionam bem juntas.",
              "Achei muita coisa confusa ou sem padrão no guia.", "Acho que a maioria das pessoas aprende a usar este guia rápido.",
              "Achei o guia muito atrapalhado de usar.", "Eu me senti seguro(a) usando o guia.",
              "Precisei aprender muitas coisas antes de conseguir usar o guia."]
    h += [tabela([["Frase", "1", "2", "3", "4", "5"]] + [["%d. %s" % (i + 1, f), "", "", "", "", ""] for i, f in enumerate(frases)],
                 [0.7, 0.06, 0.06, 0.06, 0.06, 0.06]),
          Spacer(1, 6),
          p("Pontuação: nas frases ímpares, nota menos 1; nas pares, 5 menos a nota; some e multiplique por 2,5."),
          p("O que foi mais difícil? ______________________________________________________________"),
          p("O que mais ajudou? _________________________________________________________________")]

    doc = SimpleDocTemplate(SAIDA, pagesize=A4, leftMargin=2 * cm, rightMargin=2 * cm, topMargin=2 * cm, bottomMargin=2.2 * cm,
                            title="Guia Cidadão – Fase 2", author="Pedro Henrique de Almeida Peixoto; Washingtton Lucena Bandeira Filho")
    doc.build(h, onFirstPage=rodape, onLaterPages=rodape)
    print("gerado:", SAIDA, "| sessões de teste:", len(sessoes))


if __name__ == "__main__":
    montar()

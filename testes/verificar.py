"""Verificação técnica do protótipo (não substitui o teste com usuários).

Uso: com o protótipo servido em http://127.0.0.1:5380,
    python verificar.py
Gera resultado-verificacao.json e as capturas de tela em ../capturas.
"""
import json
import os
import sys

from playwright.sync_api import sync_playwright

sys.stdout.reconfigure(encoding="utf-8")
URL = sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:5380/index.html"
AQUI = os.path.dirname(os.path.abspath(__file__))
CAPTURAS = os.path.join(AQUI, "..", "capturas")
os.makedirs(CAPTURAS, exist_ok=True)

ROTAS = ["", "#/servico/inss", "#/servico/inss/passo/1", "#/servico/inss/passo/3", "#/servico/inss/pronto",
         "#/servico/cadunico", "#/servico/cadunico/passo/3", "#/servico/identidade/passo/2",
         "#/servico/posto/passo/3", "#/pedir/inss/3", "#/golpes", "#/ajuda", "#/apoiador", "#/sobre", "#/avaliacao"]

# Contraste, tamanho de alvo, nomes acessíveis e rolagem lateral da tela atual.
AUDITAR = r"""() => {
  const rgb = c => (c.match(/[\d.]+/g) || [0,0,0,0]).map(Number);
  const lum = ([r,g,b]) => [r,g,b].map(v => { v/=255; return v<=0.03928 ? v/12.92 : ((v+0.055)/1.055)**2.4; })
                           .reduce((s,v,i) => s + v*[0.2126,0.7152,0.0722][i], 0);
  const fundo = el => { for (; el; el = el.parentElement) { const c = rgb(getComputedStyle(el).backgroundColor); if (c.length < 4 || c[3] > 0) return c; } return [255,255,255]; };
  const visivel = el => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && !el.closest('.so-leitor, .pular'); };
  let textos = 0, menor = 99; const baixo = [];
  document.querySelectorAll('body *').forEach(el => {
    if (el.closest('svg') || !visivel(el)) return;
    const proprio = [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
    if (!proprio) return;
    const s = getComputedStyle(el);
    const a = lum(rgb(s.color)), b = lum(fundo(el));
    const razao = (Math.max(a,b)+0.05)/(Math.min(a,b)+0.05);
    const grande = parseFloat(s.fontSize) >= 24 || (parseFloat(s.fontSize) >= 18.66 && +s.fontWeight >= 700);
    textos++; menor = Math.min(menor, razao);
    if (razao < (grande ? 3 : 4.5)) baixo.push(el.textContent.trim().slice(0,40) + ' (' + razao.toFixed(2) + ')');
  });
  const pequenos = [], semNome = [];
  let alvos = 0;
  document.querySelectorAll('a[href], button, input, select, textarea, summary').forEach(el => {
    if (!visivel(el)) return;
    const tipo = el.type;
    const alvo = (tipo === 'checkbox' || tipo === 'radio') ? (el.closest('label') || el) : el;
    const r = alvo.getBoundingClientRect();
    const noTexto = el.tagName === 'A' && getComputedStyle(el).display === 'inline';
    if (!noTexto) { alvos++; if (r.height < 44 || r.width < 44) pequenos.push((el.textContent || el.id).trim().slice(0,30) + ' ' + Math.round(r.width) + 'x' + Math.round(r.height)); }
    const nome = el.getAttribute('aria-label') || el.textContent.trim() || (el.labels && el.labels[0] && el.labels[0].textContent.trim());
    if (!nome) semNome.push(el.outerHTML.slice(0,80));
  });
  const semAlt = [...document.querySelectorAll('svg[role=img]')].filter(e => !e.getAttribute('aria-label')).length
               + [...document.querySelectorAll('img')].filter(e => !e.hasAttribute('alt')).length;
  return { textos, menorContraste: +menor.toFixed(2), contrasteBaixo: baixo, alvos, alvosPequenos: pequenos, semNome, semAlt,
           h1: document.querySelectorAll('main h1').length,
           sobraLateral: document.documentElement.scrollWidth - document.documentElement.clientWidth };
}"""


def main():
    r = {"rotas": len(ROTAS), "cenarios": {}, "fluxos": {}, "errosConsole": []}
    with sync_playwright() as p:
        nav = p.chromium.launch(channel="msedge")

        # 1) Auditoria de todas as telas em três cenários.
        cenarios = {"padrao_390px": (390, 1, False), "texto_200_320px": (320, 2, False), "alto_contraste_390px": (390, 1, True)}
        for nome, (largura, escala, contraste) in cenarios.items():
            ctx = nav.new_context(viewport={"width": largura, "height": 800}, locale="pt-BR")
            ctx.add_init_script("localStorage.setItem('gc.ajustes', JSON.stringify({escala:%d, contraste:%s, devagar:false}))" % (escala, "true" if contraste else "false"))
            pg = ctx.new_page()
            pg.on("console", lambda m: m.type == "error" and r["errosConsole"].append(m.text))
            pg.on("pageerror", lambda e: r["errosConsole"].append(str(e)))
            soma = {"textos": 0, "alvos": 0, "menorContraste": 99, "contrasteBaixo": [], "alvosPequenos": [], "semNome": [], "semAlt": 0, "telasComRolagemLateral": [], "telasSemH1Unico": []}
            for rota in ROTAS:
                pg.goto(URL + rota)
                pg.wait_for_timeout(300)
                a = pg.evaluate(AUDITAR)
                soma["textos"] += a["textos"]
                soma["alvos"] += a["alvos"]
                soma["menorContraste"] = min(soma["menorContraste"], a["menorContraste"])
                for chave in ("contrasteBaixo", "alvosPequenos", "semNome"):
                    soma[chave] += [f"{rota or 'inicio'}: {x}" for x in a[chave]]
                soma["semAlt"] += a["semAlt"]
                if a["sobraLateral"] > 0:
                    soma["telasComRolagemLateral"].append(f"{rota or 'inicio'} (+{a['sobraLateral']}px)")
                if a["h1"] != 1:
                    soma["telasSemH1Unico"].append(rota or "inicio")
            r["cenarios"][nome] = soma
            ctx.close()

        # 2) Fluxos funcionais.
        ctx = nav.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, locale="pt-BR")
        pg = ctx.new_page()
        pg.on("pageerror", lambda e: r["errosConsole"].append(str(e)))
        f = r["fluxos"]
        pg.goto(URL)
        pg.wait_for_timeout(500)

        def foto(nome, cheia=False):
            pg.wait_for_timeout(350)
            # Em captura de página inteira o menu fixo cairia no meio da imagem.
            estilo = pg.add_style_tag(content=".menu{position:static}main{padding-bottom:1.5rem}") if cheia else None
            pg.screenshot(path=os.path.join(CAPTURAS, nome + ".png"), full_page=cheia)
            if estilo:
                estilo.evaluate("e => e.remove()")

        foto("01-inicio")
        pg.fill("#q", "aposentadoria")
        f["busca_encontra_inss"] = pg.locator("#resultados .cartao").count() == 1
        pg.fill("#q", "passaporte")
        f["busca_sem_resultado_orienta"] = "Não achei" in pg.inner_text("#resultados")
        pg.fill("#q", "")

        # Somente teclado: do início até a tela final do extrato.
        def tab_ate(texto, limite=40):
            for _ in range(limite):
                pg.keyboard.press("Tab")
                if texto in (pg.evaluate("document.activeElement.textContent") or ""):
                    pg.keyboard.press("Enter")
                    pg.wait_for_timeout(200)
                    return True
            return False

        pg.goto(URL + "#/sobre")
        pg.goto(URL)
        ok = tab_ate("Quero ver meu pagamento") and tab_ate("Começar o passo a passo")
        for _ in range(4):
            ok = ok and tab_ate("Próximo passo")
        ok = ok and tab_ate("Terminar")
        f["extrato_so_com_teclado"] = bool(ok) and pg.url.endswith("#/servico/inss/pronto")
        foto("07-fim", True)

        pg.goto(URL + "#/servico/inss")
        pg.locator("[data-item]").first.check()
        pg.reload()
        f["checklist_permanece"] = pg.locator("[data-item]").first.is_checked()
        foto("02-servico", True)
        pg.goto(URL + "#/servico/inss/passo/3")
        pg.locator("summary").click()
        foto("03-passo", True)
        pg.goto(URL)
        f["retomar_de_onde_parou"] = "passo 3 de 5" in pg.inner_text("main")
        foto("04-retomar")

        pg.goto(URL + "#/pedir/inss/3")
        pg.click("#form-ajuda button[type=submit]")
        f["erro_campo_vazio"] = pg.is_visible("#erro-fone")
        pg.fill("#fone", "9888")
        pg.click("#form-ajuda button[type=submit]")
        f["erro_numero_curto"] = "Faltam números" in pg.inner_text("#erro-fone")
        foto("05-formulario-erro", True)

        pg.goto(URL + "#/golpes")
        pg.locator('[data-acao=quiz][data-i="0"][data-r="1"]').click()
        f["quiz_da_retorno"] = "Isso mesmo" in pg.inner_text("#resposta-0")
        foto("06-golpes", True)

        pg.goto(URL)
        pg.click("#abrir-ajustes")
        foto("08-ajustes")
        pg.locator("input[name=escala][value='2']").check()
        pg.locator("#contraste").check()
        pg.click("#painel-ajustes button")
        pg.reload()
        f["ajustes_permanecem"] = pg.evaluate("document.documentElement.classList.contains('contraste') && getComputedStyle(document.documentElement).fontSize === '32px'")
        foto("09-contraste-200")
        pg.evaluate("localStorage.clear()")
        pg.goto(URL + "#/ajuda")
        pg.reload()
        foto("10-ajuda")
        pg.goto(URL + "#/apoiador")
        foto("11-apoiador")

        # Modo avaliação completo (dados de teste, descartados com o contexto).
        pg.goto(URL + "#/avaliacao")
        pg.click("#form-participante button[type=submit]")
        f["avaliacao_exige_consentimento"] = pg.is_visible("#erro-participante")
        pg.check("#consentiu")
        for campo in ("idade", "perfil", "familiaridade", "recurso"):
            pg.select_option("#" + campo, index=1)
        pg.click("#form-participante button[type=submit]")
        for i in range(4):
            pg.click("[data-av=iniciar]")
            if i == 0:
                foto("12-tarefa-em-andamento")
            pg.click("#fim-tarefa")
            pg.select_option("#resultado", index=1)
            pg.click("#form-tarefa button[type=submit]")
        for q in range(10):
            pg.locator(f"input[name=s{q}][value='{5 if q % 2 == 0 else 1}']").check()
        pg.click("#form-sus button[type=submit]")
        sessoes = pg.evaluate("JSON.parse(localStorage.getItem('gc.avaliacoes'))")
        f["avaliacao_salva_sessao_e_sus"] = len(sessoes) == 1 and sessoes[0]["susPontos"] == 100 and len(sessoes[0]["tarefas"]) == 4
        with pg.expect_download() as d:
            pg.click("[data-av=baixar]")
        f["avaliacao_baixa_arquivo"] = d.value.suggested_filename.endswith(".json")

        # Offline depois da primeira visita.
        pg.goto(URL)
        pg.evaluate("navigator.serviceWorker.ready")
        pg.reload()
        pg.wait_for_timeout(800)
        ctx.set_offline(True)
        pg.reload()
        pg.wait_for_timeout(500)
        f["funciona_sem_internet"] = "O que você precisa fazer hoje" in pg.inner_text("main")
        ctx.close()
        nav.close()

    base = os.path.join(AQUI, "..", "prototipo")
    r["pesoKB"] = round(sum(os.path.getsize(os.path.join(base, n)) for n in os.listdir(base)) / 1024, 1)
    with open(os.path.join(AQUI, "resultado-verificacao.json"), "w", encoding="utf-8") as saida:
        json.dump(r, saida, ensure_ascii=False, indent=2)
    print(json.dumps(r, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()

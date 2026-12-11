# Guia Cidadão — Fase 2

Protótipo publicado: https://guia-cidadao-unifacisa.vercel.app/

- `Guia_Cidadao_Fase2.pdf`: documento de entrega.
- `prototipo/`: aplicativo web (HTML, CSS e JavaScript, sem instalação).
- `testes/verificar.py`: verificação técnica; gera as capturas em `capturas/`.
- `documento/gerar_documento.py`: gera o PDF.
- `validacao/`: colocar aqui os arquivos baixados do Modo avaliação.

## Abrir o protótipo no computador

```powershell
python -m http.server 5380 --bind 127.0.0.1 --directory prototipo
```

Depois, acessar http://127.0.0.1:5380

## Aplicar o teste com usuários (mínimo 5 pessoas, cerca de 20 minutos cada)

1. Abrir https://guia-cidadao-unifacisa.vercel.app/ no celular.
2. Entrar no modo avaliação: https://guia-cidadao-unifacisa.vercel.app/#/avaliacao (ou, na tela inicial, **Saiba mais** no fim da página e depois **Modo avaliação com usuários**).
3. Ler o texto de consentimento, preencher código e perfil (sem nome) e seguir as 4 tarefas e o questionário.
4. Repetir com cada pessoa no mesmo aparelho. No fim, tocar em **Baixar resultados**.
5. Copiar o arquivo para `validacao/` e rodar:

```powershell
python documento/gerar_documento.py
```

A seção 6 do PDF é preenchida sozinha. A tabela 6.4 (problemas e mudanças) é preenchida pela equipe.

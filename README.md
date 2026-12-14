# Ana Souza — Psicóloga Clínica · TCC

Site institucional estático (HTML + CSS + JS, sem build) com triagem que monta a mensagem e envia pelo WhatsApp.

**Produção:** https://ana-souza-psicologa.vercel.app

## Estrutura

```
.
├── index.html          Home
├── sobre.html          Quem sou eu
├── abordagem.html      Abordagem (TCC)
├── areas.html          Áreas de atuação
├── triagem.html        Triagem em 4 etapas
├── faq.html            Dúvidas frequentes
├── contato.html        Contato
├── 404.html            Página de erro
├── robots.txt
├── sitemap.xml
├── vercel.json
├── README.md
└── assets/
    ├── css/styles.css
    ├── js/main.js
    ├── js/triagem.js
    └── img/
        ├── ana-hero.jpg    1100×1283
        ├── ana-sobre.jpg   1000×1250
        ├── og-image.jpg    1200×630
        └── favicon.svg
```

## Rodar local

Abra `index.html` no navegador. Para simular produção:

```bash
npx serve .
```

## Deploy (Vercel)

O repositório é a própria raiz do site — não há subpasta.

1. Vercel → **Add New Project** → importe o repositório.
2. Framework Preset: **Other**.
3. Build Command: vazio. Output Directory: vazio.
4. Deploy.

CLI (já vinculado ao projeto `ana-souza-psicologa`):

```bash
vercel --prod
```

## Domínio próprio

A URL de produção atual está aplicada em:

- `canonical`, `og:url`, `og:image`, `twitter:image` de todas as páginas
- `sitemap.xml` (todas as `<loc>`)
- `robots.txt` (linha do `Sitemap:`)

Para trocar pelo domínio final:

```powershell
Get-ChildItem -Recurse -Include *.html,*.xml,*.txt |
  ForEach-Object { (Get-Content $_.FullName -Raw).Replace('https://ana-souza-psicologa.vercel.app','https://SEU-DOMINIO.com') |
  Set-Content $_.FullName -Encoding utf8 }
```

## Pontos de edição

| O quê | Onde |
|---|---|
| Número do WhatsApp | `triagem.html` (`data-whatsapp`), `triagem.js` (fallback), links `wa.me` em todas as páginas |
| CRP | rodapé + `sobre.html` + `index.html` (JSON-LD) |
| Fotos | `assets/img/ana-hero.jpg`, `ana-sobre.jpg`, `og-image.jpg` |
| Cores e tipografia | `assets/css/styles.css` → bloco `:root` |
| Conteúdo da triagem | `triagem.html` (chips) + `assets/js/triagem.js` (mensagem) |
| Modal "Sobre a Psicoterapia TCC" | `index.html` → `<dialog id="tccModal">` |

## Triagem — como funciona

1. Nome, idade opcional e modalidade (online/presencial).
2. Objetivo (TCC / avaliação neuropsicológica / ainda não sei) + temas.
3. Intensidade (0–10), tempo de queixa e melhor período.
4. Relato livre + consentimento obrigatório.

- Validação por etapa, com mensagem de erro acessível (`role="alert"`).
- Prévia da mensagem em tempo real.
- Envio via `https://wa.me/<numero>?text=<mensagem>`.
- Botão **Copiar mensagem** como fallback.
- Rascunho em `sessionStorage` (some ao fechar a aba). Nada é enviado para servidor.
- Aviso de crise fixo: CVV 188 / SAMU 192.

## Modal TCC

O chip **TCC** no hero abre um `<dialog>` nativo com o texto "Sobre a Psicoterapia TCC".
Fecha por botão, tecla Esc e clique no backdrop. Fallback com `open` para navegadores sem `showModal()`.

## Compatibilidade

- Layout verificado em 1440 px (desktop) e em viewport estreita; menu vira painel lateral abaixo de 860 px.
- `prefers-reduced-motion` desliga animações.
- Sem JavaScript: o conteúdo aparece (classe `js` controla o reveal) e a triagem mostra fallback com link direto do WhatsApp.

## Checklist de QA

- [x] Foto da página "Quem sou eu" visível em desktop
- [x] Menu desktop sem sobreposição no topo
- [x] Modal TCC abre e fecha (verificado em headless)
- [x] Todas as rotas, CSS, JS e imagens retornam 200 em produção
- [x] 404 customizado
- [x] `node --check` em `main.js` e `triagem.js`
- [ ] Triagem no navegador real: avançar, voltar, bloqueio sem consentimento, abertura do WhatsApp
- [ ] Teste em 390 px via DevTools (headless tem largura mínima de 492 px)
- [ ] Lighthouse mobile ≥ 90 em Performance/SEO

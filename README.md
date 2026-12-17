# Academia Olympic — Site institucional

Site estático (HTML, CSS e JavaScript puros, sem build) para a **Academia Olympic**, em Campo de Santana, Curitiba – PR. Feito para carregar rápido, funcionar bem no celular e converter visitantes em contatos pelo WhatsApp.

## Como abrir

- **Direto:** dê duplo clique em `index.html` (funciona via `file://`).
- **Servidor local (recomendado para testar):**
  ```bash
  npx serve .
  # ou
  npx http-server -p 8080
  ```
- **Publicação:** envie a pasta inteira para qualquer hospedagem estática (Netlify, Vercel, GitHub Pages, Hostinger, cPanel etc.). Não há dependências externas de runtime — fontes, imagens, CSS e JS são todos locais.

## Estrutura

```
index.html                 Página única (conteúdo, SEO, JSON-LD ExerciseGym)
assets/
  css/
    styles.css             Tokens, fontes, botões, cabeçalho, hero e faixa rápida
    sections.css           Sobre, modalidades, galeria e planos
    contact.css            Contato/horários, mapa, CTA, rodapé, WhatsApp e lightbox
    responsive.css         Breakpoints (1140/980/760/640/400/350px) e reduced-motion
  js/
    main.js                Menu móvel, status aberto/fechado, lightbox, reveal, ano
  fonts/                   8 arquivos .woff2 (Barlow Condensed + Manrope, self-hosted)
  img/
    fachada|bikes|musculacao|maquinas|esteiras|cardio-{480|860|1280|1600}.jpg
    favicon.svg            Ícone "O" amarelo/azul
    og-cover.jpg           Imagem de compartilhamento 1200×630
    original/              Fotos originais (não referenciadas pelo site)
```

## Conteúdo e dados

- **Nome:** Academia Olympic
- **Endereço:** R. Ângelo Tozim, 287 – Campo de Santana, Curitiba – PR, 81490-130
- **Telefone / WhatsApp:** (41) 99867-1256 → `https://wa.me/5541998671256`
- **Horários:** seg–qui 06:00–22:00 · sex 06:00–21:00 · sáb 09:00–12:00 · dom fechado
- **Muay Thai (incluso na mensalidade de musculação):** seg e qua 20:30–21:30 · sex 20:00–21:00
- **Planos de musculação:**
  | Plano | Valor | Observação |
  | --- | --- | --- |
  | Semanal | R$ 60,00 | |
  | Diária | R$ 15,00 | |
  | Mensal | R$ 136,00 | |
  | Trimestral | R$ 380,00 | em até 2x |
  | Semestral | R$ 720,00 | em até 4x |
  | Anual (destaque) | R$ 1.380,00 | em até 8x |

Os valores e horários estão no HTML (`index.html`) e os horários também em `assets/js/main.js` (objeto `schedule`), usados para o indicador **Aberto/Fechado** calculado no fuso `America/Sao_Paulo`. Ao mudar horários, atualize os dois lugares e o JSON-LD no `<head>`.

## Funcionalidades

- **Status dinâmico** de aberto/fechado no hero e na seção de contato, com "fecha às…" ou "abre hoje/amanhã/…".
- **Destaque do dia atual** na lista de horários.
- **Links de WhatsApp** com mensagens pré-preenchidas por plano e CTAs genéricos.
- **Galeria com lightbox** (teclado: `Esc`, `←`, `→`; foco preso ao modal e devolvido ao fechar).
- **Menu móvel** acessível (`aria-expanded`, `inert`, fecha com `Esc` ou ao clicar em um link).
- **Animações de entrada** via `IntersectionObserver`, desativadas com `prefers-reduced-motion` e com fallback para `<noscript>`.
- **Mapa** incorporado do Google Maps + links de rota e busca.
- **SEO:** title/description, Open Graph, Twitter Card, favicon e JSON-LD `ExerciseGym`.

## Fotos

As 6 fotos fornecidas foram corrigidas de rotação (EXIF Orientation 6), exportadas em versões responsivas com nomes semânticos e usadas em `srcset`. A pasta `assets/img/original/` guarda os arquivos originais e pode ser removida antes de publicar se você quiser economizar ~23 MB de espaço.

## Observações

- O `og:image` usa caminho relativo (`assets/img/og-cover.jpg`). Ao publicar, troque por uma URL absoluta (ex.: `https://seudominio.com.br/assets/img/og-cover.jpg`) para que o preview apareça em todos os aplicativos.
- Depoimentos não foram inventados: o site não exibe avaliações fictícias.
- Para alterar cores, edite os tokens no início de `assets/css/styles.css` (`--yellow`, `--blue`, `--ink`, `--paper`).

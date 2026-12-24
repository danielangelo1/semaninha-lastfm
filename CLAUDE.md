# CLAUDE.md

Semaninha (<https://www.semaninha.net>) gera colagens em grid dos álbuns/artistas mais ouvidos de um usuário do Last.fm e, no fim do ano, uma imagem "Wrapped" (1080x1920, formato story). SPA em React 18 + TypeScript + Vite, deploy na Vercel.

## Comandos

Todas as configs ficam em `config/` (não na raiz) — os scripts do npm já passam `--config`. Ao rodar ferramentas direto, aponte para lá (ex.: `npx vitest run --config config/vite.config.ts`).

```bash
npm run dev            # Vite em modo dev (sem o proxy /api — ver "Ambiente")
vercel dev             # Dev completo, com a função serverless api/lastfm.ts
npm run lint           # ESLint 9 (flat config)
npm run type-check     # tsc --noEmit (config/tsconfig.json)
npm run test:run       # Vitest uma vez; `npm test` = watch
npx vitest run --config config/vite.config.ts src/helpers/__tests__/grid.helper.test.ts  # um arquivo
npm run test:e2e       # Playwright (build de produção, desktop e celular)
npm run build          # tsc + vite build + prerender (SSR)
npm run ci             # lint + type-check + build
```

O CI (`.github/workflows/ci.yml` e `test.yml`) roda lint, type-check, build, `test:run` e `npm audit --audit-level=high` em Node 20/22/24.

## Ambiente

- `LASTFM_API_KEY` é **só de servidor** (sem prefixo `VITE_`), lida em `api/lastfm.ts`. O cliente chama `/api/lastfm` (mesma origem), então `npm run dev` sozinho não busca dados do Last.fm — use `vercel dev`.
- Variáveis `VITE_*` são validadas com Zod em `src/config/env.ts`, lendo cada chave via `import.meta.env.CHAVE` explícito. **Não** passe o objeto `import.meta.env` inteiro: o Vite inlinaria toda var `VITE_` do `.env` no bundle.
- `SPOTIFY_CLIENT_ID`/`SPOTIFY_CLIENT_SECRET` também são **só de servidor**: `api/spotify-token.ts` emite um token temporário (em cache na CDN por 30 min, descontados do `expires_in`) e o browser usa esse token para chamar a API do Spotify direto.
- `ANTHROPIC_API_KEY` também é **só de servidor**: `api/roast.ts` (Roast do Lab) busca os mais ouvidos do período no Last.fm e pede o texto ao Claude Haiku. A busca fica no servidor de propósito: se o cliente mandasse os dados, qualquer um usaria a chave com o prompt que quisesse. A resposta fica 24h na CDN por usuário, período e idioma, e parâmetros desconhecidos são recusados para não furar esse cache.
- Segredos só podem aparecer em `api/` ou `src/config/env.ts`; nunca hardcoded.

## Arquitetura

Fluxo principal (grid): `pages/Home` → `components/UserInput` (react-hook-form, persiste no localStorage via `useLocalStorage`/`STORAGE_KEYS`) → `hooks/useLastFmData` (mutation do TanStack Query) → `services/LastFMService` → `/api/lastfm` → `components/Canvas` chama `utils/generateCanvas` e mostra o PNG.

- **`src/services/`** — só I/O de rede. `api.ts` define as instâncias axios (`api` = proxy Last.fm, `spotifyApi`). `LastFMService.ts` passa toda resposta por `requestLastFm`, que valida com os schemas Zod de `src/schemas/lastfmResponse.schema.ts` e converte erros em `AppError`. Estado mutável de módulo (cache de token) fica isolado em arquivo próprio, como `spotifyAuth.ts`.
- **`src/utils/`** — lógica pura e desenho em Canvas (`canvasUtils.ts` tem `loadImage` com cache e `crossOrigin`, `processImages`; reutilize em vez de duplicar). Imagens de artista vêm do Spotify (`createSpotifyImage`), já que o Last.fm não fornece mais fotos de artista.
- **`src/helpers/`** — helpers de domínio: `ServicesHelper`/`SpotifyHelper` seguem o padrão de classe com métodos `static`; `errors.helper.ts` (`AppError`, `ErrorKey`, `lastFmErrorKey`), `grid.helper.ts` (tamanho de grid é string: `"5"` = 5x5 ou `"2x6"` = colunas x linhas), `retry.helper.ts` (`withRetry` para 5xx).
- **Erros** — lance `AppError(key)`; a UI traduz com `t(\`errors.${getErrorKey(error)}\`)` e mostra via `react-toastify`. Novas chaves de erro precisam entrar em `ErrorKey` e nos três locales.
- **Constantes** — `src/constants/index.ts` (canvas, grid, períodos, defaults, storage keys), `wrapped.ts`, `seo.ts`.
- **Alias** — `@` → `src/` (existe, mas o código usa majoritariamente imports relativos).

### Rotas, lazy loading e prerender

Adicionar uma página exige mexer em **quatro** lugares, que precisam ficar sincronizados:

1. `src/router/pages.ts` — `PAGES` (lazy com `preload`).
2. `src/router/Router.tsx` — `<Route>` dentro de `AppRoutes`.
3. `src/constants/seo.ts` — `PAGE_META` (título/descrição em cada idioma; entra no prerender e no sitemap).
4. `scripts/prerender.js` — `PAGE_SOURCES` (caminho do arquivo fonte, para achar os chunks no manifest).

O build roda um segundo bundle SSR (`src/entry-server.tsx`, `StaticRouter`) e `scripts/prerender.js` gera um HTML por rota e idioma com metatags, `hreflang`, CSS/modulepreload do chunk, `sitemap.xml` e `llms.txt`. O prerender falha o build se uma tag esperada sumir do `index.html` — mexer nas meta tags do template exige ajustar o script. `main.tsx` faz `preloadPage(pathname)` antes do `createRoot` para não piscar o fallback do Suspense sobre o HTML prerenderizado. `vercel.json` usa `cleanUrls` e reescreve para `/` os caminhos desconhecidos, exceto `assets/`, `.well-known/` e os que têm extensão (arquivo inexistente devolve 404); também define a CSP — novos domínios de imagem/API precisam ser liberados lá.

### Wrapped (sazonal)

Rota `/wrapped` + link no `Header` ficam ativos no fim do ano e desativados no resto. Ao desativar, **comente** rota/link (e remova a entrada de `PAGE_META`), sem apagar o código. O ano vem de `WRAPPED_YEAR` (`new Date().getFullYear()`), nunca fixo. `useWrappedData` usa os métodos `user.getweekly*chart` (aceitam intervalo arbitrário, máx. 1000 itens) e `getScrobbleCount`, com `withRetry` porque o Last.fm devolve 500 intermitente em intervalos de um ano.

### Lab (experimentos)

Features novas e experimentais ficam em `/lab/<slug>`, com página em `src/pages/Lab/<Nome>/`. A listagem de `/lab` vem de `LAB_EXPERIMENTS` (`src/constants/lab.ts`), com título/descrição em `lab.experiments.<slug>` nos locales. O header só tem o link "Lab". Um experimento que se firmar pode sair do Lab para uma rota própria.

Peças compartilhadas — um experimento novo só escreve o formulário, a busca e o desenho:
- `useLabExperiment` (`src/hooks/useLabExperiment.ts`): busca (mutation + toast de erro), desenha a imagem, e só anuncia sucesso/rola até ela quando a `<img>` carrega; redesenha ao trocar de idioma sem repetir toast. `useSavedUsername` pré-preenche com o usuário salvo pela home.
- `LabHero` / `LabResult` / `LabPlaceholder` e `PeriodSelect` (`src/components/LabExperiment/`), com as classes `.exp-*` de `LabExperiment.css`.
- Buscas em `src/services/LabService.ts` (o Roast usa `RoastService.ts`, que chama `/api/roast`); cálculo puro (e testado) em `src/utils/compatibility.ts` e `src/utils/labData.ts`; tipos em `src/types/lab.ts`.
- Imagens 4:5 (1080x1350, `LAB_CANVAS`) via `src/utils/labCanvas.ts` (moldura com "semaninha.net · Faça o seu", fotos redondas/quadradas com fallback de inicial), que se apoia em `src/utils/storyCanvas.ts` (também usado pelo Wrapped).

Para adicionar um experimento: entrada em `LAB_EXPERIMENTS`, textos em `lab.experiments.<slug>` + namespace próprio nos três locales, a página, e os 4 registros de rota acima.

### Infra de runtime (`src/config/`)

`sentry.config.ts` (só em produção), `chunkReload.ts` (recarrega uma vez em `vite:preloadError` após deploy), `webVitals.ts`, `queryClient.ts`, `polyfills.ts`.

Analytics: Google Analytics (gtag em `index.html`) + Vercel Web Analytics (tag `/_vercel/insights/script.js` no `index.html`, same-origin; não adicionar o pacote `@vercel/analytics`, contaria em dobro). A CSP do `vercel.json` já quebrou o GA uma vez (jun–nov/2026, `connect-src` sem `*.google-analytics.com`) — ao mexer na CSP, confira no DevTools que os hits `g/collect` continuam saindo.

Anúncios: Ezoic, pelo `@ezoic/react-sdk`. O `EzoicProvider` fica em `LayoutDefault` e injeta os scripts (banner de consentimento primeiro); não os repita no `index.html`. Cada anúncio é um `<AdSlot location="…" />` (`src/components/AdSlot/`), posicionado por nome, sem ID do painel; não repita a mesma posição numa página. O Ezoic não publica a lista de domínios que usa, por isso a CSP libera qualquer origem `https:` em `script-src`, `img-src`, `connect-src` e `frame-src`. Anúncio não aparece em localhost: teste no site publicado com `?ez_js_debugger=1`.

## i18n

i18next com `pt` (padrão/fallback), `en` e `es` em `src/i18n/locales/*.json`. Todo texto visível ao usuário passa por `t()` e precisa existir nos **três** arquivos (`src/i18n/__tests__/locales.test.ts` falha se faltar chave ou interpolação). Um idioma novo entra em `LANGUAGES` (`src/i18n/languages.ts`), em `resources` (`src/i18n/index.ts`) e em `PAGE_META`. (Os `label`s em `TIME_PERIODS`/`CONTENT_TYPES` são legado; a UI traduz.)

**A URL define o idioma:** `pt` na raiz (`/about`), os outros com prefixo (`/en/about`, `/es/about`). O prefixo é o `basename` do router, então `<Link to="/about">`, `useLocation` e as rotas nunca o incluem; trocar de idioma é um `<a>` comum, com recarga. Não troque nem redirecione pelo idioma do navegador: o Googlebot navega em inglês e deixaria de ver as páginas em português. O idioma do navegador só gera a sugestão no topo (`LanguageSuggestion`); só uma escolha explícita, salva em `semaninha-language`, redireciona (`src/i18n/preference.ts`).

## Testes

- Vitest + jsdom + Testing Library; setup em `tests/setup.ts` (mocka `src/config/env`, `matchMedia`, contexto de canvas, `Image`, `URL.createObjectURL`).
- Testes unitários ficam em `__tests__/` ao lado do código; integração em `tests/integration/` (incluindo o handler `api/lastfm.ts`), com MSW (`tests/mocks/handlers.ts` intercepta `/api/lastfm` por `method`).
- Ponta a ponta em `tests/e2e/` com Playwright (`npm run test:e2e`, config em `config/playwright.config.ts`): roda contra o build de produção com Last.fm e Spotify simulados (`fixtures/lastfm.ts`). Testes `@smoke`/`@deployed` rodam também contra cada deploy da Vercel (workflow `E2E`), com as APIs de verdade.
- Mudanças em `services/`, `utils/`, `helpers/` ou `hooks/` devem vir com teste quando o arquivo já tem cobertura.

## Convenções

- Comentários de código e mensagens de commit em inglês, no estilo Conventional Commits (`feat(scope): ...`, `fix(i18n): ...`); títulos/descrições de PR em português.
- `any` é warning no ESLint (evite); variáveis não usadas são erro (prefixe com `_` para ignorar args).
- Não deixe `console.log` residual; `console.error` em caminhos de erro é aceito.
- `.github/copilot-instructions.md` lista os critérios de review do projeto (vazamento de camada, erros silenciosos, duplicação, i18n etc.) — vale seguir os mesmos.

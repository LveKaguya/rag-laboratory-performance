# RAG Laboratory — Frontend Performance Optimization

Astana IT University · Advanced Frontend · Assignment 2  
Aslan Koishigulov · CSE-2604M

How much time does React spend rendering a large collection, and how much time does the browser spend displaying it? Two independently runnable applications use the same 3,000 PostgreSQL 17.5 passages to examine that question.

[Technical report (PDF)](docs/report/Assignment_2_Report.pdf) · [Word report (DOCX)](docs/report/Assignment_2_Report.docx) · [Measurement protocol](docs/results/methodology.md) · [Comparison data](docs/results/comparison.csv)

## Applications and evidence

| Directory | Contents |
|---|---|
| [baseline/](baseline/) | Full table with one mounted row per matching passage |
| [optimized/](optimized/) | Memoized views, a virtualized table and deferred routes |
| [docs/](docs/) | Report, screenshots, selected profiles, measurements, charts and license notices |

The [Knowledge Base](docs/screenshots/knowledge-base.png) lets users search, filter, sort, inspect, add and delete passages. [Experiments](docs/screenshots/experiments.png) simulates BM25, Dense and Hybrid RRF retrieval over a selection. The [Dashboard](docs/screenshots/dashboard.png) summarizes completed runs, compares methods and displays a paginated history. See the [mobile view](docs/screenshots/mobile.png) and [last rows of the optimized table](docs/screenshots/optimized-bottom.png).

## Run locally

Use Node.js `^22.13.0 || ^24.0.0 || >=26.0.0` for the full toolchain. Verification used Node 22.16.0 and npm 10.9.2. Start each application from the repository root in a separate terminal. No database, API keys or external retrieval service are needed.

**Baseline**

```bash
cd baseline
npm ci
npm run dev -- --host 127.0.0.1 --port 5173 --strictPort
```

**Optimized**

```bash
cd optimized
npm ci
npm run dev -- --host 127.0.0.1 --port 5174 --strictPort
```

Open the URL printed by Vite. For a production comparison, run the following from each installed application directory, one version at a time. Stop the preview with Ctrl+C before switching versions.

```bash
npm run typecheck
npm run lint
npm test
npm run build
npm run preview -- --host 127.0.0.1 --port 4173 --strictPort
```

The baseline has 54 tests and the optimized version has 62. On a fresh page, search for `connection` to see 273 results, then choose Release Notes to see nine. Clear the filters, run BM25 with `connection timeout` and Top-K 3, then open Dashboard to review the completed run.

## Implementation

Both [baseline](baseline/package-lock.json) and [optimized](optimized/package-lock.json) lockfiles specify React and React DOM 19.3.1, TypeScript 5.9.3, Redux Toolkit 2.16.0, React Redux 9.3.1, React Router 7.18.7, Recharts 3.11.3, Tailwind CSS 4.3.5, Vite 8.4.4, Vitest 5.1.2 and ESLint 10.17.0. The optimized version adds TanStack React Virtual 3.15.5.

- **Rendering.** Opening a dialog originally repeated filtering and sorting and changed callback identities. The [list hook](optimized/src/features/knowledge-base/hooks/useDocumentList.ts) uses `useMemo` for derived arrays and `useCallback` for handlers. Stable props let `React.memo` skip unchanged views. The experiment form caches a set of selected IDs for membership checks.
- **DOM size.** The [baseline table](baseline/src/features/knowledge-base/components/DocumentTable.tsx) mounts all matches. The [optimized table](optimized/src/features/knowledge-base/components/DocumentTable.tsx) mounts rows near the viewport, measures their heights and uses spacers to retain the scroll range.
- **Loading.** Both builds defer charts until there are matching runs. The [optimized router](optimized/src/app/AppRouter.tsx) also uses `React.lazy` for Experiments and Dashboard. [Suspense and the route error boundary](optimized/src/app/RouteBoundary.tsx) handle pending imports and offer recovery after a failed load.

## Production results

Medians from controlled local Chromium runs on 29 December 2026. Interaction durations include browser presentation. DOM counts refer to the top of the settled collection. Lighthouse used a separate desktop navigation protocol.

| Metric | Baseline | Optimized | Improvement |
|---|---:|---:|---:|
| DOM elements | 69,315 | 553 | 99.20% |
| Mounted rows | 3,000 | 17 | 99.43% |
| Open details | 312.31 ms | 18.76 ms | 93.99% |
| Search | 100.00 ms | 25.15 ms | 74.85% |
| Clear search | 676.59 ms | 18.63 ms | 97.25% |
| Initial sorting | 619.28 ms | 19.17 ms | 96.90% |
| Reverse sorting | 194.06 ms | 18.70 ms | 90.36% |
| Lighthouse score | 81 | 100 | +19 points |
| Total Blocking Time | 421.67 ms | 0 ms | 100% |
| Initial JS heap | 21.107 MiB | 4.574 MiB | 78.33% |

Virtualization produced the largest reduction in interaction time. Route splitting reduced initial decoded JavaScript on Knowledge Base from 394,247 to 370,595 bytes compared with the virtualized build. The baseline loaded 345,608 bytes. Initial JS transfer increased 7.78% over baseline, while total generated JS grew from 758,498 to 809,851 bytes. The dataset still transfers in full.

## Data and limitations

The local JSON contains real passages from the [PostgreSQL 17.5 documentation archive](https://ftp.postgresql.org/pub/source/v17.5/postgresql-17.5-docs.tar.gz). The PostgreSQL Global Development Group and the Regents of the University of California retain their respective copyrights. Keep the notices with the [baseline data](baseline/public/data/postgresql-17.5/NOTICE.txt) and [optimized data](optimized/public/data/postgresql-17.5/NOTICE.txt). See also the [Inter](docs/licenses/Inter.txt) and [Lucide](docs/licenses/Lucide.txt) licenses.

The 2,764 documentation passages, 196 release notes and 40 troubleshooting entries include no FAQs. Users can add them. Imported `createdAt` values use the 8 May 2025 UTC snapshot or the applicable release date. Stable sorting preserves source order for ties.

Redux and the mock services keep changes in memory until reload. Ranking, scores, relevance labels and reported retrieval latency are simulated. The browser measurements describe one local environment. Extremely rapid Tab input can outrun virtual row mounting. Paced keyboard checks passed.

## Academic disclosure

ChatGPT and Codex assisted with requirements analysis, architecture planning, code generation, debugging, testing, diagrams, documentation, verification and report drafting. The student is responsible for reviewing the work, its originality and accuracy, and explaining the implementation independently.

# Measurement protocol

The [report](../report/Assignment_2_Report.pdf) compares four builds. This repository contains the two endpoints. The intermediate observations help separate rendering and loading changes.

| Data key | Report and chart label | Change |
|---|---|---|
| baseline | Baseline | Full table and lazy charts |
| memoization | Stage A | Cached filtering, sorting and selection, stable callbacks and memoized views |
| virtualization | Phase 3 | Virtualized rows, measurement and focus handling |
| optimized | Phase 4 / Final | Deferred Experiments and Dashboard routes |

[Results JSON](results.json) lists the columns for each measurement, including the ordered observations, median, minimum and maximum. [Comparison CSV](comparison.csv) gives selected endpoint medians. Reduction is 100 × (baseline − optimized) / baseline. Negative percentages indicate increases. Zero denominators have no percentage. Scores use point differences. Each column is summarized independently. Charts show medians and observed ranges, with separate scales per panel.

The archive paths and automation named in the report refer to the full experimental archive retained separately. The following procedure can be used with the two [production previews](../../README.md). The full benchmark ran on 29 December 2026. A Tailwind directive in the baseline retains the sticky utility previously detected in local documentation. Both submitted builds reproduced the measured production files byte for byte.

## Conditions

CachyOS Linux x86-64, Core i7-14650HX, 31.11 GiB RAM, Node 22.16.0, npm 10.9.2, Puppeteer Core 24.43.1 and headless Chromium 159.0.8154.112. Use loopback previews sequentially, fresh contexts, HTTP cache disabled, 1440 × 1000 CSS pixels, DPR 1 and no CPU or network throttling except for Lighthouse. Wait for the collection, fonts and mounted rows. Versions rotated between rounds. OS and process caches may remain warm. The two mock delays are 500 ms for document operations and 950 ms for experiment execution.

## A · Collection size

Repeat three times. Count page elements with `document.querySelectorAll('*').length` and data rows with `document.querySelectorAll('tbody tr[data-document-id]').length` at the top, midpoint and bottom of the scroll range. Exclude spacer rows. Check the 3,000 IDs against the stable descending date order. The original test sampled the virtual range at 201 evenly spaced positions. The two builds produced identical top screenshots. [DOM comparison](charts/dom.svg)

## B · Interactions

Run one excluded warm-up sequence, then five fresh sequences per build. Begin at the top with all types and newest first. Open the first title, close with Escape, paste `connection` once, select all and clear with Backspace, sort ascending, return to descending and select Release Notes with End. Reset to All with Home before selecting FAQ with F. Expect 273 search matches, 3,000 after clearing, 196 release notes and zero FAQs. Check the combined search and Release Notes separately for nine matches.

In Chromium Performance, trace each initiating click or keydown through presentation. Use the V keydown for a trusted Ctrl+V paste. EventTiming duration includes input delay, processing and presentation delay. This measures a single event. It does not estimate page INP. Style/layout and rendering use overlapping trace intervals clipped to the event, counting each interval once within its category. Do not add these to the event duration. [Interaction comparison](charts/interactions.svg)

React DevTools development profiles form a separate sample. The [commit extract](../profiling/react-profiler/commits.csv) reports recorded render time, inclusive DocumentTable time and TypeBadge render counts. A blank table time indicates a skipped render. The baseline opening commits rendered 3,000 badges each. The [memoized](../profiling/react-profiler/memoization.png) and [virtualized](../profiling/react-profiler/virtualization.png) captures show skipped table updates. No baseline screenshot accompanied the baseline exports.

## C · Desktop Lighthouse

Run three independent Performance audits of `/knowledge-base` for baseline, virtualization and optimized. Use Lighthouse CLI 13.9.1 on Node 22.22.0 with the desktop preset, fresh storage, 1350 × 940, DPR 1, simulated 40 ms RTT, 10,240 Kbps and 1× CPU. From a separate output directory, use a compatible CLI with the preview on port 4173. Rename the output between runs.

```bash
lighthouse http://127.0.0.1:4173/knowledge-base --preset=desktop --only-categories=performance --chrome-flags="--headless=new" --output=json --output-path=./audit.json
```

The [baseline](../profiling/lighthouse/baseline.report.json) and [optimized](../profiling/lighthouse/optimized.report.json) reports are the first runs. The JSON summary retains all nine audits. LCP was the Knowledge Base heading in every audit. Its paint time does not establish when the list was usable. Lighthouse samples the DOM separately from experiment A. [Navigation](charts/lighthouse.svg) · [Main thread](charts/main-thread.svg)

## D · Network

For the same three builds, record three cold visits each to `/knowledge-base`, `/experiments` and `/dashboard`. From Knowledge Base, open Experiments and run BM25 over all documents with `connection timeout` and Top-K 3. Visit Dashboard, verify one run and the charts, then repeat navigation. No JS, CSS or JSON downloaded again within the same page.

JS body size is decoded. JS, CSS and JSON transfers use Resource Timing transferSize. Total transfer sums CDP Network.loadingFinished encodedDataLength across requests, including HTML, fonts and icons. These accounting methods have different overhead. Deferred JS equals generated JS on disk minus the scripts loaded by the cold route. [JavaScript comparison](charts/javascript.svg)

## E · Heap and keyboard

In three new contexts per build, collect garbage through CDP before measuring used V8 heap, nodes and listeners. Scroll down and back three times in 12 increments each way. Settle at the top and repeat collection and measurement. Report paired changes. Heap covers only part of browser memory. This short test cannot establish a leak. [Memory comparison](charts/memory.svg)

For each virtualized build, send 44 Tabs from the first title, open the 23rd title with Enter and close with Escape. Check focus restoration. Run five trials per pace with four frames, one frame and no explicit frame wait between keys. Both paced conditions passed throughout. One Phase 3 burst lost focus. All five final bursts passed, though earlier testing found an intermittent burst limitation in both builds. Screen readers were outside the test scope.

# Match Insights

A student-side prototype for Handshake's **Build Your Take on a Handshake Feature** challenge. Compare a fictional résumé with a listing, inspect the evidence behind the match, then decide what to improve before applying.

[Open the live demo](https://grimkyle.github.io/handshake-match-insights/) · GitHub Pages scores résumés in your browser. No account or API key is required.

![Desktop job listing and match panel showing 78 percent skill coverage and a graduation conflict](docs/cover.png)

## Why I picked this

While looking for internships, I saw a job marked as a match even though my graduation date fell outside the window in the description. I wanted to know which parts of my résumé made me a strong candidate and what I could actually do about the gaps.

That experience led to one design rule. **A high skills score must never hide an eligibility issue.** On the first screen, Sam demonstrates six skills and scores 78%, but the graduation date is seven months past the requested window. The student can see both facts before investing time in an application.

## Try it in a minute

1. Click **Python**. The panel quotes the exact résumé line supporting the score.
2. Expand **Graduation date outside range**. Read the other eligibility checks.
3. Select **What if?** and check **React**. The simulated score rises from 78% to 92%. The real score and graduation warning stay put.
4. In **Improvements**, rewrite a bullet, edit the wording, and save a copy. The original remains under **Résumés**. Export the revision with **Download TXT** or **Print / Save PDF**.
5. Upload [Lee's fictional résumé](docs/examples/Lee_Chen_Engineering.pdf) or switch to it in the file picker. See the same role with full skill coverage. Try **Back to jobs** to compare different roles.

All people, employers, job descriptions, documents and applications are fictional. No Handshake login, scraping, or employer messages are involved. This project is independent of Handshake.

## Run it

**Fastest full-stack demo** — use Node.js 24 in this folder. No dependency installation or API key is needed for the included snapshot.

```sh
npm run demo
```

Open [localhost on port 3000](http://127.0.0.1:3000). The snapshot talks to the real Node scoring endpoint. For a client-only preview, open [demo/index.html](demo/index.html) directly in a modern browser. Download the project first. GitHub's file viewer only shows source code.

**Develop from source** — use these commands when editing the React UI.

```sh
npm install
npm run dev
```

**Build and run the production app locally**

```sh
npm run check
npm start
```

Use Node 24 throughout. Set PORT in the environment to change ports. Stop the running process before switching modes. The portable HTML snapshot is frozen and does not reflect edits. GitHub Pages serves the snapshot from the gh-pages branch.

[Deployment notes](docs/PUBLISH.md) · [Mobile screenshot](docs/mobile.png) · [Example PDFs](docs/examples)

## Project structure

| Path | Responsibility |
|---|---|
| `frontend/src/App.tsx` | React job screen, job switching, saved jobs and simulated applications |
| `frontend/src/Insights.tsx` | Scoring panel, evidence, improvement plan, rewrite editor and what-if controls |
| `frontend/src/Documents.tsx` and `pdf.ts` | PDF.js extraction, paste, review, versions and exports |
| `frontend/src/extract.ts` and `rewrite.ts` | Local text analysis, evidence snippets and draft suggestions |
| `shared/catalog.ts` | Fictional roles, dates, skill priorities and project suggestions |
| `shared/score.ts` | Pure scoring and eligibility logic shared by the API and local fallback |
| `api/analyze.ts` | Node HTTP endpoint for Vercel and local servers |
| `backend/` | Express + Vite server, request validation, optional AI coach and lightweight snapshot server |
| `tests/` | Node unit and HTTP integration tests plus Playwright UI flows |
| `demo/` | Standalone release snapshot with React, fonts, UI and PDF.js embedded |

The UI uses TypeScript, React, CSS and Tailwind utilities. The header, job metadata and button layout follow the supplied Handshake reference. The paper airplane and mock employer logos are local SVGs. The analysis panel moves directly below the job actions on small screens.

## One implementation choice

The browser extracts text once and keeps the original evidence with the document. It sends a small, typed set of signals to the API. A student can click the Python chip to see their original sentence without the server ever needing to receive it.

The client sends a JSON POST to `/api/analyze` with a catalog job ID, an advice flag, per-skill levels, graduation month, eligibility flags and four résumé-quality checks. The server validates the allowlisted fields, applies the role weights and returns the score, per-skill points, missing evidence and checks. It rejects unexpected fields and bodies over 4 KB. If the server is unreachable, the browser uses the same pure scoring function. **How it’s scored** identifies the active mode.

Scores are a coaching tool. The client can change its own signals, so employers should never use this endpoint as a screening or verification service.

## How the analysis works

- Each job assigns 100 points across its skills. A direct term in an action-oriented example receives full credit. A simple mention or related concept earns half. No evidence earns zero. Only the strongest line for a skill counts.
- For a few concepts the analyzer also computes cosine similarity on binary groups of related terms. For example, an HTTP route returning JSON can surface as related API work. This is a small hand-built vocabulary. It does not require a remote embedding service.
- **Skill coverage**, **résumé writing checks** and **eligibility** stay separate. The four writing checks cover sections, action verbs, measurable scope and skills used in context. No score represents interview odds or an actual employer rating.
- Dates are inclusive. The parser treats spring as May, summer as July, fall as October and winter as December. Missing or ambiguous dates prompt review. Work authorization needs an explicit statement. Location and class standing depend on what the fictional résumé says.
- The simulator adds only unearned points. It never edits the document. Rewrite suggestions use curated sample edits and simple patterns. Where a result is unknown, the student must replace a prompt with an accurate detail or discard it.

## Assumptions and limits

The listing is structured fixture data. No production API, authentication or database is needed for this one-flow demo. Everything the student edits is in memory and disappears on refresh. The browser reads text PDFs up to 5 MB and six pages, or TXT files, with a 24,000-character text limit. Scans need OCR elsewhere. Check the extracted text before analyzing a multi-column document. Exports produce a clean text layout rather than retaining the uploaded PDF's typography.

The rules can miss synonyms, confuse dates or misread a skill in context. A student can inspect the evidence and correct the text. The next experiment would compare the evidence labels with annotations from students using synthetic résumés and measure how often each skill is misidentified.

## Tests

```sh
npm test
npm run typecheck
npm run build
npx playwright install chromium
npm run test:e2e
```

The Node tests run without installing packages. Install dependencies before type-checking or building. Playwright launches the production server on port 3197 and exercises desktop and mobile views. GitHub Actions runs these checks on pushes and pull requests.

## How I worked with AI

I chose the résumé analyzer and the problem it addresses. I used ChatGPT and Codex to develop the interface, generate fictional examples, implement the frontend and API, draft the scoring rules, run tests and prepare documentation. AI-assisted testing found an issue where evidence stopped opening after a server response. Matching rows by skill ID fixed it.

Agent rules for this project are to use fictional examples, keep API keys out of the browser and check proposed changes against the sample résumés. The AI-assisted scoring rules keep graduation eligibility separate because a high skills score could otherwise hide an eligibility conflict.

Runtime AI is optional. Set the server-only variables in [the environment example](.env.example) to enable an extra project idea under Improvements. The coach receives only a fictional job title and a skill label. It cannot change the numeric score. Without a provider the app still provides local rewrite suggestions and project ideas.

## Credits

DM Sans is distributed under the [SIL Open Font License](frontend/public/fonts/OFL.txt). Selected Lucide icons use the [ISC and MIT licenses](docs/LUCIDE-LICENSE.txt). The standalone snapshot carries notices for React, React DOM, Scheduler and PDF.js. Handshake's name and visual identity are used for this independent student challenge.

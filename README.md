# FocusList

A small task-manager web app built for CSE325 (Assignment 3), extended with a
test suite and CI/CD pipeline for Assignment 4.

## Project structure

```
index.html              — the app UI
src/taskUtils.js        — pure task logic (unit tested)
src/app.js              — DOM wiring, uses taskUtils.js
tests/taskUtils.test.js — Jest test scaffold (extend using Codex, see below)
USER_STORIES.md         — requirements to feed into Codex for test generation
scripts/ai-review.js    — AI-assisted build review step, runs in CI on failures
.github/workflows/ci.yml— GitHub Actions pipeline (test -> AI review -> deploy)
```

## 1. Push this to GitHub

```bash
cd focuslist-repo
git init
git add .
git commit -m "Initial commit: FocusList app with tests and CI/CD"
git branch -M main
git remote add origin https://github.com/<your-username>/focuslist.git
git push -u origin main
```

(Create the empty repo first at github.com/new — don't initialize it with a
README there, since this folder already has one.)

## 2. Generate the rest of the test cases with Codex

1. Open this folder in VS Code with the OpenAI Codex extension enabled.
2. Open `tests/taskUtils.test.js` — one example test is already there.
3. Open `USER_STORIES.md` alongside it for context.
4. In Codex chat, prompt something like:
   > Based on the user stories and edge cases in USER_STORIES.md, write Jest
   > test cases for every exported function in src/taskUtils.js. Include
   > functional cases, edge cases, and error handling cases.
5. Review what it generates, paste it into the test file below the marked line.
6. Run the suite locally:
   ```bash
   npm install
   npm test
   ```
7. Screenshot the terminal output (pass/fail summary) for your report.

## 3. Enable GitHub Pages

Repo Settings → Pages → Source → set to "Deploy from a branch" → branch
`gh-pages` (this branch is created automatically the first time the pipeline
runs successfully).

## 4. (Optional but recommended) Enable the AI build-review step

Repo Settings → Secrets and variables → Actions → New repository secret:
- Name: `ANTHROPIC_API_KEY`
- Value: your Claude API key (console.anthropic.com)

Without this secret, the pipeline still runs fine — the AI review step just
prints a plain failure summary instead of a Claude-generated diagnosis.

## 5. Trigger the pipeline and capture evidence

Push any commit (or intentionally break a test once, then fix it, and push
again) to trigger the workflow. Go to the **Actions** tab on GitHub to see:
- The `test` job (Jest run, and the AI build review step's log output)
- The `deploy` job (only runs if tests passed)

Screenshot both the Actions run summary and the expanded log of the AI review
step for your Assignment 4 report.

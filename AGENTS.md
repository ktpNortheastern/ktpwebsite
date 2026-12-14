# AGENTS.md

The KTP Northeastern website. Members, the FAQ, gallery, projects and rush events are content that brothers edit through the CMS, so most commits on `main` come from the CMS, not from developers. Webmasters rotate, so keep the code readable and lean.

## Repo layout

- `src/app`: Next.js App Router pages, one folder per route.
- `src/components`: components, one folder per page, plus `ui` for shared pieces and `layout` for the nav and footer.
- `src/lib`: helpers. `content.ts` reads the Markdown in `content/`.
- `content`: site content as Markdown with front matter, one folder per collection.
- `public/admin`: the Decap CMS. `config.yml` defines every collection and field.
- `docs`: design feedback and the integration spec.

## Commands

Run from the repo root with Bun:

- Install: `bun install`
- Run: `bun dev`
- Lint: `bun run lint`
- Type check: `bunx tsc --noEmit`
- Build: `bun run build`

This Next.js version may differ from what you know. Read the guides in `node_modules/next/dist/docs/` before writing Next.js code.

## How we work

- Work on a branch in its own git worktree, one topic per PR.
- Small slices, one commit per step. Commit each fix on its own once it works, never batch unrelated fixes.
- Verify every UI change or fix live in the browser before committing, at desktop and phone widths.
- Delete dead code your change made unused. Mention other dead code in the PR, don't delete it.
- Ask when a choice is hard to undo or changes how the site looks or behaves beyond the request. Otherwise decide, and list it under Decisions in the PR.
- Plain language in comments and docs, no em dashes.
- Deviating from these rules is fine, but say why in the PR.

## Content and the CMS

- Brothers edit `content/` through the CMS at `/admin`, which commits straight to `main`. Don't hand-edit content files.
- Never change content problems yourself (copy, names, typos), even an obvious one. File an issue with the `content` label so a brother fixes it in the CMS.
- A new or renamed field goes in `public/admin/config.yml` and in the code that reads it, in the same PR.

## The human owns decisions

Every PR lists its decisions in the technical details: what was chosen, the alternative, and what the human should check.

The human reviews decisions, design changes, the CMS config and dependencies. Everything else they can skim.

## Guardrails

- Ask before adding a dependency or changing anything outside this repo.
- No secrets in the repo. Never swallow errors.
- Never force push, rewrite history or push to main without asking first.
- No AI attribution: no Co-Authored-By trailer on commits, no "Generated with" line in PRs.
- Commits use Conventional Commits with a scope, like `feat(members): add the hand art`. The body is one or two sentences on why.

## Issues and PRs

PRs use `.github/pull_request_template.md` and issues use `.github/ISSUE_TEMPLATE/`. Both have the same shape:

- **Signed header.** The first line says who wrote it and who it's for, like **Claude → Jerome**.
- **A top section for humans, readable in 30 seconds.** Summary (1 or 2 plain sentences, no file paths or jargon), What changed or What's needed (3 to 5 bullets about what users see), How to check (one line), and Screenshots.
- **Screenshots.** Any PR or issue about the UI has a before and after screenshot. Upload the image to GitHub, don't commit it to the repo.
- **Technical details collapsed.** Files, root cause, approach, alternatives, decisions and follow-ups go inside `<details><summary>Technical details</summary>`.
- **Titles describe what users see**, after the Conventional Commits prefix, like `fix(members): show every class on phones`, not `fix(members): refactor ClassSection`.
- **Too big to summarize?** If the summary needs more than 2 sentences, split the issue or PR.
- **Labels:** `bug`, `mobile`, `design`, `a11y`, `content`, `perf`.

## Definition of done

Checked in the browser, types check, lint clean, build passes.

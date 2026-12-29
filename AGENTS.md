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

Before opening a PR, run lint, types and build above, then run these checks:

- `bun run lint` also rejects raw `<img>` tags. For intentional uses, explain why and disable `@next/next/no-img-element` on that line only.
- `bun checks/content.mjs` checks required CMS fields, local image paths and unique slugs per collection. Pushes to main use `--warn`.
- `bun checks/images.mjs` warns about public images over 500 KB.
- Install Chromium once with `bunx playwright install --only-shell chromium`.
- `bunx playwright test` starts the built site and checks every page at 390, 768, 1024 and 1440px. Failure screenshots go in `test-results/`.
  - Pages must fit horizontally and member, Why Rush and project cards must show their text in full.
  - The mobile menu must open and every expected header link must load. Standalone pages still get page checks.
  - Console errors, uncaught exceptions and hydration warnings fail the check.
  - Tap targets must measure at least 44 by 44px at 390px, including open class options and revealed member links.
  - Images must load from the site and decode successfully.
  - Only listed violations in `checks/layout-baseline.ts` warn. Remove each entry in its fix PR and keep the baseline empty before deploy.

This Next.js version may differ from what you know. Read the guides in `node_modules/next/dist/docs/` before writing Next.js code.

## How we work

- Work on a branch in its own git worktree, one topic per PR.
- When work depends on an unmerged PR, target its branch and register the PRs as a native GitHub stack. Independent PRs target `main`.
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

Every PR lists its decisions under Notes for the reviewer: what was chosen, the alternative, and what to check.

The reviewer looks closely at decisions, design changes, the CMS config and dependencies. Everything else they can skim.

## Guardrails

- Ask before adding a dependency or changing anything outside this repo.
- No secrets in the repo. Never swallow errors.
- Never force push, rewrite history or push to main without asking first.
- No Co-Authored-By trailers on commits and no "Generated with" footer in PRs.
- Commits use Conventional Commits with a scope, like `feat(members): add the hand art`. The body is one or two sentences on why.

## Issues and PRs

PRs use `.github/pull_request_template.md` and issues use `.github/ISSUE_TEMPLATE/issue.md`.

- **Written for the person who opens it.** Draft the description, but the human who opens the PR or issue edits it into their own words and can explain every line.
- **No conversation history.** Write for a reader who never saw your chat. Don't mention earlier attempts, prompts or "as discussed".
- **Short.** The summary is 1 or 2 plain sentences about what users notice, no file paths. If it needs more, split the PR.
- **Screenshots.** Any visible change gets a before and after at phone and desktop width. Upload images to GitHub (`gh pr create --attach ./after.png`), don't commit them.
- **Don't list routine checks.** CI runs lint, types and build, so don't repeat that they passed. Do mention anything you checked by hand that CI can't, like how it looks on a phone.
- **Titles describe what users see**, after the Conventional Commits prefix, like `fix(members): show every class on phones`, not `fix(members): refactor ClassSection`.
- **Labels:** `bug`, `mobile`, `design`, `a11y`, `content`, `perf`, `feature`.
- Use `needs-jerome-mihika` on issues and PRs when Jerome or Mihika needs to act. If only one has the needed access, name that person next to the step. Keep secrets out of the description.
- Track launch progress only in the pinned deploy checklist (#14). Link each PR beside its item when opened. Check the item once the PR merges. Keep account setup and live verification separate and check them only when confirmed.

## Reporting CI failures

- Confirm the cause before filing. Search open and closed issues by symptom and component, then add evidence to a matching open issue. Leave resolved issues alone. Link a past fix if the problem has returned.
- File one issue per underlying problem. Group a shared menu failure across pages and a member card failure across widths. Keep an unrelated form problem separate, even on the same page.
- Use the visitor's words in titles and failure messages, like "Some menu links are hard to tap on phones". Put pages, widths, affected elements, measurements, expected behavior and steps to reproduce in the body. Attach representative screenshots from `failing-pages` when available.
- Every phone control needs a clickable area of at least 44 by 44 CSS pixels, even when an accessibility exception would allow less. Prefer expanding the clickable area into free space without overlapping nearby controls.
- Compare the fix with Figma on phone and desktop. Check spacing, type, alignment and ease of use by hand. Keep unrelated styling intact. Passing CI cannot tell you whether the page looks good.

## Definition of done

Checked in the browser, types check, lint clean, build passes. CI (`.github/workflows/ci.yml`) runs the checks above on every PR. Checking it in the browser is still on you.

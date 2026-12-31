import type { Reporter, TestCase, TestResult } from "@playwright/test/reporter";
import { appendFileSync } from "node:fs";

type Problem = { title: string; where: string; details: string[] };

// Parallel workers see one page at a time. Show each measurement once with all affected pages.
export default class IssueReporter implements Reporter {
  private groups = new Map<string, Map<string, Set<string>>>();

  onTestEnd(test: TestCase, result: TestResult) {
    if (result.status === test.expectedStatus || result.status === "skipped") return;
    for (const { type, description } of result.annotations) {
      if (type !== "problem" || !description) continue;
      const { title, where, details }: Problem = JSON.parse(description);
      const evidence = this.groups.get(title) ?? new Map<string, Set<string>>();
      for (const detail of details) {
        const pages = evidence.get(detail) ?? new Set<string>();
        pages.add(where);
        evidence.set(detail, pages);
      }
      this.groups.set(title, evidence);
    }
  }

  onEnd() {
    if (!this.groups.size) return;
    const lines = [
      "## Website problems to review",
      "Open the pages at the widths below. For menu problems, open the menu first. Compare the failing-pages screenshots.",
      "Confirm the cause and search open and closed issues before filing one report per fix.",
    ];
    for (const [title, evidence] of this.groups) {
      lines.push("", "### " + title);
      const rows = [...evidence].map(([detail, pages]) => ({
        detail, where: [...pages].sort().join(", "),
      })).sort((a, b) => a.where.localeCompare(b.where));
      let previous = "";
      for (const { detail, where } of rows) {
        if (where !== previous) lines.push("", "**" + where + "**", "");
        lines.push("- `" + detail.replace(/[`\r\n]/g, " ") + "`");
        previous = where;
      }
    }
    const summary = lines.join("\n") + "\n";
    console.log(summary);
    if (process.env.GITHUB_STEP_SUMMARY)
      appendFileSync(process.env.GITHUB_STEP_SUMMARY, summary);
  }
}

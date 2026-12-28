import { Glob } from "bun";
import { statSync } from "node:fs";

for (const file of new Glob("public/**/*").scanSync()) {
  if (!/\.(png|jpe?g|webp|avif|gif|svg|ico)$/i.test(file)) continue;
  const bytes = statSync(file).size;
  if (bytes > 500_000)
    console.warn(`::warning file=${file}::${file} is ${Math.ceil(bytes / 1000)} KB. Aim for 500 KB or less.`);
}

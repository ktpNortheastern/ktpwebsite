import { Glob, YAML } from "bun";
import matter from "gray-matter";
import { readFileSync, statSync } from "node:fs";
import { resolve, sep } from "node:path";

const read = file => readFileSync(file, "utf8");
const { collections } = YAML.parse(read("public/admin/config.yml"));
const advisory = process.argv.includes("--warn");

function problem(file, message) {
  console.error(`::${advisory ? "warning" : "error"} file=${file}::${file} - ${message}`);
  if (!advisory) process.exitCode = 1;
}

for (const { folder, fields, files } of collections) {
  const entries = files ?? Array.from(new Glob("*.md").scanSync(folder),
    name => ({ file: folder + "/" + name, fields }));
  const slugs = new Map();
  for (const entry of entries) {
    const { file } = entry;
    try {
      const { data } = matter(read(file));
      const slug = (data.slug ?? file.split("/").pop().slice(0, -3)).trim().toLowerCase();
      if (slugs.has(slug)) problem(file, "This entry uses the same address as " + slugs.get(slug));
      slugs.set(slug, file);
      for (const field of entry.fields) {
        const value = String(data[field.name] ?? "").trim();
        if (!value && field.required !== false) problem(file, "Fill in the required field " + field.name);
        if (!value || field.widget !== "image") continue;
        const path = resolve("public", "." + value);
        if (!/^\/(?![\\/])/.test(value) || !path.startsWith(resolve("public") + sep))
          problem(file, "Choose an image saved on this site for " + field.name + ". Current value is " + value);
        else if (!statSync(path, { throwIfNoEntry: false })?.isFile())
          problem(file, "The image could not be found at " + value);
      }
    } catch (error) {
      problem(file, error.message);
    }
  }
}

import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const sourceRoots = ["src", "src-tauri/src"];
const forbidden = [
  {
    name: "runtime Google favicon URLs",
    pattern: /https:\/\/www\.google\.com\/s2\/favicons/i,
  },
  {
    name: "runtime Google Fonts URLs",
    pattern: /https:\/\/fonts\.(googleapis|gstatic)\.com/i,
  },
  {
    name: "Windows executable aliases in the macOS app UI",
    pattern: /aliases:\s*\[[^\]]*\.exe/i,
  },
];

const offenders = [];

for (const root of sourceRoots) {
  for (const file of walk(root)) {
    if (!/\.(css|ts|tsx|rs)$/.test(file)) continue;

    const contents = readFileSync(file, "utf8");
    for (const check of forbidden) {
      if (check.pattern.test(contents)) {
        offenders.push({ file, check: check.name });
        break;
      }
    }
  }
}

if (offenders.length > 0) {
  console.error("Local-only check failed:");
  for (const offender of offenders) console.error(`- ${offender.file}: ${offender.check}`);
  process.exit(1);
}

function* walk(dir) {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    const stat = statSync(path);
    if (stat.isDirectory()) {
      yield* walk(path);
    } else {
      yield path;
    }
  }
}

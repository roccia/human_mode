import { readFileSync } from "node:fs";

const groupsSource = readFileSync("src/domain/detectionGroups.ts", "utf8");
const catalogSource = readFileSync("src-tauri/src/catalog.rs", "utf8");

const rulesBlock = between(catalogSource, "pub(crate) const RULES", "pub(crate) const WEB_TARGETS");
const webTargetsBlock = catalogSource.slice(catalogSource.indexOf("pub(crate) const WEB_TARGETS"));

const ruleIds = extractRustIds(rulesBlock);
const webIds = extractRustIds(webTargetsBlock);
const groupIds = extractDetectionGroupIds(groupsSource);
const referencedRuleIds = extractArrayValues(groupsSource, "ruleIds");
const referencedWebIds = extractArrayValues(groupsSource, "webIds");

const failures = [
  ...duplicates(groupIds).map((id) => `duplicate detection group id: ${id}`),
  ...missingFrom(referencedRuleIds, ruleIds).map((id) => `unknown ruleId in detectionGroups.ts: ${id}`),
  ...missingFrom(referencedWebIds, webIds).map((id) => `unknown webId in detectionGroups.ts: ${id}`),
];

if (failures.length > 0) {
  console.error("Catalog link check failed:");
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

function between(value, startMarker, endMarker) {
  const start = value.indexOf(startMarker);
  const end = value.indexOf(endMarker);
  if (start === -1 || end === -1 || end <= start) return "";
  return value.slice(start, end);
}

function extractRustIds(value) {
  return new Set([...value.matchAll(/id:\s*"([^"]+)"/g)].map((match) => match[1]));
}

function extractDetectionGroupIds(value) {
  return [...value.matchAll(/\{\s*id:\s*"([^"]+)"/g)].map((match) => match[1]);
}

function extractArrayValues(value, property) {
  const ids = new Set();
  const arrayRegex = new RegExp(`${property}:\\s*\\[([^\\]]*)\\]`, "g");
  for (const arrayMatch of value.matchAll(arrayRegex)) {
    for (const valueMatch of arrayMatch[1].matchAll(/"([^"]+)"/g)) {
      ids.add(valueMatch[1]);
    }
  }
  return ids;
}

function missingFrom(values, allowed) {
  return [...values].filter((value) => !allowed.has(value));
}

function duplicates(values) {
  const seen = new Set();
  const repeated = new Set();
  for (const value of values) {
    if (seen.has(value)) repeated.add(value);
    seen.add(value);
  }
  return [...repeated];
}

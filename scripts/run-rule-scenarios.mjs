import { mkdir, rm, writeFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const outDir = path.join(root, "work", "scenario-dist");
const nodeBin = process.execPath;
const tscBin = path.join(root, "node_modules", "typescript", "bin", "tsc");

await rm(outDir, { recursive: true, force: true });
await mkdir(outDir, { recursive: true });
await writeFile(path.join(outDir, "package.json"), "{\"type\":\"commonjs\"}\n");

execFileSync(nodeBin, [
  tscBin,
  "--ignoreConfig",
  "--outDir",
  outDir,
  "--rootDir",
  root,
  "--module",
  "commonjs",
  "--target",
  "es2020",
  "--moduleResolution",
  "node",
  "--ignoreDeprecations",
  "6.0",
  "--esModuleInterop",
  "true",
  "--skipLibCheck",
  "true",
  "data/mockScenarios.ts",
  "lib/defaults.ts",
  "lib/rules.ts",
  "lib/safety.ts",
  "lib/types.ts",
], { cwd: root, stdio: "inherit" });

const require = createRequire(path.join(outDir, "runner.cjs"));
const { mockScenarios } = require("./data/mockScenarios.js");
const { analyzePatterns, buildRecommendationPlan, buildWeatherTags, prioritizePatterns, buildActionPlan, buildRecommendedAcupoints } = require("./lib/rules.js");
const { evaluateRisk } = require("./lib/safety.js");

const results = mockScenarios.map((scenario) => {
  const risk = evaluateRisk(scenario.questionnaire);
  const tendencies = analyzePatterns(scenario.tongue, scenario.questionnaire);
  const priority = prioritizePatterns(tendencies, scenario.questionnaire, risk.blocked);
  const recommendationPlan = buildRecommendationPlan(priority, risk.blocked);
  const actionPlan = buildActionPlan(priority, risk.blocked);
  const recommendedAcupoints = buildRecommendedAcupoints(priority, risk.blocked);
  return {
    id: scenario.id,
    name: scenario.name,
    weather: buildWeatherTags(tendencies, scenario.questionnaire),
    blocked: risk.blocked,
    riskReasons: risk.reasons,
    primaryPattern: priority.primaryPattern?.key,
    secondaryPatterns: priority.secondaryPatterns.map((item) => item.key),
    deprioritizedPatterns: priority.deprioritizedPatterns.map((item) => item.key),
    actionPlan,
    tendencies: tendencies.map((item) => ({
      key: item.key,
      confidence: item.confidence,
      evidence: item.evidence,
    })),
    recommendationPlan,
    recommendedAcupoints: recommendedAcupoints.map((item) => `${item.name}（${item.usage}）`),
  };
});

console.log(JSON.stringify(results, null, 2));

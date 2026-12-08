// CanopyWatch data and score-formula checks. No dependencies: node --test tests/*.test.js
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { HTML, extract, extractFunctions } = require("./extract.js");

const N = extract("neighborhoods");
const HEAT_MIN = Math.min(...N.map((n) => n.heatPremium));
const HEAT_MAX = Math.max(...N.map((n) => n.heatPremium));
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const g = extractFunctions(["equityScore", "heatRiskScore"], { HEAT_MIN, HEAT_MAX, clamp01, Math });

test("36 neighborhoods, each named once, with values in range", () => {
  assert.equal(N.length, 36);
  assert.equal(new Set(N.map((n) => n.name)).size, 36, "duplicate neighborhood name");
  for (const n of N) {
    assert.ok(n.district, `${n.name}: no district`);
    for (const k of ["canopy", "disability", "pctNonWhite"]) assert.ok(n[k] >= 0 && n[k] <= 100, `${n.name}: ${k}=${n[k]} is not a percentage`);
    assert.ok(n.income > 0 && n.co2 > 0 && n.storm > 0, `${n.name}: income, co2 and storm must be positive`);
    assert.ok(n.heatPremium >= -10 && n.heatPremium <= 15, `${n.name}: heat premium ${n.heatPremium}°F looks wrong`);
  }
});

test("every score stays between 0 and 100", () => {
  for (const n of N) {
    for (const [name, fn] of [["equity", g.equityScore], ["heat risk", g.heatRiskScore]]) {
      const s = fn(n);
      assert.ok(Number.isInteger(s) && s >= 0 && s <= 100, `${n.name}: ${name} score ${s}`);
    }
  }
});

test("the formulas reach their ends: a best case scores 100/0 and a worst case 0/100", () => {
  const best = { canopy: 40, income: 150, heatPremium: HEAT_MIN, disability: 0 };
  const worst = { canopy: 0, income: 0, heatPremium: HEAT_MAX, disability: 45 };
  assert.equal(g.equityScore(best), 100);
  assert.equal(g.heatRiskScore(best), 0);
  assert.equal(g.equityScore(worst), 0);
  assert.equal(g.heatRiskScore(worst), 100);
});

test("more shade means more equity and less heat risk, all else equal", () => {
  const base = { canopy: 10, income: 50, heatPremium: 4, disability: 15 };
  const shadier = { ...base, canopy: 25 };
  assert.ok(g.equityScore(shadier) > g.equityScore(base));
  assert.ok(g.heatRiskScore(shadier) < g.heatRiskScore(base));
});

test("the weights in the code match data/methodology.md", () => {
  const md = fs.readFileSync(path.join(__dirname, "..", "data", "methodology.md"), "utf8");
  for (const w of ["× 35", "× 30", "× 20", "× 15"]) assert.ok(md.includes(w), `methodology.md is missing the ${w} equity weight`);
  const fn = HTML.slice(HTML.indexOf("function equityScore"), HTML.indexOf("function heatRiskScore"));
  for (const w of ["* 35", "* 30", "* 20", "* 15"]) assert.ok(fn.includes(w), `equityScore is missing ${w}`);
});

test("the page keeps its data-honesty note, CSP and identity-first language", () => {
  assert.match(HTML, /approximate estimates/, "the 'approximate estimates' note must stay until data is rebuilt from sources");
  assert.match(HTML, /http-equiv="Content-Security-Policy"/);
  const text = HTML.replace(/Commission on People with Disabilities/g, "");
  assert.doesNotMatch(text, /people with disabilit/i);
});

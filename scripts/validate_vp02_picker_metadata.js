// VP02: exact approved master table, actual catalog loader, length boundaries,
// offline packaging contract, and optional one-time original-field comparison.
"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const { execFileSync } = require("node:child_process");
const root = path.resolve(__dirname, "..");
const read = file => fs.readFileSync(path.join(root, file), "utf8");
const json = file => JSON.parse(read(file));
const helperPath = "verse_games/shared/verse-picker-metadata.js";
const api = require(path.join(root, helperPath));
const ids = json("verse_data/verse_list.json");
const table = read("docs/VP01-VERSE-PICKER-CONTENT-AUDIT.md");
const rowPattern = /^\| ([^|]+) \| \[\x60([^\x60]+)\x60\]\(\.\.\/verse_data\/[^)]+\) \| (\d+) \| (\d+) \| ([^|]+) \| ([^|]+) \|$/gm;
const rows = [...table.matchAll(rowPattern)].map(m => ({
  ref: m[1], id: m[2], wordCount: Number(m[3]), tier: Number(m[4]),
  summary: m[5], topics: m[6].split(", ")
}));
const rowById = new Map(rows.map(row => [row.id, row]));
assert.equal(rows.length, 123);
assert.equal(rowById.size, rows.length, "Duplicate approved row");
assert.equal(ids.length, 124);
assert.equal(new Set(ids).size, ids.length);
assert.deepEqual(fs.readdirSync(path.join(root, "verse_data"))
  .filter(name => name.endsWith(".json") && name !== "verse_list.json").sort(),
  ids.map(id => id + ".json").sort());
const expectedTopics = [
  ["who_god_is", "Who God Is", 23],
  ["gods_creation", "God's Creation", 6],
  ["jesus", "Jesus", 42],
  ["forgiveness_salvation", "Forgiveness & Salvation", 32],
  ["faith_trust", "Faith & Trust", 34],
  ["courage_comfort", "Courage & Comfort", 27],
  ["love_kindness", "Love & Kindness", 17],
  ["wise_choices", "Making Wise Choices", 22],
  ["prayer_praise", "Prayer & Praise", 16],
  ["gods_word_promises", "God's Word & Promises", 15],
  ["holy_spirit", "The Holy Spirit", 8],
  ["gods_kingdom", "God's Kingdom", 17]
];
assert.deepEqual(api.TOPICS.map(t => [t.id, t.label]), expectedTopics.map(t => t.slice(0, 2)));
const topicCounts = new Map(expectedTopics.map(([id]) => [id, 0]));
assert.deepEqual(api.STARTER_VERSE_IDS, [
  "genesis_1_1", "philippians_4_13", "john_3_16",
  "proverbs_3_5", "psalm_46_1", "1_peter_5_7"
]);
assert.equal(new Set(api.STARTER_VERSE_IDS).size, 6);
assert.deepEqual(api.TIER_COLORS, { 1: "#a7cb6f", 2: "#ffc751", 3: "#ff5a51" });
assert.equal(api.INACTIVE_BAR_COLOR, "#e0e0e0");
assert.equal(api.countVerseWords("God’s God's ever-present self\u2011control well\u2010known"), 5);
assert.equal(api.countVerseWords("You—majestic — 'quoted' “word”\n\t2026"), 5);
assert.equal(api.countVerseWords("one–two ... !!! —"), 2);
assert.equal(api.countVerseWords(""), 0);
assert.equal(api.countVerseWords(null), 0);
assert.deepEqual([0, 1, 15, 16, 25, 26, 100, -1, NaN, 1.5].map(api.getVerseLengthTier),
  [0, 1, 1, 2, 2, 3, 3, 0, 0, 0]);
assert.deepEqual(api.getVerseLength("one two"), { wordCount: 2, tier: 1, color: "#a7cb6f" });
assert.deepEqual(api.getVerseLength(null), { wordCount: 0, tier: 0, color: null });
assert.deepEqual(api.normalize(null), { summary: "", topics: [] });
assert.deepEqual(api.normalize({ summary: 3, topics: ["jesus", "bogus", "jesus", null] }),
  { summary: "", topics: ["jesus"] });
assert.deepEqual(api.normalize({ summary: " test ", topics: ["jesus", "faith_trust", "holy_spirit", "gods_kingdom"] }),
  { summary: "test", topics: ["jesus", "faith_trust", "holy_spirit"] });
const baseArg = process.argv.indexOf("--base");
const base = baseArg < 0 ? null : process.argv[baseArg + 1];
if (baseArg >= 0) assert.match(base || "", /^[a-f0-9]{40}$/);
const fromBase = file => execFileSync("git", ["show", base + ":" + file], { cwd: root, encoding: "utf8" });
if (base) assert.equal(read("verse_data/verse_list.json"), fromBase("verse_data/verse_list.json"));
const published = [];
const tiers = [0, 0, 0];
const memberships = [0, 0, 0];
const exceptions = [];
for (const id of ids) {
  assert.match(id, /^[a-z0-9_]+$/);
  const file = "verse_data/" + id + ".json";
  const verse = json(file);
  assert.equal(verse.verseId, id);
  assert.equal(verse.translation, "BSB");
  if (base) {
    const previous = JSON.parse(fromBase(file));
    if (id === "john_11_35") assert.equal(read(file), fromBase(file));
    else {
      const { summary, topics, ...original } = verse;
      assert.deepEqual(original, previous, "Original fields changed: " + id);
    }
  }
  if (id === "john_11_35") {
    assert.equal(verse.published, false);
    assert.ok(!("summary" in verse) && !("topics" in verse));
    assert.ok(!rowById.has(id));
    continue;
  }
  assert.equal(verse.published, true);
  published.push(id);
  const row = rowById.get(id);
  assert.ok(row, "Missing approved row " + id);
  assert.equal(verse.ref, row.ref);
  assert.equal(verse.summary, row.summary);
  assert.equal(typeof verse.summary, "string");
  assert.equal(verse.summary, verse.summary.trim());
  assert.ok(verse.summary);
  const summaryCount = api.countVerseWords(verse.summary);
  if (summaryCount < 5 || summaryCount > 12) exceptions.push([id, summaryCount]);
  assert.deepEqual(verse.topics, row.topics);
  assert.ok(verse.topics.length >= 1 && verse.topics.length <= 3);
  assert.equal(new Set(verse.topics).size, verse.topics.length);
  for (const topic of verse.topics) {
    assert.ok(topicCounts.has(topic), "Unknown topic " + topic);
    topicCounts.set(topic, topicCounts.get(topic) + 1);
  }
  const length = api.getVerseLength(verse.verseText);
  assert.equal(length.wordCount, row.wordCount, id + " word count");
  assert.equal(length.tier, row.tier, id + " tier");
  assert.equal(length.color, api.TIER_COLORS[row.tier]);
  tiers[row.tier - 1]++;
  memberships[verse.topics.length - 1]++;
}
assert.deepEqual([...rowById.keys()].sort(), published.slice().sort());
assert.ok(api.STARTER_VERSE_IDS.every(id => published.includes(id)));
assert.deepEqual(tiers, [23, 75, 25]);
assert.deepEqual(memberships, [17, 76, 30]);
assert.deepEqual([...topicCounts.values()], expectedTopics.map(t => t[2]));
assert.deepEqual(exceptions.sort(), [["genesis_1_1", 3], ["isaiah_46_9_10", 4], ["romans_6_23", 13]]);
// Exercise the real app loader, not a duplicate implementation.
const app = read("app.js");
const match = app.match(/^async function loadVerseList\(\) \{[\s\S]*?^\}/m);
assert.ok(match, "Actual catalog loader required");
const moduleSource = read(helperPath);
async function load(withHelper, malformed = false) {
  const context = vm.createContext({
    window: {}, DATA_DIR: "verse_data/", VERSE_LIST: [], console,
    fetch: async url => ({ ok: true, json: async () => {
      const value = json(url);
      if (malformed && value.verseId === "genesis_1_1") {
        delete value.summary;
        value.topics = ["bogus", "jesus", "jesus"];
      }
      return value;
    } })
  });
  if (withHelper) vm.runInContext(moduleSource, context);
  vm.runInContext(match[0], context);
  await context.loadVerseList();
  return JSON.parse(JSON.stringify(context.VERSE_LIST));
}
async function main() {
  const enriched = await load(true);
  const fallback = await load(false);
  const malformed = await load(true, true);
  assert.equal(enriched.length, 123);
  assert.deepEqual(enriched.map(v => v.id).sort(), published.slice().sort());
  assert.deepEqual(enriched.map(v => v.id), fallback.map(v => v.id));
  for (let i = 0; i < enriched.length; i++) {
    const verse = enriched[i], source = json("verse_data/" + verse.id + ".json");
    assert.equal(verse.summary, source.summary);
    assert.deepEqual(verse.topics, source.topics);
    const { summary, topics, ...oldFields } = verse;
    assert.deepEqual({ ...oldFields, summary: "", topics: [] }, fallback[i]);
  }
  assert.equal(malformed.length, enriched.length);
  const bad = malformed.find(v => v.id === "genesis_1_1");
  assert.deepEqual([bad.summary, bad.topics], ["", ["jesus"]]);
  const index = read("index.html");
  assert.ok(index.includes('<script src="' + helperPath + '"></script>'));
  assert.ok(index.indexOf('<script src="' + helperPath + '">') < index.indexOf('<script src="app.js">'));
  const sw = read("service-worker.js");
  assert.ok(sw.includes('"./' + helperPath + '"'));
  assert.ok(sw.includes("2026_Dec_05_vp02_picker_metadata") || /const CACHE_VERSION = "[^"]+"/.test(sw));
  assert.ok(sw.includes("cacheAllVerseData(cache)"));
  const build = read("scripts/build.js");
  assert.match(build, /"verse_games"/);
  assert.match(build, /"verse_data"/);
  // If the caller has already built dist, check real packaged metadata too.
  if (fs.existsSync(path.join(root, "dist", "index.html"))) {
    assert.equal(read("dist/" + helperPath), moduleSource);
    assert.ok(read("dist/index.html").includes('<script src="' + helperPath + '">'));
    for (const id of ids) assert.equal(read("dist/verse_data/" + id + ".json"), read("verse_data/" + id + ".json"));
  }
  console.log("VP02 PASS: 123 approved rows, 12 topics, six starters, exact lengths, optional metadata fallback, real catalog loader, packaging" +
    (base ? ", all original fields preserved against " + base : "") + ".");
}
main().catch(err => { console.error(err); process.exitCode = 1; });

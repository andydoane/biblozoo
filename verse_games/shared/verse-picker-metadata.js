/* VP02: shared, read-only verse picker metadata and length helpers.
 * No navigation, audio, progress, storage, or UI side effects. */
(function (root, factory) {
  "use strict";
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.BibloZooVersePickerMetadata = api;
})(typeof window !== "undefined" ? window : globalThis, function () {
  "use strict";

  // Stable IDs, display labels and order; topic artwork is a VP06 decision.
  const TOPICS = Object.freeze([
    ["who_god_is", "Who God Is"],
    ["gods_creation", "God's Creation"],
    ["jesus", "Jesus"],
    ["forgiveness_salvation", "Forgiveness & Salvation"],
    ["faith_trust", "Faith & Trust"],
    ["courage_comfort", "Courage & Comfort"],
    ["love_kindness", "Love & Kindness"],
    ["wise_choices", "Making Wise Choices"],
    ["prayer_praise", "Prayer & Praise"],
    ["gods_word_promises", "God's Word & Promises"],
    ["holy_spirit", "The Holy Spirit"],
    ["gods_kingdom", "God's Kingdom"]
  ].map(([id, label]) => Object.freeze({ id, label })));

  const STARTER_VERSE_IDS = Object.freeze([
    "genesis_1_1",
    "philippians_4_13",
    "john_3_16",
    "proverbs_3_5",
    "psalm_46_1",
    "1_peter_5_7"
  ]);

  const TIER_COLORS = Object.freeze({
    1: "#a7cb6f",
    2: "#ffc751",
    3: "#ff5a51"
  });
  const INACTIVE_BAR_COLOR = "#e0e0e0";
  const knownTopics = new Set(TOPICS.map(topic => topic.id));

  // Count stored Scripture only. Apostrophes and ordinary/nonbreaking
  // hyphens inside a word count as part of it; em/en dashes separate words.
  function countVerseWords(verseText) {
    if (typeof verseText !== "string") return 0;
    return (verseText.match(/[\p{L}\p{N}]+(?:['’\u002D\u2010\u2011][\p{L}\p{N}]+)*/gu) || []).length;
  }

  function getVerseLengthTier(wordCount) {
    if (!Number.isSafeInteger(wordCount) || wordCount < 1) return 0;
    return wordCount <= 15 ? 1 : wordCount <= 25 ? 2 : 3;
  }

  function getVerseLength(verseText) {
    const wordCount = countVerseWords(verseText);
    const tier = getVerseLengthTier(wordCount);
    return { wordCount, tier, color: TIER_COLORS[tier] || null };
  }

  // Missing or invalid metadata must never hide an otherwise eligible verse.
  // The source validator, not this defensive loader, enforces full coverage.
  function normalize(verseJson) {
    const summary = typeof verseJson?.summary === "string"
      ? verseJson.summary.trim() : "";
    const topics = Array.isArray(verseJson?.topics)
      ? [...new Set(verseJson.topics.filter(id => knownTopics.has(id)))].slice(0, 3)
      : [];
    return { summary, topics };
  }

  return Object.freeze({
    TOPICS, STARTER_VERSE_IDS, TIER_COLORS, INACTIVE_BAR_COLOR,
    countVerseWords, getVerseLengthTier, getVerseLength, normalize
  });
});

"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root = path.join(__dirname, "..");
const read = name => fs.readFileSync(path.join(root, name), "utf8");
const ids = JSON.parse(read("verse_data/verse_list.json"));
assert.equal(new Set(ids).size, ids.length);
const expected = new Set(ids.map(id => id + "_meaning.mp3"));
const actual = fs.readdirSync(path.join(root, "verse_audio")).filter(f => /_meaning\.mp3$/i.test(f) && f !== "instructions_meaning.mp3");
for (const file of actual) {
  assert(expected.has(file), "Unexpected or incorrectly named Meaning audio: " + file);
  assert(fs.statSync(path.join(root, "verse_audio", file)).size > 0, "Empty recording: " + file);
}
for (const id of ids) {
  const data = JSON.parse(read("verse_data/" + id + ".json"));
  assert.equal(data.verseId, id);
  if (!actual.includes(id + "_meaning.mp3"))
    assert.equal(data.published, false, "Published verse missing Meaning audio: " + id);
}
assert(fs.statSync(path.join(root, "verse_audio/instructions_meaning.mp3")).size > 0);
const app = read("app.js");
const swift = read("ios/App/App/BibloZooNativeSoundPlugin.swift");
const native = read("verse_games/shared/native-learn-tracks.js");
const sw = read("service-worker.js");
assert.match(swift, /soundId\.hasPrefix\("learn-meaning-"\)/);
assert.match(swift, /publishedLearnVerseIDs\.contains\(verseId\)/);
assert.match(swift, /json\["published"\] as\? Bool == true/);
assert.match(swift, /json\["verseId"\] as\? String == verseId/);
assert.match(swift, /meaning \? "_meaning"/);
assert.match(swift, /BibloZooEssentialVoiceSession\.begin/);
assert.match(native, /learn-meaning-\[a-z0-9_\]\+/);
assert.match(native, /reason: "gesture-required"/);
assert.match(app, /Listen to what this verse means\./);
const screen = app.slice(app.indexOf("function screenMeaning("), app.indexOf("function learnSequenceHeaderHtml("));
assert.doesNotMatch(screen, /btnMeaningNext|Read and Continue|Pause/);
assert.match(screen, /State\.meaningError/);
assert.match(screen, /Try Again/);
assert.match(app, /if \(State\.screen !== Screen\.MEANING\) pauseLearnAudioForInterruption\(\)/);
assert.match(app, /menuRecovery\.mode === "meaning"/);
assert.match(app, /recovery\.mode === "meaning" && meaningIdentityMatches/);
assert.match(sw, /verseId \+ "_meaning\.mp3"/);
assert.match(sw, /event\.respondWith\(meaningRangeResponse\(request\)\)/);
assert.match(read("scripts/build.js"), /verse_audio/);
const code = app.slice(app.indexOf("function meaningProfileId("), app.indexOf("function goToChunksAndStart("));
assert(code.length > 1000);
function harness(nativeMode = false) {
  const players = [], transitions = [], timers = new Map(), requests = [], slides = [];
  let timerId = 0, profile = "p1", nativePrimed = 0;
  class Player {
    constructor() { this.listeners = {}; this.currentTime = 0; this.readyState = 1; this.duration = 8; this.paused = true; this.ended = false; players.push(this); }
    addEventListener(event, fn) { this.listeners[event] = fn; }
    fire(event) { this.listeners[event]?.(); }
    play() { this.paused = false; return Promise.resolve(); }
    pause() { this.paused = true; }
    removeAttribute() {}
    load() {}
  }
  const c = {
    State: { screen: "instruction", meaningActivity: null, isSliding: false },
    Screen: { MEANING: "meaning" }, document: { hidden: false },
    VERSE_ID: "john_3_16", cfg: { verseId: "john_3_16", published: true },
    AUDIO_DIR: "verse_audio/", muted: true, learnMenuOpen: false,
    learnAudioInterrupted: null, learnAudioResumeAttempt: null,
    getProfileApi: () => ({ getActiveProfileId: () => profile }),
    isNativeLearnTracksMode: () => nativeMode,
    bindNativeLearnActivityLifecycle() {},
    window: { BibloZooNativeLearnTracks: {
      primeFromGesture() { nativePrimed++; return true; },
      play(id, options) { return new Promise(resolve => requests.push({ id, options, resolve })); },
      stop() {}
    }},
    Audio: Player, render() {},
    setTimeout(fn) { timers.set(++timerId, fn); return timerId; },
    clearTimeout(id) { timers.delete(id); },
    go(screen) { c.State.screen = screen; },
    runAfterSlide(fn) { slides.push(fn); },
    startLearnInstruction(key) { transitions.push(key); c.State.screen = "instruction"; },
    finishLearnAudioResumeAttempt(attempt) { assert(attempt.narrationVerified); c.learnAudioResumeAttempt = null; },
    failLearnAudioResumeAttempt() { c.stopMeaningNarration(); },
    pauseLearnAudioForInterruption() {
      const a = c.State.meaningActivity;
      c.learnAudioInterrupted = { screen: c.Screen.MEANING, mode: "meaning",
        verseId: a.verseId, profileId: a.profileId, positionMs: c.meaningPositionMs(a) };
      c.stopMeaningNarration();
    }
  };
  vm.createContext(c);
  vm.runInContext(code, c);
  return { c, players, transitions, timers, requests, slides, setProfile: p => { profile = p; }, primed: () => nativePrimed };
}
(async () => {
  const w = harness();
  w.c.goToMeaningAndStart();
  assert.equal(w.players.length, 0, "must wait for slide");
  w.slides.shift()();
  assert.equal(w.players.length, 1);
  const player = w.players[0];
  assert.equal(player.src, "verse_audio/john_3_16_meaning.mp3");
  assert.equal(player.muted, false, "essential narration ignores optional mute");
  player.fire("ended");
  assert.equal(w.transitions.length, 0, "ended event without ended state");
  player.currentTime = 2;
  player.fire("timeupdate");
  w.c.interruptMeaningNarration(w.c.State.meaningActivity, 2000);
  assert.equal(w.c.learnAudioInterrupted.positionMs, 2000);
  player.ended = true; player.fire("ended");
  assert.equal(w.transitions.length, 0, "abandoned source cannot advance");
  w.c.learnAudioInterrupted = null;
  w.c.startMeaningFromGesture(2000);
  const resumed = w.players[1];
  resumed.fire("loadedmetadata");
  assert.equal(resumed.currentTime, 2);
  resumed.ended = true; resumed.fire("ended"); resumed.fire("ended");
  assert.deepEqual(w.transitions, ["chunks1"]);
  const f = harness();
  f.c.goToMeaningAndStart(); f.slides.shift()();
  f.players[0].fire("error");
  assert.equal(f.c.State.meaningError, true);
  assert.equal(f.transitions.length, 0);
  f.c.startMeaningFromGesture();
  f.setProfile("p2");
  f.players[1].ended = true; f.players[1].fire("ended");
  assert.equal(f.transitions.length, 0, "profile fence");
  const n = harness(true);
  n.c.goToMeaningAndStart();
  assert.equal(n.primed(), 1, "prime inside real navigation gesture");
  assert.equal(n.requests.length, 0);
  n.slides.shift()();
  assert.equal(n.players.length, 0, "no Web fallback on native");
  assert.equal(n.requests[0].id, "learn-meaning-john_3_16");
  n.requests[0].options.onProgress({ soundId: n.requests[0].id, positionMs: 1234 });
  n.requests[0].options.onInterrupted({ soundId: n.requests[0].id, positionMs: 1500 });
  assert.equal(n.c.learnAudioInterrupted.positionMs, 1500);
  n.requests[0].resolve({ ended: true, soundId: n.requests[0].id, reason: "native-ended" });
  await new Promise(resolve => setImmediate(resolve)); // drain cross-realm media promise callbacks
  assert.equal(n.transitions.length, 0);
  n.c.learnAudioInterrupted = null;
  n.c.startMeaningFromGesture(1500);
  assert.equal(n.primed(), 2);
  assert.equal(n.requests[1].options.positionMs, 1500);
  n.requests[1].resolve({ ended: true, soundId: n.requests[1].id, reason: "native-ended" });
  await new Promise(resolve => setImmediate(resolve)); // drain cross-realm media promise callbacks
  assert.deepEqual(n.transitions, ["chunks1"]);
  // Exercise the actual range response with a fully cached body, no network.
  const rangeCode = sw.slice(sw.indexOf("async function meaningRangeResponse("), sw.indexOf('self.addEventListener(\n  "fetch",'));
  const bytes = Uint8Array.from([1,2,3,4,5,6]);
  const context = { Response, caches: { match: async () => new Response(bytes, {headers: {"content-type":"audio/mpeg"}}) },
    fetch() { throw Error("Unexpected network fetch"); } };
  vm.createContext(context);
  vm.runInContext(rangeCode, context);
  const range = await context.meaningRangeResponse({url:"local",headers:{get:()=>"bytes=1-3"}});
  assert.equal(range.status, 206);
  assert.equal(range.headers.get("content-range"), "bytes 1-3/6");
  assert.deepEqual(Array.from(new Uint8Array(await range.arrayBuffer())), [2,3,4]);
  const bad = await context.meaningRangeResponse({url:"local",headers:{get:()=>"bytes=9-"}});
  assert.equal(bad.status, 416);
  console.log("Meaning narration inventory and request lifecycle checks passed");
})().catch(error => { console.error(error); process.exitCode = 1; });

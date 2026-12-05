"use strict";
// Actual VP03 popup functions in an isolated DOM-shaped VM. Native/Web
// playback event and mute tests remain in the N7i controller regression.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const root = path.resolve(__dirname, "..");
const read = file => fs.readFileSync(path.join(root, file), "utf8");
const src = read("app.js");
const css = read("styles.css");
const meta = require("../verse_games/shared/verse-picker-metadata.js");
function extract(name) {
  const start = src.search(new RegExp("^(?:async )?function " + name + "\\(", "m"));
  assert.ok(start >= 0, name);
  const end = src.indexOf("\n}", start);
  assert.ok(end > start, name);
  return src.slice(start, end + 2);
}
const names = ["newVersePickerCardHtml", "newVersePickerRouteSnapshot",
  "newVersePickerInfoIsCurrent", "releaseNewVersePickerInfo", "fitNewVerseReadingText",
  "scheduleNewVerseReadingFit", "newVersePickerLengthHtml", "renderNewVersePickerInfo",
  "openNewVersePickerInfo", "chooseNewVersePickerInfo"];
const card = extract("newVersePickerCardHtml");
assert.equal((card.match(/<button\b/g) || []).length, 1);
assert.match(card, /aria-haspopup="dialog"/);
assert.match(card, /new-verse-info-icon/);
assert.doesNotMatch(card, /data-new-verse-preview-id/);
const screen = extract("screenNewVersePicker");
assert.match(screen, /openNewVersePickerInfo\(item, btn\)/);
assert.doesNotMatch(screen, /startLearningNewVerse\(|selectVerseAndReturnHome\(|selectDailyNewPetMissionVerse\(/);
assert.match(extract("closeDialog"), /releaseNewVersePickerInfo\(\)/);
assert.match(extract("go"), /newVersePickerInfo\) closeDialog\(\)/);
assert.match(extract("render"), /newVersePickerInfo\) closeDialog\(\)/);
assert.match(src, /if \(e.target === overlay\) closeDialog\(\)/);
assert.match(css, /#overlay\.vp03-picker-overlay \.dialog[\s\S]*?100dvh/);
assert.match(css, /\.vp03-reading-area\s*\{[\s\S]*?overflow: auto/);
assert.match(css, /\.vp03-info-main\s*\{[\s\S]*?overflow-y: auto/);
assert.match(css, /\.new-verse-info-icon\s*\{[\s\S]*?pointer-events: none/);
const item = {id:"genesis_1_1",ref:"Genesis 1:1",verseText:"In the beginning God created the heavens and the earth.",
  summary:"God created everything.",translation:"BSB"};
const escape = s => String(s ?? "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
function harness(mode) {
  const calls = [], classes = new Set(), nodes = new Map();
  const trigger = {isConnected:true, focus(){calls.push("focus tile");}};
  const content = {
    innerHTML:"", removed:false, className:"",
    remove(){this.removed=true;},
    querySelector(selector) {
      if (selector === ".vp03-reading-area") return {clientWidth:250,clientHeight:120};
      if (selector === ".vp03-reading-text") return textNode;
      const attr = selector.match(/^\[([^\]]+)\]$/)?.[1];
      if (!attr || !this.innerHTML.includes(attr)) return null;
      if (!nodes.has(selector)) nodes.set(selector,{focus(){},onclick:null});
      return nodes.get(selector);
    }
  };
  const textNode = {style:{fontSize:"20px"},get scrollHeight(){return parseFloat(this.style.fontSize)*4;},scrollWidth:200};
  const overlay = {classList:{add(...v){v.forEach(x=>classes.add(x));},remove(...v){v.forEach(x=>classes.delete(x));},
    toggle(k,on){if(on)classes.add(k);else classes.delete(k);},contains(k){return classes.has(k);}},
    querySelector(){return {appendChild(){}};}};
  let profile="one", learned=false;
  let mission=mode==="mission"?{source:"daily_new_pet",awaitingVerse:true,profileId:"one",planId:"plan",planDay:"day",taskId:"task"}:null;
  let finish;
  const selection = name => id => { calls.push([name,id]); return new Promise(resolve=>{finish=resolve;}); };
  const env = {URLSearchParams,console,window:{location:{search:mode==="change"?"?changeVerse=1":""},
    BibloZooVersePickerMetadata:meta,getComputedStyle(){return {fontSize:"16px"};}},
    document:{hidden:false,documentElement:{},createElement(){return content;}},
    State:{screen:"picker",isSliding:false},Screen:{NEW_VERSE_PICKER:"picker"},
    VERSE_LIST:[item], getUnlearnedVerseListItems:()=>learned?[]:[item],
    getDailyNewPetMissionContext:()=>mission,getProfileApi:()=>({getActiveProfileId:()=>profile}),
    isTutorialActive:()=>mode==="tutorial",getVerseProgress:()=>({learnCompleted:learned}),
    escapeHtml:escape,bibloPetVisualHtml:()=>"<span>pet</span>",getBibloPetEmojiForVerseId:()=>"pet",
    overlay,app:{inert:false},navBar:{inert:false},
    showDialog(){classes.add("show");},closeDialog(){env.releaseNewVersePickerInfo();classes.delete("show");},
    stopNewVersePickerPreviewAudio(){calls.push("stop");},toggleNewVersePickerPreviewAudio(id){calls.push(["listen",id]);},
    updateNewVersePickerAudioButtons(){},requestAnimationFrame(fn){fn();},dlgBtn(){return {};},
    selectVerseAndReturnHome:selection("change"),selectDailyNewPetMissionVerse:selection("mission"),
    startLearningNewVerse:selection("learn"),
  };
  vm.createContext(env);
  vm.runInContext("var newVersePickerInfo=null;let newVersePickerChoosing=false;\n"+
    names.map(extract).join("\n")+"\nthis.session=()=>newVersePickerInfo;",env);
  return {env,calls,trigger,content,textNode,classes,open:()=>env.openNewVersePickerInfo(item,trigger),
    click:selector=>nodes.get(selector)?.onclick({stopPropagation(){}}),setProfile:v=>profile=v,
    setLearned:v=>learned=v,setMission:v=>mission=v,finish:v=>finish(v)};
}
async function run() {
  for (const mode of ["normal","tutorial","mission","change"]) {
    const h=harness(mode);
    h.open();
    assert.ok(h.env.session());
    assert.ok(h.env.app.inert && h.env.navBar.inert);
    assert.match(h.content.innerHTML,/God created everything\./);
    assert.match(h.content.innerHTML,/10 words/);
    assert.match(h.content.innerHTML,/#a7cb6f/);
    assert.match(h.content.innerHTML,/Choose This Verse/);
    assert.deepEqual(h.calls,[]);
    h.click("[data-new-verse-preview-id]");
    h.click("[data-picker-read]");
    assert.equal(h.env.session().view,"read");
    assert.match(h.content.innerHTML,/In the beginning God created the heavens and the earth\./);
    assert.doesNotMatch(h.content.innerHTML,/data-picker-choose/);
    assert.match(h.content.innerHTML,/BSB/);
    assert.equal(h.textNode.style.fontSize,"30px");
    assert.ok(!h.calls.includes("stop"),"view change must not stop narration");
    h.click("[data-picker-back]");
    assert.equal(h.env.session().view,"info");
    assert.ok(!h.calls.includes("stop"));
    const session=h.env.session();
    const choosing=h.env.chooseNewVersePickerInfo(session);
    await h.env.chooseNewVersePickerInfo(session);
    const expected=mode==="mission"?"mission":mode==="change"?"change":"learn";
    assert.deepEqual(h.calls.filter(Array.isArray),[["listen",item.id],[expected,item.id]]);
    assert.ok(h.calls.indexOf("stop")<h.calls.findIndex(c=>Array.isArray(c)&&c[0]===expected));
    h.finish(true); await choosing;
    assert.equal(h.env.session(),null);
    assert.equal(h.env.app.inert,false);
  }
  for (const invalidate of [h=>h.setProfile("two"),h=>h.setLearned(true),h=>{h.trigger.isConnected=false;},h=>{h.env.document.hidden=true;}]) {
    const h=harness("normal");h.open();invalidate(h);
    await h.env.chooseNewVersePickerInfo(h.env.session());
    assert.deepEqual(h.calls.filter(Array.isArray),[]);
    assert.equal(h.env.session(),null);
  }
  const dismissed=harness("normal");dismissed.open();dismissed.click("[data-picker-close]");
  assert.deepEqual(dismissed.calls,["stop","focus tile"]);
  assert.equal(dismissed.env.session(),null);
  const stale=harness("mission");stale.open();stale.setMission(null);
  await stale.env.chooseNewVersePickerInfo(stale.env.session());
  assert.deepEqual(stale.calls.filter(Array.isArray),[]);
  const fit=harness("normal");fit.open();fit.click("[data-picker-read]");
  Object.defineProperty(fit.textNode,"scrollHeight",{get:()=>999});
  fit.env.fitNewVerseReadingText();assert.equal(fit.textNode.style.fontSize,"20px");
  console.log("VP03 PASS: actual tile/modal/route/fit functions, Info-to-Read continuity, explicit once-only choice, stale context guards and cancel; N7i covers audio lifecycle.");
}
run().catch(err=>{console.error(err);process.exitCode=1;});

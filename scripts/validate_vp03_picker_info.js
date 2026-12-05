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
const names = ["newVersePickerCardHtml", "newVersePickerRouteSnapshot", "getNewVersePickerItems",
  "switchTutorialVersePickerView",
  "shuffledSuggestedVerseIds","drawSuggestedVerseBatch","getSuggestedVerseSession",
  "switchSuggestedVersePickerView","showFourMoreSuggestedVerses",
  "versePickerTopics","versePickerLengthLegendHtml","versePickerTopicCardsHtml","switchVersePickerTopicView",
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
assert.match(screen,/Explore All Verses/);
assert.match(screen,/switchTutorialVersePickerView\(true, wrap, route\)/);
assert.match(extract("bindNewVersePickerHomePill"),/switchTutorialVersePickerView\(false, rootEl, route\)/);
assert.match(extract("go"),/nextScreen === Screen.NEW_VERSE_PICKER[\s\S]*?tutorialPickerLibraryProfileId = null/);
assert.match(extract("setScreen"),/screen === Screen.NEW_VERSE_PICKER[\s\S]*?tutorialPickerLibraryProfileId = null/);
assert.match(extract("startLearningNewVerse"),/markTutorialVerseSelected\(verseId\)/);
assert.match(src,/if \(selectedVerseId\) \{\s*await startLearningNewVerse\(selectedVerseId\)/);
assert.match(extract("closeDialog"), /releaseNewVersePickerInfo\(\)/);
assert.match(extract("go"), /newVersePickerInfo\) closeDialog\(\)/);
assert.match(extract("render"), /newVersePickerInfo\) closeDialog\(\)/);
assert.match(src, /if \(e.target === overlay\) closeDialog\(\)/);
assert.match(css, /#overlay\.vp03-picker-overlay \.dialog[\s\S]*?100dvh/);
assert.match(css, /\.vp03-reading-area\s*\{[\s\S]*?overflow: auto/);
// VP06c: the legend is centered and fits its contents; only topic headings
// retain full grid width. Keep border-box sizing and wrapping for large text.
assert.match(css, /\.practice-card-list\s*\{[^}]*width: 100%/);
assert.match(css, /\.new-verse-grid\s*\{[^}]*width: 100%/);
assert.match(css, /\.vp06-length-key,\s*\.new-verse-picker-screen \.vp06-topic-heading\s*\{[^}]*box-sizing: border-box;[^}]*background: #333333;[^}]*color: #fff;[^}]*border-radius: 999px;/);
const legendStyle = css.match(/\.vp06-length-key\s*\{([^}]+)\}/)[1];
assert.match(legendStyle, /align-self: center;/);
assert.match(legendStyle, /(?:^|\s)width: max-content;/);
assert.match(legendStyle, /max-width: 100%;/);
assert.match(legendStyle, /padding-inline: clamp\(14px, 4vw, 24px\);/);
assert.match(legendStyle, /flex-wrap: wrap/);
assert.match(css, /\.new-verse-picker-screen \.vp06-topic-heading\s*\{[^}]*width: 100%/);
// VP06d: only the Holy Spirit image receives a proportional silhouette shadow.
assert.match(css, /\.vp06-topic-art\s*\{[^}]*width: min\(100%, clamp\(74px, 18vw, 130px\)\);/);
assert.match(css, /\.vp06-topic-card\[data-picker-topic="holy_spirit"\] \.vp06-topic-art img\s*\{[^}]*background: transparent;[^}]*font-size: clamp\(74px, 18vw, 130px\);[^}]*filter: drop-shadow\(0 0\.02em 0\.025em rgba\(51, 51, 51, 0\.38\)\);/);
assert.match(css, /\.vp06-topic-art img:not\(\[hidden\]\) \+ span\s*\{[^}]*visibility: hidden;/);
assert.match(css, /\.vp06-topic-art img\[hidden\]\s*\{[^}]*display: none;/);
assert.match(css, /\.vp03-reading-main > \.vp03-audio-status\s*\{[^}]*flex: 0 0 auto/);
assert.match(css, /\.vp03-info-main\s*\{[\s\S]*?overflow-y: auto/);
assert.match(css, /\.new-verse-info-icon\s*\{[\s\S]*?pointer-events: none/);
// VP03c: marker and bottom action spacing use established shared contracts.
assert.match(css, /\.new-verse-info-icon\s*\{[^}]*width: 22\.5px;[^}]*height: 22\.5px;/);
assert.doesNotMatch(card, /aria-hidden="true">i<\/span>/);
assert.match(css, /\.vp03-picker-content\s*\{[^}]*gap: 14px;/);
assert.match(css, /\.vp03-info-main\s*\{[^}]*padding-block: 2px 0;/);
assert.match(css, /#overlay\.vp03-reading \.dialog\s*\{[^}]*height: var\(--vp03-reading-height, auto\)/);
assert.doesNotMatch(css, /#overlay\.vp03-reading \.dialog\s*\{[^}]*90dvh/);
// VP03b: shared intrinsic action geometry; no inherited blurred shadow.
const actionStyle = css.match(/#overlay\.vp03-picker-overlay \.dlg-btn\s*\{([^}]+)\}/)[1];
assert.match(actionStyle, /width: max-content/);
assert.match(actionStyle, /max-width: 100%/);
assert.match(actionStyle, /border-radius: 999px/);
assert.match(actionStyle, /box-shadow: none/);
assert.match(css, /\.vp03-action-sizer\s*\{[^}]*visibility: hidden/);
assert.match(css, /\.vp03-summary > div\s*\{[^}]*text-wrap: balance/);
assert.match(css, /#overlay\.vp03-picker-overlay \.vp03-listen\s*\{[^}]*box-shadow: 0 4px 0/);
assert.match(extract("screenLearnInstruction"), /id="btnLearnInstructionBack"/);
assert.match(extract("screenLearnInstruction"), /backFromFirstLearnInstruction\(\)/);
assert.match(extract("continueLearnInstruction"), /learnInstructionReturnScreen = null/);
assert.match(extract("resetLearn"), /learnInstructionReturnScreen = null/);
function verifyFirstInstructionBack() {
  const Screen = { LEARN_INSTRUCTION: "instruction", NEW_VERSE_PICKER: "picker",
    TITLE: "title", LEARN_HUB: "learn hub", LEARN_LEVEL: "learn level", TODO_DEV: "tutorial" };
  const calls = [];
  const env = { Screen, State: {}, document: {hidden:false}, appPageTransitionStarted:false,
    go(dest) { calls.push(dest); env.State.screen = dest; },
    getDailyNewPetMissionContext: () => env.mission,
    cancelLearnAudio: () => calls.push("cancel"),
    returnFromDailyNewPetLearn: () => { calls.push("mission board"); return true; } };
  vm.createContext(env);
  vm.runInContext(extract("startLearnInstruction")+"\n"+extract("backFromFirstLearnInstruction"),env);
  for (const origin of [Screen.NEW_VERSE_PICKER, Screen.LEARN_HUB, Screen.LEARN_LEVEL, Screen.TITLE, Screen.TODO_DEV]) {
    calls.length = 0;
    Object.assign(env.State,{screen:origin,isSliding:false});
    env.startLearnInstruction("listen");
    assert.equal(env.State.learnInstructionReturnScreen,origin);
    assert.equal(env.State.learnInstructionReady,false);
    assert.equal(env.backFromFirstLearnInstruction(),true); // available during prompt
    assert.deepEqual(calls,[Screen.LEARN_INSTRUCTION,origin]);
    assert.equal(env.backFromFirstLearnInstruction(),false);
    assert.equal(env.State.learnInstructionReturnScreen,null);
  }
  env.State.screen = Screen.NEW_VERSE_PICKER;
  env.startLearnInstruction("listen");
  env.State.isSliding = true;
  assert.equal(env.backFromFirstLearnInstruction(),false);
  env.State.isSliding = false;
  env.document.hidden = true;
  assert.equal(env.backFromFirstLearnInstruction(),false);
  env.document.hidden = false;
  env.mission = {source:"daily_new_pet"};
  calls.length = 0;
  assert.equal(env.backFromFirstLearnInstruction(),true);
  assert.deepEqual(calls,["cancel","mission board"]);
  env.mission = null;
  env.State.screen = Screen.LEARN_HUB;
  env.startLearnInstruction("meaning");
  assert.equal(env.State.learnInstructionReturnScreen,null);
  assert.equal(env.backFromFirstLearnInstruction(),false);
}
verifyFirstInstructionBack();
const item = {id:"genesis_1_1",ref:"Genesis 1:1",verseText:"In the beginning God created the heavens and the earth.",
  summary:"God created everything.",translation:"BSB"};
const escape = s => String(s ?? "").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;");
function harness(mode) {
  const calls = [], classes = new Set(), nodes = new Map();
  let requestedHeight = null, maxHeight = 600;
  const infoHeight = 400;
  const dialog = {
    appendChild(){},
    style:{setProperty(name,value){assert.equal(name,"--vp03-reading-height");requestedHeight=parseFloat(value);},
      removeProperty(name){assert.equal(name,"--vp03-reading-height");requestedHeight=null;}},
    get offsetHeight(){return Math.min(maxHeight, requestedHeight ?? infoHeight);}
  };
  const area = {clientWidth:250,get clientHeight(){return Math.max(80,dialog.offsetHeight-280);}};
  const trigger = {isConnected:true, focus(){calls.push("focus tile");}};
  const content = {
    innerHTML:"", removed:false, className:"",
    remove(){this.removed=true;},
    querySelector(selector) {
      if (selector === ".vp03-reading-area") return area;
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
    querySelector(){return dialog;}};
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
  return {env,calls,trigger,content,textNode,classes,dialog,area,getRequestedHeight:()=>requestedHeight,
    setMaxHeight:v=>maxHeight=v,open:()=>env.openNewVersePickerInfo(item,trigger),
    click:selector=>nodes.get(selector)?.onclick({stopPropagation(){}}),setProfile:v=>profile=v,
    setLearned:v=>learned=v,setMission:v=>mission=v,finish:v=>finish(v)};
}
// VP04: exercise real screen markup and both navigation handlers in a DOM-shaped VM.
function verifyStarterPack() {
  const starterIds = Array.from(meta.STARTER_VERSE_IDS);
  const expected = ["genesis_1_1","philippians_4_13","john_3_16","proverbs_3_5","psalm_46_1","1_peter_5_7"];
  assert.deepEqual(starterIds,expected);
  const other = "acts_16_31";
  const catalog = [other,...starterIds.slice().reverse()].map(id=>({id,ref:id,verseText:"A verse.",
    topics:id===other?["forgiveness_salvation","wise_choices"]:["faith_trust","gods_word_promises"]}));
  let learned = new Set(), profile = "fresh", tutorial = true, mission = null, search = "";
  let current, renders = 0, focus = 0, routes = [], previewStops = 0;
  const scroll = {scrollTop:123};
  function makeRoot() {
    const nodes = new Map();
    const root = {innerHTML:"",isConnected:true,querySelector(selector) {
      const attr = selector.match(/^\[([^\]]+)\]$/)?.[1];
      if (!attr || !this.innerHTML.includes(attr)) return null;
      if (!nodes.has(attr)) nodes.set(attr,{onclick:null,focus(){focus++;}});
      return nodes.get(attr);
    },querySelectorAll(selector) {
      if (selector === "[data-picker-topic]") return Array.from(
        this.innerHTML.matchAll(/data-picker-topic="([^"]+)"/g),m=>({dataset:{pickerTopic:m[1]}}));
      if (selector !== "[data-new-verse-id]") return [];
      return Array.from(this.innerHTML.matchAll(/data-new-verse-id="([^"]+)"/g),m=>({dataset:{newVerseId:m[1]}}));
    }};
    return root;
  }
  const Screen = {NEW_VERSE_PICKER:"picker",TODO_DEV:"tutorial",TITLE:"title"};
  const env = {URLSearchParams, Screen, IMG_DIR:"verse_images/", State:{screen:"picker",isSliding:false,tutorialPickerLibraryProfileId:null},
    window:{location:{get search(){return search;}},BibloZooVersePickerMetadata:meta},
    document:{hidden:false,createElement:makeRoot},VERSE_LIST:catalog,
    getUnlearnedVerseListItems:()=>catalog.filter(x=>!learned.has(x.id)),
    getDailyNewPetMissionContext:()=>mission,getProfileApi:()=>({getActiveProfileId:()=>profile}),
    isTutorialActive:()=>tutorial,getVerseProgress:id=>({learnCompleted:learned.has(id)}),
    escapeHtml:escape,bibloPetVisualHtml:()=>"<span>pet</span>",getBibloPetEmojiForVerseId:()=>"pet",
    homePillHtml:()=>'<button data-home-pill>Home</button>',
    schedulePickerReferenceFitting(){},makeSlide:({inner})=>inner,
    stopNewVersePickerPreviewAudio(){previewStops++;},primeZooTodoTutorialNativeAudioFromGesture(){},
    audioEl:{pause(){},currentTime:0},go(dest){routes.push(dest);env.State.screen=dest;},
    returnFromDailyNewPetLearn(){routes.push("mission board");},
    app:{querySelector(sel){return sel.endsWith(".practice-scroll-wrap")?scroll:current?.querySelector(sel.endsWith("[data-picker-show-more]")?"[data-picker-show-more]":"[data-home-pill]");}},
    render(){if(current)current.isConnected=false;renders++;current=env.screenNewVersePicker(0);}
  };
  vm.createContext(env);
  vm.runInContext("var newVersePickerInfo=null;let newVersePickerChoosing=false;\n"+
    ["newVersePickerRouteSnapshot","getNewVersePickerItems","switchTutorialVersePickerView","newVersePickerCardHtml",
      "shuffledSuggestedVerseIds","drawSuggestedVerseBatch","getSuggestedVerseSession",
  "switchSuggestedVersePickerView","showFourMoreSuggestedVerses",
      "versePickerTopics","versePickerLengthLegendHtml","versePickerTopicCardsHtml","switchVersePickerTopicView",
      "tutorialBackPillHtml","bindNewVersePickerHomePill","screenNewVersePicker"].map(extract).join("\n")+
    "\nthis.setModal=v=>newVersePickerInfo=v;this.setChoosing=v=>newVersePickerChoosing=v;",env);
  const ids=()=>Array.from(current.innerHTML.matchAll(/data-new-verse-id="([^"]+)"/g),m=>m[1]);
  const click=attr=>current.querySelector("["+attr+"]")?.onclick({stopPropagation(){}});
  env.render();
  assert.deepEqual(ids(),expected);
  assert.match(current.innerHTML,/class="vp06-length-key" role="group" aria-label="Verse length"/);
  assert.doesNotMatch(current.innerHTML,/vp06-length-key-title|>Verse Length</);
  assert.match(current.innerHTML,/#a7cb6f[\s\S]*Short[\s\S]*#ffc751[\s\S]*Medium[\s\S]*#ff5a51[\s\S]*Long/);
  assert.doesNotMatch(current.innerHTML,/vp06-topic-heading/);
  assert.match(current.innerHTML,/Explore All Verses/);
  assert.ok(!current.innerHTML.includes("Browse by Topic"));
  assert.ok(!current.innerHTML.includes("Suggested Verses"));
  const stale=current.querySelector("[data-picker-explore-all]");
  env.setModal({});click("data-picker-explore-all");assert.equal(renders,1);
  env.setModal(null);env.setChoosing(true);click("data-picker-explore-all");assert.equal(renders,1);
  env.setChoosing(false);click("data-picker-explore-all");
  assert.deepEqual(ids(),catalog.map(x=>x.id));
  assert.doesNotMatch(current.innerHTML,/Explore All Verses/);
  assert.match(current.innerHTML,/Back to starter verses/);
  assert.equal(scroll.scrollTop,0);assert.equal(focus,1);
  assert.deepEqual(routes,[]);
  stale.onclick({stopPropagation(){}});assert.equal(renders,2);
  click("data-home-pill");assert.deepEqual(ids(),expected);
  assert.equal(env.State.tutorialPickerLibraryProfileId,null);
  click("data-picker-explore-all");click("data-home-pill");
  assert.deepEqual(ids(),expected);assert.deepEqual(routes,[]);
  // Filter unavailable and learned entries using the original eligible catalog.
  learned.add(expected[0]);env.VERSE_LIST.splice(env.VERSE_LIST.findIndex(x=>x.id===expected[1]),1);
  env.render();assert.deepEqual(ids(),expected.slice(2));
  expected.slice(2).forEach(id=>learned.add(id));
  env.render();assert.deepEqual(ids(),[]);assert.match(current.innerHTML,/Explore All Verses/);
  click("data-picker-explore-all");assert.deepEqual(ids(),[other]);
  // A new profile never inherits the other profile's library flag.
  profile="other-profile";learned=new Set();env.render();
  assert.deepEqual(ids(),expected.filter(id=>id!==expected[1]));
  click("data-home-pill");assert.deepEqual(routes,["tutorial"]);
  assert.equal(env.State.todoTutorialPage,3);assert.equal(previewStops,1);
  env.State.screen="picker";tutorial=false;env.render();
  assert.equal(ids().length,4);assert.match(current.innerHTML,/Suggested Verses/);
  assert.match(current.innerHTML,/class="vp06-length-key" role="group" aria-label="Verse length"/);
  assert.doesNotMatch(current.innerHTML,/vp06-length-key-title|>Verse Length</);
  assert.match(current.innerHTML,/Browse by Topic/);
  assert.match(current.innerHTML,/Explore All Verses/);
  assert.match(current.innerHTML,/Show Four More/);
  const first=ids(), oldRefresh=current.querySelector("[data-picker-show-more]");
  env.render();assert.deepEqual(ids(),first);
  env.setModal({});click("data-picker-show-more");assert.deepEqual(ids(),first);
  env.setModal(null);env.setChoosing(true);click("data-picker-show-more");assert.deepEqual(ids(),first);
  env.setChoosing(false);click("data-picker-show-more");
  assert.equal(ids().length,4);
  assert.equal(new Set([...first,...ids().slice(0,catalog.length-4)]).size,catalog.length);
  const second=ids();oldRefresh.onclick({stopPropagation(){}});assert.deepEqual(ids(),second);
  const oldSession=env.State.suggestedPickerSession;
  click("data-picker-explore-all");assert.deepEqual(ids(),catalog.map(x=>x.id));
  assert.equal(env.State.suggestedPickerSession,null);assert.match(current.innerHTML,/Back to suggested verses/);
  click("data-home-pill");assert.equal(ids().length,4);
  assert.ok(env.State.suggestedPickerSession!==oldSession);
  // Topic chooser opens from suggestions and returns to fresh suggestions.
  const beforeTopics=env.State.suggestedPickerSession;
  click("data-picker-browse-topics");
  assert.equal(ids().length,0);assert.doesNotMatch(current.innerHTML,/vp06-length-key|vp06-topic-heading/);
  assert.equal((current.innerHTML.match(/data-picker-topic="/g)||[]).length,12);
  for(const label of ["Salvation","Wisdom","God&#39;s Promises"]) assert.ok(current.innerHTML.includes(label));
  assert.doesNotMatch(current.innerHTML,/Forgiveness &amp; Salvation|Making Wise Choices/);
  for (const topic of meta.TOPICS) {
    assert.ok(current.innerHTML.includes("verse_images/verse_picker_topics/"+topic.id+".png"));
    assert.ok(current.innerHTML.includes('data-picker-topic="'+topic.id+'"'));
  }
  assert.match(current.innerHTML,/onerror="this.hidden=true"/);
  assert.equal((current.innerHTML.match(/<img src="[^"]+" alt="" onerror="this.hidden=true"><span>/g)||[]).length,12);
  assert.match(current.innerHTML,/data-picker-topic="holy_spirit"[^>]*><span class="vp06-topic-art" aria-hidden="true"><img src="[^"]*holy_spirit\.png" alt="" onerror="this.hidden=true"><span>🕊️<\/span>/);
  assert.match(read("service-worker.js"),/await precacheVersePickerTopicArt\(cache\)/);
  assert.match(read("service-worker.js"),/Promise\.allSettled\(TOPIC_ART_PATHS\.map/);
  assert.match(current.innerHTML,/data-picker-topic="jesus" disabled/);
  assert.equal(env.switchVersePickerTopicView("jesus",current,env.newVersePickerRouteSnapshot()),false);
  assert.equal(env.switchVersePickerTopicView("unknown",current,env.newVersePickerRouteSnapshot()),false);
  assert.equal(env.switchVersePickerTopicView("forgiveness_salvation",current,env.newVersePickerRouteSnapshot()),true);
  assert.deepEqual(ids(),[other]);assert.match(current.innerHTML,/class="vp06-length-key" role="group" aria-label="Verse length"/);
  assert.doesNotMatch(current.innerHTML,/vp06-length-key-title|>Verse Length</);
  assert.match(current.innerHTML,/class="practice-pick-heading vp06-topic-heading">\s*Salvation\s*<\/div>/);
  // A previously available topic may become empty; retain its heading and key.
  learned.add(other);env.render();
  assert.deepEqual(ids(),[]);
  assert.match(current.innerHTML,/class="practice-pick-heading vp06-topic-heading">Salvation<\/div>/);
  assert.match(current.innerHTML,/class="vp06-length-key"/);
  learned.delete(other);env.render();
  click("data-home-pill");assert.equal(ids().length,0);
  click("data-home-pill");assert.equal(ids().length,4);
  assert.ok(env.State.suggestedPickerSession!==beforeTopics);
  click("data-picker-explore-all");click("data-picker-browse-topics");
  assert.equal(env.switchVersePickerTopicView("faith_trust",current,env.newVersePickerRouteSnapshot()),true);
  assert.deepEqual(ids(),catalog.filter(x=>x.topics.includes("faith_trust")).map(x=>x.id));
  click("data-home-pill");click("data-home-pill");
  assert.deepEqual(ids(),catalog.map(x=>x.id));assert.match(current.innerHTML,/Back to suggested verses/);
  click("data-home-pill");
  const profileSession=env.State.suggestedPickerSession;profile="third";env.render();
  assert.ok(env.State.suggestedPickerSession!==profileSession);
  const eligibleSession=env.State.suggestedPickerSession;learned.add(other);env.render();
  assert.ok(env.State.suggestedPickerSession!==eligibleSession);
  assert.ok(!ids().includes(other));assert.match(current.innerHTML,/Show Four More/);
  expected.slice(2).forEach(id=>learned.add(id));env.render();
  assert.equal(ids().length,1);assert.doesNotMatch(current.innerHTML,/Show Four More/);
  learned.add(expected[0]);env.render();assert.equal(ids().length,0);
  assert.match(current.innerHTML,/All Verses Learned/);assert.doesNotMatch(current.innerHTML,/Show Four More/);
  assert.match(current.innerHTML,/class="vp06-length-key"/);
  learned=new Set();tutorial=true;mission={source:"daily_new_pet",awaitingVerse:true};env.render();
  assert.equal(ids().length,4);assert.match(current.innerHTML,/Choose Your Mission Verse/);
  click("data-picker-explore-all");assert.deepEqual(ids(),catalog.map(x=>x.id));
  click("data-home-pill");assert.equal(ids().length,4);
  click("data-home-pill");assert.deepEqual(routes,["tutorial","mission board"]);
  env.State.screen="picker";
  mission=null;search="?changeVerse=1";learned.add(other);env.render();
  assert.deepEqual(ids(),catalog.map(x=>x.id));assert.match(current.innerHTML,/Change Verse/);
  assert.match(current.innerHTML,/class="vp06-length-key" role="group" aria-label="Verse length"/);
  assert.doesNotMatch(current.innerHTML,/vp06-length-key-title|>Verse Length</);
  assert.doesNotMatch(current.innerHTML,/Browse by Topic/);
  assert.match(current.innerHTML,/new-verse-card-learned/);
  search="";env.window.BibloZooVersePickerMetadata=undefined;env.render();
  assert.deepEqual(ids(),catalog.filter(x=>!learned.has(x.id)).map(x=>x.id));
  assert.doesNotMatch(current.innerHTML,/Explore All Verses/);
}
verifyStarterPack();
function verifySuggestionBags() {
  const env={State:{}};
  vm.createContext(env);
  vm.runInContext(["shuffledSuggestedVerseIds","drawSuggestedVerseBatch","getSuggestedVerseSession"].map(extract).join("\n"),env);
  for (const n of [0,1,2,3,4,5,7,123]) {
    const ids=Array.from({length:n},(_,i)=>"verse"+i);
    const eligible=ids.map(id=>({id}));
    let seed=1234;
    const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    const route={discoveryKey:"profile-one"};
    env.State.suggestedPickerSession=null;
    const session=env.getSuggestedVerseSession(route,eligible,random);
    assert.equal(session.batch.length,Math.min(n,4));
    assert.equal(env.getSuggestedVerseSession(route,eligible,random),session);
    if (!n) continue;
    const stream=Array.from(session.batch);
    while(stream.length<n*8+4) {
      const group=Array.from(env.drawSuggestedVerseBatch(session,random));
      assert.equal(group.length,Math.min(n,4));
      assert.equal(new Set(group).size,group.length);
      stream.push(...group);
    }
    for(let start=0;start+n<=stream.length;start+=n) {
      assert.deepEqual(stream.slice(start,start+n).sort(),ids.slice().sort(),"cycle covers every ID once: "+n);
    }
    const next=env.getSuggestedVerseSession({discoveryKey:"profile-two"},eligible,random);
    assert.ok(next!==session);
    const changed=env.getSuggestedVerseSession({discoveryKey:"profile-two"},eligible.slice(1),random);
    assert.ok(changed!==next);
  }
}
verifySuggestionBags();
function verifyPickerRoundTrip() {
  const Screen={NEW_VERSE_PICKER:"picker",LEARN_INSTRUCTION:"instruction",LISTEN:"listen",TITLE:"home"};
  const env={Screen,State:{learnInstructionKey:"listen",learnInstructionReturnScreen:"picker"}};
  vm.createContext(env);
  vm.runInContext(extract("isFirstLearnPickerRoundTrip"),env);
  assert.equal(env.isFirstLearnPickerRoundTrip("picker","instruction"),true);
  assert.equal(env.isFirstLearnPickerRoundTrip("instruction","picker"),true);
  assert.equal(env.isFirstLearnPickerRoundTrip("instruction","listen"),false);
  assert.equal(env.isFirstLearnPickerRoundTrip("picker","home"),false);
  assert.equal(env.isFirstLearnPickerRoundTrip("home","picker"),false);
  env.State.learnInstructionKey="meaning";
  assert.equal(env.isFirstLearnPickerRoundTrip("instruction","picker"),false);
  assert.match(extract("go"),/const preservePicker = isFirstLearnPickerRoundTrip\(from, nextScreen\)/);
  assert.match(extract("go"),/nextScreen === Screen.NEW_VERSE_PICKER && !preservePicker/);
  assert.match(extract("go"),/!preservePicker && \(from === Screen.NEW_VERSE_PICKER \|\| from === Screen.LEARN_INSTRUCTION\)/);
  // Execute the actual before/after-render navigation blocks from go(), not
  // an independent copy of the preservation logic.
  const goSource=extract("go");
  const before=goSource.slice(goSource.indexOf("const preservePicker ="),goSource.indexOf("// Leaving the parent-area"));
  const after=goSource.slice(goSource.indexOf("// Render the outgoing slide before"),goSource.indexOf("if (nextScreen === Screen.VERSE_DETAIL)"));
  assert.ok(before.includes("State.suggestedPickerSession = null"));
  assert.ok(after.includes("State.suggestedPickerSession = null"));
  vm.runInContext("this.navigate=(from,nextScreen)=>{"+before+after+"}",env);
  env.State.learnInstructionKey="listen";
  const batch={batch:["one","two","three","four"],bag:["five","six"]};
  const topicView={key:"profile",page:"results",id:"faith_trust"};
  Object.assign(env.State,{suggestedPickerSession:batch,versePickerTopicView:topicView});
  env.navigate("picker","instruction");
  assert.equal(env.State.suggestedPickerSession,batch);
  assert.equal(env.State.versePickerTopicView,topicView);
  env.State.learnInstructionReturnScreen=null; // Back clears the origin before go()
  env.navigate("instruction","picker");
  assert.equal(env.State.suggestedPickerSession,batch);
  assert.equal(env.State.versePickerTopicView,topicView);
  env.navigate("picker","home");
  assert.equal(env.State.suggestedPickerSession,null);
  assert.equal(env.State.versePickerTopicView,null);
  Object.assign(env.State,{suggestedPickerSession:batch,versePickerTopicView:topicView});
  env.navigate("instruction","listen");
  assert.equal(env.State.suggestedPickerSession,null);
  assert.equal(env.State.versePickerTopicView,null);
  Object.assign(env.State,{suggestedPickerSession:batch,versePickerTopicView:topicView});
  env.navigate("home","picker");
  assert.equal(env.State.suggestedPickerSession,null);
  assert.equal(env.State.versePickerTopicView,null);
}
verifyPickerRoundTrip();
async function run() {
  // A non-starter is not selectable from the starter page, but is eligible
  // from Explore All; stale modal view changes cannot commit a selection.
  const onboarding=harness("tutorial");
  const nonStarter={...item,id:"acts_16_31"};
  onboarding.env.VERSE_LIST.push(nonStarter);
  onboarding.env.getUnlearnedVerseListItems=()=>onboarding.env.VERSE_LIST;
  onboarding.env.openNewVersePickerInfo(nonStarter,onboarding.trigger);
  assert.equal(onboarding.env.session(),null);
  onboarding.env.State.tutorialPickerLibraryProfileId="one";
  onboarding.env.openNewVersePickerInfo(nonStarter,onboarding.trigger);
  assert.ok(onboarding.env.session());
  onboarding.env.State.tutorialPickerLibraryProfileId=null;
  await onboarding.env.chooseNewVersePickerInfo(onboarding.env.session());
  assert.deepEqual(onboarding.calls.filter(Array.isArray),[]);
  assert.equal(onboarding.env.session(),null);
  for (const mode of ["normal","tutorial","mission","change"]) {
    const h=harness(mode);
    h.open();
    for (const [count,color,tier] of [[1,"#a7cb6f",1],[16,"#ffc751",2],[26,"#ff5a51",3]]) {
      const html=h.env.newVersePickerCardHtml({...item,verseText:Array(count).fill("word").join(" ")});
      assert.ok(html.includes('style="background:'+color+'"></span>'));
      assert.ok(html.includes(count+" words, length "+tier+" of 3"));
    }
    assert.ok(h.env.session());
    assert.ok(h.env.app.inert && h.env.navBar.inert);
    assert.match(h.content.innerHTML,/God created everything\./);
    assert.match(h.content.innerHTML,/10 words/);
    assert.match(h.content.innerHTML,/#a7cb6f/);
    assert.match(h.content.innerHTML,/Choose This Verse/);
    assert.match(h.content.innerHTML,/View Full Verse/);
    assert.doesNotMatch(h.content.innerHTML,/Read Full Verse/);
    assert.match(h.content.innerHTML,/class="vp03-corner vp03-back no-zoom"[^>]*aria-label="Back to verse picker">◀/);
    assert.doesNotMatch(h.content.innerHTML,/data-picker-close|vp03-close/);
    assert.match(h.content.innerHTML,/What’s this verse about\?/);
    assert.equal((h.content.innerHTML.match(/class="vp03-action-sizer" aria-hidden="true"/g)||[]).length,3);
    assert.deepEqual(h.calls,[]);
    h.click("[data-new-verse-preview-id]");
    h.click("[data-picker-read]");
    assert.equal(h.env.session().view,"read");
    assert.match(h.content.innerHTML,/class="vp03-corner vp03-back no-zoom"[^>]*aria-label="Back to verse info">◀/);
    assert.match(h.content.innerHTML,/In the beginning God created the heavens and the earth\./);
    assert.doesNotMatch(h.content.innerHTML,/data-picker-choose/);
    assert.doesNotMatch(h.content.innerHTML,/vp03-translation|>BSB</);
    assert.match(h.content.innerHTML,/class="vp03-reading-area"[\s\S]*?<\/div><\/div><button[^>]*data-new-verse-preview-id/);
    assert.equal((h.content.innerHTML.match(/data-new-verse-preview-id=/g)||[]).length,1);
    assert.match(h.content.innerHTML,/data-picker-audio-status/);
    assert.equal((h.content.innerHTML.match(/class="vp03-action-sizer" aria-hidden="true"/g)||[]).length,1);
    assert.equal(h.textNode.style.fontSize,"30px");
    assert.equal(h.dialog.offsetHeight,400);
    assert.equal(h.getRequestedHeight(),400);
    assert.ok(!h.calls.includes("stop"),"view change must not stop narration");
    h.click("[data-picker-back]");
    assert.equal(h.env.session().view,"info");
    assert.equal(h.getRequestedHeight(),null);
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
  const dismissed=harness("normal");dismissed.open();dismissed.click("[data-picker-back]");
  assert.deepEqual(dismissed.calls,["stop","focus tile"]);
  assert.equal(dismissed.env.session(),null);
  const stale=harness("mission");stale.open();stale.setMission(null);
  await stale.env.chooseNewVersePickerInfo(stale.env.session());
  assert.deepEqual(stale.calls.filter(Array.isArray),[]);
  const fit=harness("normal");fit.open();fit.click("[data-picker-read]");
  // A longer verse expands only by its measured shortfall at 20px.
  Object.defineProperty(fit.textNode,"scrollHeight",{configurable:true,get:()=>parseFloat(fit.textNode.style.fontSize)*9});
  fit.env.fitNewVerseReadingText();
  assert.equal(fit.getRequestedHeight(),460);
  assert.equal(fit.dialog.offsetHeight,460);
  assert.equal(fit.textNode.style.fontSize,"20px");
  // New viewport cap must preserve readable scroll fallback, not clip text.
  fit.setMaxHeight(420);
  fit.env.fitNewVerseReadingText();
  assert.equal(fit.dialog.offsetHeight,420);
  assert.equal(fit.textNode.style.fontSize,"20px");
  assert.ok(fit.textNode.scrollHeight>fit.area.clientHeight);
  // Refit at the original height instead of accumulating growth.
  fit.setMaxHeight(600);
  Object.defineProperty(fit.textNode,"scrollHeight",{get:()=>parseFloat(fit.textNode.style.fontSize)*4});
  fit.env.fitNewVerseReadingText();
  assert.equal(fit.getRequestedHeight(),400);
  assert.equal(fit.textNode.style.fontSize,"30px");
  fit.env.closeDialog();
  assert.equal(fit.getRequestedHeight(),null);
  console.log("VP03 PASS: actual tile/modal/route/fit functions, Info-to-Read continuity, explicit once-only choice, stale context guards and cancel; N7i covers audio lifecycle.");
}
run().catch(err=>{console.error(err);process.exitCode=1;});

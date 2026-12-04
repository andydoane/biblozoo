"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const read = p => fs.readFileSync(path.join(__dirname,"..",p),"utf8");
const shell = read("verse_games/shared/game-shell.js");
const swift = read("ios/App/App/BibloZooNativeSoundPlugin.swift");
const css = read("verse_games/shared/shell.css");
const sw = read("service-worker.js");
const source = shell.slice(shell.indexOf("(function installHelpNarration(root)"));
const map = {
  "verse_scramble_neo": "verse_scramble",
  "traffic_tap": "traffic_tap",
  "verse_launch": "verse_launch",
  "foodslice": "food_slice",
  "tower_bible": "tower_of_bible",
  "verse_snake": "scripture_snake",
  "versey_bird": "versey_bird",
  "dino_dash": "dino_dash",
  "verse_munch": "verse_munch",
  "verse_invaders": "verse_invaders",
  "bible_bugs": "bible_bugs",
  "verse_splat": "verse_splat",
  "verse_jam": "verse_jam",
  "scripture_scrub": "scripture_scrub",
  "ghost_writer": "ghost_writer",
  "verse_typer": "verse_typer",
  "wheel_of_bible": "wheel_of_bible"
};
assert.equal(Object.keys(map).length,17);
for(const [dir,key] of Object.entries(map)){
  assert.ok(source.includes(JSON.stringify(dir)+": "+JSON.stringify(key)));
  assert.ok(swift.includes('"'+key+'": "instructions_'+key+'"'));
  assert.ok(sw.includes('"./verse_audio/instructions_'+key+'.mp3"'));
  const mp3=path.join(__dirname,"..","verse_audio","instructions_"+key+".mp3");
  assert.ok(fs.statSync(mp3).size > 1000);
}
assert.match(css,/\.vm-game-help-listen\s*\{[\s\S]*?width: 140px;[\s\S]*?height: 44px;/);
assert.match(css,/\.vm-game-help-listen\[data-bz-help-playing="true"\]::before\s*\{[^}]*content: "";[^}]*border-left: 3px solid currentColor;[^}]*border-right: 3px solid currentColor;/);
assert.doesNotMatch(source,/\u23f8/,"no emoji-capable pause character in shared narration controller");
assert.match(shell,/narration: false/);
assert.match(read("verse_games/bible_bugs/game.js"),/BibloZooHelpNarration\?\.stop\(helpOverlay\)/);
assert.match(read("verse_games/verse_splat/game.js"),/BibloZooHelpNarration\?\.buttonHtml/);
const flush=()=>new Promise(resolve=>setImmediate(resolve));
function harness(native=false,missing=false){
  const listeners={},events={},attrs={},calls=[],timers=new Set();
  let activeId=0,prepared=false,playing=false;
  let deferPrepare=null, deferPlay=null;
  const status={hidden:true,textContent:""};
  const dialog={isConnected:true,hidden:false,
    classList:{contains:x=>x==="is-open"},getAttribute:()=>attrs.hidden||"false",
    querySelector:()=>status};
  const btn={isConnected:true,textContent:"▶ Listen",disabled:false,
    closest:()=>dialog,setAttribute(k,v){this[k]=v;}};
  class Audio {
    constructor(src){calls.push(["audio",src]);this.currentTime=0;this.paused=true;world.audio=this;}
    play(){this.paused=false;calls.push(["play"]);return Promise.resolve();}
    pause(){this.paused=true;calls.push(["pause"]);}
  }
  const bridge={
    activateFromGesture(p){calls.push(["activate",p.purpose]);return Promise.resolve({ready:true});},
    addListener(n,fn){events[n]=fn;return Promise.resolve({remove(){if(events[n]===fn)delete events[n];}});},
    prepareNarration(p){calls.push(["prepare",p.soundId]);activeId=p.requestId;prepared=true;
      const result={prepared:true,requestId:activeId,soundId:p.soundId,durationMs:3000};
      return deferPrepare ? new Promise(resolve=>{deferPrepare.resolve=()=>resolve(result);}) : Promise.resolve(result);},
    playNarration(p){calls.push(["playNative",p.requestId]);playing=true;const result={accepted:true,requestId:p.requestId};
      return deferPlay ? new Promise(resolve=>{deferPlay.resolve=()=>resolve(result);}) : Promise.resolve(result);},
    pauseNarration(p){calls.push(["pauseNative",p.requestId]);playing=false;return Promise.resolve({paused:true,requestId:p.requestId});},
    stopNarration(p){calls.push(["stopNative",p.requestId]);if(p.requestId===activeId){prepared=false;playing=false;}return Promise.resolve({stopped:true});},
    getNarrationState(){return Promise.resolve({prepared,playing,requestId:activeId});}
  };
  const doc={hidden:false,documentElement:{},addEventListener(n,fn){listeners[n]=fn;}};
  let observer;
  const world={document:doc,location:{pathname:"/biblozoo/verse_games/verse_snake/index.html",protocol:native?"capacitor:":"https:"},
    Audio,Capacitor:native&&!missing?{isNativePlatform:()=>true,getPlatform:()=>"ios",Plugins:{BibloZooNativeSound:bridge}}:undefined,
    addEventListener(n,fn){listeners[n]=fn;},
    setTimeout(fn,ms){return setTimeout(fn,ms);},clearTimeout,
    setInterval(fn){timers.add(fn);return fn;},clearInterval(fn){timers.delete(fn);},
    MutationObserver:class{constructor(fn){observer=fn;}observe(){}disconnect(){}}
  };
  vm.runInNewContext(source,{window:world,Date,Math,Promise});
  function click(){listeners.click({target:{closest:()=>btn},preventDefault(){},stopPropagation(){}});}
  return {world,doc,btn,dialog,calls,events,timers,click,observer:()=>observer?.(),status,
    deferPrepare(){deferPrepare={};return deferPrepare;},
    deferPlay(){deferPlay={};return deferPlay;},
    id:()=>activeId,playing:()=>playing,listeners};
}
(async()=>{
  let w=harness();
  assert.match(w.world.BibloZooHelpNarration.buttonHtml(),/▶ Listen/);
  assert.equal(w.calls.length,0,"no autoplay");
  w.click();await flush();assert.equal(w.btn.textContent,"Pause");assert.equal(w.btn["data-bz-help-playing"],"true");
  assert.equal(w.calls[0][1],"../../verse_audio/instructions_scripture_snake.mp3");
  w.world.audio.currentTime=1.5;
  w.click();await flush();assert.equal(w.btn.textContent,"▶ Listen");assert.equal(w.btn["data-bz-help-playing"],"false");assert.equal(w.world.audio.currentTime,1.5);
  w.click();await flush();assert.equal(w.btn.textContent,"Pause");assert.equal(w.btn["data-bz-help-playing"],"true");
  w.world.BibloZooHelpNarration.stop(w.dialog);assert.equal(w.world.audio.currentTime,0);assert.equal(w.btn.textContent,"▶ Listen");assert.equal(w.btn["data-bz-help-playing"],"false");
  w.click();await flush();w.world.audio.onended();assert.equal(w.btn.textContent,"▶ Listen");assert.equal(w.btn["data-bz-help-playing"],"false");
  w.click();await flush();w.doc.hidden=true;w.listeners.visibilitychange();assert.equal(w.world.audio.paused,true);
  w=harness(true);
  w.click();assert.deepEqual(w.calls[0],["activate","learn"],"gesture activation synchronous");await flush();
  assert.equal(w.btn.textContent,"Pause");assert.equal(w.btn["data-bz-help-playing"],"true");assert.ok(w.calls.some(c=>c[1]==="game-instruction-scripture_snake"));
  assert.ok(!w.calls.some(c=>c[0]==="audio"),"native cannot use HTML fallback");
  const id=w.id();
  w.click();await flush();assert.equal(w.btn.textContent,"▶ Listen");assert.equal(w.btn["data-bz-help-playing"],"false");assert.ok(!w.playing());
  w.click();await flush();assert.equal(w.id(),id);assert.equal(w.btn.textContent,"Pause");assert.equal(w.btn["data-bz-help-playing"],"true");
  w.events.biblozooNarration({requestId:id-1,type:"ended"});assert.equal(w.btn.textContent,"Pause");assert.equal(w.btn["data-bz-help-playing"],"true");
  w.events.biblozooNarration({requestId:id,type:"ended"});assert.equal(w.btn.textContent,"▶ Listen");assert.equal(w.btn["data-bz-help-playing"],"false");
  w.click();await flush();w.events.biblozooAppLifecycle({active:false});assert.equal(w.btn.textContent,"▶ Listen");assert.equal(w.btn["data-bz-help-playing"],"false");assert.ok(!w.playing());
  assert.equal(w.timers.size,0);
  w=harness(true);
  const pending=w.deferPrepare();w.click();await flush();assert.equal(typeof pending.resolve,"function");
  w.world.BibloZooHelpNarration.stop(w.dialog);pending.resolve();await flush();
  assert.ok(!w.calls.some(c=>c[0]==="playNative"),"close during prepare never plays");
  assert.equal(w.btn.textContent,"▶ Listen");assert.equal(w.btn["data-bz-help-playing"],"false");
  w=harness(true);const late=w.deferPlay();w.click();await flush();assert.equal(typeof late.resolve,"function");
  w.dialog.isConnected=false;w.observer();late.resolve();await flush();assert.ok(!w.playing());assert.equal(w.btn.textContent,"▶ Listen");assert.equal(w.btn["data-bz-help-playing"],"false");
  w=harness(true,true);w.click();await flush();assert.equal(w.status.hidden,false);assert.ok(!w.calls.some(c=>c[0]==="audio"));
  console.log("How to Play narration: 17 asset mappings, fixed pill, web/native pause, completion, lifecycle and stale-request tests PASS");
})().catch(e=>{console.error(e);process.exitCode=1;});

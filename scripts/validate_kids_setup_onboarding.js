"use strict";

/*
 * PR196: native-only optional Grown-up Setup, source + behavioral contracts.
 * Run before build and after the production web bundle is assembled.
 * No real Zookeeper profiles, OS permissions, microphones or photo files.
 */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const {
  isProductionKids,
  createPermissionSession
} = require("../verse_games/shared/kids-setup.js");

const ROOT = path.join(__dirname, "..");
function read(file) {
  return fs.readFileSync(path.join(ROOT, file), "utf8");
}
function mock({ production = true, audioTest = false,
  microphone = "undetermined", photos = "undetermined" } = {}) {
  const state = { microphone, photos };
  const count = { micStatus: 0, micPrompt: 0, photosStatus: 0, photosPrompt: 0 };
  const win = {
    document: { hidden: false, visibilityState: "visible" },
    BibloZooNativeOnlyOutput: {
      enabled: true, devToolsAllowed: audioTest
    },
    Capacitor: {
      isNativePlatform: () => production,
      getPlatform: () => production ? "ios" : "web",
      Plugins: {
        BibloZooMicSessionProbe: {
          getPermissionStatus: async () => {
            count.micStatus += 1;
            return { permission: state.microphone };
          },
          requestFirstPermission: async () => {
            count.micPrompt += 1;
            state.microphone = "granted";
            return { granted: true };
          }
        },
        BibloZooGhostWriterExport: {
          getPhotosPermissionStatus: async () => {
            count.photosStatus += 1;
            return { permission: state.photos };
          },
          requestPhotosPermission: async () => {
            count.photosPrompt += 1;
            state.photos = "granted";
            return { granted: true };
          }
        }
      }
    }
  };
  return { win, count, state };
}
async function main() {
  {
    const { win, count } = mock();
    assert.equal(isProductionKids(win), true);
    const setup = createPermissionSession(win);
    assert.equal(setup.begin(), true);
    assert.equal(setup.isAuthorized(), false);
    assert.deepEqual(await setup.request("microphone", () => true),
      { granted: false, reason: "grown-up-required" });
    assert.equal(count.micPrompt, 0, "child may not start a first OS prompt");
    assert.equal(setup.authorize(), true);
    assert.deepEqual(await setup.request("microphone", () => true),
      { granted: true, reason: "granted" });
    assert.equal(count.micPrompt, 1);
    assert.deepEqual(await setup.request("microphone", () => true),
      { granted: true, reason: "already-granted" });
    assert.equal(count.micPrompt, 1, "a granted permission is not requested twice");
    assert.deepEqual(await setup.request("photos", () => true),
      { granted: true, reason: "granted" });
    assert.equal(count.photosPrompt, 1, "same active parent setup covers Photos");
    setup.revoke();
    assert.equal(setup.isAuthorized(), false);
    setup.end();
    assert.equal(setup.authorize(), false, "no reusable parent approval");
  }
  {
    const { win, count } = mock({ microphone: "denied", photos: "denied" });
    const setup = createPermissionSession(win);
    setup.begin();
    setup.authorize();
    assert.deepEqual(await setup.request("microphone", () => true),
      { granted: false, reason: "denied" });
    assert.deepEqual(await setup.request("photos", () => true),
      { granted: false, reason: "denied" });
    assert.equal(count.micPrompt, 0);
    assert.equal(count.photosPrompt, 0);
    setup.end();
  }
  {
    const { win, count } = mock({ microphone: "granted", photos: "granted" });
    const setup = createPermissionSession(win);
    setup.begin();
    assert.deepEqual(await setup.request("microphone", () => true),
      { granted: true, reason: "already-granted" });
    assert.deepEqual(await setup.request("photos", () => true),
      { granted: true, reason: "already-granted" });
    assert.equal(count.micPrompt + count.photosPrompt, 0);
    setup.end();
  }
  {
    const { win, count, state } = mock();
    const setup = createPermissionSession(win);
    setup.begin();
    setup.authorize();
    state.microphone = "restricted";
    assert.deepEqual(await setup.request("microphone", () => true),
      { granted: false, reason: "unavailable" });
    assert.equal(count.micPrompt, 0, "unexpected state fails closed");
    setup.end();
  }
  {
    const { win, count } = mock();
    const setup = createPermissionSession(win);
    setup.begin();
    setup.authorize();
    let releaseStatus;
    win.Capacitor.Plugins.BibloZooMicSessionProbe.getPermissionStatus =
      () => new Promise(resolve => { releaseStatus = resolve; });
    const first = setup.request("microphone", () => true);
    const duplicate = await setup.request("photos", () => true);
    assert.equal(duplicate.granted, false, "overlapping requests denied");
    await new Promise(resolve => setImmediate(resolve));
    win.document.hidden = true;
    win.document.visibilityState = "hidden";
    setup.revoke();
    releaseStatus({ permission: "undetermined" });
    const interrupted = await first;
    assert.equal(interrupted.granted, false);
    assert.equal(interrupted.reason, "interrupted");
    assert.equal(count.micPrompt + count.photosPrompt, 0,
      "backgrounding during status read cannot initiate OS sheets");
    setup.end();
  }
  {
    const { win, count } = mock();
    const setup = createPermissionSession(win);
    setup.begin(); setup.authorize();
    let current = true;
    win.Capacitor.Plugins.BibloZooMicSessionProbe.getPermissionStatus =
      async () => { current = false; return { permission: "undetermined" }; };
    const result = await setup.request("microphone", () => current);
    assert.equal(result.reason, "interrupted");
    assert.equal(count.micPrompt, 0, "stale setup never requests microphone");
    setup.end();
  }
  {
    const { win } = mock({ production: false });
    assert.equal(isProductionKids(win), false);
    assert.equal(createPermissionSession(win).begin(), false);
  }
  {
    const { win } = mock({ audioTest: true });
    assert.equal(isProductionKids(win), false);
    assert.equal(createPermissionSession(win).begin(), false);
  }

  const index = read("index.html");
  const app = read("app.js");
  const setup = read("verse_games/shared/kids-setup.js");
  const css = read("verse_games/shared/kids-setup.css");
  const originalPermissions = read("verse_games/shared/kids-first-permission.js");
  assert.match(index, /href="verse_games\/shared\/kids-setup\.css"/);
  assert.match(index, /src="verse_games\/shared\/kids-setup\.js"/);
  assert.ok(index.indexOf("kids-first-permission.js") <
    index.indexOf("kids-setup.js"), "first-request bridge loaded before setup");
  assert.match(app, /showFirstLaunch\?\.\(\(\) => openFirstProfileEditor\(\)\)/);
  assert.match(app, /data-settings-action="grown-up-setup"/);
  assert.match(app, /showFromSettings\?\.\(liveSettingsButton\)/);
  assert.match(setup, /biblozooKidsSetupOffered:v1/);
  assert.match(setup, /Let.s Get BibloZoo Ready!/);
  assert.match(setup, /Let.s Set Up!/);
  assert.match(setup, /title_biblozoo_animals\.png/);
  assert.match(setup, /title_biblozoo\.png/);
  assert.match(css, /bz-kids-setup-brand\.is-compact/);
  assert.match(css, /\.bz-kids-setup-feature\s*\{[^}]*text-align: center;/);
  assert.match(css, /\.bz-kids-setup-feature-header\s*\{[^}]*display: flex;[^}]*align-items: center;/);
  assert.match(css, /\.bz-kids-setup-feature-copy\s*\{[^}]*text-align: center;/);
  assert.match(css, /\.bz-kids-setup-feature-copy h2,\s*\.bz-kids-setup-feature-copy p,\s*\.bz-kids-setup-status\s*\{\s*text-wrap: balance;/);
  assert.match(css, /\.bz-kids-setup-feature-button\s*\{[^}]*display: block;[^}]*margin: 12px auto 0;/);
  // Execute the actual status and feature renderer for each permission.
  const start = setup.indexOf("    function statusText(");
  const end = setup.indexOf("    function render(s, refresh)", start);
  assert.ok(start >= 0 && end > start);
  const feature = new Function(setup.slice(start, end) + "\nreturn featureHtml;")();
  for (const kind of ["microphone", "photos"]) {
    const render = (status, busy = false) => feature({status:{[kind]:status},busy},kind,"icon.png","Feature","Description");
    const unconfigured = render("undetermined");
    assert.doesNotMatch(unconfigured, /bz-kids-setup-status|Not set up yet/);
    assert.match(unconfigured, /Enable (Microphone|Photos)/);
    assert.match(render("undetermined", true), / disabled>Enable/);
    assert.match(render("granted"), /aria-live="polite">Ready to use!/);
    assert.doesNotMatch(render("granted"), /Enable (Microphone|Photos)/);
    assert.match(render("denied"), /access is off\. Open Settings/);
    assert.match(render("denied"), new RegExp('data-kids-setup-action="settings-' + kind + '"'));
    assert.match(render("denied"), />Open iOS Settings</);
    assert.match(render("denied", true), / disabled>Open iOS Settings/);
    assert.doesNotMatch(render("denied"), /data-kids-setup-action="(?:microphone|photos)"/);
    assert.doesNotMatch(render("granted"), /Open iOS Settings/);
    assert.doesNotMatch(unconfigured, /Open iOS Settings/);
    assert.match(render("denied"), kind === "photos" ? /allow adding photos/ : /turn on Microphone/);
    assert.match(render("checking"), /Checking permission/);
    assert.match(render("unavailable"), /Unavailable/);
  }
  const native = read("ios/App/App/SceneDelegate.swift");
  const bridge = native.slice(native.indexOf("final class BibloZooKidsSettingsPlugin"),
    native.indexOf("// Patch 59:", native.indexOf("final class BibloZooKidsSettingsPlugin")));
  assert.match(native, /bridge\?\.registerPluginInstance\(BibloZooKidsSettingsPlugin\(\)\)/);
  assert.match(bridge, /UIApplication\.openSettingsURLString/);
  assert.match(bridge, /UIApplication\.shared\.applicationState == \.active/);
  assert.match(bridge, /!BibloZooIOSIdentity\.experimentalToolsEnabled/);
  assert.match(bridge, /UIApplication\.shared\.open\(url, options: \[:\]\)/);
  assert.doesNotMatch(bridge, /call\.getString|App-Prefs|prefs:|requestAccess/);
  assert.match(bridge, /willResignActiveNotification/);
  assert.match(bridge, /didBecomeActiveNotification/);
  assert.match(setup, /nativeActive = false;\s*revokeForDeparture\(\)/);
  assert.match(setup, /nativeActive = true;\s*if \(session\) void refreshStatuses\(session\)/);
  // Execute actual outgoing action with fake one-shot gate/bridge.
  const shortcutStart = setup.indexOf("    async function openPermissionSettings(");
  const shortcutEnd = setup.indexOf("    async function requestFeature(", shortcutStart);
  assert.ok(shortcutStart >= 0 && shortcutEnd > shortcutStart);
  const shortcutSource = setup.slice(shortcutStart, shortcutEnd);
  for (const scenario of ["approved", "cancel", "revoked", "changed", "duplicate", "failed", "missing"]) {
    let opens = 0, gates = 0, refreshes = 0, revokes = 0;
    const s = {stage:"setup", busy:scenario === "duplicate", status:{microphone:"denied"}, refreshId:0};
    const env = {session:s, lifecycleEpoch:0, stillLive:()=>true,
      gate:()=>({requestApproval:async ({onApproved})=>{
        gates++;
        if (scenario === "cancel") return false;
        if (scenario === "revoked") env.lifecycleEpoch++;
        await onApproved(); return true;
      }}),
      settingsBridge:()=>scenario === "missing" ? null : ({openAppSettings:async()=>{
        opens++; return {opened:scenario !== "failed"};
      }}),
      permission:{getStatus:async()=>scenario === "changed"?"granted":"denied",revoke:()=>{revokes++;}},
      render:()=>{}, refreshStatuses:async()=>{refreshes++;}
    };
    const vm = require("node:vm");
    vm.runInNewContext(shortcutSource + "\nthis.run=openPermissionSettings;",env);
    await env.run(s,"microphone");
    assert.equal(opens, ["approved","failed"].includes(scenario)?1:0,scenario);
    assert.equal(gates, ["duplicate","missing"].includes(scenario)?0:1,scenario);
    if (!["duplicate","missing"].includes(scenario)) {
      assert.equal(s.busy,false,scenario);
      assert.equal(refreshes,1,scenario);
      assert.equal(revokes,1,scenario);
    }
  }

  // PR301 follow-up: run the actual mounted setup controller, not merely
  // isolated permission and markup functions. DOM focus bubbles through a
  // window capture listener; cap synthetic events to make a regression fail
  // finitely rather than reproduce the device's unbounded bridge loop.
  async function mountedSetup(source) {
    const assert = require("node:assert/strict");
    const counts = {mic:0, photos:0, renders:0, focus:0};
    const windowEvents = new Map(), documentEvents = new Map();
    const add = (map, name, fn, capture) => {
      const list = map.get(name) || [];
      list.push({fn,capture}); map.set(name,list);
    };
    const remove = (map,name,fn) => map.set(name,(map.get(name)||[]).filter(x=>x.fn!==fn));
    const emit = (map,name,event) => {for(const x of [...(map.get(name)||[])]) x.fn(event);};
    let root, lifecycle, held = null;
    const states = {mic:"granted", photos:"granted"};
    const doc = {hidden:false,visibilityState:"visible",activeElement:null,
      getElementById:()=>null, querySelector:()=>null,
      addEventListener:(n,fn,c)=>add(documentEvents,n,fn,c),
      removeEventListener:(n,fn)=>remove(documentEvents,n,fn),
      body:{appendChild(node){root=node;node.isConnected=true;}},
      createElement(){
        let html="", controls=[];
        const makeControl = (action, disabled=false) => ({
          action, disabled, isConnected:true,
          getAttribute:n=>n==="data-kids-setup-action"?action:null,
          addEventListener(n,fn){this[n]=fn;},
          focus(){
            doc.activeElement=this;
            if (++counts.focus<=12)
              for(const x of [...(windowEvents.get("focus")||[])])
                if(x.capture) x.fn({target:this});
          }
        });
        const node={isConnected:false,setAttribute(){},
          remove(){this.isConnected=false;controls.forEach(c=>c.isConnected=false);},
          contains(el){return controls.includes(el);},
          querySelectorAll(sel){return sel==="button:not([disabled])"?controls.filter(c=>c.action&&!c.disabled):controls.filter(c=>c.action);},
          querySelector(sel){return sel==="h1"?controls[0]:controls.find(c=>sel==='[data-kids-setup-action="'+c.action+'"]')||null;},
          get innerHTML(){return html;},
          set innerHTML(value){
            html=value;counts.renders++;
            controls.forEach(c=>c.isConnected=false);
            controls=[makeControl(null)];
            for(const match of value.matchAll(/<button[^>]*data-kids-setup-action="([^"]+)"([^>]*)>/g))
              controls.push(makeControl(match[1],/ disabled/.test(match[2])));
          }
        };
        return node;
      }
    };
    const read = kind => {
      counts[kind]++;
      const value=states[kind];
      if(kind==="mic" && held) return new Promise(resolve=>held.push(()=>resolve({permission:value})));
      return Promise.resolve({permission:value});
    };
    const win={document:doc, BibloZooNativeOnlyOutput:{enabled:true,devToolsAllowed:false},
      Capacitor:{isNativePlatform:()=>true,getPlatform:()=>"ios",Plugins:{
        BibloZooMicSessionProbe:{getPermissionStatus:()=>read("mic")},
        BibloZooGhostWriterExport:{getPhotosPermissionStatus:()=>read("photos")},
        BibloZooKidsSettings:{addListener:(_n,fn)=>{lifecycle=fn;return Promise.resolve({});}}
      }},
      BibloZooParentalGate:{isAvailable:()=>true,requestApproval:async({onApproved})=>{await onApproved();return true;}},
      addEventListener:(n,fn,c)=>add(windowEvents,n,fn,c),
      removeEventListener:(n,fn)=>remove(windowEvents,n,fn)
    };
    const mod={exports:{}};
    new Function("window","module",source)(win,mod);
    const setup=win.BibloZooKidsSetup;
    const flush=async()=>{for(let i=0;i<100;i++)await Promise.resolve();};
    assert.equal(await setup.showFromSettings(()=>true),true);
    await flush();
    assert.equal(counts.mic,1,"mount must read microphone once, never from restored focus");
    assert.equal(counts.photos,1,"mount must read Photos once");
    assert.equal(counts.renders,2,"checking then granted");
    assert.match(root.innerHTML,/Ready to use!/);
    const back=root.querySelector('[data-kids-setup-action="done"]');
    back.focus(); await flush();
    assert.equal(counts.mic,1,"ordinary button focus is not a foreground event");
    assert.equal(root.querySelector('[data-kids-setup-action="done"]'),back,"focused Back must remain connected");
    // Native and WebKit returning together share one in-flight read.
    lifecycle({active:false}); doc.hidden=true;doc.visibilityState="hidden";
    emit(documentEvents,"visibilitychange",{});
    doc.hidden=false;doc.visibilityState="visible";
    lifecycle({active:true});emit(documentEvents,"visibilitychange",{});
    await flush();
    assert.equal(counts.mic,2);
    assert.equal(counts.photos,2);
    assert.equal(counts.renders,2,"unchanged status must not replace DOM");
    assert.equal(root.querySelector('[data-kids-setup-action="done"]'),back);
    // Actual permission change refreshes once, with fresh Back still usable.
    lifecycle({active:false});states.photos="denied";lifecycle({active:true});
    await flush();
    assert.equal(counts.renders,3);
    assert.match(root.innerHTML,/data-kids-setup-action="settings-photos"/);
    // A delayed old read cannot overwrite a newer foreground read.
    held=[];lifecycle({active:false});lifecycle({active:true});
    const releases=held;held=null;
    lifecycle({active:false});states.photos="granted";lifecycle({active:true});
    await flush();releases.forEach(fn=>fn());await flush();
    assert.doesNotMatch(root.innerHTML,/settings-photos/);
    // Back during a pending read closes the live session. Late responses
    // cannot recreate it, refresh it or revoke another mounted session.
    held=[];lifecycle({active:false});lifecycle({active:true});
    const late=held;held=null;
    const liveBack=root.querySelector('[data-kids-setup-action="done"]');
    liveBack.click();
    assert.equal(root.isConnected,false,"Back to Settings must close even during read");
    const before={...counts};
    late.forEach(fn=>fn());await flush();lifecycle({active:true});await flush();
    assert.deepEqual(counts,before,"closed setup must not render or read again");
  }
  await mountedSetup(setup);
  assert.match(setup, /requestFirstPermission/);
  assert.match(setup, /requestPhotosPermission/);
  assert.match(setup, /getPhotosPermissionStatus/);
  assert.match(setup, /getPermissionStatus/);
  assert.match(setup, /requestApproval/);
  assert.match(originalPermissions, /state\?\.permission !== "undetermined"/);

  const output = path.join(ROOT, "dist");
  if (fs.existsSync(path.join(output, "index.html"))) {
    for (const file of [
      "verse_games/shared/kids-setup.js",
      "verse_games/shared/kids-setup.css",
      "verse_games/shared/kids-first-permission.js"
    ]) {
      assert.ok(fs.existsSync(path.join(output, file)),
        "packaged app missing " + file);
    }
    assert.match(fs.readFileSync(path.join(output, "index.html"), "utf8"),
      /src="verse_games\/shared\/kids-setup\.js"/);
  }
  console.log("Kids first-launch Grown-up Setup PASS");
}
main().catch(error => { console.error(error); process.exitCode = 1; });

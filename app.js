/* =====================================================
   Verse Memory — App Structure

   TABLE OF CONTENTS

   1. Assets / Constants
   2. Utility Functions
   3. Global State
   4. Verse Loading
   5. Screen Definitions
   6. Game Framework
   7. Main Render
   8. App Bootstraps

   Tip:
   Search for "====" to quickly jump between sections.
   ===================================================== */

/* =========================================================
   Assets / folders (your GitHub directory structure)
   ========================================================= */
const AUDIO_DIR = "verse_audio/";
const WORDS_AUDIO_DIR = AUDIO_DIR + "words/";
const DATA_DIR = "verse_data/";
const IMG_DIR = "verse_images/";
const ANDYMOJI_DIR = IMG_DIR + "andymoji/";
const PET_BACKGROUND_DIR = IMG_DIR + "pet_backgrounds/";
const PET_BACKGROUND_MANIFEST_URL =
  PET_BACKGROUND_DIR + "pet_backgrounds.json";
const PET_IMG_DIR = "pet_images/";
const SETTINGS_GEAR_ICON = IMG_DIR + "settings_gear.png";
const LOCK_ICON = IMG_DIR + "lock.png";
const CHECKMARK_ICON = IMG_DIR + "checkmark.png";
const BRONZE_MEDAL_ICON = IMG_DIR + "bronze_medal.png";
const SILVER_MEDAL_ICON = IMG_DIR + "silver_medal.png";
const GOLD_MEDAL_ICON = IMG_DIR + "gold_medal.png";
const BLANK_MEDAL_ICON = IMG_DIR + "blank_medal.png";
const PET_STATUS_HAPPY_ICON = IMG_DIR + "pet_status_happy.png";
const PET_STATUS_HUNGRY_ICON = IMG_DIR + "pet_status_hungry.png";
const PET_STATUS_ASLEEP_ICON = IMG_DIR + "pet_status_asleep.png";

const APP_VERSION = "1.0";
const SUPPORT_EMAIL = "BibloZooApp@gmail.com";


// =========================================================
// Disabled offline fallback for local development (never used in release).
// Leave DEBUG_MODE false for production and use only public-domain test text.
// =========================================================
const DEBUG_MODE = false;

// Hide progress/reset/utility debug shortcuts on production native iOS.
// Fail closed even if the packaged iOS identity script did not initialize.
// Preserve explicit Audio Test access and historical Web/PWA/Android behavior.
function allowDevShortcuts() {
  const nativeIOS = (
    window.Capacitor?.isNativePlatform?.() === true &&
    window.Capacitor?.getPlatform?.() === "ios"
  ) || window.location?.protocol === "capacitor:";
  if (nativeIOS) {
    return window.BibloZooNativeOnlyOutput?.enabled === true &&
      window.BibloZooNativeOnlyOutput?.devToolsAllowed === true;
  }
  return window.BibloZooNativeOnlyOutput?.enabled !== true ||
    window.BibloZooNativeOnlyOutput?.devToolsAllowed === true;
}
// Release fallback: set false to restore Classic-only Daily feeding.
// Developer Preview remains independent of this switch.
const ENABLE_DAILY_FEEDING_VARIETY = true;
const FEATURES = Object.freeze({
  DAILY_PET_QUESTIONS: true,
  DAILY_PET_QUESTIONS_DEBUG: false,
  DAILY_PET_QUESTIONS_DEBUG_LONG_PRESS: true
});

// Temporary: set to false to bring back the “Let’s Memorize God’s Word!” animation screen.
const SKIP_TITLE_SEQUENCE = true;

// Master switch for the browser/install gate.
// Set to false to let BibloZoo run in an ordinary browser tab.
const REQUIRE_STANDALONE_PWA = true;
const IS_NATIVE_CAPACITOR =
  !!window.Capacitor?.isNativePlatform?.();

// Kids PR3 — same shared math gate, with one RAM-only unlocked Settings
// visit. The web/PWA and Android preserve their original action behavior.
// Missing native gate/identity is never permission to export/delete data.
const parentAreaGate = window.BibloZooParentActions?.create?.({
  getScreen: () => State.screen,
  getProfileId: () => getProfileApi()?.getActiveProfileId?.()
}) || null;

function isNativeParentGateContext() {
  return IS_NATIVE_CAPACITOR || window.location?.protocol === "capacitor:";
}

function parentManagementAllowed() {
  return !isNativeParentGateContext() ||
    parentAreaGate?.isAuthorized?.() === true;
}

function runParentManagementAction(onApproved, isCurrent = () => true) {
  if (!isNativeParentGateContext()) {
    if (isCurrent()) return onApproved();
    return false;
  }
  return parentAreaGate?.runManagement?.({ onApproved, isCurrent }) ?? false;
}

function runParentOutgoingAction(onApproved, isCurrent = () => true) {
  if (!isNativeParentGateContext()) {
    if (isCurrent()) return onApproved();
    return false;
  }
  return parentAreaGate?.runOutgoing?.({ onApproved, isCurrent }) ?? false;
}

const BROWSER_VERSION_URL =
  "https://andydoane.github.io/eatyourbible/pwa/verse";

const BIBLOZOO_INSTALL_URL =
  "https://andydoane.github.io/biblozoo";

const APP_PAGE_TRANSITION_MS = 300;
let appPageTransitionStarted = false;


function getAppPageTransitionDelayMs() {
  try {
    return window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches
      ? 0
      : APP_PAGE_TRANSITION_MS;
  } catch (err) {
    return APP_PAGE_TRANSITION_MS;
  }
}

function setAppPageTransitionChromeBlack(isBlack) {
  const elements = [
    document.documentElement,
    document.body
  ];

  for (const element of elements) {
    element.classList.toggle(
      "page-transition-chrome-black",
      isBlack
    );
  }
}

function revealAppPageWhenReady() {
  const app = document.getElementById("app");
  let revealed = false;
  let observer = null;

  const reveal = () => {
    if (revealed) return;
    revealed = true;

    if (observer) {
      observer.disconnect();
    }

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        document.body.classList.add(
          "page-transition-ready"
        );

        const transitionDelay =
          getAppPageTransitionDelayMs();

        if (transitionDelay === 0) {
          setAppPageTransitionChromeBlack(false);
        } else {
          window.setTimeout(() => {
            setAppPageTransitionChromeBlack(false);
          }, transitionDelay);
        }
      });
    });
  };

  const appHasContent = () =>
    !app ||
    app.childElementCount > 0 ||
    String(app.textContent || "").trim();

  if (appHasContent()) {
    reveal();
    return;
  }

  observer = new MutationObserver(() => {
    if (appHasContent()) {
      reveal();
    }
  });

  observer.observe(app, {
    childList: true,
    subtree: true
  });

  window.setTimeout(reveal, 1200);
}

function navigateToExternalPage(href) {
  if (appPageTransitionStarted) return false;

  appPageTransitionStarted = true;

  setAppPageTransitionChromeBlack(true);

  const beginPageFade = () => {
    document.body.classList.remove(
      "page-transition-ready"
    );

    window.setTimeout(() => {
      window.location.href = href;
    }, getAppPageTransitionDelayMs());
  };

  if (IS_NATIVE_CAPACITOR) {
    beginPageFade();
  } else {
    requestAnimationFrame(() => {
      requestAnimationFrame(beginPageFade);
    });
  }

  return true;
}

function transitionToAppScreen(screen) {
  if (
    appPageTransitionStarted ||
    State.isSliding
  ) {
    return false;
  }

  appPageTransitionStarted = true;
  setAppPageTransitionChromeBlack(true);

  const revealDestination = () => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        document.body.classList.add(
          "page-transition-ready"
        );

        const transitionDelay =
          getAppPageTransitionDelayMs();

        window.setTimeout(() => {
          setAppPageTransitionChromeBlack(false);
          appPageTransitionStarted = false;
        }, transitionDelay);
      });
    });
  };

  const beginPageFade = () => {
    document.body.classList.remove(
      "page-transition-ready"
    );

    window.setTimeout(() => {
      setScreen(screen);
      revealDestination();
    }, getAppPageTransitionDelayMs());
  };

  if (IS_NATIVE_CAPACITOR) {
    beginPageFade();
  } else {
    requestAnimationFrame(() => {
      requestAnimationFrame(beginPageFade);
    });
  }

  return true;
}

window.BibloZooAppPageTransitions =
  Object.freeze({
    navigateToExternalPage
  });

setAppPageTransitionChromeBlack(true);
revealAppPageWhenReady();

// DEBUG_MODE is off in production. Keep this optional offline fixture
// in sync with the same public-domain BSB text as verse_data/john_3_16.json.
const DEBUG_VERSE_JSON = {
  "verseId": "john_3_16",
  "translation": "BSB",
  "attribution": "The Holy Bible, Berean Standard Bible, BSB is produced in cooperation with Bible Hub, Discovery Bible, OpenBible.com, and the Berean Bible Translation Committee. This text of God's Word has been dedicated to the public domain.",
  "verseText": "For God so loved the world that He gave His one and only Son, that everyone who believes in Him shall not perish but have eternal life.",
  "echoParts": [
    "For God so loved the world",
    "that He gave His one and only Son",
    "that everyone who believes in Him",
    "shall not perish",
    "but have eternal life."
  ],
  "hidePlan": [
    {
      "type": "emoji",
      "word": "loved",
      "occurrence": 1,
      "emoji": "❤️"
    },
    {
      "type": "image",
      "word": "God",
      "occurrence": 1,
      "image": "god_crown"
    },
    {
      "type": "emoji",
      "word": "Son",
      "occurrence": 1,
      "emoji": "👦"
    },
    {
      "type": "emoji",
      "word": "world",
      "occurrence": 1,
      "emoji": "🌍"
    },
    {
      "type": "image",
      "word": "believes",
      "occurrence": 1,
      "image": "believe"
    },
    {
      "type": "emoji",
      "word": "perish",
      "occurrence": 1,
      "emoji": "💀"
    },
    {
      "type": "emoji",
      "word": "eternal",
      "occurrence": 1,
      "emoji": "♾️"
    }
  ]
};


/* Pick your actual filenames in verse_images/ (safe defaults) */
const INTRO_LOGO = IMG_DIR + "eyb_logo_1.png";
const TITLE_LOGO = IMG_DIR + "title_biblozoo.png";
const TITLE_ANIMALS = IMG_DIR + "title_biblozoo_animals.png";
const TITLE_FACE_FRONT = IMG_DIR + "brain_face_front.svg";
const TITLE_FACE_BACK = IMG_DIR + "brain_face_back.svg";
const TITLE_BIBLE = IMG_DIR + "brain_bible.svg";

const TITLE_ZOO_SCENE_COUNT = 8;
const titleZooSceneIndex = Math.floor(Math.random() * TITLE_ZOO_SCENE_COUNT) + 1;

let titleZooPetVerseId = "";
let titleZooPetDirection = Math.random() < 0.5 ? "from-left" : "from-right";

const TITLE_ZOO_PET_DANCE_CLASSES = [
  "dance-nod"
];

let titleZooPetDanceClass = "dance-nod";

function pickTitleZooPetDirection() {
  return Math.random() < 0.5 ? "from-left" : "from-right";
}

function pickTitleZooPetDanceClass() {
  return "dance-nod";
}

function getTitleZooScene() {
  return {
    bg: `${IMG_DIR}zoo_${titleZooSceneIndex}_bg.jpg`,
    fg: `${IMG_DIR}zoo_${titleZooSceneIndex}_fg.png`
  };
}

const loadedBibloPetImageSrcs = new Set();
const missingBibloPetImageSrcs = new Set();

function getBibloPetImageSrcForVerseId(verseId) {
  return `${PET_IMG_DIR}pet_${verseId}.png`;
}

function handleBibloPetImageLoad(img) {
  if (!img) return;

  const src = img.getAttribute("src") || "";
  if (src) {
    loadedBibloPetImageSrcs.add(src);
    missingBibloPetImageSrcs.delete(src);
  }

  img.classList.add("is-loaded");
  img.classList.remove("is-missing");
}

function handleBibloPetImageError(img) {
  if (!img) return;

  const src = img.getAttribute("src") || "";
  if (src) {
    missingBibloPetImageSrcs.add(src);
    loadedBibloPetImageSrcs.delete(src);
  }

  img.classList.add("is-missing");
  img.classList.remove("is-loaded");
}

function preloadBibloPetImageForVerseId(verseId) {
  const src = getBibloPetImageSrcForVerseId(verseId);

  if (!src) return Promise.resolve(false);

  if (loadedBibloPetImageSrcs.has(src)) {
    return Promise.resolve(true);
  }

  if (missingBibloPetImageSrcs.has(src)) {
    return Promise.resolve(false);
  }

  return new Promise((resolve) => {
    const img = new Image();

    img.onload = () => {
      loadedBibloPetImageSrcs.add(src);
      missingBibloPetImageSrcs.delete(src);
      resolve(true);
    };

    img.onerror = () => {
      missingBibloPetImageSrcs.add(src);
      loadedBibloPetImageSrcs.delete(src);
      resolve(false);
    };

    img.src = src;
  });
}

function lockIconHtml(className = "") {
  const safeClassName = className ? ` ${escapeHtml(className)}` : "";

  return `
    <img
      class="lock-icon${safeClassName}"
      src="${escapeHtml(LOCK_ICON)}"
      alt=""
      draggable="false"
      onerror="this.style.display='none'"
    >
  `;
}

function getMedalIconSrcForMode(mode) {
  if (mode === "easy") return BRONZE_MEDAL_ICON;
  if (mode === "medium") return SILVER_MEDAL_ICON;
  if (mode === "hard") return GOLD_MEDAL_ICON;
  return "";
}

function getMedalLabelForMode(mode) {
  if (mode === "easy") return "Bronze";
  if (mode === "medium") return "Silver";
  if (mode === "hard") return "Gold";
  return "Medal";
}

function medalIconHtml(mode, className = "") {
  const src = getMedalIconSrcForMode(mode);
  const safeClassName = className ? ` ${escapeHtml(className)}` : "";

  if (!src) {
    return `<span class="medal-icon-fallback${safeClassName}" aria-hidden="true">🏅</span>`;
  }

  return `
    <img
      class="medal-icon${safeClassName}"
      src="${escapeHtml(src)}"
      alt=""
      aria-hidden="true"
      draggable="false"
      onerror="this.style.display='none'"
    >
  `;
}

function bibloPetVisualHtml(verseId, emoji) {
  const safeVerseId = escapeHtml(verseId || "");
  const safeEmoji = escapeHtml(emoji || "🐾");
  const rawImgSrc = getBibloPetImageSrcForVerseId(verseId);
  const imgSrc = escapeHtml(rawImgSrc);

  const cachedClass = loadedBibloPetImageSrcs.has(rawImgSrc)
    ? " is-loaded"
    : missingBibloPetImageSrcs.has(rawImgSrc)
      ? " is-missing"
      : "";

  return `
    <span class="biblopet-visual" data-verse-id="${safeVerseId}">
      <img
        class="biblopet-img${cachedClass}"
        src="${imgSrc}"
        alt=""
        draggable="false"
        onload="handleBibloPetImageLoad(this)"
        onerror="handleBibloPetImageError(this)"
      >
      <span class="biblopet-emoji-fallback">${safeEmoji}</span>
    </span>
  `;
}

function titleZooPetVisitorHtml(pet) {
  if (!pet) return "";

  return `
    <div
      class="title-zoo-pet-visitor ${escapeHtml(titleZooPetDirection)} ${escapeHtml(titleZooPetDanceClass)}"
      title="${escapeHtml(pet.name)}"
      data-verse-id="${escapeHtml(pet.verseId)}"
      style="${escapeHtml(getTitleZooPetFeetStyle(pet))}"
    >
      <div class="title-zoo-pet-motion">
        <div class="title-zoo-pet-rotator">
          ${bibloPetVisualHtml(pet.verseId, pet.emoji)}
        </div>
      </div>
    </div>
  `;
}

function titleZooStripHtml() {
  const scene = getTitleZooScene();
  const pet = getTitleZooPet();

  return `
    <button
      class="title-zoo-strip no-zoom"
      id="titleZooStrip"
      type="button"
      data-verse-id="${escapeHtml(pet?.verseId || "")}"
      aria-label="Open displayed BibloPet"
    >
      <img
        class="title-zoo-layer title-zoo-bg"
        src="${scene.bg}"
        alt=""
        draggable="false"
        onerror="this.closest('.title-zoo-strip')?.classList.add('is-missing')"
      >

      <div class="title-zoo-pet-layer" aria-hidden="true">
        ${titleZooPetVisitorHtml(pet)}
      </div>

      <img
        class="title-zoo-layer title-zoo-fg"
        src="${scene.fg}"
        alt=""
        draggable="false"
        onerror="this.closest('.title-zoo-strip')?.classList.add('is-missing')"
      >
    </button>
  `;
}

function titleZooVisitButtonHtml() {
  const pet = getTitleZooPet();

  if (!pet) return "";

  return `
    <button
      class="title-zoo-visit-btn no-zoom"
      id="titleZooVisitBtn"
      type="button"
      data-verse-id="${escapeHtml(pet.verseId)}"
    >
      Visit ${escapeHtml(pet.name)}
    </button>
  `;
}

function updateTitleZooVisitButton(rootEl, pet) {
  const btn = rootEl?.querySelector?.("#titleZooVisitBtn");
  if (!btn || !pet) return;

  btn.setAttribute("data-verse-id", pet.verseId);
  btn.textContent = `Visit ${pet.name}`;
}

function restartTitleZooPetAnimation(rootEl) {
  const visitor = rootEl?.querySelector?.(".title-zoo-pet-visitor");
  if (!visitor) return;

  visitor.classList.add("is-resetting");

  // Force the browser to fully apply "animation: none" before restarting.
  void visitor.offsetWidth;

  requestAnimationFrame(() => {
    visitor.classList.remove("is-resetting");
  });
}

function updateTitleZooPetVisitor(rootEl, pet) {
  if (!rootEl || !pet) return;

  const visitor = rootEl.querySelector(".title-zoo-pet-visitor");
  if (!visitor) return;

  titleZooPetDirection = pickTitleZooPetDirection();
  titleZooPetDanceClass = pickTitleZooPetDanceClass();

  visitor.classList.remove(
    "from-left",
    "from-right",
    ...TITLE_ZOO_PET_DANCE_CLASSES
  );

  visitor.classList.add(titleZooPetDirection, titleZooPetDanceClass);

  visitor.setAttribute("title", pet.name);
  visitor.setAttribute("data-verse-id", pet.verseId);
  const strip = rootEl.querySelector("#titleZooStrip");
  if (strip) {
    strip.setAttribute("data-verse-id", pet.verseId);
    strip.setAttribute("aria-label", `Open ${pet.name}`);
  }


  applyTitleZooPetFeetStyle(visitor, pet);

  visitor.innerHTML = `
    <div class="title-zoo-pet-motion">
      <div class="title-zoo-pet-rotator">
        ${bibloPetVisualHtml(pet.verseId, pet.emoji)}
      </div>
    </div>
  `;

  updateTitleZooVisitButton(rootEl, pet);
}

/* =========================================================
   Inline SVG icons (copied from Ten Commandments / Creed apps)
   ========================================================= */
const SVG_BACK = `
<svg class="nav-icon" viewBox="0 0 1270 889" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
  <path style="fill:#ffffff;stroke-width:74.9031;stroke-linecap:round"
    d="M 90.101697,426.07323 665.52324,88.164306 a 20.830539,20.830539 29.78848 0 1 31.37872,17.962384 v 676.74658 a 20.830539,20.830539 150.21152 0 1 -31.37872,17.96238 L 90.101697,462.92673 a 21.369052,21.369052 90 0 1 0,-36.8535 z"
    transform="translate(246.77226)" />
</svg>`;

const SVG_HOME = `
<svg class="nav-icon" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
  <path d="M12 3L3 10h2v9h5v-6h4v6h5v-9h2L12 3z" fill="#ffffff"/>
</svg>`;

const SVG_FORWARD = `
<svg class="nav-icon" viewBox="0 0 1270 889" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
  <path style="fill:#ffffff;stroke-width:74.9031;stroke-linecap:round"
    d="M 90.101697,426.07323 665.52324,88.164306 a 20.830539,20.830539 29.78848 0 1 31.37872,17.962384 v 676.74658 a 20.830539,20.830539 150.21152 0 1 -31.37872,17.96238 L 90.101697,462.92673 a 21.369052,21.369052 90 0 1 0,-36.8535 z"
    transform="matrix(-1,0,0,1,1023.2277,0)" />
</svg>`;

const SVG_MUTE = `
<svg class="nav-icon" viewBox="0 0 1270 889" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
  <path style="fill:#ffffff;stroke:none;stroke-width:44.9431;stroke-linecap:round"
    d="M 660.98465,87.244161 409.97079,241.6972 a 150.47802,150.47802 0 0 1 -78.85883,22.31829 H 225.63234 a 42.587633,42.587633 0 0 0 -42.58762,42.58762 v 275.79372 a 42.587633,42.587633 0 0 0 42.58762,42.58762 h 105.47962 a 150.47802,150.47802 0 0 1 78.85883,22.3183 l 251.01386,154.45304 a 23.799138,23.799138 0 0 0 36.27121,-20.26933 V 107.51349 A 23.799138,23.799138 0 0 0 660.98465,87.244161 Z" />
  <g transform="translate(-26.458334,-255.59263)">
    <path style="fill:none;stroke:#ffffff;stroke-width:76.7747;stroke-linecap:round;stroke-dasharray:none;stroke-opacity:1"
      d="M 1241.4124,524.69155 890.61025,875.49365" />
    <path style="fill:none;stroke:#ffffff;stroke-width:76.7747;stroke-linecap:round;stroke-dasharray:none;stroke-opacity:1"
      d="m 890.61025,524.69155 350.80215,350.8021" />
  </g>
</svg>`;

const SVG_UNMUTE = `
<svg class="nav-icon" viewBox="0 0 1270 889" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
  <g transform="matrix(2.9017243,0,0,2.9017243,-948.59169,1423.6267)">
    <path style="fill:#ffffff;stroke:none;stroke-width:15.4884;stroke-linecap:round"
      d="m 554.69651,-460.54773 -86.50507,53.22802 a 51.858137,51.858137 0 0 1 -27.17654,7.69139 h -36.35067 a 14.676664,14.676664 0 0 0 -14.67666,14.67666 v 95.04477 a 14.676664,14.676664 0 0 0 14.67666,14.67666 h 36.35067 a 51.858137,51.858137 0 0 1 27.17654,7.69139 l 86.50507,53.22802 a 8.2017227,8.2017227 0 0 0 12.49988,-6.98527 v -232.26637 a 8.2017227,8.2017227 0 0 0 -12.49988,-6.98527 z" />
    <path style="fill:none;stroke:#ffffff;stroke-width:26.4583;stroke-linecap:round;stroke-dasharray:none;stroke-opacity:1"
      d="m 596.38634,-270.01659 c 26.00162,-13.81364 42.0863,-39.52797 42.16745,-67.41243 -0.0102,-27.95044 -16.10446,-53.75052 -42.16745,-67.5969" />
    <path style="fill:none;stroke:#ffffff;stroke-width:26.4583;stroke-linecap:round;stroke-dasharray:none;stroke-opacity:1"
      d="m 626.65943,-233.57231 c 4.34269,-2.51562 16.69789,-10.99898 23.86366,-17.76894 23.32002,-22.03191 37.74343,-52.46821 37.74343,-86.08777 0,-33.61956 -14.42341,-64.05637 -37.74343,-86.08828 -7.16577,-6.76996 -19.52097,-15.25332 -23.86366,-17.76894" />
  </g>
</svg>`;


/* =========================================================
   Minimal Verse Engine (Learn flow)
   - Loads old JSON unchanged
   - Uses old audio naming scheme
   - Implements: Listen -> Echo -> Hide words
   ========================================================= */
const app = document.getElementById("app");
const navBar = document.getElementById("navBar");

// overlay
const overlay = document.getElementById("overlay");
const dlgTitle = document.getElementById("dlgTitle");
const dlgBody = document.getElementById("dlgBody");
const dlgActions = document.getElementById("dlgActions");
let dailyQuestionPreviewAudio = null;

function stopDailyQuestionPreviewAudio() {
  if (!dailyQuestionPreviewAudio) return;

  try {
    dailyQuestionPreviewAudio.pause();
    dailyQuestionPreviewAudio.currentTime = 0;
  } catch (err) {
    // The tester may be closing before playback has started.
  }

  dailyQuestionPreviewAudio = null;
}

function showDialog({
  title = "Notice",
  body = "",
  bodyHtml = "",
  actions = [],
  actionsClass = ""
}) {
  if (typeof newVersePickerInfo !== "undefined" && newVersePickerInfo) closeDialog();
  dlgTitle.textContent = title;

  if (bodyHtml) {
    dlgBody.innerHTML = bodyHtml;
  } else {
    dlgBody.textContent = body;
  }

  dlgActions.classList.remove(
    "import-dialog-actions",
    "daily-preview-dialog-actions",
    "melody-preview-tune-actions"
  );

  if (actionsClass) {
    dlgActions.classList.add(actionsClass);
  }

  dlgActions.innerHTML = "";
  for (const a of actions) dlgActions.appendChild(a);
  overlay.classList.add("show");
}

function closeDialog() {
  stopDailyQuestionPreviewAudio();
  overlay.classList.remove("show");
  if (typeof releaseNewVersePickerInfo === "function") releaseNewVersePickerInfo();
  dlgActions.classList.remove(
    "pet-name-dialog-actions",
    "import-dialog-actions",
    "daily-preview-dialog-actions",
    "melody-preview-tune-actions"
  );
}
overlay.addEventListener("click", (e) => { if (e.target === overlay) closeDialog(); });

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function dlgBtn(label, { secondary = false, onClick } = {}) {
  const b = document.createElement("button");
  b.className = "dlg-btn" + (secondary ? " secondary" : "");
  b.type = "button";
  b.textContent = label;
  b.onclick = onClick || (() => { });
  return b;
}

const dailyTodoPreviewMenuEntries = new Map();

function registerDailyTodoPreviewMenuEntry({
  id = "",
  label = "",
  order = 100,
  onSelect = null
} = {}) {
  const safeId = String(id || "").trim();
  const safeLabel = String(label || "").trim();

  if (
    !safeId ||
    !safeLabel ||
    typeof onSelect !== "function"
  ) {
    return false;
  }

  dailyTodoPreviewMenuEntries.set(
    safeId,
    Object.freeze({
      id: safeId,
      label: safeLabel,
      order: Number.isFinite(Number(order))
        ? Number(order)
        : 100,
      onSelect
    })
  );

  return true;
}

function getDailyTodoPreviewMenuEntries() {
  return Array.from(
    dailyTodoPreviewMenuEntries.values()
  ).sort((a, b) =>
    a.order - b.order ||
    a.label.localeCompare(b.label)
  );
}

window.BibloZooDailyTodoPreviewMenu =
  Object.freeze({
    register: registerDailyTodoPreviewMenuEntry,
    getEntries: getDailyTodoPreviewMenuEntries
  });

function homePillHtml(label = "Home") {
  return `
    <button class="screen-home-pill no-zoom" data-home-pill type="button" aria-label="${label}">
      ${SVG_HOME}
    </button>
  `;
}

function learnInstructionLineHtml(text) {
  return `
    <div class="learn-screen-instruction">
      ${escapeHtml(text)}
    </div>
  `;
}

function practiceBackPillHtml(label = "Back to Practice") {
  return `
    <button class="screen-home-pill no-zoom" data-practice-back-pill type="button" aria-label="${label}">
      ${SVG_BACK}
    </button>
  `;
}

function bindPracticeBackPill(rootEl) {
  const btn = rootEl?.querySelector?.("[data-practice-back-pill]");
  if (!btn) return;

  btn.onclick = (e) => {
    e.stopPropagation();

    try {
      audioEl.pause();
      audioEl.currentTime = 0;
    } catch (e) { }

    go(Screen.PRACTICE_HUB);
  };
}

function titleHomePillHtml(label = "Home") {
  return `
    <button class="screen-title-pill no-zoom" data-home-pill type="button" aria-label="${label}">
      ${SVG_HOME}
    </button>
  `;
}

function zooBackPillHtml(label = "Zoo") {
  return `
    <button class="screen-title-pill no-zoom" data-zoo-back-pill type="button" aria-label="Back to BibloPet Zoo">
      ${SVG_BACK}
    </button>
  `;
}

function bindZooBackPill(rootEl) {
  const btn = rootEl?.querySelector?.("[data-zoo-back-pill]");
  if (!btn) return;

  btn.onclick = (e) => {
    e.stopPropagation();

    try {
      audioEl.pause();
      audioEl.currentTime = 0;
    } catch (e) { }

    go(Screen.PROGRESS);
  };
}

function bindHomePill(rootEl) {
  const btn = rootEl?.querySelector?.("[data-home-pill]");
  if (!btn) return;

  btn.onclick = (e) => {
    e.stopPropagation();

    try {
      audioEl.pause();
      audioEl.currentTime = 0;
    } catch (e) { }

    State.pendingPetUnlockVerseId = null;
    State.activeTodo = null;
    State.todoInfoPage = "";
    State.todoTutorialReviewPage = 0;
    State.todoTutorialReplayPage = 0;
    go(Screen.TITLE);
  };
}

function tutorialBackPillHtml(label, picker = false) {
  return `<button class="screen-home-pill todo-tutorial-back-pill no-zoom" ${picker ? "data-home-pill" : "data-tutorial-back"} type="button" aria-label="${escapeHtml(label)}"><span class="nav-icon todo-tutorial-back-triangle" aria-hidden="true">◀</span></button>`;
}

function bindNewVersePickerHomePill(rootEl, route) {
  const btn = rootEl?.querySelector?.("[data-home-pill]");
  if (!btn) return;

  btn.onclick = (e) => {
    e.stopPropagation();
    if (typeof newVersePickerChoosing !== "undefined" && newVersePickerChoosing) return;
    if (route?.topicPage || route?.topicId) {
      switchVersePickerTopicView(route.topicId ? "topics" : null, rootEl, route);
      return;
    }
    if (route?.discoveryLibrary) {
      switchSuggestedVersePickerView(false, rootEl, route);
      return;
    }
    if (route?.onboardingPicker && !route.starterPicker &&
        State.tutorialPickerLibraryProfileId === route.profileId) {
      switchTutorialVersePickerView(false, rootEl, route);
      return;
    }

    try {
      audioEl.pause();
      audioEl.currentTime = 0;
    } catch (e) { }

    State.pendingPetUnlockVerseId = null;
    State.activeTodo = null;

    if (
      getDailyNewPetMissionContext()
        ?.source === "daily_new_pet"
    ) {
      returnFromDailyNewPetLearn();
      return;
    }

    if (isTutorialActive()) {
      if (State.screen !== Screen.NEW_VERSE_PICKER || State.isSliding) return;
      stopNewVersePickerPreviewAudio();
      primeZooTodoTutorialNativeAudioFromGesture();
      State.todoTutorialPage = 3;
      State.todoTutorialReviewPage = 0;
      State.todoTutorialReplayPage = 3;
      State.todoTutorialJustFinishedLearn = false;
      go(Screen.TODO_DEV);
      return;
    }

    go(Screen.TITLE);
  };
}

function returnToZooTodoTutorialPracticeStep() {
  try {
    audioEl.pause();
    audioEl.currentTime = 0;
  } catch (e) { }

  State.pendingPetUnlockVerseId = null;
  State.activeTodo = null;
  State.tutorialPracticeMode = false;
  State.todoTutorialJustFinishedLearn = false;

  go(Screen.TODO_DEV);
}

function bindTutorialPracticeHomePill(rootEl) {
  const btn = rootEl?.querySelector?.("[data-home-pill]");
  if (!btn) return;

  btn.onclick = (e) => {
    e.stopPropagation();
    returnToZooTodoTutorialPracticeStep();
  };
}

async function startTutorialPracticeMode() {
  const verseId = getTutorialSelectedVerseId() || VERSE_ID || State.selectedVerseId;

  if (!verseId) {
    State.tutorialPracticeMode = true;
    go(Screen.PRACTICE_HUB);
    return;
  }

  try {
    State.selectedVerseId = verseId;
    State.activeTodo = null;
    State.todoTutorialJustFinishedLearn = false;

    const url = new URL(window.location.href);
    url.searchParams.set("v", verseId);
    history.replaceState(null, "", url.toString());

    if (verseId !== VERSE_ID) {
      await loadVerse(verseId);
    } else {
      HAS_VERSE_SELECTION = true;
    }

    State.tutorialPracticeMode = true;
    go(Screen.PRACTICE);
  } catch (err) {
    console.error(err);
    showDialog({
      title: "Could not open practice",
      body: String(err.message || err),
      actions: [dlgBtn("OK", { onClick: closeDialog })]
    });
  }
}

function ensureLearnMenuOverlay() {
  if (document.getElementById("learnMenuOverlay")) return;

  const menu = document.createElement("div");
  menu.id = "learnMenuOverlay";
  menu.className = "learn-menu-overlay";
  menu.setAttribute("aria-hidden", "true");

  menu.innerHTML = `
    <div class="learn-menu-dialog" role="dialog" aria-modal="true" aria-label="Learn Menu">
      <div class="learn-menu-title">Learn Menu</div>

      <div class="learn-menu-actions">
        <button class="learn-menu-action no-zoom" id="learnMenuClose" type="button">
          Close
        </button>

        <button class="learn-menu-action no-zoom" id="learnMenuExit" type="button">
          Exit Learn
        </button>
      </div>
    </div>
  `;

  document.body.appendChild(menu);

  menu.addEventListener("click", (e) => {
    if (e.target === menu) closeLearnMenu();
  });

  const closeBtn = menu.querySelector("#learnMenuClose");
  if (closeBtn) closeBtn.onclick = closeLearnMenu;

  const exitBtn = menu.querySelector("#learnMenuExit");
  if (exitBtn) {
    exitBtn.onclick = () => {
      learnMenuPausedAudio = false;
      // Exit Learn is not a request to restart a menu-paused narration.
      learnMenuNativeRecovery = null;
      closeLearnMenu();
      resetLearn(true);
    };
  }

  // A held iOS App Switcher can make UIKit inactive before WebKit hides.
  // Once that happens, the pending menu-close shortcut is NOT authorized:
  // keep the real interruption's explicit Welcome Back / Let's go! gate.
  if (isNativeLearnListenMode()) {
    try {
      Promise.resolve(window.Capacitor?.Plugins?.BibloZooNativeSound
        ?.addListener?.("biblozooAppLifecycle", event => {
          if (learnMenuOpen && (event?.active === false ||
                                event?.active === true)) {
            learnMenuNativeRecovery = null;
          }
        })).catch(() => {});
    } catch (_) { /* visibility/pagehide/blur are also safety guards. */ }
  }
}

function openLearnMenu() {
  ensureLearnMenuOverlay();

  const menu = document.getElementById("learnMenuOverlay");
  if (!menu) return;

  // A deliberately opened menu is different from a system interruption.
  // Stop the native player and retain its exact Listen/Chunk/Echo checkpoint,
  // but only the matching menu Close gesture may restore it silently.
  learnMenuNativeRecovery = null;
  if (isNativeLearnListenMode() &&
      ((State.screen === Screen.LISTEN && State.listenPlaying) ||
       (State.screen === Screen.CHUNKS && State.chunkRunning) ||
       (State.screen === Screen.ECHO && State.echoRunning))) {
    const before = learnAudioInterrupted;
    pauseLearnAudioForInterruption();
    if (!before && isLearnAudioOverlayRecovery(learnAudioInterrupted)) {
      learnMenuNativeRecovery = learnAudioInterrupted;
    }
  }
  // Meaning uses the same checkpointed menu behavior on native and Web.
  if (State.screen === Screen.MEANING && State.meaningActivity) {
    const before = learnAudioInterrupted || learnAudioResumeAttempt;
    pauseLearnAudioForInterruption();
    if (!before && isLearnAudioOverlayRecovery(learnAudioInterrupted))
      learnMenuNativeRecovery = learnAudioInterrupted;
  }
  // R04 follow-up: ordinary Learn Menu is a pause, not a UIKit departure.
  // Freeze the active Missing Words countdown/transition and original
  // animation frame without creating Welcome Back or consuming a word.
  pauseHideForMenu();
  learnMenuOpen = true;
  syncLearnAudioResumeOverlay();
  learnMenuPausedAudio = !State.learnManualPause && !isNativeLearnListenMode() && !audioEl.paused;

  try {
    audioEl.pause();
  } catch (e) { }

  menu.classList.add("show");
  menu.setAttribute("aria-hidden", "false");
}

function closeLearnMenu() {
  const menu = document.getElementById("learnMenuOverlay");
  if (!menu) return;

  menu.classList.remove("show");
  menu.setAttribute("aria-hidden", "true");

  learnMenuOpen = false;
  // Only this actual Menu Close gesture resumes Missing Words, unless
  // the OS interruption controller still owns a separate Welcome Back.
  resumeHideFromMenu();
  const menuRecovery = learnMenuNativeRecovery;
  learnMenuNativeRecovery = null;
  // Close is an actual user tap: it may invoke the *existing* native
  // startFromGesture / primeFromGesture immediately, at the saved checkpoint.
  // Do not show Welcome Back for a simple in-app menu round trip. If iOS
  // actually became inactive, hidden, muted, or another owner took over,
  // the shortcut is revoked and the normal manual recovery gate remains.
  if (menuRecovery && menuRecovery === learnAudioInterrupted &&
      ((isNativeLearnListenMode() && !muted) || menuRecovery.mode === "meaning") &&
      !document.hidden && isLearnAudioOverlayRecovery(menuRecovery) &&
      resumeInterruptedLearnAudio(true)) {
    return;
  }
  syncLearnAudioResumeOverlay();

  if (State.learnManualPause) {
    learnMenuPausedAudio = false;
    return;
  }

  if (learnMenuPausedAudio) {
    learnMenuPausedAudio = false;

    safePlay().catch(() => {
      // If the browser refuses resume, the user can tap the main screen button again.
    });
  }
}

function getVerseIdFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get("v") || "john_3_16";
}

function hasVerseIdInUrl() {
  const params = new URLSearchParams(window.location.search);
  return !!params.get("v");
}

function getRequestedVerseIdFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get("v") || "";
}

/* Audio */
const audioEl = new Audio();
audioEl.preload = "auto";

const UI_AUDIO_DIR = "ui_audio/";
const APP_AUDIO_SILENCE_FILE = AUDIO_DIR + "silence.mp3";
const UI_TAP_SOUND_FILES = [
  UI_AUDIO_DIR + "ui_sound_pop_1.mp3",
  UI_AUDIO_DIR + "ui_sound_pop_2.mp3"
];

const UI_PET_UNLOCK_SOUND_FILE = UI_AUDIO_DIR + "ui_pet_unlock.mp3";

const UI_TAP_VOLUME = 0.12;
const UI_TAP_FALLBACK_VOLUME = 0.035;
const UI_PET_UNLOCK_VOLUME = 0.55;

let learnMenuOpen = false;
let learnMenuPausedAudio = false;
let learnMenuNativeRecovery = null;
// The menu itself must never authorize playback after a genuine OS departure.
document.addEventListener("visibilitychange", () => {
  if (document.hidden) learnMenuNativeRecovery = null;
});
window.addEventListener("pagehide", () => { learnMenuNativeRecovery = null; });
window.addEventListener("blur", () => {
  if (learnMenuOpen) learnMenuNativeRecovery = null;
});
// A backgrounded spoken lesson waits for a deliberate tap in a fixed overlay.
// Short instruction narration is optional and never needs its own retry UI.
let learnAudioInterrupted = null;
let learnAudioResumeAttempt = null;
let learnAudioResumeError = "";
let learnShortInstructionNeedsRender = false;
let activeLearnInstructionRequest = null;
let activeLearnAudioWaitCancel = null;
// N5b.2: native Listen owns its own source/position checkpoint. This is
// local transient playback state, never user progress or completion.
let nativeListenCheckpoint = null;
let nativeListenError = "";
// N5b.3: transient native audio checkpoint, never verse/score progress.
let nativeLearnPartCheckpoint = null;
let nativeLearnTrackError = "";
// N7k: Chunks has an audible-clip gap; Echo has the yellow-text speaking turn.
// Both are ACTIVE Learn activity even with no native AVAudioPlayer running.
// This is transient timing state, never an earned part or user recording.
let nativeLearnQuietCheckpoint = null;
let nativeLearnActivityLifecycleBound = false;
function bindNativeLearnActivityLifecycle() {
  if (nativeLearnActivityLifecycleBound || !isNativeLearnTracksMode()) return;
  const bridge = window.Capacitor?.Plugins?.BibloZooNativeSound;
  if (typeof bridge?.addListener !== "function") return;
  nativeLearnActivityLifecycleBound = true;
  try {
    Promise.resolve(bridge.addListener("biblozooAppLifecycle", event => {
      // UIKit reports INACTIVE even when a held App Switcher leaves WebKit
      // document.hidden=false. The native track owner has no current player
      // during a speaking/gap timer, so only the ACTIVITY can catch this.
      if (event?.active !== false && event?.active !== true) return;
      const activeLearn =
        (State.screen === Screen.MEANING && !!State.meaningActivity) ||
        (State.screen === Screen.CHUNKS &&
          (State.chunkRunning || State.chunkAutoStarting)) ||
        (State.screen === Screen.ECHO &&
          (State.echoRunning || State.echoAutoStarting));
      if (!activeLearn || learnMenuOpen) return;
      pauseLearnAudioForInterruption();
      if (!document.hidden && learnAudioInterrupted) render();
    })).catch(() => { nativeLearnActivityLifecycleBound = false; });
  } catch (_) { nativeLearnActivityLifecycleBound = false; }
}

function isNativeLearnTracksMode() {
  return window.BibloZooNativeLearnTracks?.isAvailable?.() === true;
}
function primeNativeLearnTracks() {
  if (isNativeLearnTracksMode() && !muted) {
    window.BibloZooNativeLearnTracks.primeFromGesture();
  }
}
function nativeInstructionSoundId(key) {
  const valid = ["listen", "meaning", "chunks1", "chunks2",
    "echo1", "remove", "final", "games"];
  if (!valid.includes(key)) return "";
  return "learn-instruction-" +
    (key === "echo1" && ["a_little", "pretty_well"].includes(State.learnLevel)
      ? "echo_start" : key);
}
function nativeLearnTrackProgress(mode, index, progress) {
  if (!progress || document.hidden) return;
  nativeLearnPartCheckpoint = {
    verseId: VERSE_ID, mode, index, positionMs: progress.positionMs
  };
  const attempt = learnAudioResumeAttempt;
  if (!attempt || attempt.narrationVerified ||
      attempt.recovery?.mode !== mode ||
      attempt.recovery?.screen !== State.screen) return;
  // Native position evidence from the current, matching source only.
  if (index !== attempt.recovery.index ||
      progress.positionMs > (attempt.recovery.positionMs || 0) + 40) {
    attempt.narrationVerified = true;
    finishLearnAudioResumeAttempt(attempt);
  }
}
// Resuming a child's silent Echo turn cannot produce an AVAudioPlayer event.
// Only real foreground delay-clock movement may dismiss the recovery overlay
// for the SAME quiet phase. This does NOT mean a sound was heard or award credit.
function nativeLearnQuietResumeProgress(mode, index, phase, remainingMs) {
  const attempt = learnAudioResumeAttempt;
  if (!attempt || attempt.narrationVerified || attempt.quietPhaseVerified ||
      attempt.recovery?.mode !== mode || attempt.recovery.index !== index ||
      attempt.recovery.quietPhase !== phase ||
      attempt.recovery.screen !== State.screen ||
      document.hidden || learnMenuOpen || muted) return;
  const initial = Number(attempt.recovery.quietRemainingMs);
  if (!Number.isFinite(initial) || remainingMs > Math.max(0, initial - 30)) return;
  attempt.quietPhaseVerified = true; // UI clock, NOT native audio ended.
  finishLearnAudioResumeAttempt(attempt);
}
function failNativeLearnTrack(mode, index, reason) {
  if (document.hidden || learnAudioInterrupted) return;
  // A stopped native source during a real OS audio interruption is NOT a
  // missing asset. Preserve the Welcome Back route instead of inserting the
  // inline Start/error row and shifting the Learn page layout.
  if (reason === "interrupted") {
    pauseLearnAudioForInterruption();
    if (!document.hidden && learnAudioInterrupted) render();
    return;
  }
  nativeLearnTrackError = "Sound isn't ready. Tap Start to try again.";
  nativeLearnPartCheckpoint = {
    verseId: VERSE_ID, mode, index, positionMs: 0
  };
  if (learnAudioResumeAttempt?.recovery?.mode === mode) {
    failLearnAudioResumeAttempt(learnAudioResumeAttempt);
    return;
  }
  if (mode === "chunk") State.chunkAutoFallbackReady = true;
  if (mode === "echo") State.echoAutoFallbackReady = true;
  // A missing local clip is a retry, never an unrelated pet rescue.
  if (State.screen === (mode === "chunk" ? Screen.CHUNKS : Screen.ECHO))
    render();
}

let muted = false;

let appAudioContext = null;
let appAudioUnlocked = false;
let appAudioUnlockPromise = null;
let appAudioUnlockGeneration = 0;
let appAudioRecoveryPending = false;
let appAudioFreshContextOnGesture = false;
let appAudioRecoveryFailures = 0;
let appAudioReplacementsThisInterruption = 0;
let appAudioLastReplacementAt = 0;
const APP_AUDIO_REPLACEMENT_COOLDOWN_MS = 1500;
// Replacement contexts can all share the same stalled WebKit audio session.
// After a small burst, probe the existing context until a longer backoff expires.
const APP_AUDIO_REPLACEMENT_BURST_LIMIT = 2;
const APP_AUDIO_REPLACEMENT_BACKOFF_MS = 15000;
let appSilenceAudio = null;

function recordAppAudioRecovery(type, details = {}) {
  try { window.BibloZooAudioDiagnostics?.record(type, { activity: "app", ...details }); }
  catch (err) { /* Diagnostic failures never affect playback. */ }
}

let uiTapBuffers = [];
let uiTapBuffersPromise = null;
let uiTapSoundIndex = 0;
let lastUiTapSoundAt = 0;
let lastUiTapGestureAt = 0;
let lastUiTapFallbackAt = 0;

let petUnlockAudioEl = null;
let lastPetUnlockSoundAt = 0;
let petUnlockSoundGeneration = 0;
let petUnlockNativeLifecycleBound = false;

function stopPetUnlockPackageSound() {
  petUnlockSoundGeneration += 1;
  if (window.BibloZooNativeOnlyOutput?.enabled === true) {
    // N7l: the original boxed BibloPet clip is already bundled and allowlisted
    // as the native DEV pilot-unlock AVAudioPlayer. Scoped Stop leaves other
    // audio banks/session ownership untouched; do not call browser Audio.
    try {
      void Promise.resolve(window.Capacitor?.Plugins?.BibloZooNativeSound
        ?.stop?.({ soundId: "pilot-unlock" })).catch(() => {});
    } catch (_) { /* Leaving the page cannot be blocked by audio cleanup. */ }
    return;
  }
  try {
    petUnlockAudioEl?.pause();
    if (petUnlockAudioEl) petUnlockAudioEl.currentTime = 0;
  } catch (err) { }
}

function getAppAudioContext() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;

  if (!AudioContextClass) return null;

  if (appAudioContext?.state === "closed") {
    appAudioContext = null;
    appAudioUnlocked = false;
  }

  if (!appAudioContext) {
    try {
      appAudioContext = new AudioContextClass();
    } catch (err) {
      console.warn("Could not create app AudioContext", err);
      appAudioContext = null;
    }
  }

  return appAudioContext;
}

function ensureAppSilenceAudio() {
  if (appSilenceAudio) return appSilenceAudio;

  appSilenceAudio = new Audio(APP_AUDIO_SILENCE_FILE);
  appSilenceAudio.preload = "auto";

  // iOS/Safari is more reliable when the primer is audible-but-nearly-silent,
  // rather than muted or volume 0.
  appSilenceAudio.muted = false;
  appSilenceAudio.volume = 0.001;

  appSilenceAudio.setAttribute("playsinline", "");
  appSilenceAudio.setAttribute("webkit-playsinline", "");

  return appSilenceAudio;
}

async function playAppSilenceUnlock() {
  try {
    const silence = ensureAppSilenceAudio();

    silence.muted = false;
    silence.volume = 0.001;
    silence.currentTime = 0;

    await silence.play();

    try {
      silence.pause();
      silence.currentTime = 0;
    } catch (err) { }

    return true;
  } catch (err) {
    return false;
  }
}

function playTinyUnlockBlip(ctx) {
  if (!ctx) return;

  try {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const now = ctx.currentTime || 0;

    osc.type = "sine";
    osc.frequency.value = 440;

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.00001, now + 0.03);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 0.035);
  } catch (err) { }
}

function playUiTapFallbackNow() {
  if (muted || isNativeUiAudioMode()) return;

  const nowMs = performance.now();

  // Prevent double fallback sounds from touchstart + pointerdown.
  if (nowMs - lastUiTapFallbackAt < 90) return;
  lastUiTapFallbackAt = nowMs;

  const ctx = getAppAudioContext();
  if (!ctx || ctx.state !== "running" || appAudioRecoveryPending) return;

  try {
    const now = ctx.currentTime || 0;

    const popGain = ctx.createGain();
    popGain.gain.setValueAtTime(0.0001, now);
    popGain.gain.exponentialRampToValueAtTime(UI_TAP_FALLBACK_VOLUME, now + 0.008);
    popGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);
    popGain.connect(ctx.destination);

    const popOsc = ctx.createOscillator();
    popOsc.type = "triangle";
    popOsc.frequency.setValueAtTime(760, now);
    popOsc.frequency.exponentialRampToValueAtTime(380, now + 0.065);
    popOsc.connect(popGain);
    popOsc.start(now);
    popOsc.stop(now + 0.08);

    const thumpGain = ctx.createGain();
    thumpGain.gain.setValueAtTime(0.0001, now);
    thumpGain.gain.exponentialRampToValueAtTime(UI_TAP_FALLBACK_VOLUME * 0.55, now + 0.006);
    thumpGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);
    thumpGain.connect(ctx.destination);

    const thumpOsc = ctx.createOscillator();
    thumpOsc.type = "sine";
    thumpOsc.frequency.setValueAtTime(190, now);
    thumpOsc.frequency.exponentialRampToValueAtTime(95, now + 0.05);
    thumpOsc.connect(thumpGain);
    thumpOsc.start(now);
    thumpOsc.stop(now + 0.06);
  } catch (err) {
    console.warn("Could not play fallback UI tap sound", err);
  }
}

function primeAppAudioFromGesture({ playFeedback = false } = {}) {
  // The capture handler alone activates native UI sound. Never use Web Audio
  // or a second activation path on the isolated iOS native-only app.
  if (isNativeUiAudioMode()) return;
  // Start activation inside the gesture; optional tap feedback follows once
  // the context is confirmed to be running, never on a suspended context.
  const started = performance.now();
  void unlockAppAudio().then(ready => {
    if (playFeedback && ready && !document.hidden &&
        performance.now() - started < 300) playUiTapFallbackNow();
  });
  preloadUiTapSoundBuffers();
}

function decodeAudioDataCompat(ctx, arrayBuffer) {
  return new Promise((resolve, reject) => {
    try {
      const result = ctx.decodeAudioData(arrayBuffer, resolve, reject);

      if (result && typeof result.then === "function") {
        result.then(resolve).catch(reject);
      }
    } catch (err) {
      reject(err);
    }
  });
}

function ensurePetUnlockAudio() {
  if (petUnlockAudioEl) return petUnlockAudioEl;

  petUnlockAudioEl = new Audio(UI_PET_UNLOCK_SOUND_FILE);
  petUnlockAudioEl.preload = "auto";
  petUnlockAudioEl.loop = false;
  petUnlockAudioEl.volume = UI_PET_UNLOCK_VOLUME;
  petUnlockAudioEl.setAttribute("playsinline", "");
  petUnlockAudioEl.setAttribute("webkit-playsinline", "");

  return petUnlockAudioEl;
}

function preloadPetUnlockSoundBuffer() {
  // No HTMLAudioElement may be constructed on the native-only iOS build.
  // Native preflight is deliberately reserved for the box-opening gesture.
  if (window.BibloZooNativeOnlyOutput?.enabled === true)
    return Promise.resolve(null);
  const audio = ensurePetUnlockAudio();

  try {
    audio.load();
  } catch (err) { }

  return Promise.resolve(audio);
}

function playPetUnlockPackageSound({ allowFallback = true } = {}) {
  if (muted || document.hidden) return;

  const nowMs = performance.now();

  // Prevent double sound from touchstart + pointerdown + click.
  if (nowMs - lastPetUnlockSoundAt < 180) return;
  lastPetUnlockSoundAt = nowMs;

  const generation = ++petUnlockSoundGeneration;
  // N7l: play the ORIGINAL ui_pet_unlock.mp3 from Swift's existing bundled
  // pilot-unlock AVAudioPlayer on the real Open Box button click. No WebKit
  // playback, oscillator, tap-pop fallback or hidden auto-reactivation.
  if (window.BibloZooNativeOnlyOutput?.enabled === true) {
    const api = window.Capacitor?.Plugins?.BibloZooNativeSound;
    if (typeof api?.activateFromGesture !== "function" ||
        typeof api?.preload !== "function" ||
        typeof api?.play !== "function" ||
        typeof api?.stop !== "function") return;
    if (!petUnlockNativeLifecycleBound &&
        typeof api.addListener === "function") {
      petUnlockNativeLifecycleBound = true;
      try {
        void Promise.resolve(api.addListener("biblozooAppLifecycle", event => {
          if (event?.active === false || event?.active === true)
            stopPetUnlockPackageSound();
        })).catch(() => { petUnlockNativeLifecycleBound = false; });
      } catch (_) { petUnlockNativeLifecycleBound = false; }
    }
    const stillCurrent = () =>
      generation === petUnlockSoundGeneration &&
      State.screen === Screen.PET_UNLOCK && !muted && !document.hidden &&
      performance.now() - nowMs <= 1600;
    let activation;
    try {
      // This call, unlike the async prepare/play, must occur inside the tap.
      activation = api.activateFromGesture({ purpose: "ui" });
    } catch (_) { return; }
    void Promise.resolve(activation).then(async ready => {
      if (ready?.ready !== true || !stillCurrent()) return;
      const prepared = await api.preload({ soundId: "pilot-unlock" });
      if (prepared?.prepared !== true || !stillCurrent()) return;
      // Scheduling is not proof the child heard the sound; box rewards and
      // animation never depend on a native ACK.
      await api.play({ soundId: "pilot-unlock", volume: UI_PET_UNLOCK_VOLUME,
        eventId: "pet-unlock-" + generation, requestEpochMs: Date.now() });
    }).catch(() => { /* Fail closed; box can always be opened. */ });
    return;
  }
  const audio = ensurePetUnlockAudio();
  const fallbackIfCurrent = (err) => {
    console.warn("Could not play BibloPet unlock sound", err);
    // A delayed play() rejection must never make noise on a later screen.
    if (allowFallback && generation === petUnlockSoundGeneration &&
        State.screen === Screen.PET_UNLOCK && !muted && !document.hidden &&
        performance.now() - nowMs < 1200) {
      playUiTapFallbackNow();
    }
  };

  try {
    audio.muted = false;
    audio.volume = UI_PET_UNLOCK_VOLUME;
    audio.pause();
    audio.currentTime = 0;

    const playPromise = audio.play();

    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(fallbackIfCurrent);
    }
  } catch (err) {
    fallbackIfCurrent(err);
  }
}

function preloadUiTapSoundBuffers() {
  if (uiTapBuffers.length) return Promise.resolve(uiTapBuffers);
  if (uiTapBuffersPromise) return uiTapBuffersPromise;

  uiTapBuffersPromise = (async () => {
    const ctx = getAppAudioContext();

    if (!ctx) return [];

    const decoded = await Promise.all(
      UI_TAP_SOUND_FILES.map(async (src) => {
        try {
          const res = await fetch(src, { cache: "force-cache" });

          const isCapacitorLocalResponse =
            IS_NATIVE_CAPACITOR &&
            res.status === 0;

          if (
            !res.ok &&
            !isCapacitorLocalResponse
          ) {
            throw new Error(`HTTP ${res.status}`);
          }

          const arrayBuffer = await res.arrayBuffer();
          return await decodeAudioDataCompat(ctx, arrayBuffer);
        } catch (err) {
          console.warn("Could not preload UI tap sound", src, err);
          return null;
        }
      })
    );

    uiTapBuffers = decoded.filter(Boolean);
    return uiTapBuffers;
  })();

  uiTapBuffersPromise.finally(() => {
    // If iOS/Safari failed the first decode/load attempt, allow a later tap to retry.
    if (!uiTapBuffers.length) {
      uiTapBuffersPromise = null;
    }
  });

  return uiTapBuffersPromise;
}

// Foreground lifecycle handlers only invalidate prior activation. iOS must be
// reactivated by a genuine user gesture, not by an automatic visibility event.
function markAppAudioInterrupted() {
  appAudioUnlockGeneration += 1;
  appAudioUnlocked = false;
  appAudioUnlockPromise = null;
  appAudioRecoveryPending = true;
  appAudioReplacementsThisInterruption = 0;
}

function markAppAudioForegrounded() {
  if (appAudioRecoveryPending) appAudioUnlocked = false;
}

document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    markAppAudioInterrupted();
    if (typeof stopPetUnlockPackageSound === "function") stopPetUnlockPackageSound();
  }
  else markAppAudioForegrounded();
});
window.addEventListener("pagehide", markAppAudioInterrupted);
window.addEventListener("pageshow", markAppAudioForegrounded);

function resetAppAudioContextOnGesture() {
  const oldContext = appAudioContext;
  appAudioContext = null;
  appAudioUnlocked = false;
  appAudioFreshContextOnGesture = false;
  appAudioLastReplacementAt = performance.now();
  appAudioReplacementsThisInterruption += 1;
  recordAppAudioRecovery("app-audio-context-replaced",
    { replacements: appAudioReplacementsThisInterruption });
  if (oldContext && oldContext.state !== "closed") {
    try { oldContext.close()?.catch?.(() => {}); } catch (err) { }
  }
  // AudioBuffers can be reused by another AudioContext; keep decoded UI assets.
  return getAppAudioContext();
}

function waitForAppAudioAttempt(promise, timeoutMs = 1100) {
  return new Promise((resolve) => {
    let finished = false;
    const timer = setTimeout(() => finish(false), timeoutMs);
    const finish = (ok) => {
      if (finished) return;
      finished = true;
      clearTimeout(timer);
      resolve(ok);
    };
    Promise.resolve(promise).then(() => finish(true), () => finish(false));
  });
}

function appAudioClockAdvances(ctx, durationMs = 90) {
  const before = Number(ctx.currentTime) || 0;
  return new Promise(resolve => {
    setTimeout(() => resolve(
      ctx.state === "running" && Number(ctx.currentTime) > before + 0.012
    ), durationMs);
  });
}

function feedingResumeOwnsAudioGesture() {
  // Feeding is a separate Web Audio engine in this same page. Its visible
  // pause dialog owns Resume gestures; otherwise the app's capture-phase
  // tap sounds try to recover a second context during the very same tap.
  const overlay = document.querySelector?.("[data-daily-feed-resume-overlay]");
  return !!(overlay && !overlay.hidden);
}

function unlockAppAudio() {
  if (isNativeUiAudioMode()) return Promise.resolve(false);
  if (document.hidden || feedingResumeOwnsAudioGesture()) return Promise.resolve(false);

  if (appAudioFreshContextOnGesture) {
    const now = performance.now();
    const sinceReplacement = now - appAudioLastReplacementAt;
    if (appAudioReplacementsThisInterruption > 0 &&
        sinceReplacement < APP_AUDIO_REPLACEMENT_COOLDOWN_MS) {
      recordAppAudioRecovery("app-audio-retry-delayed");
      return Promise.resolve(false);
    }
    if (appAudioReplacementsThisInterruption >= APP_AUDIO_REPLACEMENT_BURST_LIMIT &&
        sinceReplacement < APP_AUDIO_REPLACEMENT_BACKOFF_MS) {
      // A later gesture can test whether iOS has revived this same context.
      // Do not create another one until the longer backoff has elapsed.
      recordAppAudioRecovery("app-audio-replacement-deferred");
    } else {
      if (appAudioReplacementsThisInterruption >= APP_AUDIO_REPLACEMENT_BURST_LIMIT) {
        appAudioReplacementsThisInterruption = 0;
      }
      resetAppAudioContextOnGesture();
    }
  }
  const ctx = getAppAudioContext();
  if (!ctx) return Promise.resolve(false);

  if (appAudioUnlocked && ctx.state === "running" && !appAudioRecoveryPending) {
    return Promise.resolve(true);
  }
  if (appAudioUnlockPromise) return appAudioUnlockPromise;

  const generation = ++appAudioUnlockGeneration;
  const wasInterrupted = appAudioRecoveryPending;
  appAudioUnlocked = false;

  // Start resume() synchronously within the user gesture. Silent HTML audio
  // and buffer loading are optional; neither gates Web Audio activation.
  let resume;
  try {
    resume = ctx.state === "running" ? Promise.resolve() : ctx.resume();
  } catch (err) {
    resume = Promise.reject(err);
  }
  playTinyUnlockBlip(ctx);
  void playAppSilenceUnlock();
  void preloadUiTapSoundBuffers();

  const promise = (async () => {
    const resumed = await waitForAppAudioAttempt(resume);
    if (generation !== appAudioUnlockGeneration || appAudioContext !== ctx || document.hidden) {
      return false;
    }
    if (!resumed || ctx.state !== "running") {
      appAudioRecoveryFailures += 1;
      if (appAudioRecoveryFailures >= 2) appAudioFreshContextOnGesture = true;
      recordAppAudioRecovery("app-audio-resume-failed",
        { reason: !resumed ? "timeout-or-rejection" : "not-running" });
      return false;
    }

    // WebKit can report "running" while its hardware clock remains frozen
    // after rapid switching to another media app. Verify on foreground return.
    if (wasInterrupted) {
      let clockReady = await appAudioClockAdvances(ctx);
      if (generation !== appAudioUnlockGeneration || appAudioContext !== ctx || document.hidden) {
        return false;
      }
      if (!clockReady) {
        // Patch 60: native iOS only; a single coordinator owns settling and
        // the optional Patch 59 activation request across both audio engines.
        // Web/PWA/Android still use the exact Patch 59 path below.
        const coordinator = window.BibloZooAudioRecoveryCoordinator;
        if (coordinator?.isAvailable?.()) {
          const isCurrent = () => generation === appAudioUnlockGeneration &&
            appAudioContext === ctx && !document.hidden &&
            !feedingResumeOwnsAudioGesture();
          const result = await coordinator.recoverAfterStall({
            source: "app", probe: () => appAudioClockAdvances(ctx), isCurrent
          });
          if (!isCurrent()) return false;
          clockReady = result?.recovered === true;
          recordAppAudioRecovery("app-audio-coordinated-result", {
            recovered: clockReady, reason: result?.reason || "unknown"
          });
        } else {
          // Patch 59 fallback: a native experiment triggered exclusively by
          // a frozen clock after a user gesture, with a second clock probe.
          const nativeRecovery = window.BibloZooNativeAudioRecovery;
          if (nativeRecovery?.isEnabled?.()) {
            const result = await nativeRecovery.tryAfterClockStall("app");
            if (generation !== appAudioUnlockGeneration || appAudioContext !== ctx || document.hidden)
              return false;
            if (result?.activated) {
              clockReady = await appAudioClockAdvances(ctx);
              if (generation !== appAudioUnlockGeneration || appAudioContext !== ctx || document.hidden)
                return false;
              recordAppAudioRecovery("app-audio-native-recheck", { clockAdvanced: clockReady });
            }
          }
        }
      }
      if (!clockReady) {
        appAudioFreshContextOnGesture = true;
        recordAppAudioRecovery("app-audio-clock-stalled");
        return false;
      }
    }

    appAudioUnlocked = true;
    if (wasInterrupted) recordAppAudioRecovery("app-audio-resume-verified");
    appAudioRecoveryFailures = 0;
    appAudioFreshContextOnGesture = false;
    appAudioRecoveryPending = false;
    return true;
  })().catch((err) => {
    console.warn("Could not unlock app audio yet", err);
    return false;
  }).finally(() => {
    if (appAudioUnlockPromise === promise) appAudioUnlockPromise = null;
  });
  appAudioUnlockPromise = promise;
  return promise;
}

function playUiTapSound({ force = false } = {}) {
  // Only the genuine capture-phase gesture dispatches native UI sounds.
  if (isNativeUiAudioMode()) return;
  if (muted) return;

  const ctx = getAppAudioContext();
  if (!ctx) return;

  // The capture-phase gesture handler calls unlockAppAudio(). Do not start
  // unverified sounds (or attempt off-gesture resumes) in this effect callback.
  if (ctx.state !== "running" || appAudioRecoveryPending || !appAudioUnlocked) return;

  // Do not wait for async loading here. If the MP3 buffers are not ready,
  // the gesture handler will use the instant generated fallback instead.
  if (!uiTapBuffers.length) {
    preloadUiTapSoundBuffers();
    return;
  }

  const now = performance.now();

  // Prevent double-pops from touchstart + pointerdown or rapid nested taps.
  if (!force && now - lastUiTapSoundAt < 60) return;
  lastUiTapSoundAt = now;

  try {
    const buffer = uiTapBuffers[uiTapSoundIndex % uiTapBuffers.length];
    uiTapSoundIndex += 1;

    if (!buffer) return;

    const source = ctx.createBufferSource();
    const gain = ctx.createGain();

    source.buffer = buffer;
    gain.gain.value = UI_TAP_VOLUME;

    source.connect(gain);
    gain.connect(ctx.destination);
    source.start(0);
  } catch (err) {
    console.warn("Could not play UI tap sound", err);
  }
}

function applyMute() {
  audioEl.muted = muted;
}

function toggleMute() {
  muted = !muted;
  applyMute();
  window.BibloZooDailyQuestions?.onMuteChanged?.(muted);
  if (muted) stopAboutMeMusic();
  if (muted) window.BibloZooNativeUiAudio?.invalidate?.({ stop: true });
  if (!muted && !isNativeUiAudioMode()) void unlockAppAudio();
  if (muted) {
    // The existing mute control pauses audioEl. Also release a lesson that
    // would otherwise remain forever waiting for a now-impossible ended event.
    // Meaning has its own essential narrator, independent of effect mute.
    if (State.screen !== Screen.MEANING) pauseLearnAudioForInterruption();
    if (learnAudioInterrupted || learnShortInstructionNeedsRender) {
      learnShortInstructionNeedsRender = false;
      if (!document.hidden) render();
    }
  }

  // stop current verse/instruction and picker preview audio immediately
  if (muted) {
    stopNewVersePickerPreviewAudio();
    if (typeof stopPetUnlockPackageSound === "function") stopPetUnlockPackageSound();
    if (typeof stopZooTodoTutorialPageAudio === "function") {
      stopZooTodoTutorialPageAudio({ offerRetry: true });
    }
    if (typeof verseDetailListenActive !== "undefined" && verseDetailListenActive) {
      cancelVerseDetailListen();
    }
  }
  try { audioEl.pause(); } catch (e) { }
  try { audioEl.currentTime = 0; } catch (e) { }

  renderNav(); // update icon
  if (typeof State !== "undefined" && typeof Screen !== "undefined" &&
      State.screen === Screen.TODO_DEV && isTutorialActive()) render();
}

function safePlay() {
  applyMute();
  // Capture the exact Learn attempt and media source BEFORE play() starts.
  // Late resolutions from a different source or an abandoned retry cannot
  // release the Welcome Back / Zoo Escape gate.
  const attempt = learnAudioResumeAttempt;
  const narrationSrc = audioEl.src;
  const startingTime = Number(audioEl.currentTime) || 0;
  return audioEl.play().then((result) => {
    if (attempt && learnAudioResumeAttempt === attempt &&
        State.screen === attempt.recovery.screen && !document.hidden &&
        audioEl.src === narrationSrc) {
      // HTMLMediaElement.play() resolving is not proof of actual playback.
      verifyLearnNarrationProgress(attempt, narrationSrc, startingTime);
    }
    return result;
  }).catch((err) => {
    if (attempt && learnAudioResumeAttempt === attempt) failLearnAudioResumeAttempt(attempt);
    // Learn's playback controllers own their own retry/error UI; do not stack
    // the generic "can't play" dialog on top of a Resume Audio control.
    if (document.hidden || learnAudioInterrupted || [
      Screen.LEARN_INSTRUCTION, Screen.LISTEN, Screen.MEANING,
      Screen.CHUNKS, Screen.ECHO
    ].includes(State.screen)) throw err;
    showDialog({
      title: "Audio can’t play yet",
      body: "Your browser blocked playback. Tap play again (or make sure the mp3 exists).",
      actions: [dlgBtn("OK", { onClick: closeDialog })]
    });
    throw err;
  });
}

function setAudioSrc(src) {
  audioEl.src = src;
  try { audioEl.load(); } catch (e) { }
}

function getRemoveInstructionButtonText() {
  return hideWordsPerRound() > 1 ? "Remove Words" : "Remove a Word";
}

function getLearnInstructionConfig(key) {
  const configs = {
    listen: {
      image: "verse_listen.png",
      title: "Listen to the verse",
      subtext: "Tap the button to listen to the verse.",
      button: "Read It To Me",
      audio: "instructions_listen.mp3"
    },
    meaning: {
      image: "verse_meaning.png",
      title: "What It Means",
      subtext: "Let's look at what this verse means.",
      button: "What It Means",
      audio: "instructions_meaning.mp3"
    },
    chunks1: {
      image: "verse_chunks.png",
      title: "Break It Down",
      subtext: "Let's break the verse down into bite-sized chunks.",
      button: "Break It Down",
      audio: "instructions_chunks1.mp3"
    },
    chunks2: {
      image: "verse_chunks.png",
      title: "One More Time",
      subtext: "Let's do that one more time.",
      button: "One More Time",
      audio: "instructions_chunks2.mp3"
    },
    echo1: {
      image: "verse_echo.png",
      title: "Echo the Verse",
      subtext: "Repeat after me when each chunk turns yellow.",
      button: "Echo the Verse",
      audio:
        State.learnLevel === "a_little" ||
        State.learnLevel === "pretty_well"
          ? "instructions_echo_start.mp3"
          : "instructions_echo1.mp3"
    },
    remove: {
      image: "verse_remove.png",
      title: "Remove Words",
      subtext: "Let's remove one word at a time.",
      button: getRemoveInstructionButtonText(),
      audio: "instructions_remove.mp3"
    },
    final: {
      image: "verse_final.png",
      title: "Final Test",
      subtext: "Try to say the verse with only the first letters visible.",
      button: "Begin Test",
      audio: "instructions_final.mp3"
    },
    games: {
      image: "verse_games.png",
      title: "Practice the Verse",
      subtext: "Choose games or playground activities.",
      button: "Practice",
      audio: "instructions_games.mp3"
    }
  };

  return configs[key] || null;
}

const LEARN_INSTRUCTION_KEYS = [
  "listen",
  "meaning",
  "chunks1",
  "chunks2",
  "echo1",
  "remove",
  "final",
  "games"
];

const preloadedInstructionImages = new Map();

function preloadLearnInstructionImages() {
  for (const key of LEARN_INSTRUCTION_KEYS) {
    const cfg = getLearnInstructionConfig(key);
    if (!cfg?.image) continue;

    const src = `${IMG_DIR}${cfg.image}`;
    if (preloadedInstructionImages.has(src)) continue;

    const img = new Image();
    img.decoding = "async";
    img.src = src;

    preloadedInstructionImages.set(src, img);

    if (typeof img.decode === "function") {
      img.decode().catch(() => { });
    }
  }
}

function updateLearnInstructionReadyUi(root = document) {
  root
    .querySelectorAll(".learn-instruction-btn")
    .forEach((btn) => {
      const ready = !!State.learnInstructionReady;
      btn.disabled = !ready;
      btn.setAttribute(
        "aria-disabled",
        ready ? "false" : "true"
      );
      btn.classList.toggle("is-ready", ready);
      btn.classList.toggle("is-waiting", !ready);
    });
}

const preloadedZooTodoChromeImages = new Map();

function preloadZooTodoChromeImages() {
  const sources = [
    `${IMG_DIR}clipboard_clip.png`,
    `${IMG_DIR}clipboard_title.png`
  ];

  for (const src of sources) {
    if (preloadedZooTodoChromeImages.has(src)) continue;

    const img = new Image();
    img.src = src;

    preloadedZooTodoChromeImages.set(src, img);

    if (typeof img.decode === "function") {
      img.decode().catch(() => { });
    }
  }
}

const andymojiPreloadPromises = new Map();

function getAndymojiSrc(imageName) {
  const cleanName =
    String(imageName || "").trim();

  if (!/^[A-Za-z0-9_-]+$/.test(cleanName)) {
    return "";
  }

  return `${ANDYMOJI_DIR}${cleanName}.png`;
}

function getAndymojiSourcesFromHidePlan(
  plan = HIDE_PLAN
) {
  if (!Array.isArray(plan)) return [];

  return [...new Set(
    plan
      .filter((item) =>
        item?.type === "image"
      )
      .map((item) =>
        getAndymojiSrc(item?.image)
      )
      .filter(Boolean)
  )];
}

function preloadAndymojiImages(
  plan = HIDE_PLAN
) {
  const sources =
    getAndymojiSourcesFromHidePlan(plan);

  return Promise.all(
    sources.map((src) => {
      if (andymojiPreloadPromises.has(src)) {
        return andymojiPreloadPromises.get(src);
      }

      const promise = new Promise((resolve) => {
        const img = new Image();

        img.onload = () => {
          resolve(true);
        };

        img.onerror = () => {
          andymojiPreloadPromises.delete(src);

          console.warn(
            `Could not preload Andymoji: ${src}`
          );

          resolve(false);
        };

        img.src = src;
      });

      andymojiPreloadPromises.set(
        src,
        promise
      );

      return promise;
    })
  );
}

function startLearnInstruction(key) {
  // The first instruction can return to the actual launch screen, not a
  // guessed global Home route. Later instruction stages have no such Back.
  State.learnInstructionReturnScreen = key === "listen" &&
    State.screen !== Screen.LEARN_INSTRUCTION ? State.screen : null;
  State.learnInstructionKey = key;
  State.learnInstructionReady = false;
  State.learnInstructionAudioStarted = false;
  State.instructionPlaying = false;
  State.instructionKey = "";

  State.forceSlideForward = true;
  go(Screen.LEARN_INSTRUCTION);
}

function backFromFirstLearnInstruction() {
  const origin = State.learnInstructionReturnScreen;
  if (State.screen !== Screen.LEARN_INSTRUCTION || State.learnInstructionKey !== "listen" ||
      !origin || State.isSliding || document.hidden || appPageTransitionStarted) return false;

  State.learnInstructionReturnScreen = null;
  State.learnInstructionReady = false;
  State.learnInstructionAudioStarted = false;
  State.forceSlideForward = false;
  // Daily selection is already persisted to the mission. Use its existing
  // exit/resume path; do not reopen the now-ineligible unselected mission picker.
  if (getDailyNewPetMissionContext()?.source === "daily_new_pet") {
    cancelLearnAudio();
    return returnFromDailyNewPetLearn();
  }
  go(origin); // existing go() cancels native/Web instruction audio and stale callbacks
  return true;
}

async function playLearnInstructionAudio() {
  if (State.screen !== Screen.LEARN_INSTRUCTION || document.hidden) return;
  if (State.learnInstructionAudioStarted) return;
  const my = echoCancelToken;

  const cfg = getLearnInstructionConfig(State.learnInstructionKey);
  if (!cfg) return;

  State.learnInstructionAudioStarted = true;
  State.learnInstructionReady = false;
  State.instructionPlaying = true;
  State.instructionKey = State.learnInstructionKey;
  State.audioMode = "instruction";
  updateLearnInstructionReadyUi();

  if (isNativeLearnTracksMode()) {
    // Optional short prompt is also printed on the instruction card.
    // Play only if native can prepare the allowlisted packaged clip;
    // failure must never disable the original Continue button.
    const id = nativeInstructionSoundId(State.learnInstructionKey);
    const result = id && !muted
      ? await window.BibloZooNativeLearnTracks.play(id)
      : { ended: false, reason: muted ? "muted" : "invalid-instruction" };
    if (my !== echoCancelToken || document.hidden ||
        State.screen !== Screen.LEARN_INSTRUCTION) return;
    State.instructionPlaying = false;
    State.instructionKey = "";
    State.audioMode = null;
    State.learnInstructionReady = true;
    updateLearnInstructionReadyUi();
    return;
  }

  setAudioSrc(`${AUDIO_DIR}${cfg.audio}`);
  audioEl.currentTime = 0;

  try {
    await safePlay();
  } catch (e) {
    if (my !== echoCancelToken || document.hidden) return;
    State.instructionPlaying = false;
    State.instructionKey = "";
    State.audioMode = null;
    // The short instruction is also printed on screen. A blocked or missing
    // narration must never require replay before the normal button works.
    State.learnInstructionReady = true;
    updateLearnInstructionReadyUi();
    return;
  }

  if (my !== echoCancelToken || document.hidden) return;
  const ended = await waitForAudioEnd();
  if (my !== echoCancelToken || document.hidden ||
      State.screen !== Screen.LEARN_INSTRUCTION) return;
  if (!ended) {
    State.instructionPlaying = false;
    State.instructionKey = "";
    State.audioMode = null;
    State.learnInstructionReady = true;
    updateLearnInstructionReadyUi();
    return;
  }

  State.instructionPlaying = false;
  State.instructionKey = "";
  State.audioMode = null;
  State.learnInstructionReady = true;
  updateLearnInstructionReadyUi();
}

// IP06: Keep tutorial Final Test credit and audio priming in the original
// child gesture, but return to Zoo To-Do through the existing app fade.
// Both the ordinary Final Test button and the tutorial's games-instruction
// fallback call this one guarded route. Normal Learn → Practice is unchanged.
function returnFromTutorialFinalTest() {
  if (document.hidden || State.isSliding || appPageTransitionStarted) {
    return false;
  }

  State.hasLearnedVerse = true;
  if (VERSE_ID) markLearnCompleted(VERSE_ID);
  // Native narration preparation MUST remain synchronous with this tap.
  primeZooTodoTutorialNativeAudioFromGesture();
  State.todoTutorialJustFinishedLearn = true;
  markTutorialLearnDone(VERSE_ID);
  return transitionToAppScreen(Screen.TODO_DEV);
}

async function continueLearnInstruction() {
  const key = State.learnInstructionKey;
  State.learnInstructionReturnScreen = null;
  if (key === "listen" && isNativeLearnListenMode() && !muted) {
    // Native activation synchronously inside the existing Continue gesture;
    // narration begins only when the Listen slide has settled.
    window.BibloZooNativeLearnListen.primeFromGesture();
  } else if (["chunks1", "chunks2", "echo1"].includes(key)) {
    primeNativeLearnTracks();
  }

  State.learnInstructionReady = false;
  State.learnInstructionAudioStarted = false;
  State.instructionPlaying = false;
  State.instructionKey = "";

  if (key === "listen") {
    goToListenAndStart();
    return;
  }

  if (key === "meaning") {
    goToMeaningAndStart(); // actual What It Means gesture
    return;
  }

  if (key === "chunks1" || key === "chunks2") {
    goToChunksAndStart();
    return;
  }

  if (key === "echo1") {
    goToEchoAndStart();
    return;
  }

  if (key === "remove") {
    await preloadAndymojiImages(HIDE_PLAN);
    goToHideAndStartRound();
    return;
  }

  if (key === "final") {
    goToFinalRecallAndStart();
    return;
  }

  if (key === "games") {
    if (isTutorialActive()) {
      returnFromTutorialFinalTest();
      return;
    }

    State.hasLearnedVerse = true;
    if (VERSE_ID) markLearnCompleted(VERSE_ID);
    go(Screen.PRACTICE_HUB);
  }
}

/* JSON-configured verse */
let cfg = null;
let VERSE_ID = null;
let VERSE_TEXT = "";
let VERSE_MEANING = "";
let ECHO_PARTS = [];
let HIDE_PLAN = [];
let TRANSLATION = "";
let ATTRIBUTION = "";
let VERSE_REF = "";
let AUDIO_FILE = "";

let VERSE_LIST = [];
let HAS_VERSE_SELECTION = false;

/* =========================
   Progress Storage
   ========================= */
const PROGRESS_STORAGE_KEY = "biblozooPwaProgress";
const PROGRESS_VERSION = 2;
const TRAFFIC_PROGRESS_MIGRATION_VERSION = 1;

function getCurrentProgressStorageKey() {
  return (
    window.BibloZooProfiles
      ?.getProfileProgressStorageKey?.() || ""
  );
}

const TUTORIAL_STEPS = Object.freeze({
  INTRO: "intro",
  CHOOSE_VERSE: "choose_verse",
  LEARN_IN_PROGRESS: "learn_in_progress",
  LEARN_DONE: "learn_done",
  COMPLETED: "completed"
});

const TUTORIAL_PAGE_AUDIO = Object.freeze({
  1: AUDIO_DIR + "tutorial_page_1.mp3",
  2: AUDIO_DIR + "tutorial_page_2.mp3",
  3: AUDIO_DIR + "tutorial_page_3.mp3",
  4: AUDIO_DIR + "tutorial_page_4.mp3"
});

function normalizeTutorialAudioPlayedPages(rawPages) {
  const pages = {};

  if (!rawPages || typeof rawPages !== "object") {
    return pages;
  }

  Object.keys(TUTORIAL_PAGE_AUDIO).forEach((pageNumber) => {
    if (rawPages[pageNumber] === true) {
      pages[pageNumber] = true;
    }
  });

  return pages;
}

function hasPlayedZooTodoTutorialPageAudio(pageNumber) {
  const tutorial = getTutorialProgress();
  const pageKey = String(pageNumber);

  return tutorial?.audioPlayedPages?.[pageKey] === true;
}

function markZooTodoTutorialPageAudioPlayed(pageNumber) {
  const pageKey = String(pageNumber);

  if (!TUTORIAL_PAGE_AUDIO[pageNumber]) {
    return getTutorialProgress();
  }

  return updateTutorialProgress((tutorial) => {
    tutorial.audioPlayedPages = normalizeTutorialAudioPlayedPages(tutorial.audioPlayedPages);
    tutorial.audioPlayedPages[pageKey] = true;
  });
}


function createDefaultDailyQuestionsProgress() {
  const creator =
    window.BibloZooDailyQuestions
      ?.createDefaultDailyProgress;

  if (typeof creator === "function") {
    return creator();
  }

  return {
    version: 1,
    lastCompletedDay: "",
    lastCompletedAt: 0,
    lastVerseId: "",
    byVerse: {}
  };
}

function normalizeDailyQuestionsProgress(
  rawProgress
) {
  const normalizer =
    window.BibloZooDailyQuestions
      ?.normalizeDailyProgress;

  if (typeof normalizer === "function") {
    return normalizer(rawProgress);
  }

  return createDefaultDailyQuestionsProgress();
}

function migrateDailyQuestionsProgress(
  progress
) {
  if (
    !progress ||
    typeof progress !== "object"
  ) {
    return false;
  }

  const before =
    JSON.stringify(
      progress.dailyQuestions || null
    );

  const normalized =
    normalizeDailyQuestionsProgress(
      progress.dailyQuestions
    );

  const after =
    JSON.stringify(normalized);

  if (before === after) {
    return false;
  }

  progress.dailyQuestions =
    normalized;

  return true;
}

function createEmptyProgress() {
  return {
    version: PROGRESS_VERSION,
    lastActiveVerseId: "",
    verses: {},
    tutorial: createDefaultTutorialProgress(),
    dailyQuestions:
      createDefaultDailyQuestionsProgress()
  };
}

function createDefaultTutorialProgress(overrides = {}) {
  return {
    completed: !!overrides.completed,
    step: overrides.step || TUTORIAL_STEPS.INTRO,
    selectedVerseId: String(overrides.selectedVerseId || ""),
    audioPlayedPages: normalizeTutorialAudioPlayedPages(overrides.audioPlayedPages)
  };
}

function isValidTutorialStep(step) {
  return Object.values(TUTORIAL_STEPS).includes(step);
}

function hasCompletedGameMarkerForTutorial(gameProgress) {
  if (!gameProgress || typeof gameProgress !== "object") return false;

  return !!(
    gameProgress.easyCompleted ||
    gameProgress.mediumCompleted ||
    gameProgress.hardCompleted ||
    gameProgress.roadCompleted ||
    gameProgress.trailCompleted ||
    gameProgress.riverCompleted
  );
}

function verseProgressHasUnlockedPetForTutorial(verseProgress) {
  if (!verseProgress || typeof verseProgress !== "object") return false;
  if (!verseProgress.learnCompleted) return false;

  const games = verseProgress.games;
  if (!games || typeof games !== "object") return false;

  return Object.values(games).some(hasCompletedGameMarkerForTutorial);
}

function progressHasUnlockedBibloPetForTutorial(progress) {
  if (!progress || typeof progress !== "object") return false;
  if (!progress.verses || typeof progress.verses !== "object") return false;

  return Object.values(progress.verses).some(verseProgressHasUnlockedPetForTutorial);
}

function getFirstLearnedVerseIdForTutorial(progress) {
  if (!progress || typeof progress !== "object") return "";
  if (!progress.verses || typeof progress.verses !== "object") return "";

  for (const [verseId, verseProgress] of Object.entries(progress.verses)) {
    if (VERSE_LIST.length && !isVerseAvailableForRestore(verseId)) continue;
    if (verseProgress?.learnCompleted) {
      return verseId;
    }
  }

  return "";
}

function normalizeTutorialProgress(rawTutorial, progress) {
  const raw = rawTutorial && typeof rawTutorial === "object"
    ? rawTutorial
    : {};

  let selectedVerseId = String(raw.selectedVerseId || "");
  let step = isValidTutorialStep(raw.step)
    ? raw.step
    : TUTORIAL_STEPS.INTRO;

  const audioPlayedPages = normalizeTutorialAudioPlayedPages(raw.audioPlayedPages);

  const hasUnlockedPet = progressHasUnlockedBibloPetForTutorial(progress);

  if (raw.completed === true || hasUnlockedPet || step === TUTORIAL_STEPS.COMPLETED) {
    return createDefaultTutorialProgress({
      completed: true,
      step: TUTORIAL_STEPS.COMPLETED,
      selectedVerseId,
      audioPlayedPages
    });
  }

  // An unfinished tutorial can refer to a verse that is no longer published.
  // Leave its per-verse progress intact; choose a visible verse instead.
  if (VERSE_LIST.length && selectedVerseId && !isVerseAvailableForRestore(selectedVerseId)) {
    selectedVerseId = "";
  }
  if (!selectedVerseId) {
    selectedVerseId = getFirstLearnedVerseIdForTutorial(progress);
  }

  if (selectedVerseId) {
    const verseProgress = progress?.verses?.[selectedVerseId];

    if (verseProgress?.learnCompleted) {
      step = TUTORIAL_STEPS.LEARN_DONE;
    } else if (step === TUTORIAL_STEPS.INTRO || step === TUTORIAL_STEPS.CHOOSE_VERSE) {
      step = TUTORIAL_STEPS.LEARN_IN_PROGRESS;
    }
  }

  if (!selectedVerseId && (
    step === TUTORIAL_STEPS.LEARN_IN_PROGRESS ||
    step === TUTORIAL_STEPS.LEARN_DONE
  )) {
    step = TUTORIAL_STEPS.CHOOSE_VERSE;
  }

  return createDefaultTutorialProgress({
    completed: false,
    step,
    selectedVerseId,
    audioPlayedPages
  });
}

function migrateTutorialProgress(progress) {
  if (!progress || typeof progress !== "object") return false;

  const before = JSON.stringify(progress.tutorial || null);
  const normalized = normalizeTutorialProgress(progress.tutorial, progress);
  const after = JSON.stringify(normalized);

  if (before === after) return false;

  progress.tutorial = normalized;
  return true;
}

function getTutorialProgress() {
  const progress = loadProgress();
  return progress.tutorial || createDefaultTutorialProgress();
}

function updateTutorialProgress(updater) {
  const progress = loadProgress();
  const tutorial = normalizeTutorialProgress(progress.tutorial, progress);

  if (typeof updater === "function") {
    updater(tutorial, progress);
  }

  progress.tutorial = normalizeTutorialProgress(tutorial, progress);
  saveProgress(progress);

  return progress.tutorial;
}

function markTutorialStep(step, extra = {}) {
  if (!isValidTutorialStep(step)) {
    console.warn("Invalid tutorial step:", step);
    return getTutorialProgress();
  }

  return updateTutorialProgress((tutorial) => {
    tutorial.step = step;
    tutorial.completed = step === TUTORIAL_STEPS.COMPLETED;

    if (Object.prototype.hasOwnProperty.call(extra, "selectedVerseId")) {
      tutorial.selectedVerseId = String(extra.selectedVerseId || "");
    }
  });
}

function markTutorialVerseSelected(verseId) {
  return markTutorialStep(TUTORIAL_STEPS.LEARN_IN_PROGRESS, {
    selectedVerseId: verseId
  });
}

function markTutorialLearnDone(verseId = VERSE_ID) {
  return markTutorialStep(TUTORIAL_STEPS.LEARN_DONE, {
    selectedVerseId: verseId || getTutorialSelectedVerseId()
  });
}

function completeTutorial() {
  return markTutorialStep(TUTORIAL_STEPS.COMPLETED);
}

function isTutorialComplete() {
  return !!getTutorialProgress().completed;
}

function isTutorialActive() {
  return !isTutorialComplete();
}

function getTutorialSelectedVerseId() {
  return getTutorialProgress().selectedVerseId || "";
}

function migrateTrafficProgress(progress) {
  if (!progress || typeof progress !== "object") return false;

  let changed = false;

  if (!progress.migrations || typeof progress.migrations !== "object") {
    progress.migrations = {};
    changed = true;
  }

  if (progress.migrations.trafficTapExternal >= TRAFFIC_PROGRESS_MIGRATION_VERSION) {
    return changed;
  }

  if (progress.verses && typeof progress.verses === "object") {
    for (const verseId of Object.keys(progress.verses)) {
      const verseProgress = progress.verses[verseId];
      if (!verseProgress || typeof verseProgress !== "object") continue;

      if (!verseProgress.games || typeof verseProgress.games !== "object") continue;

      const oldTraffic = verseProgress.games.traffic;
      const newTraffic = verseProgress.games.traffic_tap_external;

      if (!oldTraffic || newTraffic) continue;

      verseProgress.games.traffic_tap_external = {
        easyCompleted: !!oldTraffic.roadCompleted,
        mediumCompleted: !!oldTraffic.trailCompleted,
        hardCompleted: !!oldTraffic.riverCompleted
      };

      changed = true;
    }
  }

  progress.migrations.trafficTapExternal = TRAFFIC_PROGRESS_MIGRATION_VERSION;
  changed = true;

  return changed;
}

function loadProgress() {
  try {
    const storageKey = getCurrentProgressStorageKey();

    if (!storageKey) {
      return createEmptyProgress();
    }

    const raw = localStorage.getItem(storageKey);

    if (!raw) return createEmptyProgress();

    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return createEmptyProgress();
    if (!parsed.verses || typeof parsed.verses !== "object") parsed.verses = {};

    let changed = false;
    const currentVersion = Number(parsed.version || 0);

    if (!Number.isFinite(currentVersion) || currentVersion < PROGRESS_VERSION) {
      parsed.version = PROGRESS_VERSION;
      changed = true;
    }

    if (migrateTrafficProgress(parsed)) {
      changed = true;
    }

    if (migrateTutorialProgress(parsed)) {
      changed = true;
    }

    if (
      migrateDailyQuestionsProgress(
        parsed
      )
    ) {
      changed = true;
    }

    if (changed) {
      saveProgress(parsed);
    }

    return parsed;
  } catch (err) {
    console.warn("Could not load progress from localStorage", err);
    return createEmptyProgress();
  }
}

function saveProgress(progress) {
  try {
    const storageKey = getCurrentProgressStorageKey();

    if (!storageKey) {
      console.warn(
        "Progress was not saved because no Zookeeper profile is active."
      );
      return false;
    }

    localStorage.setItem(
      storageKey,
      JSON.stringify(progress)
    );

    return true;
  } catch (err) {
    console.warn("Could not save progress to localStorage", err);
    return false;
  }
}

function getDailyQuestionsProgress() {
  const progress =
    loadProgress();

  return normalizeDailyQuestionsProgress(
    progress.dailyQuestions
  );
}

function updateDailyQuestionsProgress(
  updater
) {
  const progress =
    loadProgress();

  const dailyQuestions =
    normalizeDailyQuestionsProgress(
      progress.dailyQuestions
    );

  if (typeof updater === "function") {
    updater(
      dailyQuestions,
      progress
    );
  }

  progress.dailyQuestions =
    normalizeDailyQuestionsProgress(
      dailyQuestions
    );

  saveProgress(progress);

  return progress.dailyQuestions;
}

function isVerseAvailableForRestore(verseId) {
  const cleanVerseId = String(verseId || "").trim();

  return !!cleanVerseId &&
    VERSE_LIST.some((item) =>
      String(item?.id || "").trim() === cleanVerseId
    );
}

function getRememberedActiveVerseId() {
  const progress = loadProgress();

  const savedVerseId =
    String(progress.lastActiveVerseId || "").trim();

  if (isVerseAvailableForRestore(savedVerseId)) {
    return savedVerseId;
  }

  let fallbackVerseId = "";
  let fallbackTime = -1;

  for (
    const [verseId, verseProgress] of
    Object.entries(progress.verses || {})
  ) {
    if (!verseProgress?.learnCompleted) continue;
    if (!isVerseAvailableForRestore(verseId)) continue;

    const rawTime = Number(
      verseProgress.lastPracticedAt ||
      verseProgress.learnedAt ||
      0
    );

    const time =
      Number.isFinite(rawTime) ? rawTime : 0;

    if (!fallbackVerseId || time > fallbackTime) {
      fallbackVerseId = verseId;
      fallbackTime = time;
    }
  }

  return fallbackVerseId;
}

function rememberActiveVerse(verseId) {
  const cleanVerseId =
    String(verseId || "").trim();

  if (!getCurrentProgressStorageKey()) {
    return false;
  }

  if (!isVerseAvailableForRestore(cleanVerseId)) {
    return false;
  }

  const progress = loadProgress();

  if (progress.lastActiveVerseId === cleanVerseId) {
    return true;
  }

  progress.lastActiveVerseId = cleanVerseId;

  return saveProgress(progress);
}


function normalizeProgressForProfileMigration(rawProgress) {
  if (
    !rawProgress ||
    typeof rawProgress !== "object" ||
    Array.isArray(rawProgress)
  ) {
    throw new Error(
      "The old progress data is not a valid progress object."
    );
  }

  const progress = JSON.parse(
    JSON.stringify(rawProgress)
  );

  if (
    !progress.verses ||
    typeof progress.verses !== "object" ||
    Array.isArray(progress.verses)
  ) {
    progress.verses = {};
  }

  const currentVersion = Number(progress.version || 0);

  if (
    !Number.isFinite(currentVersion) ||
    currentVersion < PROGRESS_VERSION
  ) {
    progress.version = PROGRESS_VERSION;
  }

  migrateTrafficProgress(progress);
  migrateTutorialProgress(progress);
  migrateDailyQuestionsProgress(progress);

  return progress;
}

function migrateLegacyProgressForProfile(profileId) {
  const profileApi = window.BibloZooProfiles;

  if (
    !profileApi ||
    typeof profileApi.migrateLegacyProgressToProfile !== "function"
  ) {
    throw new Error(
      "The Zookeeper profile migration system is unavailable."
    );
  }

  return profileApi.migrateLegacyProgressToProfile(
    profileId,
    {
      prepareProgress: normalizeProgressForProfileMigration
    }
  );
}

const FAMILY_SAVE_TYPE = "biblozoo-family-save";
const FAMILY_SAVE_VERSION = 3;
const PROFILE_SAVE_TYPE = "biblozoo-profile-save";
const PROFILE_SAVE_VERSION = 3;
const LEGACY_SAVE_TYPE = "verse-memory-save";

function cloneJsonForSave(value) {
  return JSON.parse(JSON.stringify(value));
}

function getZooBackupApi() {
  const api = window.BibloZooZooBackup;
  if (!api || typeof api.read !== "function" ||
      typeof api.normalize !== "function" ||
      typeof api.write !== "function" ||
      typeof api.snapshot !== "function" ||
      typeof api.restoreSnapshot !== "function" ||
      typeof api.cleanupOrphans !== "function") {
    throw new Error("The Zoo backup system is unavailable. No data was changed.");
  }
  return api;
}

function isSupportedBackupVersion(value, newestVersion) {
  const version = Number(value);
  return Number.isInteger(version) && version >= 2 && version <= newestVersion;
}

function importedZooForVersion(entry, saveVersion) {
  // v2 predated standalone Zoo records; undefined means do not overwrite a
  // currently available matching-ID record with fictional zero totals.
  return Number(saveVersion) >= 3
    ? getZooBackupApi().normalize(entry.zoo)
    : undefined;
}

function normalizeImportedProgress(rawProgress) {
  if (
    !rawProgress ||
    typeof rawProgress !== "object" ||
    Array.isArray(rawProgress)
  ) {
    throw new Error("The save file does not contain valid progress data.");
  }

  const progress = cloneJsonForSave(rawProgress);

  if (
    !progress.verses ||
    typeof progress.verses !== "object" ||
    Array.isArray(progress.verses)
  ) {
    throw new Error("The save file progress data is missing verses.");
  }

  const importedVersion = Number(progress.version || 0);

  if (
    Number.isFinite(importedVersion) &&
    importedVersion > PROGRESS_VERSION
  ) {
    throw new Error(
      "This progress backup was created by a newer version of BibloZoo."
    );
  }

  if (
    !Number.isFinite(importedVersion) ||
    importedVersion < PROGRESS_VERSION
  ) {
    progress.version = PROGRESS_VERSION;
  }

  migrateTrafficProgress(progress);
  migrateTutorialProgress(progress);
  migrateDailyQuestionsProgress(progress);

  return progress;
}

function readProfileProgressForBackup(profileId) {
  const profileApi = getProfileApi();
  const progressKey =
    profileApi?.getProfileProgressStorageKey?.(profileId) || "";

  if (!progressKey) {
    throw new Error("A Zookeeper progress key could not be created.");
  }

  const raw = localStorage.getItem(progressKey);

  if (!raw) {
    return createEmptyProgress();
  }

  return normalizeImportedProgress(JSON.parse(raw));
}

function createBibloZooFamilySaveData() {
  const profileApi = getProfileApi();
  const profiles = profileApi?.getAllProfiles?.() || [];

  if (!profiles.length) {
    throw new Error("There are no Zookeeper profiles to export.");
  }

  return {
    app: "Verse Memory / BibloPet Zoo",
    saveType: FAMILY_SAVE_TYPE,
    saveVersion: FAMILY_SAVE_VERSION,
    exportedAt: new Date().toISOString(),
    profiles: profiles.map((profile) => ({
      id: profile.id,
      name: profile.name,
      avatarVerseId: profile.avatarVerseId || "",
      createdAt: profile.createdAt,
      updatedAt: profile.updatedAt,
      progress: readProfileProgressForBackup(profile.id),
      zoo: getZooBackupApi().read(localStorage, profile.id)
    }))
  };
}

function refreshCurrentProgressState() {
  if (VERSE_ID) {
    const verseProgress = getVerseProgress(VERSE_ID);
    State.hasLearnedVerse = !!verseProgress.learnCompleted;
  }

  titleZooPetVerseId = "";
}

function createBibloZooProfileSaveData(
  profileId = getProfileApi()?.getActiveProfileId?.()
) {
  const profileApi = getProfileApi();
  const profile =
    profileApi?.getProfileById?.(profileId);

  if (!profile) {
    throw new Error(
      "Choose a Zookeeper before creating an individual backup."
    );
  }

  return {
    app: "Verse Memory / BibloPet Zoo",
    saveType: PROFILE_SAVE_TYPE,
    saveVersion: PROFILE_SAVE_VERSION,
    exportedAt: new Date().toISOString(),
    profile: {
      id: profile.id,
      name: profile.name,
      avatarVerseId: profile.avatarVerseId || "",
      createdAt: profile.createdAt,
      updatedAt: profile.updatedAt,
      progress: readProfileProgressForBackup(profile.id),
      zoo: getZooBackupApi().read(localStorage, profile.id)
    }
  };
}

async function shareOrDownloadJsonSave(
  saveData,
  filenamePrefix
) {
  // Fail closed before JSON/File construction, not just before sharing.
  if (!parentManagementAllowed()) return { method: "cancelled" };
  const json = JSON.stringify(saveData, null, 2);

  const now = new Date();
  const pad = (value) =>
    String(value).padStart(2, "0");

  const dateStamp = [
    now.getFullYear(),
    pad(now.getMonth() + 1),
    pad(now.getDate())
  ].join("-") + "-" + [
    pad(now.getHours()),
    pad(now.getMinutes()),
    pad(now.getSeconds())
  ].join("-");

  const filename =
    `${filenamePrefix}-${dateStamp}.json`;

  const blob = new Blob(
    [json],
    { type: "application/json" }
  );

  const file =
    typeof File === "function"
      ? new File(
        [blob],
        filename,
        { type: "application/json" }
      )
      : null;

  let canShareFile = false;

  if (
    file &&
    typeof navigator.share === "function" &&
    typeof navigator.canShare === "function"
  ) {
    try {
      canShareFile = navigator.canShare({
        files: [file]
      });
    } catch (err) {
      canShareFile = false;
    }
  }

  if (canShareFile) {
    if (!parentManagementAllowed()) return { method: "cancelled" };
    try {
      await navigator.share({
        files: [file]
      });

      return {
        method: "share",
        filename
      };
    } catch (err) {
      if (err?.name === "AbortError") {
        return {
          method: "cancelled",
          filename
        };
      }

      console.warn(
        "Native backup sharing failed; falling back to download",
        err
      );
    }
  }

  // A native share sheet may background the app or lose its active profile.
  // The fallback download must NOT bypass a revoked parent visit.
  if (!parentManagementAllowed()) return { method: "cancelled" };
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");

  a.href = url;
  a.download = filename;
  a.style.display = "none";

  document.body.appendChild(a);
  a.click();
  a.remove();

  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 1000);

  return {
    method: "download",
    filename
  };
}

async function exportSaveData() {
  // Guard direct helper callers as well as Settings button wiring.
  if (!parentManagementAllowed()) return;
  try {
    const saveData = createBibloZooFamilySaveData();

    const result = await shareOrDownloadJsonSave(
      saveData,
      "biblozoo-family-save"
    );

    if (result.method === "cancelled") {
      return;
    }

    if (result.method === "share") {
      showDialog({
        title: "Family Backup Shared",
        body:
          "Your family backup was handed to your device's share sheet. Choose where you want to save or send the backup file.",
        actions: [
          dlgBtn("OK", {
            onClick: closeDialog
          })
        ]
      });

      return;
    }

    showDialog({
      title: "Family Backup Download Started",
      body:
        "Your browser started downloading the family backup file.",
      actions: [
        dlgBtn("OK", {
          onClick: closeDialog
        })
      ]
    });
  } catch (err) {
    console.warn("Could not export save data", err);

    showDialog({
      title: "Export Failed",
      body: String(
        err?.message ||
        "Something went wrong while creating the backup file."
      ),
      actions: [
        dlgBtn("OK", {
          onClick: closeDialog
        })
      ]
    });
  }
}

async function exportActiveProfileSaveData() {
  if (!parentManagementAllowed()) return;
  try {
    const saveData =
      createBibloZooProfileSaveData();
    const profile = saveData.profile;

    const safeName = String(profile.name || "zookeeper")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") ||
      "zookeeper";

    const result = await shareOrDownloadJsonSave(
      saveData,
      `biblozoo-${safeName}-save`
    );

    if (result.method === "cancelled") {
      return;
    }

    if (result.method === "share") {
      showDialog({
        title: `${profile.name} Backup Shared`,
        body:
          `${profile.name}'s backup was handed to your device's share sheet. Choose where you want to save or send the backup file.`,
        actions: [
          dlgBtn("OK", {
            onClick: closeDialog
          })
        ]
      });

      return;
    }

    showDialog({
      title: `${profile.name} Backup Download Started`,
      body:
        `Your browser started downloading ${profile.name}'s Zookeeper profile backup.`,
      actions: [
        dlgBtn("OK", {
          onClick: closeDialog
        })
      ]
    });
  } catch (err) {
    console.warn(
      "Could not export individual profile",
      err
    );

    showDialog({
      title: "Backup Failed",
      body: String(
        err?.message ||
        "The Zookeeper backup could not be created."
      ),
      actions: [
        dlgBtn("OK", {
          onClick: closeDialog
        })
      ]
    });
  }
}

function openImportSaveDataPicker({
  fromFirstProfile = false
} = {}) {
  // First-profile restoration is a separate, explicit setup flow.
  // Imports launched from Settings must belong to a live parent visit.
  if (!fromFirstProfile && !parentManagementAllowed()) return;
  const input = document.createElement("input");
  input.type = "file";
  input.accept = ".json,application/json";
  input.style.display = "none";

  input.onchange = () => {
    const file = input.files && input.files[0];
    input.remove();

    if (!file || (!fromFirstProfile && !parentManagementAllowed())) return;

    importSaveDataFromFile(file, {
      fromFirstProfile
    });
  };

  document.body.appendChild(input);
  input.click();
}

function parseFamilySaveData(parsed) {
  if (!isSupportedBackupVersion(parsed?.saveVersion, FAMILY_SAVE_VERSION)) {
    throw new Error(
      "This family backup uses an unsupported save version."
    );
  }

  if (
    !Array.isArray(parsed?.profiles) ||
    !parsed.profiles.length
  ) {
    throw new Error(
      "The family backup does not contain any Zookeeper profiles."
    );
  }

  return {
    ...parsed,
    profiles: parsed.profiles.map((entry, index) => {
      if (
        !entry ||
        typeof entry !== "object" ||
        Array.isArray(entry)
      ) {
        throw new Error(
          `Zookeeper ${index + 1} in the backup is invalid.`
        );
      }

      const name = String(entry.name || "").trim();

      if (!name) {
        throw new Error(
          `Zookeeper ${index + 1} in the backup has no name.`
        );
      }

      return {
        id: String(entry.id || "").trim(),
        name,
        avatarVerseId:
          String(entry.avatarVerseId || "").trim(),
        createdAt: Number(entry.createdAt) || Date.now(),
        updatedAt: Number(entry.updatedAt) || Date.now(),
        progress: normalizeImportedProgress(entry.progress),
        zoo: importedZooForVersion(entry, parsed.saveVersion)
      };
    })
  };
}

function parseProfileSaveData(parsed) {
  if (!isSupportedBackupVersion(parsed?.saveVersion, PROFILE_SAVE_VERSION)) {
    throw new Error(
      "This individual backup uses an unsupported save version."
    );
  }

  const entry = parsed?.profile;

  if (
    !entry ||
    typeof entry !== "object" ||
    Array.isArray(entry)
  ) {
    throw new Error(
      "The individual backup does not contain a valid Zookeeper profile."
    );
  }

  const name = String(entry.name || "").trim();

  if (!name) {
    throw new Error(
      "The individual backup does not contain a Zookeeper name."
    );
  }

  return {
    ...parsed,
    profile: {
      id: String(entry.id || "").trim(),
      name,
      avatarVerseId:
        String(entry.avatarVerseId || "").trim(),
      createdAt: Number(entry.createdAt) || Date.now(),
      updatedAt: Number(entry.updatedAt) || Date.now(),
      progress: normalizeImportedProgress(entry.progress),
      zoo: importedZooForVersion(entry, parsed.saveVersion)
    }
  };
}

function generateImportedProfileId(usedIds) {
  let id = "";

  do {
    try {
      id = globalThis.crypto?.randomUUID
        ? `profile_${globalThis.crypto.randomUUID().replace(/-/g, "")}`
        : "";
    } catch (err) {
      id = "";
    }

    if (!id) {
      id = `profile_${Date.now().toString(36)}_${Math.random()
        .toString(36)
        .slice(2, 12)}`;
    }
  } while (usedIds.has(id));

  usedIds.add(id);
  return id;
}

function getUniqueImportedProfileName(
  requestedName,
  usedNameKeys
) {
  const profileApi = getProfileApi();
  const maxLength =
    Number(profileApi?.PROFILE_NAME_MAX_LENGTH) || 16;
  const cleanBase =
    profileApi?.cleanProfileName?.(requestedName) ||
    String(requestedName || "").trim().slice(0, maxLength);

  if (!cleanBase) {
    throw new Error("An imported Zookeeper has an invalid name.");
  }

  const blockChecker =
    window.BibloZooNameValidation?.isDisplayNameBlocked;

  if (
    typeof blockChecker === "function" &&
    blockChecker(cleanBase)
  ) {
    throw new Error(
      `The imported name "${cleanBase}" is not allowed.`
    );
  }

  const normalize =
    profileApi?.normalizeProfileNameForComparison;

  const getKey = (value) => (
    typeof normalize === "function"
      ? normalize(value)
      : String(value || "").toLowerCase()
  );

  let candidate = cleanBase;
  let suffixNumber = 2;

  while (usedNameKeys.has(getKey(candidate))) {
    const suffix = ` ${suffixNumber}`;
    const baseLength = Math.max(
      1,
      maxLength - suffix.length
    );

    candidate = `${cleanBase.slice(0, baseLength).trim()}${suffix}`;
    suffixNumber += 1;
  }

  usedNameKeys.add(getKey(candidate));
  return candidate;
}

function getProfileProgressStoragePrefix() {
  const profileApi = getProfileApi();
  const baseKey =
    String(
      profileApi?.LEGACY_PROGRESS_STORAGE_KEY || ""
    ).trim();

  if (!baseKey) {
    throw new Error(
      "The Zookeeper progress storage system is unavailable."
    );
  }

  return `${baseKey}:`;
}

function getStoredProfileProgressKeys() {
  const progressPrefix =
    getProfileProgressStoragePrefix();
  const keys = [];

  for (
    let index = 0;
    index < localStorage.length;
    index += 1
  ) {
    const key = localStorage.key(index);

    if (key && key.startsWith(progressPrefix)) {
      keys.push(key);
    }
  }

  return keys.sort();
}

function captureFamilyStorageSnapshot() {
  const profileApi = getProfileApi();
  const registryKey =
    profileApi?.PROFILE_REGISTRY_STORAGE_KEY;

  if (!registryKey) {
    throw new Error(
      "The Zookeeper profile registry is unavailable."
    );
  }

  const progressEntries = {};

  getStoredProfileProgressKeys().forEach((key) => {
    progressEntries[key] =
      localStorage.getItem(key);
  });

  return {
    registryRaw:
      localStorage.getItem(registryKey),
    progressEntries,
    zooEntries: getZooBackupApi().snapshot(localStorage)
  };
}

function restoreFamilyStorageSnapshot(snapshot) {
  const profileApi = getProfileApi();
  const registryKey =
    profileApi?.PROFILE_REGISTRY_STORAGE_KEY;

  if (!registryKey) {
    throw new Error(
      "The Zookeeper profile registry is unavailable."
    );
  }

  getStoredProfileProgressKeys().forEach((key) => {
    localStorage.removeItem(key);
  });

  Object.entries(snapshot.progressEntries || {})
    .forEach(([key, value]) => {
      if (value !== null) {
        localStorage.setItem(key, value);
      }
    });

  if (snapshot.registryRaw === null) {
    localStorage.removeItem(registryKey);
  } else {
    localStorage.setItem(
      registryKey,
      snapshot.registryRaw
    );
  }

  const restoredKeys =
    getStoredProfileProgressKeys();
  const expectedKeys =
    Object.keys(
      snapshot.progressEntries || {}
    ).sort();

  if (
    JSON.stringify(restoredKeys) !==
    JSON.stringify(expectedKeys)
  ) {
    throw new Error(
      "The previous Zookeeper progress keys could not be fully restored."
    );
  }

  expectedKeys.forEach((key) => {
    if (
      localStorage.getItem(key) !==
      snapshot.progressEntries[key]
    ) {
      throw new Error(
        "Previous Zookeeper progress could not be fully restored."
      );
    }
  });

  if (
    localStorage.getItem(registryKey) !==
    snapshot.registryRaw
  ) {
    throw new Error(
      "The previous Zookeeper registry could not be fully restored."
    );
  }
}

function rollbackFamilyStorage(
  snapshot,
  originalError
) {
  try {
    let rollbackError = null;
    try {
      restoreFamilyStorageSnapshot(snapshot);
    } catch (err) {
      rollbackError = err;
    }
    // Attempt the independent Zoo rollback even if progress rollback failed.
    try {
      getZooBackupApi().restoreSnapshot(localStorage, snapshot.zooEntries);
    } catch (err) {
      rollbackError = rollbackError || err;
    }
    if (rollbackError) throw rollbackError;
  } catch (rollbackError) {
    console.error(
      "Could not restore the pre-import Zookeeper data",
      rollbackError
    );

    throw new Error(
      `${String(
        originalError?.message ||
        "The import failed."
      )} The previous family data could not be fully restored.`
    );
  }

  throw originalError;
}

function verifyStoredJsonValue(
  storageKey,
  expectedValue,
  errorMessage
) {
  const expectedRaw =
    JSON.stringify(expectedValue);
  const savedRaw =
    localStorage.getItem(storageKey);

  if (savedRaw !== expectedRaw) {
    throw new Error(errorMessage);
  }

  try {
    const parsed = JSON.parse(savedRaw);

    if (
      JSON.stringify(parsed) !==
      expectedRaw
    ) {
      throw new Error(errorMessage);
    }

    return parsed;
  } catch (err) {
    throw new Error(errorMessage);
  }
}

function writeAndVerifyProfileProgress(
  profileId,
  progress
) {
  const profileApi = getProfileApi();
  const progressKey =
    profileApi?.getProfileProgressStorageKey?.(
      profileId
    );

  if (!progressKey) {
    throw new Error(
      "An imported Zookeeper progress key could not be created."
    );
  }

  const expectedProgress =
    normalizeImportedProgress(progress);

  localStorage.setItem(
    progressKey,
    JSON.stringify(expectedProgress)
  );

  verifyStoredJsonValue(
    progressKey,
    expectedProgress,
    "An imported Zookeeper progress record failed verification."
  );

  return expectedProgress;
}

function writeAndVerifyProfileRegistry(
  registry
) {
  const profileApi = getProfileApi();
  const registryKey =
    profileApi?.PROFILE_REGISTRY_STORAGE_KEY;

  if (!registryKey) {
    throw new Error(
      "The Zookeeper profile registry is unavailable."
    );
  }

  const expectedRegistry =
    profileApi.normalizeProfileRegistry(
      registry
    );

  profileApi.saveProfileRegistry(
    expectedRegistry
  );

  verifyStoredJsonValue(
    registryKey,
    expectedRegistry,
    "The imported Zookeeper registry failed verification."
  );

  const loadedRegistry =
    profileApi.loadProfileRegistry();

  if (
    JSON.stringify(loadedRegistry) !==
    JSON.stringify(expectedRegistry)
  ) {
    throw new Error(
      "The imported Zookeeper registry did not match the verified data."
    );
  }

  return expectedRegistry;
}

function cleanupOrphanedProfileProgressKeys(
  registry
) {
  const progressPrefix =
    getProfileProgressStoragePrefix();
  const validProfileIds = new Set(
    (registry?.profiles || []).map(
      (profile) => String(profile.id || "")
    )
  );

  const orphanedKeys =
    getStoredProfileProgressKeys()
      .filter((key) => {
        const profileId =
          key.slice(progressPrefix.length);

        return !validProfileIds.has(profileId);
      });

  orphanedKeys.forEach((key) => {
    localStorage.removeItem(key);

    if (localStorage.getItem(key) !== null) {
      throw new Error(
        "An orphaned Zookeeper progress record could not be removed."
      );
    }
  });

  return orphanedKeys.length;
}

function restoreFamilyStorageSnapshot(snapshot) {
  const profileApi = getProfileApi();
  const progressPrefix =
    `${profileApi.LEGACY_PROGRESS_STORAGE_KEY}:`;
  const currentKeys = [];

  for (let index = 0; index < localStorage.length; index += 1) {
    const key = localStorage.key(index);

    if (key && key.startsWith(progressPrefix)) {
      currentKeys.push(key);
    }
  }

  currentKeys.forEach((key) => {
    localStorage.removeItem(key);
  });

  Object.entries(snapshot.progressEntries || {})
    .forEach(([key, value]) => {
      if (value !== null) {
        localStorage.setItem(key, value);
      }
    });

  if (snapshot.registryRaw === null) {
    localStorage.removeItem(
      profileApi.PROFILE_REGISTRY_STORAGE_KEY
    );
  } else {
    localStorage.setItem(
      profileApi.PROFILE_REGISTRY_STORAGE_KEY,
      snapshot.registryRaw
    );
  }
}

function writeAndVerifyProfileProgress(profileId, progress) {
  const profileApi = getProfileApi();
  const progressKey =
    profileApi.getProfileProgressStorageKey(profileId);

  if (!progressKey) {
    throw new Error(
      "An imported Zookeeper progress key could not be created."
    );
  }

  localStorage.setItem(
    progressKey,
    JSON.stringify(progress)
  );

  const savedRaw = localStorage.getItem(progressKey);
  const saved = savedRaw ? JSON.parse(savedRaw) : null;

  if (
    !saved ||
    typeof saved !== "object" ||
    Array.isArray(saved) ||
    !saved.verses ||
    typeof saved.verses !== "object" ||
    Array.isArray(saved.verses) ||
    !saved.tutorial ||
    typeof saved.tutorial !== "object"
  ) {
    throw new Error(
      "An imported Zookeeper progress record failed verification."
    );
  }
}

function prepareFamilyImport(familyData, mode) {
  const profileApi = getProfileApi();
  const currentRegistry =
    profileApi.loadProfileRegistry();
  const keepExisting = mode === "add";
  const baseProfiles = keepExisting
    ? currentRegistry.profiles.map((profile) => ({
      ...profile
    }))
    : [];

  const usedIds = new Set(
    baseProfiles.map((profile) => profile.id)
  );

  const usedNameKeys = new Set(
    baseProfiles.map((profile) =>
      profileApi.normalizeProfileNameForComparison(
        profile.name
      )
    )
  );

  const imported = familyData.profiles.map((entry) => {
    const id = keepExisting
      ? generateImportedProfileId(usedIds)
      : (
        entry.id && !usedIds.has(entry.id)
          ? (
            usedIds.add(entry.id),
            entry.id
          )
          : generateImportedProfileId(usedIds)
      );

    return {
      profile: {
        id,
        name: getUniqueImportedProfileName(
          entry.name,
          usedNameKeys
        ),
        avatarVerseId: entry.avatarVerseId,
        createdAt: entry.createdAt,
        updatedAt: entry.updatedAt
      },
      progress: entry.progress,
      zoo: entry.zoo
    };
  });

  const nextRegistry =
    profileApi.normalizeProfileRegistry({
      version: profileApi.PROFILE_REGISTRY_VERSION,
      activeProfileId: "",
      profiles: [
        ...baseProfiles,
        ...imported.map((item) => item.profile)
      ],
      migration: keepExisting
        ? currentRegistry.migration
        : undefined
    });

  return {
    imported,
    nextRegistry
  };
}

function applyFamilyImport(familyData, mode) {
  const prepared = prepareFamilyImport(
    familyData,
    mode
  );
  let snapshot = null;

  try {
    snapshot =
      captureFamilyStorageSnapshot();

    prepared.imported.forEach((item) => {
      writeAndVerifyProfileProgress(
        item.profile.id,
        item.progress
      );
      // New IDs are used when adding; v2 has no Zoo state to invent.
      if (item.zoo !== undefined) {
        getZooBackupApi().write(localStorage, item.profile.id, item.zoo);
      }
    });

    const verifiedRegistry =
      writeAndVerifyProfileRegistry(
        prepared.nextRegistry
      );

    cleanupOrphanedProfileProgressKeys(
      verifiedRegistry
    );
    // Replace All removes Zoo keys for profiles no longer in this family.
    // For v2 backups, a matching existing profile ID keeps its local totals.
    if (mode === "replace") {
      getZooBackupApi().cleanupOrphans(
        localStorage, verifiedRegistry.profiles.map(p => p.id)
      );
    }
  } catch (err) {
    if (snapshot) {
      rollbackFamilyStorage(
        snapshot,
        err
      );
    }

    throw err;
  }

  try {
    clearGameMixState();
    State.pendingBootRoute = null;
    clearTransientStateForProfileActivation();
    setScreen(Screen.PROFILE_PICKER);
    applyMute();
  } catch (err) {
    console.warn(
      "The family import committed, but the picker could not be refreshed.",
      err
    );
  }

  return prepared.imported.map(
    (item) => item.profile
  );
}

function createProfileWithImportedProgress({
  name,
  avatarVerseId,
  progress
}) {
  const profileApi = getProfileApi();
  const currentRegistry =
    profileApi.loadProfileRegistry();
  const usedIds = new Set(
    currentRegistry.profiles.map(
      (profile) => profile.id
    )
  );
  const profileId =
    generateImportedProfileId(usedIds);
  const now = Date.now();

  const newProfile = {
    id: profileId,
    name,
    avatarVerseId:
      String(avatarVerseId || "").trim(),
    createdAt: now,
    updatedAt: now
  };

  const nextRegistry =
    profileApi.normalizeProfileRegistry({
      ...currentRegistry,
      activeProfileId: profileId,
      profiles: [
        ...currentRegistry.profiles,
        newProfile
      ]
    });

  const expectedProgress =
    normalizeImportedProgress(progress);
  let snapshot = null;

  try {
    snapshot =
      captureFamilyStorageSnapshot();

    writeAndVerifyProfileProgress(
      profileId,
      expectedProgress
    );

    const verifiedRegistry =
      writeAndVerifyProfileRegistry(
        nextRegistry
      );

    cleanupOrphanedProfileProgressKeys(
      verifiedRegistry
    );

    const verifiedProfile =
      verifiedRegistry.profiles.find(
        (profile) => profile.id === profileId
      );

    if (!verifiedProfile) {
      throw new Error(
        "The imported Zookeeper profile failed verification."
      );
    }

    return verifiedProfile;
  } catch (err) {
    if (snapshot) {
      rollbackFamilyStorage(
        snapshot,
        err
      );
    }

    throw err;
  }
}

function showFamilyImportResult(importedProfiles, mode) {
  const count = importedProfiles.length;

  showDialog({
    title: "Family Backup Restored",
    body:
      mode === "add"
        ? `${count} Zookeeper${count === 1 ? "" : "s"} added. Choose who will play.`
        : `${count} Zookeeper${count === 1 ? "" : "s"} restored. Choose who will play.`,
    actions: [
      dlgBtn("OK", {
        onClick: closeDialog
      })
    ]
  });
}

function runFamilyImport(familyData, mode, { fromFirstProfile = false } = {}) {
  if (!fromFirstProfile && !parentManagementAllowed()) return;
  try {
    const importedProfiles =
      applyFamilyImport(familyData, mode);

    showFamilyImportResult(
      importedProfiles,
      mode
    );
  } catch (err) {
    console.warn("Could not restore family backup", err);

    showDialog({
      title: "Import Failed",
      body: String(
        err?.message ||
        "The family backup could not be restored."
      ),
      actions: [
        dlgBtn("OK", {
          onClick: closeDialog
        })
      ]
    });
  }
}

function openFamilyImportDialog(
  familyData,
  {
    fromFirstProfile = false
  } = {}
) {
  if (!fromFirstProfile && !parentManagementAllowed()) return;
  const profileApi = getProfileApi();
  const existingCount =
    (profileApi?.getAllProfiles?.() || []).length;
  const backupCount = familyData.profiles.length;
  const exportedAt = familyData.exportedAt
    ? new Date(familyData.exportedAt).toLocaleString()
    : "Unknown";

  const restoreFamily = () => {
    closeDialog();
    runFamilyImport(familyData, "replace", { fromFirstProfile });
  };

  if (!existingCount || fromFirstProfile) {
    showDialog({
      title: "Restore Family Backup?",
      body:
        `This backup contains ${backupCount} Zookeeper${backupCount === 1 ? "" : "s"}. Backup date: ${exportedAt}`,
      actions: [
        dlgBtn("Cancel", {
          secondary: true,
          onClick: closeDialog
        }),
        dlgBtn("Restore Family", {
          onClick: restoreFamily
        })
      ]
    });

    return;
  }

  showDialog({
    title: "Import Family Backup",
    body:
      `This backup contains ${backupCount} Zookeeper${backupCount === 1 ? "" : "s"}. You can add them to this device or replace all current family data. Name conflicts will be renamed automatically.`,
    actionsClass: "import-dialog-actions",
    actions: [
      dlgBtn("Add Zookeepers", {
        onClick: () => {
          closeDialog();
          runFamilyImport(familyData, "add", { fromFirstProfile });
        }
      }),
      dlgBtn("Replace All", {
        onClick: () => {
          closeDialog();

          openProfileDestructiveMathDialog({
            title: "Replace All Family Data?",
            description:
              "This will remove every current Zookeeper and replace them with the profiles in the selected backup.",
            confirmLabel: "Replace All",
            onConfirm: restoreFamily
          });
        }
      }),
      dlgBtn("Cancel", {
        secondary: true,
        onClick: closeDialog
      })
    ]
  });
}

function runIndividualProfileImportAsNew(
  profileEntry,
  { fromFirstProfile = false } = {}
) {
  if (!fromFirstProfile && !parentManagementAllowed()) return;
  try {
    const importedProfiles =
      applyFamilyImport(
        {
          profiles: [profileEntry]
        },
        "add"
      );

    const importedProfile =
      importedProfiles[0];

    showDialog({
      title: "Zookeeper Added",
      body:
        `${importedProfile.name} was added from the individual backup. Choose who will play.`,
      actions: [
        dlgBtn("OK", {
          onClick: closeDialog
        })
      ]
    });
  } catch (err) {
    console.warn(
      "Could not restore individual profile",
      err
    );

    showDialog({
      title: "Import Failed",
      body: String(
        err?.message ||
        "The individual Zookeeper backup could not be restored."
      ),
      actions: [
        dlgBtn("OK", {
          onClick: closeDialog
        })
      ]
    });
  }
}

function openIndividualProfileImportDialog(
  profileData,
  {
    fromFirstProfile = false
  } = {}
) {
  if (!fromFirstProfile && !parentManagementAllowed()) return;
  const profileApi = getProfileApi();
  const existingProfiles =
    profileApi?.getAllProfiles?.() || [];
  const activeProfile =
    profileApi?.getActiveProfile?.();
  const importedProfile = profileData.profile;
  const exportedAt = profileData.exportedAt
    ? new Date(profileData.exportedAt).toLocaleString()
    : "Unknown";

  if (!existingProfiles.length || fromFirstProfile) {
    showDialog({
      title: `Restore ${importedProfile.name}?`,
      body:
        `This individual backup contains ${importedProfile.name}'s Zookeeper profile and progress. Backup date: ${exportedAt}`,
      actions: [
        dlgBtn("Cancel", {
          secondary: true,
          onClick: closeDialog
        }),
        dlgBtn("Add Zookeeper", {
          onClick: () => {
            closeDialog();
            runIndividualProfileImportAsNew(
              importedProfile,
              { fromFirstProfile }
            );
          }
        })
      ]
    });

    return;
  }

  if (!activeProfile) {
    showDialog({
      title: "Import Zookeeper Backup",
      body:
        `Add ${importedProfile.name} as a new Zookeeper on this device.`,
      actions: [
        dlgBtn("Cancel", {
          secondary: true,
          onClick: closeDialog
        }),
        dlgBtn("Add as New", {
          onClick: () => {
            closeDialog();
            runIndividualProfileImportAsNew(
              importedProfile,
              { fromFirstProfile }
            );
          }
        })
      ]
    });

    return;
  }

  showDialog({
    title: "Import Zookeeper Backup",
    body:
      `Add ${importedProfile.name} as a new Zookeeper, or replace only ${activeProfile.name}'s progress. Names and pictures are preserved when adding as new.`,
    actionsClass: "import-dialog-actions",
    actions: [
      dlgBtn("Add as New", {
        onClick: () => {
          closeDialog();
          runIndividualProfileImportAsNew(
            importedProfile,
            { fromFirstProfile }
          );
        }
      }),
      dlgBtn("Replace Progress", {
        onClick: () => {
          restoreImportedProgressToActiveProfile(
            importedProfile.progress,
            activeProfile,
            importedProfile.zoo
          );
        }
      }),
      dlgBtn("Cancel", {
        secondary: true,
        onClick: closeDialog
      })
    ]
  });
}

function openLegacyProgressProfileEditor(
  importedProgress,
  saveData
) {
  const profileApi = getProfileApi();
  const hasProfiles =
    (profileApi?.getAllProfiles?.() || []).length > 0;
  const exportedAt = saveData?.exportedAt
    ? new Date(saveData.exportedAt).toLocaleDateString()
    : "";
  const importedProgressLabel = exportedAt
    ? `the older backup from ${exportedAt}`
    : "the older backup";

  closeDialog();

  if (hasProfiles) {
    openAddProfileEditor(
      Screen.PROFILE_MANAGE,
      {
        importedProgress,
        importedProgressLabel
      }
    );
    return;
  }

  openFirstProfileEditor({
    importedProgress,
    importedProgressLabel
  });
}

function importSaveDataFromFile(
  file,
  {
    fromFirstProfile = false
  } = {}
) {
  const reader = new FileReader();

  reader.onload = () => {
    // Never restore a Settings backup after the picker/background invalidated
    // the parent visit. Keep first-profile onboarding restoration intact.
    if (!fromFirstProfile && !parentManagementAllowed()) return;
    try {
      const raw = String(reader.result || "");
      const parsed = JSON.parse(raw);

      if (
        !parsed ||
        typeof parsed !== "object" ||
        Array.isArray(parsed)
      ) {
        throw new Error("Invalid save file.");
      }

      if (parsed.saveType === FAMILY_SAVE_TYPE) {
        const familyData =
          parseFamilySaveData(parsed);

        openFamilyImportDialog(
          familyData,
          {
            fromFirstProfile
          }
        );

        return;
      }

      if (parsed.saveType === PROFILE_SAVE_TYPE) {
        const profileData =
          parseProfileSaveData(parsed);

        openIndividualProfileImportDialog(
          profileData,
          {
            fromFirstProfile
          }
        );

        return;
      }

      if (parsed.saveType !== LEGACY_SAVE_TYPE) {
        throw new Error(
          "This does not look like a BibloZoo save file."
        );
      }

      const importedProgress =
        normalizeImportedProgress(parsed.progress);

      openRestoreProgressDialog(
        importedProgress,
        parsed,
        { fromFirstProfile }
      );
    } catch (err) {
      console.warn("Could not import save data", err);

      showDialog({
        title: "Import Failed",
        body: String(
          err?.message ||
          "This save file could not be imported."
        ),
        actions: [
          dlgBtn("OK", {
            onClick: closeDialog
          })
        ]
      });
    }
  };

  reader.onerror = () => {
    showDialog({
      title: "Import Failed",
      body: "The save file could not be read.",
      actions: [
        dlgBtn("OK", {
          onClick: closeDialog
        })
      ]
    });
  };

  reader.readAsText(file);
}

function restoreImportedProgressToActiveProfile(
  importedProgress,
  activeProfile,
  importedZoo
) {
  if (!parentManagementAllowed()) return;
  const profileApi = getProfileApi();
  let snapshot = null;

  try {
    const activeProfileId =
      profileApi?.getActiveProfileId?.() || "";

    if (
      !activeProfile?.id ||
      activeProfile.id !== activeProfileId
    ) {
      throw new Error(
        "The selected Zookeeper is no longer active."
      );
    }

    const expectedProgress =
      normalizeImportedProgress(
        importedProgress
      );
    const expectedRegistry =
      profileApi.loadProfileRegistry();

    snapshot =
      captureFamilyStorageSnapshot();

    writeAndVerifyProfileProgress(
      activeProfile.id,
      expectedProgress
    );
    // v3 replaces both independent records; older saves leave existing
    // matching-profile Zoo information alone rather than erasing it.
    if (importedZoo !== undefined) {
      getZooBackupApi().write(localStorage, activeProfile.id, importedZoo);
    }

    const verifiedRegistry =
      writeAndVerifyProfileRegistry(
        expectedRegistry
      );

    cleanupOrphanedProfileProgressKeys(
      verifiedRegistry
    );
  } catch (err) {
    let finalError = err;

    if (snapshot) {
      try {
        rollbackFamilyStorage(
          snapshot,
          err
        );
      } catch (rolledBackError) {
        finalError = rolledBackError;
      }
    }

    console.warn(
      "Could not restore imported progress",
      finalError
    );

    showDialog({
      title: "Restore Failed",
      body: String(
        finalError?.message ||
        "The saved progress could not be restored."
      ),
      actions: [
        dlgBtn("OK", {
          onClick: closeDialog
        })
      ]
    });

    return;
  }

  refreshCurrentProgressState();
  closeDialog();
  render();

  showDialog({
    title: "Progress Restored",
    body:
      `${activeProfile.name}'s saved progress has been restored.`,
    actions: [
      dlgBtn("OK", {
        onClick: closeDialog
      })
    ]
  });
}

function openRestoreProgressDialog(
  importedProgress,
  saveData,
  { fromFirstProfile = false } = {}
) {
  if (!fromFirstProfile && !parentManagementAllowed()) return;
  const profileApi = getProfileApi();
  const activeProfile =
    profileApi?.getActiveProfile?.();
  const exportedAt = saveData?.exportedAt
    ? new Date(saveData.exportedAt).toLocaleString()
    : "Unknown";

  if (!activeProfile) {
    showDialog({
      title: "Create a Zookeeper From This Backup?",
      body:
        `This older backup contains progress for one player, but no Zookeeper name or picture. Backup date: ${exportedAt}`,
      actions: [
        dlgBtn("Cancel", {
          secondary: true,
          onClick: closeDialog
        }),
        dlgBtn("Create Zookeeper", {
          onClick: () => {
            showDialog({
              title: "Backup Ready",
              body:
                "We found the saved progress. Now choose a name and picture for the Zookeeper who will use it.",
              actions: [
                dlgBtn("Continue", {
                  onClick: () => {
                    openLegacyProgressProfileEditor(
                      importedProgress,
                      saveData
                    );
                  }
                })
              ]
            });
          }
        })
      ]
    });

    return;
  }

  showDialog({
    title: "Import Single-Player Progress",
    body:
      `Create a new Zookeeper with this progress, or replace only ${activeProfile.name}'s current progress. Backup date: ${exportedAt}`,
    actions: [
      dlgBtn("Cancel", {
        secondary: true,
        onClick: closeDialog
      }),
      dlgBtn("Add as New", {
        onClick: () => {
          openLegacyProgressProfileEditor(
            importedProgress,
            saveData
          );
        }
      }),
      dlgBtn(`Replace ${activeProfile.name}`, {
        onClick: () => {
          restoreImportedProgressToActiveProfile(
            importedProgress,
            activeProfile
          );
        }
      })
    ]
  });
}


function generateResetMathQuestion() {
  // Two-digit number that never ends in zero, plus 5 through 15.
  const a =
    (Math.floor(Math.random() * 8) + 1) * 10 +
    (Math.floor(Math.random() * 9) + 1); // 11–89, never ends in 0
  const b = Math.floor(Math.random() * 11) + 5;  // 5–15

  return {
    question: `${a} + ${b}`,
    answer: a + b
  };
}

function resetAllProgressData() {
  try {
    const storageKey = getCurrentProgressStorageKey();

    localStorage.removeItem(storageKey);
  } catch (err) {
    console.warn("Could not reset progress", err);
  }

  try {
    clearGameMixState();
  } catch (err) { }

  State.pendingPetUnlockVerseId = null;
  State.activeTodo = null;
  State.pendingZooTodoGameId = "";
  State.dailySnackSession = null;
  State.dailyNewPetMissionContext = null;
  clearDailyHomeOfferPresentation();
  State.hasLearnedVerse = false;

  titleZooPetVerseId = "";

  refreshCurrentProgressState();
  render();
}

function openResetProgressDialog() {
  // Older, currently unused reset path must not be a native bypass.
  if (!parentManagementAllowed()) return;
  let challenge = generateResetMathQuestion();

  const resetBtn = dlgBtn("Reset", {
    onClick: () => {
      if (!parentManagementAllowed()) { closeDialog(); return; }
      resetAllProgressData();
      closeDialog();

      showDialog({
        title: "Progress Reset",
        body: "All saved progress on this device has been reset.",
        actions: [dlgBtn("OK", { onClick: closeDialog })]
      });
    }
  });

  resetBtn.classList.add("danger");
  resetBtn.disabled = true;

  showDialog({
    title: "Reset All Progress?",
    bodyHtml: `
      <div class="settings-reset-dialog">
        <p>
          This will erase learned verses, medals, BibloPets, pet names, and backgrounds on this device.
        </p>

        <p>
          To confirm, answer this question:
        </p>

        <label
          class="settings-reset-label"
          id="settingsResetQuestionLabel"
          for="settingsResetAnswer"
        >
          ${escapeHtml(challenge.question)} =
        </label>

        <input
          class="settings-reset-input"
          id="settingsResetAnswer"
          type="text"
          inputmode="numeric"
          pattern="[0-9]*"
          autocomplete="off"
          aria-label="Reset confirmation answer"
        >

        <div class="settings-reset-hint" id="settingsResetHint">
          If you enter a wrong digit, the question will change.
        </div>
      </div>
    `,
    actions: [
      dlgBtn("Cancel", {
        secondary: true,
        onClick: closeDialog
      }),
      resetBtn
    ]
  });

  const input = document.getElementById("settingsResetAnswer");
  const label = document.getElementById("settingsResetQuestionLabel");
  const hint = document.getElementById("settingsResetHint");

  function setNewResetChallenge(message = "New question. Try again.") {
    challenge = generateResetMathQuestion();

    if (label) {
      label.textContent = `${challenge.question} =`;
    }

    if (hint) {
      hint.textContent = message;
    }

    if (input) {
      input.value = "";
      input.focus();
    }

    resetBtn.disabled = true;
  }

  if (input) {
    input.focus();

    input.addEventListener("input", () => {
      const rawValue = String(input.value || "");
      const digitsOnly = rawValue.replace(/\D/g, "");

      if (rawValue !== digitsOnly) {
        input.value = digitsOnly;
      }

      if (!digitsOnly) {
        resetBtn.disabled = true;

        if (hint) {
          hint.textContent = "If you enter a wrong digit, the question will change.";
        }

        return;
      }

      const answerText = String(challenge.answer);

      // The typed digits must match the answer from left to right.
      // Example: answer 53 allows "5", then "53". Anything else resets.
      if (!answerText.startsWith(digitsOnly)) {
        setNewResetChallenge("Type the answer exactly.");
        return;
      }

      const isCorrect = digitsOnly === answerText;
      resetBtn.disabled = !isCorrect;

      if (hint) {
        hint.textContent = isCorrect
          ? "Correct. You can reset now."
          : "Keep typing the answer.";
      }
    });
  }
}

function openProfileDestructiveMathDialog({
  title,
  description,
  confirmLabel,
  onConfirm
}) {
  if (!parentManagementAllowed()) return;
  let challenge = generateResetMathQuestion();

  const confirmBtn = dlgBtn(confirmLabel, {
    onClick: () => {
      if (!parentManagementAllowed()) {
        closeDialog();
        return;
      }
      closeDialog();

      try {
        onConfirm?.();
      } catch (err) {
        console.error(err);

        showDialog({
          title: "Could Not Complete Action",
          body: String(err?.message || err),
          actions: [
            dlgBtn("OK", { onClick: closeDialog })
          ]
        });
      }
    }
  });

  confirmBtn.classList.add("danger");
  confirmBtn.disabled = true;

  showDialog({
    title,
    bodyHtml: `
      <div class="settings-reset-dialog">
        <p>${escapeHtml(description)}</p>

        <p>
          To confirm, answer this question:
        </p>

        <label
          class="settings-reset-label"
          id="settingsResetQuestionLabel"
          for="settingsResetAnswer"
        >
          ${escapeHtml(challenge.question)} =
        </label>

        <input
          class="settings-reset-input"
          id="settingsResetAnswer"
          type="text"
          inputmode="numeric"
          pattern="[0-9]*"
          autocomplete="off"
          aria-label="Confirmation answer"
        >

        <div class="settings-reset-hint" id="settingsResetHint">
          If you enter a wrong digit, the question will change.
        </div>
      </div>
    `,
    actions: [
      dlgBtn("Cancel", {
        secondary: true,
        onClick: closeDialog
      }),
      confirmBtn
    ]
  });

  const input = document.getElementById("settingsResetAnswer");
  const label = document.getElementById("settingsResetQuestionLabel");
  const hint = document.getElementById("settingsResetHint");

  function setNewChallenge(message = "New question. Try again.") {
    challenge = generateResetMathQuestion();

    if (label) {
      label.textContent = `${challenge.question} =`;
    }

    if (hint) {
      hint.textContent = message;
    }

    if (input) {
      input.value = "";
      input.focus();
    }

    confirmBtn.disabled = true;
  }

  if (input) {
    input.focus();

    input.addEventListener("input", () => {
      const rawValue = String(input.value || "");
      const digitsOnly = rawValue.replace(/\D/g, "");

      if (rawValue !== digitsOnly) {
        input.value = digitsOnly;
      }

      if (!digitsOnly) {
        confirmBtn.disabled = true;

        if (hint) {
          hint.textContent =
            "If you enter a wrong digit, the question will change.";
        }

        return;
      }

      const answerText = String(challenge.answer);

      if (!answerText.startsWith(digitsOnly)) {
        setNewChallenge("Type the answer exactly.");
        return;
      }

      const isCorrect = digitsOnly === answerText;
      confirmBtn.disabled = !isCorrect;

      if (hint) {
        hint.textContent = isCorrect
          ? "Correct. You can continue now."
          : "Keep typing the answer.";
      }
    });
  }
}

function resetActiveProfileProgress() {
  const profileApi = getProfileApi();
  const profile = profileApi?.getActiveProfile?.();

  if (!profile) {
    throw new Error("No Zookeeper profile is active.");
  }

  const progressKey =
    profileApi.getProfileProgressStorageKey(profile.id);
  const progress = createEmptyProgress();

  localStorage.setItem(
    progressKey,
    JSON.stringify(progress)
  );

  const savedRaw = localStorage.getItem(progressKey);
  const savedProgress = savedRaw
    ? JSON.parse(savedRaw)
    : null;

  if (
    !savedProgress ||
    typeof savedProgress !== "object" ||
    Array.isArray(savedProgress) ||
    !savedProgress.verses ||
    typeof savedProgress.verses !== "object" ||
    !savedProgress.tutorial ||
    typeof savedProgress.tutorial !== "object"
  ) {
    throw new Error(
      "The reset progress could not be verified."
    );
  }

  State.pendingBootRoute = null;
  clearTransientStateForProfileActivation();
  refreshCurrentProgressState();
  setScreen(Screen.TODO_DEV);
  applyMute();

  return profile;
}

function deleteActiveProfileData() {
  const profileApi = getProfileApi();
  const profile = profileApi?.getActiveProfile?.();

  if (!profile) {
    throw new Error("No Zookeeper profile is active.");
  }

  const deleted = profileApi.deleteProfile(
    profile.id,
    { removeProgress: true }
  );

  if (!deleted) {
    throw new Error(
      "The Zookeeper profile could not be deleted."
    );
  }

  State.pendingBootRoute = null;
  clearTransientStateForProfileActivation();

  const remainingProfiles =
    profileApi.getAllProfiles?.() || [];

  if (remainingProfiles.length) {
    setScreen(Screen.PROFILE_PICKER);
  } else {
    openFirstProfileEditor();
  }

  applyMute();

  return profile;
}

function eraseAllFamilyData() {
  const profileApi = getProfileApi();
  const profiles =
    profileApi?.getAllProfiles?.() || [];

  for (const profile of profiles) {
    const progressKey =
      profileApi.getProfileProgressStorageKey(profile.id);

    if (progressKey) {
      localStorage.removeItem(progressKey);
    }
  }

  localStorage.removeItem(
    profileApi.PROFILE_REGISTRY_STORAGE_KEY
  );
  localStorage.removeItem(
    profileApi.LEGACY_PROGRESS_STORAGE_KEY
  );

  try {
    clearGameMixState();
  } catch (err) { }

  try {
    sessionStorage.removeItem(
      "profileProgressBeforeGame"
    );
  } catch (err) { }

  State.pendingBootRoute = null;
  clearTransientStateForProfileActivation();
  openFirstProfileEditor();
  applyMute();
}

function openActiveProfileResetDialog() {
  const profile =
    getProfileApi()?.getActiveProfile?.();

  if (!profile) {
    openProfilePicker();
    return;
  }

  openProfileDestructiveMathDialog({
    title: `Reset ${profile.name}'s Progress?`,
    description:
      `This will erase ${profile.name}'s learned verses, medals, BibloPets, pet names, practice history, and tutorial progress. The Zookeeper name and picture will stay.`,
    confirmLabel: "Reset Progress",
    onConfirm: () => {
      const resetProfile = resetActiveProfileProgress();

      showDialog({
        title: "Progress Reset",
        body:
          `${resetProfile.name}'s progress was reset. Their tutorial will begin again.`,
        actions: [
          dlgBtn("OK", { onClick: closeDialog })
        ]
      });
    }
  });
}

function openDeleteProfileDialog() {
  const profile =
    getProfileApi()?.getActiveProfile?.();

  if (!profile) {
    openProfilePicker();
    return;
  }

  openProfileDestructiveMathDialog({
    title: `Delete ${profile.name}'s Profile?`,
    description:
      `This permanently deletes ${profile.name}'s Zookeeper profile and all of its progress. Other Zookeepers will not be changed.`,
    confirmLabel: "Delete Profile",
    onConfirm: () => {
      const deletedProfile = deleteActiveProfileData();

      showDialog({
        title: "Profile Deleted",
        body:
          `${deletedProfile.name}'s Zookeeper profile was deleted.`,
        actions: [
          dlgBtn("OK", { onClick: closeDialog })
        ]
      });
    }
  });
}

function openEraseAllFamilyDataDialog() {
  const profiles =
    getProfileApi()?.getAllProfiles?.() || [];

  if (!profiles.length) {
    openFirstProfileEditor();
    return;
  }

  openProfileDestructiveMathDialog({
    title: "Erase All Family Data?",
    description:
      `This permanently deletes all ${profiles.length} Zookeeper profiles and every saved progress record on this device. This cannot be undone.`,
    confirmLabel: "Erase Everything",
    onConfirm: () => {
      eraseAllFamilyData();

      showDialog({
        title: "Family Data Erased",
        body:
          "All Zookeeper profiles and progress were deleted. Create a new Zookeeper to continue.",
        actions: [
          dlgBtn("OK", { onClick: closeDialog })
        ]
      });
    }
  });
}

function openPrivacyPolicy() {
  go(Screen.PRIVACY);
}


// Fixed, bundled paths only. Plain text prevents license URLs/markup from
// becoming ungated links. No network service, storage, or profile access.
const BIBLOZOO_LOCAL_NOTICE_FILES = Object.freeze([
  Object.freeze({ label: "Font licenses", path: "verse_fonts/THIRD-PARTY-FONT-LICENSES.txt" }),
  Object.freeze({ label: "Software notices", path: "utilities/THIRD-PARTY-SOFTWARE-NOTICES.txt" }),
  Object.freeze({ label: "SoundTouchJS license", path: "flashcards/vendor/soundtouchjs-2.1.1/LICENSE.txt" }),
  Object.freeze({ label: "SoundTouchJS source information", path: "flashcards/vendor/soundtouchjs-2.1.1/SOURCE.md" })
]);

function addBundledCreditsNotices(container) {
  if (!container) return;
  for (const notice of BIBLOZOO_LOCAL_NOTICE_FILES) {
    const details = document.createElement("details");
    details.className = "credits-notice";
    const summary = document.createElement("summary");
    summary.textContent = notice.label;
    const text = document.createElement("pre");
    text.className = "credits-notice-text";
    text.textContent = "Open to read the bundled notice.";
    details.append(summary, text);
    container.appendChild(details);
    let loading = false, loaded = false;
    details.addEventListener("toggle", async () => {
      if (!details.open || loaded || loading) return;
      loading = true;
      text.textContent = "Loading bundled notice…";
      try {
        const response = await fetch("./" + notice.path, { redirect: "error" });
        if (!response.ok) throw new Error("Notice unavailable");
        const content = await response.text();
        // The local SPA router can return index.html with a successful
        // status. Never display an HTML document in a license section.
        if (/\b(?:text\/html|application\/xhtml\+xml)\b/i.test(response.headers?.get("content-type") || "") ||
            /^\s*<(?:!doctype\b|html\b|head\b|body\b|!--|\?xml\b)/i.test(content) ||
            !content.trim()) {
          throw new Error("Unexpected notice response");
        }
        text.textContent = content;
        loaded = true;
      } catch (_) {
        text.textContent = "Notice could not be loaded. Close and reopen this section to retry.";
      } finally {
        loading = false;
      }
    });
  }
}

function showCreditsDialog() {
  showDialog({
    title: "Credits",
    bodyHtml: `
      <div class="settings-info-dialog">
        <p>
          <strong>Bible translation credits:</strong><br>
          The Holy Bible, Berean Standard Bible, BSB is produced in cooperation with Bible Hub, Discovery Bible, OpenBible.com, and the Berean Bible Translation Committee. This text of God's Word has been dedicated to the public domain.
        </p>

        <p>
          <strong>Fonts:</strong><br>
          Typography features Baloo 2, designed by Ek Type and distributed via Google Fonts.
        </p>

        <p>
          <strong>Open-source software:</strong><br>
          Wacky Replay audio processing uses SoundTouchJS (<code>@soundtouchjs/audio-worklet</code> version 2.1.1), licensed under the Mozilla Public License 2.0. Source code and license information are available from the <a href="https://github.com/cutterbl/SoundTouchJS" target="_blank" rel="noopener noreferrer">SoundTouchJS project</a>.
        </p>

      </div>
    `,
    actions: [dlgBtn("OK", { onClick: closeDialog })]
  });

  // Only the packaged production-style native iOS experience gains this
  // surface; existing browser and Audio Test Credits remain unchanged.
  if (isNativeParentGateContext() &&
      window.BibloZooNativeOnlyOutput?.enabled === true &&
      window.BibloZooNativeOnlyOutput?.devToolsAllowed === false) {
    const section = document.createElement("div");
    section.className = "credits-local-notices";
    const heading = document.createElement("p");
    heading.textContent = "Bundled licenses and notices (available offline)";
    section.appendChild(heading);
    const container = dlgBody.querySelector(".settings-info-dialog");
    if (container) {
      container.appendChild(section);
      addBundledCreditsNotices(section);
    }
  }

  // Attribution is always readable. Only the actual outgoing GitHub link
  // requires a separate, action-bound adult check on production native iOS.
  const link = dlgBody.querySelector(
    'a[href="https://github.com/cutterbl/SoundTouchJS"]'
  );
  link?.addEventListener("click", event => {
    if (!isNativeParentGateContext()) return; // keep web/PWA link unchanged
    event.preventDefault();
    const href = link.href;
    void runParentOutgoingAction(
      () => window.open(href, "_blank", "noopener,noreferrer"),
      () => State.screen === Screen.SETTINGS && link.isConnected &&
        overlay.classList.contains("show")
    );
  });
}

function showContactSupportDialog() {
  showDialog({
    title: "Contact Support",
    body: `For help, contact: ${SUPPORT_EMAIL}`,
    actions: [
      dlgBtn("Cancel", {
        secondary: true,
        onClick: closeDialog
      }),
      dlgBtn("Email", {
        onClick: () => {
          void runParentOutgoingAction(
            () => {
              closeDialog();
              window.location.href = `mailto:${SUPPORT_EMAIL}`;
            },
            () => State.screen === Screen.SETTINGS &&
              overlay.classList.contains("show") &&
              dlgTitle.textContent === "Contact Support"
          );
        }
      })
    ]
  });
}

function isTrackedGameCompleted(gameId, gameProgress) {
  if (!gameId || !gameProgress) return false;

  if (gameId === "traffic") {
    return !!(gameProgress.roadCompleted || gameProgress.trailCompleted || gameProgress.riverCompleted);
  }

  return !!(gameProgress.easyCompleted || gameProgress.mediumCompleted || gameProgress.hardCompleted);
}

function getVerseProgress(verseId) {
  const progress = loadProgress();
  const verseProgress = progress.verses[verseId];

  if (verseProgress) return verseProgress;

  return {
    learnCompleted: false,
    games: {}
  };
}

function updateVerseProgress(verseId, updater) {
  if (!verseId) return;

  const progress = loadProgress();

  if (!progress.verses[verseId]) {
    progress.verses[verseId] = {
      learnCompleted: false,
      games: {}
    };
  }

  updater(progress.verses[verseId]);
  saveProgress(progress);
}

const FLASHCARD_RECORDING_MULTIPLIER = 1.75;
const FLASHCARD_RECORDING_MIN_MS = 20000;
const FLASHCARD_RECORDING_FALLBACK_MS = 120000;

function readFlashcardAudioDuration(file) {
  return new Promise((resolve) => {
    const audio = new Audio();
    let settled = false;
    const finish = (seconds) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      audio.onloadedmetadata = audio.ondurationchange = audio.onerror = null;
      audio.removeAttribute("src");
      audio.load();
      resolve(seconds);
    };
    const timer = setTimeout(() => finish(null), 4000);
    const check = () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) finish(audio.duration);
    };
    audio.onloadedmetadata = audio.ondurationchange = check;
    audio.onerror = () => finish(null);
    audio.preload = "metadata";
    audio.src = file;
    audio.load();
  });
}

async function getFlashcardRecordingLimit(verseId) {
  try {
    const durations = await Promise.all([
      readFlashcardAudioDuration(`${AUDIO_DIR}${verseId}_ref.mp3`),
      readFlashcardAudioDuration(`${AUDIO_DIR}${verseId}.mp3`)
    ]);
    if (durations.some((value) => value === null)) return FLASHCARD_RECORDING_FALLBACK_MS;
    return Math.max(FLASHCARD_RECORDING_MIN_MS,
      Math.ceil((durations[0] + durations[1]) * 1000 * FLASHCARD_RECORDING_MULTIPLIER));
  } catch (_) { return FLASHCARD_RECORDING_FALLBACK_MS; }
}

function getMemoryBadge(level) {
  const label = { practicing: "Practicing", getting_close: "Improving", memorized: "Memorized" }[level];
  if (!label) return null;
  const base = `flashcards/flashcard_badge_${level}`;
  return { label, image: `${base}.png`, smallImage: `${base}_small.png` };
}

function recordFlashcardAttempt(verseId, mode, grade) {
  if (!verseId || !mode || !grade) return;
  const levels = { practicing: 1, getting_close: 2, memorized: 3 };
  const mapping = { really_well: { perfect: "memorized", mostly_right: "getting_close", needs_practice: "practicing" }, pretty_good: { perfect: "getting_close", mostly_right: "practicing", needs_practice: "practicing" }, still_learning: { perfect: "practicing", mostly_right: "practicing", needs_practice: "practicing" } };
  const earned = mapping[mode]?.[grade]; if (!earned) return;
  updateVerseProgress(verseId, (verseProgress) => {
    const current = verseProgress.flashcards || {}; const attempts = Number(current.attempts || 0); const best = levels[current.bestMemoryLevel] || 0; const now = Date.now();
    verseProgress.flashcards = { attempts: Number.isFinite(attempts) ? attempts + 1 : 1, lastMode: mode, lastGrade: grade, lastPlayedAt: now, bestMemoryLevel: best >= levels[earned] ? (current.bestMemoryLevel || earned) : earned };
    verseProgress.lastPracticedAt = now;
  });
}

function setDailyTodoPreviewMode(
  mode = "actual"
) {
  try {
    const url =
      new URL(window.location.href);

    const safeMode = String(
      mode || ""
    ).trim();

    if (safeMode) {
      url.searchParams.set(
        "dailyTodoPreview",
        safeMode
      );
    } else {
      url.searchParams.delete(
        "dailyTodoPreview"
      );
    }

    window.history.replaceState(
      window.history.state,
      "",
      url.href
    );
  } catch (err) { }
}

function setDailyTodoActualPreviewMode() {
  setDailyTodoPreviewMode("actual");
}

function loadDailyTodoRuntime() {
  const engine =
    window.BibloZooDailyTodo;

  if (!engine?.normalizeState) {
    return null;
  }

  const progress = loadProgress();
  const state =
    engine.normalizeState(
      progress?.dailyZooTodo
    );

  return {
    engine,
    progress,
    state,
    plan: state.activePlan
  };
}

function getOrCreateDailyTodoPreviewPlan({
  persist = true
} = {}) {
  const dailyTodoApi =
    window.BibloZooDailyTodo;
  const profileId =
    getProfileApi()
      ?.getActiveProfileId?.() || "";

  if (!dailyTodoApi || !profileId) {
    return null;
  }

  const options = {
    loadProgress,
    saveProgress,
    profileId,
    verseList: VERSE_LIST,
    gameRegistry:
      window.EXTERNAL_VERSE_GAMES || [],
    playgroundRegistry:
      window.EXTERNAL_VERSE_PLAYGROUND || [],
    isPetUnlocked:
      isBibloPetUnlocked,
    getPetStatus:
      getBibloPetStatus,
    getReadActivitiesForVerse:
      (verseId) => {
        const readModule =
          window.BibloZooReadMyVerse;
        const verse = VERSE_LIST.find(
          (item) => item?.id === verseId
        );

        if (
          !verse ||
          !readModule
            ?.isActivityEligibleForVerse
        ) {
          return [];
        }

        return Object.values(
          readModule.READ_ACTIVITY_MANIFEST || {}
        ).map((activity) => ({
          id: activity?.id,
          enabled:
            activity?.enabled !== false,
          eligible:
            readModule
              .isActivityEligibleForVerse(
                activity?.id,
                verse,
                "normal"
              )
        }));
      },
    tutorialActive: isTutorialActive()
  };

  if (persist) {
    return dailyTodoApi
      .getOrCreatePersistedPlan?.(
        options
      )?.plan || null;
  }

  const progress = JSON.parse(
    JSON.stringify(loadProgress())
  );

  return dailyTodoApi
    .getOrCreatePlan?.({
      ...options,
      progress
    })?.plan || null;
}

const DAILY_HOME_OFFER_STORAGE_PREFIX =
  "biblozooDailyHomeOffer";
const DAILY_HOME_OFFER_GREETINGS =
  Object.freeze([
    "Welcome back",
    "Good to see you",
    "Howdy",
    "Glad you’re back"
  ]);

function clearDailyHomeOfferPresentation() {
  State.dailyHomeOfferKey = "";
  State.dailyHomeOfferGreetingKey = "";
  State.dailyHomeOfferGreeting = "";
}

function getDailyHomeOfferGreeting(
  offerKey
) {
  const safeOfferKey = String(
    offerKey || ""
  ).trim();

  if (!safeOfferKey) {
    return DAILY_HOME_OFFER_GREETINGS[0];
  }

  if (
    State.dailyHomeOfferGreetingKey ===
      safeOfferKey &&
    DAILY_HOME_OFFER_GREETINGS.includes(
      State.dailyHomeOfferGreeting
    )
  ) {
    return State.dailyHomeOfferGreeting;
  }

  const index = Math.floor(
    Math.random() *
      DAILY_HOME_OFFER_GREETINGS.length
  );
  const greeting =
    DAILY_HOME_OFFER_GREETINGS[index] ||
    DAILY_HOME_OFFER_GREETINGS[0];

  State.dailyHomeOfferGreetingKey =
    safeOfferKey;
  State.dailyHomeOfferGreeting = greeting;

  return greeting;
}

function getDailyHomePlanView(plan) {
  const engine =
    window.BibloZooDailyTodo;

  if (!plan || !engine) return null;

  const progress =
    engine.getPlanProgress?.(plan);
  if (!progress) return null;

  const taskLabels = {
    review:
      plan.reviewAssignment?.kind ===
      engine.REVIEW_KINDS?.READ
        ? "Read"
        : "Flashcard",
    questions: "Questions",
    activity:
      plan.kind ===
      engine.PLAN_KINDS?.NEW_PET
        ? "Game"
        : "Activity",
    learn: "Learn"
  };

  return {
    taskItems:
      progress.requiredTaskIds.map(
        (taskId) => ({
          taskId,
          label:
            taskLabels[taskId] ||
            "Task",
          complete:
            progress.taskComplete[
              taskId
            ] === true
        })
      ),
    requiredCount:
      progress.requiredCount,
    completeCount: progress.completeCount,
    educationalComplete:
      progress.educationalComplete,
    feedingTime: progress.feedingTime,
    snackClaimed: progress.snackClaimed
  };
}

function shouldShowFocusedDailyTodo(plan) {
  const engine =
    window.BibloZooDailyTodo;

  if (
    typeof engine
      ?.shouldShowFocusedPlan ===
      "function"
  ) {
    return engine
      .shouldShowFocusedPlan(plan);
  }

  return !!plan &&
    plan.snack?.claimed !== true;
}

function getDailyHomeOfferKey(plan) {
  const profileId = String(
    plan?.profileId || ""
  ).trim();
  const day = String(
    plan?.day || ""
  ).trim();
  const planId = String(
    plan?.id || ""
  ).trim();

  if (!profileId || !day || !planId) {
    return "";
  }

  return [
    DAILY_HOME_OFFER_STORAGE_PREFIX,
    encodeURIComponent(profileId),
    encodeURIComponent(day),
    encodeURIComponent(planId)
  ].join(":");
}

function isDailyHomeOfferSuppressed(plan) {
  const key = getDailyHomeOfferKey(plan);
  if (!key) return true;

  try {
    return sessionStorage.getItem(key) === "1";
  } catch (err) {
    return false;
  }
}

function suppressDailyHomeOffer(plan) {
  const key = getDailyHomeOfferKey(plan);
  if (!key) return false;

  try {
    sessionStorage.setItem(key, "1");
  } catch (err) { }

  return true;
}

function clearDailyHomeOfferSuppression(
  plan
) {
  const key = getDailyHomeOfferKey(plan);
  if (!key) return false;

  try {
    sessionStorage.removeItem(key);
  } catch (err) { }

  return true;
}

function getDailyHomePlan() {
  if (
    isTutorialActive() ||
    !getProfileApi()
      ?.getActiveProfileId?.()
  ) {
    return null;
  }

  return getOrCreateDailyTodoPreviewPlan();
}

function resetTodayDailyTodoForTesting(
  requestedPlan
) {
  const loaded = loadDailyTodoRuntime();
  const plan = loaded?.plan;

  if (
    !requestedPlan?.id ||
    !plan ||
    plan.id !== requestedPlan.id ||
    !loaded.engine
      ?.resetActivePlanProgress
  ) {
    return false;
  }

  const reset =
    loaded.engine
      .resetActivePlanProgress(
        loaded.state,
        {
          planId: plan.id,
          day:
            loaded.engine.localDayKey()
        }
      );

  if (
    !reset.changed ||
    !saveDailyTodoRuntime(
      loaded.progress,
      reset.state
    )
  ) {
    return false;
  }

  clearDailyHomeOfferSuppression(plan);
  clearDailyHomeOfferPresentation();
  return true;
}

function saveDailyTodoRuntime(
  progress,
  state
) {
  if (
    !progress ||
    typeof progress !== "object"
  ) {
    return false;
  }

  progress.dailyZooTodo = state;
  return saveProgress(progress) !== false;
}

function loadDailyNewPetMissionRuntime(
  previewScope = ""
) {
  const engine =
    window.BibloZooDailyTodo;
  const ui =
    window.BibloZooDailyTodoUI;

  if (!engine?.normalizeState) {
    return null;
  }

  if (previewScope === "new_pet_test") {
    const state =
      ui?.loadNewPetTestState?.(
        engine
      );

    return state
      ? {
          engine,
          progress: null,
          state,
          previewScope
        }
      : null;
  }

  const loaded = loadDailyTodoRuntime();
  return loaded
    ? {
        ...loaded,
        previewScope: ""
      }
    : null;
}

function saveDailyNewPetMissionRuntime(
  runtime,
  state
) {
  if (
    runtime?.previewScope ===
      "new_pet_test"
  ) {
    return window.BibloZooDailyTodoUI
      ?.saveNewPetTestState?.(state) ===
      true;
  }

  return !!runtime?.progress &&
    saveDailyTodoRuntime(
      runtime.progress,
      state
    );
}

function getDailyNewPetMissionContext() {
  const context =
    State.dailyNewPetMissionContext;

  if (
    !context ||
    typeof context !== "object" ||
    Array.isArray(context)
  ) {
    return null;
  }

  return context;
}

function returnFromDailyNewPetLearn() {
  const context =
    getDailyNewPetMissionContext();
  const previewScope =
    context?.previewScope ===
      "new_pet_test"
      ? "new_pet_test"
      : "actual";

  State.dailyNewPetMissionContext = null;
  returnToDailyTodoWithTransition(
    previewScope
  );
  return true;
}

async function startDailyNewPetLearn(
  requestedPlan,
  {
    previewScope = "",
    openAtFinalAction = false
  } = {}
) {
  const runtime =
    loadDailyNewPetMissionRuntime(
      previewScope
    );
  const profileId =
    getProfileApi()
      ?.getActiveProfileId?.() || "";

  if (!runtime || !profileId) {
    return false;
  }

  const { engine, state } = runtime;
  const plan = state.activePlan;
  const taskId =
    engine.TASK_IDS?.LEARN ||
    "learn";
  const task = plan?.tasks?.[taskId];
  const openStatus =
    engine.TASK_STATUSES?.OPEN ||
    "open";
  const runningStatus =
    engine.TASK_STATUSES?.RUNNING ||
    "running";
  const isMission =
    plan?.kind ===
    (engine.PLAN_KINDS?.NEW_PET ||
      "new_pet");

  if (
    !isMission ||
    plan.id !== requestedPlan?.id ||
    plan.profileId !== profileId ||
    ![openStatus, runningStatus]
      .includes(task?.status)
  ) {
    return false;
  }

  const safePreviewScope =
    previewScope === "new_pet_test"
      ? "new_pet_test"
      : "";

  if (!plan.verseId) {
    State.dailyNewPetMissionContext = {
      source: "daily_new_pet",
      profileId,
      planId: plan.id,
      planDay: plan.day,
      taskId,
      launchToken: "",
      verseId: "",
      previewScope: safePreviewScope,
      awaitingVerse: true
    };
    go(Screen.NEW_VERSE_PICKER);
    return true;
  }

  const started = engine.beginTask(
    state,
    {
      planId: plan.id,
      taskId,
      preserveAcrossDay: true,
      now: new Date()
    }
  );

  if (!started.launchToken) {
    return false;
  }

  if (
    started.changed &&
    !saveDailyNewPetMissionRuntime(
      runtime,
      started.state
    )
  ) {
    return false;
  }

  State.dailyNewPetMissionContext = {
    source: "daily_new_pet",
    profileId,
    planId: plan.id,
    planDay: plan.day,
    taskId,
    launchToken:
      started.launchToken,
    verseId: plan.verseId,
    previewScope: safePreviewScope,
    awaitingVerse: false
  };

  const alreadyLearned =
    getVerseProgress(
      plan.verseId
    )?.learnCompleted === true;

  return startLearningNewVerse(
    plan.verseId,
    {
      resumeAtFinalAction:
        openAtFinalAction ||
        alreadyLearned
    }
  );
}

async function selectDailyNewPetMissionVerse(
  verseId
) {
  const context =
    getDailyNewPetMissionContext();
  const safeVerseId = String(
    verseId || ""
  ).trim();

  if (
    context?.source !== "daily_new_pet" ||
    !context.awaitingVerse ||
    !safeVerseId ||
    getVerseProgress(safeVerseId)
      ?.learnCompleted === true
  ) {
    return false;
  }

  const runtime =
    loadDailyNewPetMissionRuntime(
      context.previewScope
    );
  const selected = runtime?.engine
    ?.selectNewPetMissionVerse?.(
      runtime.state,
      {
        planId: context.planId,
        verseId: safeVerseId
      }
    );

  if (
    !selected?.changed ||
    !saveDailyNewPetMissionRuntime(
      runtime,
      selected.state
    )
  ) {
    return false;
  }

  return startDailyNewPetLearn(
    selected.state.activePlan,
    {
      previewScope:
        context.previewScope
    }
  );
}

// The game earns the pet; opening its package only completes the mission.
// Test previews use separate storage and cannot award a real pet.
function openDailyNewPetPackage(requestedPlan, previewScope = "") {
  const scope = previewScope === "new_pet_test" ? "new_pet_test" : "";
  const runtime = loadDailyNewPetMissionRuntime(scope);
  const plan = runtime?.state?.activePlan;
  const profileId = getProfileApi()?.getActiveProfileId?.() || "";
  const engine = runtime?.engine;
  const complete = engine?.TASK_STATUSES?.COMPLETE || "complete";

  if (
    !profileId || !plan ||
    plan.kind !== (engine?.PLAN_KINDS?.NEW_PET || "new_pet") ||
    plan.id !== requestedPlan?.id ||
    plan.profileId !== profileId ||
    !plan.verseId ||
    plan.tasks?.[engine.TASK_IDS?.LEARN || "learn"]?.status !== complete ||
    plan.tasks?.[engine.TASK_IDS?.ACTIVITY || "activity"]?.status !== complete ||
    plan.tasks?.[engine.TASK_IDS?.PACKAGE || "package"]?.status !==
      (engine.TASK_STATUSES?.OPEN || "open") ||
    (!scope && !isBibloPetUnlocked(getVerseProgress(plan.verseId)))
  ) {
    return false;
  }

  State.dailyNewPetUnlockContext = {
    profileId,
    planId: plan.id,
    verseId: plan.verseId,
    previewScope: scope
  };
  State.pendingPetUnlockVerseId = plan.verseId;
  go(Screen.PET_UNLOCK);
  return true;
}

function completeDailyNewPetPackage() {
  const context = State.dailyNewPetUnlockContext;
  const scope = context?.previewScope === "new_pet_test" ? "new_pet_test" : "";
  const runtime = loadDailyNewPetMissionRuntime(scope);
  const profileId = getProfileApi()?.getActiveProfileId?.() || "";
  const plan = runtime?.state?.activePlan;

  if (
    !context || !runtime?.engine?.openNewPetPackage ||
    !profileId || context.profileId !== profileId ||
    plan?.profileId !== profileId ||
    plan.id !== context.planId ||
    plan.verseId !== context.verseId ||
    State.pendingPetUnlockVerseId !== context.verseId ||
    (!scope && !isBibloPetUnlocked(getVerseProgress(context.verseId)))
  ) {
    return false;
  }

  const opened = runtime.engine.openNewPetPackage(runtime.state, {
    planId: context.planId,
    verseId: context.verseId,
    now: new Date()
  });
  return opened.changed &&
    saveDailyNewPetMissionRuntime(runtime, opened.state);
}

function completeDailyNewPetLearn() {
  const context =
    getDailyNewPetMissionContext();

  if (
    context?.source !== "daily_new_pet" ||
    context.awaitingVerse ||
    !context.verseId ||
    !context.launchToken
  ) {
    return false;
  }

  const runtime =
    loadDailyNewPetMissionRuntime(
      context.previewScope
    );
  const profileId =
    getProfileApi()
      ?.getActiveProfileId?.() || "";
  const plan = runtime?.state
    ?.activePlan;
  const task = plan?.tasks
    ?.[context.taskId];
  const runningStatus =
    runtime?.engine?.TASK_STATUSES
      ?.RUNNING || "running";

  if (
    !runtime ||
    !profileId ||
    context.profileId !== profileId ||
    plan?.id !== context.planId ||
    plan?.verseId !== context.verseId ||
    task?.status !== runningStatus ||
    task.launchToken !==
      context.launchToken ||
    getVerseProgress(context.verseId)
      ?.learnCompleted !== true
  ) {
    return false;
  }

  const pendingData =
    window.BibloZooDailyTodoUI
      ?.createPendingCompletionData?.({
        planId: plan.id,
        taskId: context.taskId,
        source: "new_pet_learn",
        thankYouKey: "learn",
        extra: {
          verseId: context.verseId
        }
      });
  const pending =
    runtime.engine.setPendingCompletion(
      runtime.state,
      {
        planId: plan.id,
        taskId: context.taskId,
        launchToken:
          context.launchToken,
        pendingData,
        now: new Date()
      }
    );

  if (
    !pending.changed ||
    !saveDailyNewPetMissionRuntime(
      runtime,
      pending.state
    )
  ) {
    return false;
  }

  State.dailyNewPetMissionContext = null;
  returnToDailyTodoWithTransition(
    context.previewScope ===
      "new_pet_test"
      ? "new_pet_test"
      : "actual"
  );
  return true;
}

function returnToDailyTodoWithTransition(
  previewMode = "actual"
) {
  setDailyTodoPreviewMode(
    previewMode
  );
  transitionToAppScreen(
    Screen.TODO_DEV
  );
}

function startDailyTodoFlashcard(
  requestedPlan
) {
  const flashcards =
    window.BibloZooFlashcards;
  const loaded =
    loadDailyTodoRuntime();
  const profileId =
    getProfileApi()
      ?.getActiveProfileId?.() || "";

  if (
    !flashcards?.startForVerse ||
    !loaded ||
    !profileId
  ) {
    return false;
  }

  const { engine, progress, state } =
    loaded;
  const plan = state.activePlan;
  const taskId =
    engine.TASK_IDS?.REVIEW ||
    "review";
  const task = plan?.tasks?.[taskId];
  const openStatus =
    engine.TASK_STATUSES?.OPEN ||
    "open";
  const runningStatus =
    engine.TASK_STATUSES?.RUNNING ||
    "running";
  const verseId =
    String(plan?.verseId || "").trim();

  if (
    !plan ||
    plan.id !== requestedPlan?.id ||
    plan.profileId !== profileId ||
    !verseId ||
    ![openStatus, runningStatus]
      .includes(task?.status)
  ) {
    return false;
  }

  const isEligible =
    flashcards.getEligibleVerses?.()
      ?.some?.(
        (item) => item?.id === verseId
      ) === true;

  if (!isEligible) {
    return false;
  }

  const started =
    engine.beginTask(
      state,
      {
        planId: plan.id,
        taskId,
        now: new Date()
      }
    );

  if (!started.launchToken) {
    return false;
  }

  const context = {
    source: "daily_todo",
    profileId,
    planId: plan.id,
    planDay: plan.day,
    taskId,
    launchToken:
      started.launchToken,
    verseId
  };

  if (
    !flashcards.startForVerse(
      verseId,
      context
    )
  ) {
    return false;
  }

  if (
    started.changed &&
    !saveDailyTodoRuntime(
      progress,
      started.state
    )
  ) {
    flashcards.stopSession?.();
    return false;
  }

  setDailyTodoActualPreviewMode();
  transitionToAppScreen(
    Screen.FLASHCARDS
  );
  return true;
}

function completeDailyTodoFlashcard({
  context = null,
  verseId = "",
  difficulty = "",
  grade = ""
} = {}) {
  if (
    context?.source !== "daily_todo"
  ) {
    return false;
  }

  const loaded =
    loadDailyTodoRuntime();
  const profileId =
    getProfileApi()
      ?.getActiveProfileId?.() || "";

  if (!loaded || !profileId) {
    return false;
  }

  const { engine, progress, state } =
    loaded;
  const plan = state.activePlan;
  const taskId =
    engine.TASK_IDS?.REVIEW ||
    "review";
  const task = plan?.tasks?.[taskId];
  const runningStatus =
    engine.TASK_STATUSES?.RUNNING ||
    "running";
  const pendingStatus =
    engine.TASK_STATUSES?.PENDING ||
    "pending";
  const safeVerseId =
    String(verseId || "").trim();
  const launchToken =
    String(
      context.launchToken || ""
    ).trim();
  const contextTaskId =
    engine.resolveTaskId?.(
      plan,
      context.taskId
    ) || String(context.taskId || "");

  if (
    !plan ||
    context.profileId !== profileId ||
    context.planId !== plan.id ||
    context.planDay !== plan.day ||
    contextTaskId !== taskId ||
    context.verseId !== plan.verseId ||
    safeVerseId !== plan.verseId ||
    !launchToken ||
    task?.launchToken !==
      launchToken
  ) {
    return false;
  }

  if (
    task.status === pendingStatus
  ) {
    returnToDailyTodoWithTransition(
      previewScope || "actual"
    );
    return true;
  }

  if (
    task.status !== runningStatus
  ) {
    return false;
  }

  const pendingData =
    window.BibloZooDailyTodoUI
      ?.createPendingCompletionData?.({
        planId: plan.id,
        taskId,
        source: "flashcard",
        thankYouKey: "flashcard",
        extra: {
          verseId: safeVerseId,
          difficulty:
            String(difficulty || ""),
          grade: String(grade || "")
        }
      }) || {
        version: 1,
        planId: plan.id,
        taskId,
        source: "flashcard",
        thankYouKey: "flashcard",
        verseId: safeVerseId,
        difficulty:
          String(difficulty || ""),
        grade: String(grade || "")
      };

  const pending =
    engine.setPendingCompletion(
      state,
      {
        planId: plan.id,
        taskId,
        launchToken,
        pendingData,
        now: new Date()
      }
    );

  if (
    !pending.changed ||
    !saveDailyTodoRuntime(
      progress,
      pending.state
    )
  ) {
    return false;
  }

  returnToDailyTodoWithTransition();
  return true;
}

// Flashcards launched from post-Daily Zoo To-Do care tasks award the
// same per-profile, once-per-pet/action/day credit as external activities.
function completeZooTodoFlashcard({ context = null, verseId = "", grade = "" } = {}) {
  if (context?.source !== "zoo_todo" ||
      !["feed_pet", "wake_pet"].includes(context.type) ||
      context.verseId !== verseId ||
      !grade ||
      context.profileId !== getProfileApi()?.getActiveProfileId?.()) {
    return false;
  }

  const loaded = loadDailyTodoRuntime();
  if (!loaded?.engine?.creditExtraZooTodoTask || !loaded.progress) return false;

  const award = loaded.engine.creditExtraZooTodoTask(loaded.state, {
    type: context.type,
    verseId
  });
  // A duplicate can still finish its activity, but never award another task.
  if (award.changed && !saveDailyTodoRuntime(loaded.progress, award.state)) {
    return false;
  }
  return { handled: true, credited: award.changed };
}

function completeFlashcardContext(result = {}) {
  if (result.context?.source === "daily_todo") {
    return completeDailyTodoFlashcard(result);
  }
  return completeZooTodoFlashcard(result);
}

function exitDailyTodoFlashcard(
  context = null
) {
  if (
    context?.source !== "daily_todo"
  ) {
    return false;
  }

  returnToDailyTodoWithTransition();
  return true;
}

function loadDailyTodoReadRuntime(
  previewScope = ""
) {
  const engine =
    window.BibloZooDailyTodo;
  const ui =
    window.BibloZooDailyTodoUI;

  if (!engine?.normalizeState) {
    return null;
  }

  if (previewScope === "read_test") {
    const state =
      ui?.loadReadTestState?.(
        engine
      );

    return state
      ? {
          engine,
          progress: null,
          state,
          previewScope
        }
      : null;
  }

  const loaded = loadDailyTodoRuntime();

  return loaded
    ? {
        ...loaded,
        previewScope: ""
      }
    : null;
}

function saveDailyTodoReadRuntime(
  runtime,
  state
) {
  if (
    runtime?.previewScope ===
    "read_test"
  ) {
    return window.BibloZooDailyTodoUI
      ?.saveReadTestState?.(state) ===
      true;
  }

  return !!runtime?.progress &&
    saveDailyTodoRuntime(
      runtime.progress,
      state
    );
}

function startDailyTodoRead(
  requestedPlan,
  {
    previewScope = "",
    readTestMode = "normal"
  } = {}
) {
  const readModule =
    window.BibloZooReadMyVerse;
  const runtime =
    loadDailyTodoReadRuntime(
      previewScope
    );
  const profileId =
    getProfileApi()
      ?.getActiveProfileId?.() || "";

  if (
    !readModule?.startForVerse ||
    !runtime ||
    !profileId
  ) {
    return false;
  }

  const { engine, state } = runtime;
  const plan = state.activePlan;
  const taskId =
    engine.TASK_IDS?.REVIEW ||
    "review";
  const task = plan?.tasks?.[taskId];
  const openStatus =
    engine.TASK_STATUSES?.OPEN ||
    "open";
  const runningStatus =
    engine.TASK_STATUSES?.RUNNING ||
    "running";
  const verseId = String(
    plan?.verseId || ""
  ).trim();
  const activityId = String(
    plan?.reviewAssignment
      ?.activityId || ""
  ).trim();

  if (
    !plan ||
    plan.id !== requestedPlan?.id ||
    plan.profileId !== profileId ||
    plan.reviewAssignment?.kind !==
      (engine.REVIEW_KINDS?.READ ||
        "read") ||
    !readModule?.READ_ACTIVITY_MANIFEST?.[
      activityId
    ]?.enabled ||
    !verseId ||
    ![openStatus, runningStatus]
      .includes(task?.status)
  ) {
    return false;
  }

  const started = engine.beginTask(
    state,
    {
      planId: plan.id,
      taskId,
      now: new Date()
    }
  );

  if (!started.launchToken) {
    return false;
  }

  const context = {
    source: "daily_todo",
    profileId,
    planId: plan.id,
    planDay: plan.day,
    taskId,
    launchToken:
      started.launchToken,
    verseId,
    readActivityId: activityId,
    previewScope:
      previewScope === "read_test"
        ? "read_test"
        : "",
    readTestMode:
      previewScope === "read_test"
        ? readTestMode
        : "normal"
  };

  if (
    !readModule.startForVerse(
      verseId,
      activityId,
      context
    )
  ) {
    return false;
  }

  if (
    started.changed &&
    !saveDailyTodoReadRuntime(
      runtime,
      started.state
    )
  ) {
    readModule.stopSession?.();
    return false;
  }

  setDailyTodoPreviewMode(
    previewScope || "actual"
  );
  transitionToAppScreen(
    Screen.READ_MY_VERSE
  );
  return true;
}

function completeDailyTodoRead({
  context = null,
  verseId = "",
  readActivityId = ""
} = {}) {
  if (
    context?.source !== "daily_todo"
  ) {
    return false;
  }

  const previewScope =
    context.previewScope === "read_test"
      ? "read_test"
      : "";
  const runtime =
    loadDailyTodoReadRuntime(
      previewScope
    );
  const profileId =
    getProfileApi()
      ?.getActiveProfileId?.() || "";

  if (!runtime || !profileId) {
    return false;
  }

  const { engine, state } = runtime;
  const plan = state.activePlan;
  const taskId =
    engine.TASK_IDS?.REVIEW ||
    "review";
  const task = plan?.tasks?.[taskId];
  const runningStatus =
    engine.TASK_STATUSES?.RUNNING ||
    "running";
  const pendingStatus =
    engine.TASK_STATUSES?.PENDING ||
    "pending";
  const safeVerseId = String(
    verseId || ""
  ).trim();
  const safeActivityId = String(
    readActivityId || ""
  ).trim();
  const launchToken = String(
    context.launchToken || ""
  ).trim();

  if (
    !plan ||
    context.profileId !== profileId ||
    context.planId !== plan.id ||
    context.planDay !== plan.day ||
    context.taskId !== taskId ||
    context.verseId !== plan.verseId ||
    safeVerseId !== plan.verseId ||
    context.readActivityId !==
      safeActivityId ||
    safeActivityId !==
      plan.reviewAssignment
        ?.activityId ||
    plan.reviewAssignment?.kind !==
      (engine.REVIEW_KINDS?.READ ||
        "read") ||
    !launchToken ||
    task?.launchToken !== launchToken
  ) {
    return false;
  }

  if (task.status === pendingStatus) {
    returnToDailyTodoWithTransition(
      previewScope || "actual"
    );
    return true;
  }

  if (task.status !== runningStatus) {
    return false;
  }

  const pendingData =
    window.BibloZooDailyTodoUI
      ?.createPendingCompletionData?.({
        planId: plan.id,
        taskId,
        source: "read",
        thankYouKey: "read",
        extra: {
          verseId: safeVerseId,
          readActivityId:
            safeActivityId
        }
      }) || {
        version: 1,
        planId: plan.id,
        taskId,
        source: "read",
        thankYouKey: "read",
        verseId: safeVerseId,
        readActivityId:
          safeActivityId
      };
  const pending =
    engine.setPendingCompletion(
      state,
      {
        planId: plan.id,
        taskId,
        launchToken,
        pendingData,
        now: new Date()
      }
    );

  if (
    !pending.changed ||
    !saveDailyTodoReadRuntime(
      runtime,
      pending.state
    )
  ) {
    return false;
  }

  returnToDailyTodoWithTransition(
    previewScope || "actual"
  );
  return true;
}

function exitDailyTodoRead(
  context = null
) {
  if (
    context?.source !== "daily_todo"
  ) {
    return false;
  }

  returnToDailyTodoWithTransition(
    context.previewScope ===
      "read_test"
      ? "read_test"
      : "actual"
  );
  return true;
}


// Free-play Listen Activities never enter or modify a Daily Zoo To-Do task.
function isLearnListenReadContext(context, verseId = "", activityId = "") {
  const profileId = getProfileApi()?.getActiveProfileId?.() || "";
  return !!(
    context?.source === "learn_listen_activities" &&
    profileId &&
    context.profileId === profileId &&
    context.verseId === VERSE_ID &&
    context.readActivityId &&
    window.BibloZooReadMyVerse?.READ_ACTIVITY_MANIFEST?.[context.readActivityId]?.enabled &&
    (!verseId || verseId === context.verseId) &&
    (!activityId || activityId === context.readActivityId) &&
    !context.planId &&
    !context.planDay &&
    !context.taskId &&
    !context.launchToken &&
    !context.previewScope &&
    context.readTestMode === "normal"
  );
}

function completeReadMyVerseContext({ context = null, verseId = "", readActivityId = "" } = {}) {
  if (context?.source === "learn_listen_activities") {
    if (!isLearnListenReadContext(context, verseId, readActivityId)) return false;
    return transitionToAppScreen(Screen.LISTEN_ACTIVITIES);
  }
  return completeDailyTodoRead({ context, verseId, readActivityId });
}

function exitReadMyVerseContext(context = null) {
  if (context?.source === "learn_listen_activities") {
    if (!isLearnListenReadContext(context)) return false;
    return transitionToAppScreen(Screen.LISTEN_ACTIVITIES);
  }
  return exitDailyTodoRead(context);
}

function loadDailyTodoQuestionsRuntime(
  previewScope = ""
) {
  const engine =
    window.BibloZooDailyTodo;
  const ui =
    window.BibloZooDailyTodoUI;

  if (!engine?.normalizeState) {
    return null;
  }

  if (previewScope === "questions_test") {
    const state =
      ui?.loadQuestionsTestState?.(
        engine
      );

    return state
      ? {
          engine,
          progress: null,
          state,
          previewScope
        }
      : null;
  }

  const loaded = loadDailyTodoRuntime();
  return loaded
    ? {
        ...loaded,
        previewScope: ""
      }
    : null;
}

function saveDailyTodoQuestionsRuntime(
  runtime,
  state
) {
  if (
    runtime?.previewScope ===
      "questions_test"
  ) {
    return window.BibloZooDailyTodoUI
      ?.saveQuestionsTestState?.(state) ===
      true;
  }

  return !!runtime?.progress &&
    saveDailyTodoRuntime(
      runtime.progress,
      state
    );
}

function startDailyTodoQuestions(
  requestedPlan,
  {
    previewScope = "",
    sessionOptions = null
  } = {}
) {
  const questions =
    window.BibloZooDailyQuestions;
  const sessionPlanner =
    window.BibloZooDailyQuestionSessions;
  const runtime =
    loadDailyTodoQuestionsRuntime(
      previewScope
    );
  const profileId =
    getProfileApi()
      ?.getActiveProfileId?.() || "";

  if (
    !questions?.startForVerse ||
    !sessionPlanner?.createSessionPlan ||
    !runtime ||
    !profileId
  ) {
    return false;
  }

  const { engine, state } = runtime;
  const plan = state.activePlan;
  const taskId =
    engine.TASK_IDS?.QUESTIONS ||
    "questions";
  const task = plan?.tasks?.[taskId];
  const openStatus =
    engine.TASK_STATUSES?.OPEN ||
    "open";
  const runningStatus =
    engine.TASK_STATUSES?.RUNNING ||
    "running";
  const verseId =
    String(plan?.verseId || "").trim();
  const verse = VERSE_LIST.find(
    (entry) => entry?.id === verseId
  );

  if (
    !plan ||
    plan.id !== requestedPlan?.id ||
    plan.profileId !== profileId ||
    !verse ||
    !verseId ||
    ![openStatus, runningStatus]
      .includes(task?.status)
  ) {
    return false;
  }

  const started =
    engine.beginTask(
      state,
      {
        planId: plan.id,
        taskId,
        now: new Date()
      }
    );

  if (!started.launchToken) {
    return false;
  }

  const startedPlan =
    started.state.activePlan;
  let questionSession =
    sessionPlanner.normalizeSessionPlan?.(
      startedPlan.questionSession,
      verseId
    );
  let sessionCreated = false;

  if (!questionSession) {
    const history =
      engine.getVerseHistory?.(
        started.state,
        verseId
      ) || {};
    const safeOptions =
      previewScope === "questions_test" &&
      sessionOptions &&
      typeof sessionOptions === "object"
        ? sessionOptions
        : {};

    questionSession =
      sessionPlanner.createSessionPlan({
        verse,
        verses: VERSE_LIST,
        confirmedSessions:
          Number.isFinite(
            Number(
              safeOptions.confirmedSessions
            )
          )
            ? Number(
                safeOptions.confirmedSessions
              )
            : history.questionsCompleted || 0,
        recentTypes:
          history.recentGeneratedQuestionTypes || [],
        seed:
          String(
            safeOptions.seed ||
            `${startedPlan.id}:questions`
          ),
        forcedGeneratedTypes:
          safeOptions.forcedGeneratedTypes || [],
        initialStarPegCount:
          safeOptions.initialStarPegCount || 0
      });

    if (!questionSession) {
      return false;
    }

    startedPlan.questionSession =
      questionSession;
    sessionCreated = true;
  }

  const context = {
    source: "daily_todo",
    profileId,
    planId: plan.id,
    planDay: plan.day,
    taskId,
    launchToken:
      started.launchToken,
    verseId,
    questionSession,
    previewScope:
      previewScope === "questions_test"
        ? "questions_test"
        : ""
  };

  if (
    !questions.startForVerse(
      verseId,
      context
    )
  ) {
    return false;
  }

  if (
    (started.changed || sessionCreated) &&
    !saveDailyTodoQuestionsRuntime(
      runtime,
      started.state
    )
  ) {
    questions.clearOfferState?.();
    return false;
  }

  setDailyTodoPreviewMode(
    previewScope || "actual"
  );
  transitionToAppScreen(
    Screen.DAILY_SESSION
  );
  return true;
}

function completeDailyTodoQuestions({
  context = null,
  verseId = "",
  earnedStarPegCount = 0,
  generatedQuestionTypes = []
} = {}) {
  if (
    context?.source !== "daily_todo"
  ) {
    return false;
  }

  const previewScope =
    context?.previewScope ===
      "questions_test"
      ? "questions_test"
      : "";
  const runtime =
    loadDailyTodoQuestionsRuntime(
      previewScope
    );
  const profileId =
    getProfileApi()
      ?.getActiveProfileId?.() || "";

  if (!runtime || !profileId) {
    return false;
  }

  const { engine, state } = runtime;
  const plan = state.activePlan;
  const taskId =
    engine.TASK_IDS?.QUESTIONS ||
    "questions";
  const task = plan?.tasks?.[taskId];
  const runningStatus =
    engine.TASK_STATUSES?.RUNNING ||
    "running";
  const pendingStatus =
    engine.TASK_STATUSES?.PENDING ||
    "pending";
  const safeVerseId =
    String(verseId || "").trim();
  const launchToken =
    String(
      context.launchToken || ""
    ).trim();

  if (
    !plan ||
    context.profileId !== profileId ||
    context.planId !== plan.id ||
    context.planDay !== plan.day ||
    context.taskId !== taskId ||
    context.verseId !== plan.verseId ||
    safeVerseId !== plan.verseId ||
    !launchToken ||
    task?.launchToken !==
      launchToken
  ) {
    return false;
  }

  if (
    task.status === pendingStatus
  ) {
    returnToDailyTodoWithTransition(
      previewScope || "actual"
    );
    return true;
  }

  if (
    task.status !== runningStatus
  ) {
    return false;
  }

  const safeStarPegCount =
    Math.min(
      2,
      Math.max(
        0,
        Math.floor(
          Number(
            earnedStarPegCount
          ) || 0
        )
      )
    );

  state.activePlan.earnedStarPegCount =
    safeStarPegCount;

  const pendingData =
    window.BibloZooDailyTodoUI
      ?.createPendingCompletionData?.({
        planId: plan.id,
        taskId,
        source: "questions",
        thankYouKey: "questions",
        extra: {
          verseId: safeVerseId,
          earnedStarPegCount:
            safeStarPegCount,
          generatedQuestionTypes:
            Array.isArray(
              generatedQuestionTypes
            )
              ? generatedQuestionTypes
              : []
        }
      }) || {
        version: 1,
        planId: plan.id,
        taskId,
        source: "questions",
        thankYouKey: "questions",
        verseId: safeVerseId,
        earnedStarPegCount:
          safeStarPegCount,
        generatedQuestionTypes:
          Array.isArray(
            generatedQuestionTypes
          )
            ? generatedQuestionTypes
            : []
      };

  const pending =
    engine.setPendingCompletion(
      state,
      {
        planId: plan.id,
        taskId,
        launchToken,
        pendingData,
        now: new Date()
      }
    );

  if (
    !pending.changed ||
    !saveDailyTodoQuestionsRuntime(
      runtime,
      pending.state
    )
  ) {
    return false;
  }

  returnToDailyTodoWithTransition(
    previewScope || "actual"
  );
  return true;
}

function exitDailyTodoQuestions(
  context = null
) {
  if (
    context?.source !== "daily_todo"
  ) {
    return false;
  }

  returnToDailyTodoWithTransition(
    context.previewScope ===
      "questions_test"
      ? "questions_test"
      : "actual"
  );
  return true;
}

function showNewDailyTodoDayMessage() {
  showDialog({
    title: "A New Day at the Zoo!",
    body:
      "Yesterday's Daily Tasks have ended. Complete today's fresh three tasks to earn today's snack.",
    actions: [
      dlgBtn("OK", { onClick: closeDialog })
    ]
  });
}

function getReadyDailySnackRuntime(
  requestedPlan = null,
  now = new Date()
) {
  const loaded =
    loadDailyTodoRuntime();
  const profileId =
    getProfileApi()
      ?.getActiveProfileId?.() || "";

  if (!loaded || !profileId) {
    return null;
  }

  const { engine, progress, state } =
    loaded;
  const plan = state.activePlan;
  const completeStatus =
    engine.TASK_STATUSES?.COMPLETE ||
    "complete";
  const taskIds =
    engine.getRequiredTaskIds?.(plan) ||
    plan?.requiredTaskIds ||
    [];

  if (
    !plan ||
    plan.kind !==
      (engine.PLAN_KINDS?.CARE ||
        "care") ||
    plan.id !== requestedPlan?.id ||
    plan.profileId !== profileId ||
    plan.day !== engine.localDayKey?.(now) ||
    plan.educationalCompletedAt <= 0 ||
    !taskIds.length ||
    !taskIds.every((taskId) =>
      plan.tasks?.[taskId]?.status ===
        completeStatus
    ) ||
    plan.snack?.unlocked !== true ||
    plan.snack?.claimed === true
  ) {
    return null;
  }

  return {
    engine,
    progress,
    state,
    plan,
    profileId
  };
}

async function requestDailySnackTiltPermission() {
  const OrientationEvent =
    window.DeviceOrientationEvent;

  if (!OrientationEvent) {
    return false;
  }

  if (
    typeof OrientationEvent
      .requestPermission === "function"
  ) {
    try {
      return await OrientationEvent
        .requestPermission() === "granted";
    } catch (err) {
      console.warn(
        "Daily snack motion permission was unavailable",
        err
      );
      return false;
    }
  }

  return true;
}

async function startDailyTodoSnack(
  requestedPlan
) {
  const initial =
    getReadyDailySnackRuntime(
      requestedPlan
    );
  const feedGame =
    window.BibloZooDailyFeedGame;

  if (!initial || !feedGame?.render || !feedGame?.start) {
    return false;
  }

  feedGame.prepareAudio?.();
  // Motion permission is requested by the child's Tilt choice inside the
  // Feeding intro, not before the control-selection popup appears.
  const rewardTiltEnabled =
    typeof window.DeviceOrientationEvent !== "undefined";
  const ready =
    getReadyDailySnackRuntime(
      requestedPlan
    );

  if (!ready) {
    return false;
  }

  const profile =
    getProfileApi()
      ?.getActiveProfile?.();

  const selectedFeedMode =
    ENABLE_DAILY_FEEDING_VARIETY &&
    ready.engine.DAILY_FEED_MODES?.includes(ready.plan.feedMode)
      ? ready.plan.feedMode
      : "classic";

  State.dailySnackSession = {
    dailyTodoSnack: true,
    feedMode: selectedFeedMode,
    profileId: ready.profileId,
    planId: ready.plan.id,
    planDay: ready.plan.day,
    verseId: ready.plan.verseId,
    petName:
      getBibloPetDisplayNameForVerseId(
        ready.plan.verseId
      ),
    zookeeperName:
      String(profile?.name || "Zookeeper")
        .trim() || "Zookeeper",
    earnedStarPegCount:
      Math.min(
        2,
        Math.max(
          0,
          Number(
            ready.plan.earnedStarPegCount
          ) || 0
        )
      ),
    rewardTiltEnabled,
    rewardScore: 0,
    rewardCaught: 0,
    rewardSnacksCaught: 0,
    rewardComplete: false,
    rewardClaimed: false
  };

  go(Screen.DAILY_SNACK);
  return true;
}

function claimDailyTodoSnack(
  session,
  result = {}
) {
  if (
    session?.dailyTodoPreview === true &&
    session === State.dailySnackSession
  ) {
    session.rewardScore =
      Math.max(
        0,
        Number(result.score) ||
        Number(session.rewardScore) ||
        0
      );
    session.rewardCaught =
      Math.max(
        0,
        Number(result.caughtCount) ||
        Number(session.rewardCaught) ||
        0
      );
    // Preview results may display snacks, but cannot persist achievements.
    session.rewardSnacksCaught = session.feedMode === "melody"
      ? Math.max(0, Number(result.snacksCaught) || 0)
      : Math.max(0, Number(result.caughtCount) || 0);
    session.rewardComplete = true;
    session.rewardClaimed = true;
    return true;
  }

  if (
    !session ||
    session !== State.dailySnackSession ||
    session.rewardClaimed
  ) {
    return false;
  }

  const loaded =
    loadDailyTodoRuntime();
  const profileId =
    getProfileApi()
      ?.getActiveProfileId?.() || "";
  const plan = loaded?.state?.activePlan;

  if (
    !loaded ||
    !profileId ||
    session.profileId !== profileId ||
    session.planId !== plan?.id ||
    session.planDay !== plan?.day ||
    session.verseId !== plan?.verseId
  ) {
    return false;
  }

  const claimed =
    loaded.engine.markSnackClaimed(
      loaded.state,
      {
        planId: session.planId,
        now: new Date(),
        // Melody's many playable music notes are NOT all food; only its
        // seven colored BibloSnacks count. Other modes catch food directly.
        snacksCaught: session.feedMode === "melody"
          ? Math.max(0, Number(result.snacksCaught) || 0)
          : Math.max(0, Number(result.caughtCount) || 0),
        // The emergency Classic-only switch must not consume
        // a rotation turn, even when Classic was already assigned.
        feedMode: ENABLE_DAILY_FEEDING_VARIETY
          ? session.feedMode
          : ""
      }
    );

  if (
    !claimed.changed ||
    !saveDailyTodoRuntime(
      loaded.progress,
      claimed.state
    )
  ) {
    return false;
  }

  session.rewardScore =
    Math.max(
      0,
      Number(result.score) || 0
    );
  session.rewardCaught =
    Math.max(
      0,
      Number(result.caughtCount) || 0
    );
  session.rewardSnacksCaught = session.feedMode === "melody"
    ? Math.max(0, Number(result.snacksCaught) || 0)
    : session.rewardCaught;
  session.rewardComplete = true;
  session.rewardClaimed = true;
  return true;
}

function markLearnCompleted(verseId) {
  if (!verseId) return;
  const progress = loadProgress();
  if (!progress.verses[verseId]) {
    progress.verses[verseId] = { learnCompleted: false, games: {} };
  }
  const verseProgress = progress.verses[verseId];
  const firstCompletion = !verseProgress.learnCompleted;
  const now = Date.now();

  verseProgress.learnCompleted = true;
  verseProgress.lastPracticedAt = now;
  if (!verseProgress.learnedAt) verseProgress.learnedAt = now;

  // A Zoo To-Do learn task is complete only after the actual learning flow
  // finishes, never merely when the verse is selected from the picker.
  if (firstCompletion &&
      State.activeTodo?.type === "learn_new_verse" &&
      State.activeTodo.verseId === verseId) {
    const engine = window.BibloZooDailyTodo;
    if (engine?.creditExtraZooTodoTask) {
      const award = engine.creditExtraZooTodoTask(progress.dailyZooTodo, {
        type: "learn_new_verse", verseId
      });
      if (award.changed) progress.dailyZooTodo = award.state;
    }
  }
  if (State.activeTodo?.type === "learn_new_verse" &&
      State.activeTodo.verseId === verseId) {
    State.activeTodo = null;
  }
  saveProgress(progress);
}

function markStandardGameCompleted(verseId, gameId, mode) {
  if (!verseId || !gameId || !mode) return;

  const progress = loadProgress();

  if (!progress.verses[verseId]) {
    progress.verses[verseId] = {
      learnCompleted: false,
      games: {}
    };
  }

  const verseProgress = progress.verses[verseId];
  const wasUnlocked = isBibloPetUnlocked(verseProgress);

  const tutorialBeforeGame = normalizeTutorialProgress(progress.tutorial, progress);
  const tutorialWasActive = !tutorialBeforeGame.completed;
  const tutorialSelectedVerseId = tutorialBeforeGame.selectedVerseId || "";

  if (!verseProgress.games[gameId]) {
    verseProgress.games[gameId] = {
      easyCompleted: false,
      mediumCompleted: false,
      hardCompleted: false
    };
  }

  const gameProgress = verseProgress.games[gameId];

  if (mode === "easy") {
    gameProgress.easyCompleted = true;
  }

  if (mode === "medium") {
    gameProgress.mediumCompleted = true;
  }

  if (mode === "hard") {
    gameProgress.hardCompleted = true;
  }

  const now = Date.now();
  const currentTimesPlayed = Number(gameProgress.timesPlayed || 0);

  gameProgress.timesPlayed = Number.isFinite(currentTimesPlayed)
    ? currentTimesPlayed + 1
    : 1;

  gameProgress.lastPlayedAt = now;
  verseProgress.lastPracticedAt = now;

  const isUnlockedNow = isBibloPetUnlocked(verseProgress);

  if (!wasUnlocked && isUnlockedNow && !verseProgress.petUnlockShown) {
    verseProgress.petUnlockShown = true;
    State.pendingPetUnlockVerseId = verseId;
  }

  if (
    tutorialWasActive &&
    tutorialSelectedVerseId &&
    verseId === tutorialSelectedVerseId &&
    !wasUnlocked &&
    isUnlockedNow
  ) {
    progress.tutorial = createDefaultTutorialProgress({
      completed: true,
      step: TUTORIAL_STEPS.COMPLETED,
      selectedVerseId: tutorialSelectedVerseId
    });

    State.tutorialPracticeMode = false;
    State.todoTutorialJustFinishedLearn = false;
  }

  saveProgress(progress);

  if (State.pendingPetUnlockVerseId === verseId) {
    setTimeout(() => {
      if (State.pendingPetUnlockVerseId === verseId) {
        go(Screen.PET_UNLOCK);
      }
    }, 300);
  }
}


/* =========================
   Progress Star Helpers
   ========================= */


function getExternalTrackedGameIds() {
  const list = Array.isArray(window.EXTERNAL_VERSE_GAMES) ? window.EXTERNAL_VERSE_GAMES : [];

  return list
    .filter(entry => entry && entry.enabled !== false)
    .map(entry => entry.manifest)
    .filter(manifest => manifest && manifest.progressType === "standard")
    .map(manifest => manifest.id);
}

function getTrackedGameIds() {
  return getExternalTrackedGameIds();
}

// Count stars for a single game
function getGameStars(gameId, gameProgress) {
  if (!gameProgress) return 0;

  // Special case: Traffic Tap uses themes
  if (gameId === "traffic") {
    let stars = 0;
    if (gameProgress.roadCompleted) stars++;
    if (gameProgress.trailCompleted) stars++;
    if (gameProgress.riverCompleted) stars++;
    return stars;
  }

  // Standard games use difficulty levels
  let stars = 0;
  if (gameProgress.easyCompleted) stars++;
  if (gameProgress.mediumCompleted) stars++;
  if (gameProgress.hardCompleted) stars++;
  return stars;
}

// Calculate overall verse stars (0–3)
function getVerseStars(verseProgress) {
  if (!verseProgress || !verseProgress.games) return 0;

  const trackedGameIds = getTrackedGameIds();
  if (!trackedGameIds.length) return 0;

  let totalStars = 0;
  let maxStars = trackedGameIds.length * 3;

  for (const gameId of trackedGameIds) {
    const gameProgress = verseProgress.games[gameId];
    totalStars += getGameStars(gameId, gameProgress);
  }

  const avg = totalStars / maxStars; // 0 → 1
  return Math.round(avg * 3);        // scale to 0 → 3
}

// Convert number → display string
function starsToString(stars) {
  if (stars === 3) return "⭐⭐⭐";
  if (stars === 2) return "⭐⭐☆";
  if (stars === 1) return "⭐☆☆";
  return "☆☆☆";
}

function getStandardGameMedals(gameProgress) {
  const medals = [
    { mode: "easy", earned: !!gameProgress?.easyCompleted },
    { mode: "medium", earned: !!gameProgress?.mediumCompleted },
    { mode: "hard", earned: !!gameProgress?.hardCompleted }
  ];

  return medals.map((medal) => {
    const label = getMedalLabelForMode(medal.mode);

    return `
      <span
        class="detail-medal-slot ${medal.earned ? "earned" : "unearned"}"
        aria-label="${label} medal ${medal.earned ? "earned" : "not earned"}"
        title="${label} medal ${medal.earned ? "earned" : "not earned"}"
      >
        ${medal.earned
          ? medalIconHtml(medal.mode, "detail-medal-img")
          : lockIconHtml("lock-icon-medal-lock")
        }
      </span>
    `;
  }).join("");
}

function getVerseCompletedMedalCount(verseProgress) {
  if (!verseProgress || !verseProgress.games) return 0;

  let total = 0;
  const trackedGameIds = getTrackedGameIds();

  for (const gameId of trackedGameIds) {
    const gp = verseProgress.games[gameId];
    if (!gp) continue;

    if (gameId === "traffic") {
      if (gp.roadCompleted) total++;
      if (gp.trailCompleted) total++;
      if (gp.riverCompleted) total++;
    } else {
      if (gp.easyCompleted) total++;
      if (gp.mediumCompleted) total++;
      if (gp.hardCompleted) total++;
    }
  }

  return total;
}

function canUseCustomPetBackgrounds(verseProgress) {
  return getVerseCompletedMedalCount(verseProgress) >= 5;
}

function getVerseDetailProgressDisplay(gameId, gameProgress) {
  if (gameId === "traffic") {
    return getTrafficThemeSlots(gameProgress);
  }

  return getStandardGameMedals(gameProgress);
}

function getExternalVerseDetailGames() {
  const list = Array.isArray(window.EXTERNAL_VERSE_GAMES) ? window.EXTERNAL_VERSE_GAMES : [];

  return list
    .filter(entry => entry && entry.enabled !== false)
    .map(entry => entry.manifest)
    .filter(manifest => manifest && manifest.progressType === "standard")
    .map(manifest => ({
      id: manifest.id,
      label: manifest.title
    }));
}

function getVerseDetailGames() {
  return getExternalVerseDetailGames();
}

function getStandardModeMedal(mode) {
  if (mode === "easy") return "🥉";
  if (mode === "medium") return "🥈";
  if (mode === "hard") return "🥇";
  return "🏅";
}

function getStandardModeLabel(mode) {
  if (mode === "easy") return "Easy";
  if (mode === "medium") return "Medium";
  if (mode === "hard") return "Hard";
  return "Game";
}

function wasStandardModeAlreadyCompleted(verseId, gameId, mode) {
  if (!verseId || !gameId || !mode) return false;

  const verseProgress = getVerseProgress(verseId);
  const gameProgress = verseProgress.games?.[gameId];

  if (!gameProgress) return false;

  if (mode === "easy") return !!gameProgress.easyCompleted;
  if (mode === "medium") return !!gameProgress.mediumCompleted;
  if (mode === "hard") return !!gameProgress.hardCompleted;

  return false;
}

function getStandardGameRewardTitle(verseId, gameId, mode) {
  const medal = getStandardModeMedal(mode);
  const label = getStandardModeLabel(mode);
  const alreadyEarned = wasStandardModeAlreadyCompleted(verseId, gameId, mode);

  if (alreadyEarned) {
    return `You finished ${label} again!`;
  }

  return `You earned a ${medal}!`;
}


/* =========================
   BibloPet Helpers
   ========================= */

const DISPLAY_NAME_MAX_LENGTH = 16;
const PET_NAME_MAX_LENGTH = DISPLAY_NAME_MAX_LENGTH;

const PET_NAME_BLOCKLIST_URL = "biblopet_name_blocklist.json";

// Small emergency fallback. Keep this empty or add a few private entries if desired.
const PET_NAME_FALLBACK_BLOCKLIST = [
  // "examplebadword"
];

let petNameBlocklist = [...PET_NAME_FALLBACK_BLOCKLIST];
let petNameBlocklistLoadPromise = null;

const PET_RANDOM_NAMES_URL = "pet_random_names.json";

// Emergency fallback in case the JSON file fails to load.
const PET_RANDOM_NAMES_FALLBACK = [
  "Buddy",
  "Sunny",
  "Pip",
  "Mochi",
  "Coco"
];

let petRandomNames = [...PET_RANDOM_NAMES_FALLBACK];
let petRandomNamesLoadPromise = null;

function hasAnyTrackedGameCompletion(verseProgress) {
  if (!verseProgress || !verseProgress.games) return false;

  const trackedGameIds = getTrackedGameIds();
  if (!trackedGameIds.length) return false;

  for (const gameId of trackedGameIds) {
    const gp = verseProgress.games[gameId];
    if (!gp) continue;

    if (gameId === "traffic") {
      if (gp.roadCompleted || gp.trailCompleted || gp.riverCompleted) {
        return true;
      }
    } else {
      if (gp.easyCompleted || gp.mediumCompleted || gp.hardCompleted) {
        return true;
      }
    }
  }

  return false;
}

function isBibloPetUnlocked(verseProgress) {
  if (!verseProgress) return false;
  return !!verseProgress.learnCompleted && hasAnyTrackedGameCompletion(verseProgress);
}

window.BibloZooDailyQuestions
  ?.initialize?.({
    isEnabled: () =>
      FEATURES.DAILY_PET_QUESTIONS === true,

    isDebugEnabled: () =>
      FEATURES.DAILY_PET_QUESTIONS_DEBUG === true,

    isMuted: () => muted,

    isDebugLongPressEnabled: () =>
      FEATURES.DAILY_PET_QUESTIONS_DEBUG_LONG_PRESS === true && allowDevShortcuts(),

    getVerseList: () =>
      VERSE_LIST,
    isMuted: () => muted,
    getExistingAudioContext: () => appAudioUnlocked && !appAudioRecoveryPending
      ? appAudioContext : null,

    getVerseProgress,
    recordFlashcardAttempt,

    isPetUnlocked:
      isBibloPetUnlocked,

    getDailyProgress:
      getDailyQuestionsProgress,

    updateDailyProgress:
      updateDailyQuestionsProgress,

    onContextComplete:
      completeDailyTodoQuestions,

    onContextExit:
      exitDailyTodoQuestions,

    getActiveProfileId: () =>
      getProfileApi()
        ?.getActiveProfileId?.() || "",

    getPetName:
      getBibloPetDisplayNameForVerseId,

    getRandomSnack: () => {
      if (!HUNGRY_FOOD_POOL.length) {
        return "🍎";
      }

      return HUNGRY_FOOD_POOL[
        Math.floor(
          Math.random() *
          HUNGRY_FOOD_POOL.length
        )
      ];
    },

    stopDailyAudio:
      cancelVerseDetailListen,

    titleHomePillHtml,

    profilePictureHtml:
      profilePictureVisualHtml,

    renderApp:
      render,

    isDailySessionActive: () => State.screen === Screen.DAILY_SESSION,

    makeSlide,

    goToDailySession: () =>
      go(Screen.DAILY_SESSION),

    goToTitle: () =>
      go(Screen.TITLE),
    // Only the completed Daily Questions Feeding result uses this fade.
    // Other Daily Questions Back, abort, and audio recovery keep their route.
    goToTitleAfterFeeding: () =>
      !document.hidden && transitionToAppScreen(Screen.TITLE)
  });

function getVerseListItemById(verseId) {
  return VERSE_LIST.find(item => item.id === verseId) || null;
}

function getBibloPetEmojiForListItem(item) {
  return item?.biblopet || "🐾";
}

function getBibloPetEmojiForCurrentVerse() {
  return cfg?.biblopet || "🐾";
}

function getBibloPetEmojiForVerseId(verseId) {
  const item = getVerseListItemById(verseId);
  if (item?.biblopet) return item.biblopet;

  if (cfg?.verseId === verseId && cfg?.biblopet) return cfg.biblopet;

  return "🐾";
}

function getBibloPetDefaultNameForVerseId(verseId) {
  const item = getVerseListItemById(verseId);

  if (item?.biblopetDefaultName) {
    return String(item.biblopetDefaultName).trim();
  }

  if (cfg?.verseId === verseId && cfg?.biblopetDefaultName) {
    return String(cfg.biblopetDefaultName).trim();
  }

  return "BibloPet";
}

function normalizeBibloPetFeetFromBottom(value) {
  const raw = String(value ?? "").trim();

  const match = raw.match(/^(-?\d+(?:\.\d+)?)%$/);
  if (!match) return "0%";

  const num = Number(match[1]);
  if (!Number.isFinite(num)) return "0%";

  const clamped = Math.max(0, Math.min(100, num));
  return `${clamped}%`;
}

function getBibloPetFeetFromBottomForVerseId(verseId) {
  const item = getVerseListItemById(verseId);

  if (item?.biblopetFeetFromBottom) {
    return normalizeBibloPetFeetFromBottom(item.biblopetFeetFromBottom);
  }

  if (cfg?.verseId === verseId && cfg?.biblopetFeetFromBottom) {
    return normalizeBibloPetFeetFromBottom(cfg.biblopetFeetFromBottom);
  }

  return "0%";
}

function getTitleZooPetFeetStyle(pet) {
  const feetFromBottom = normalizeBibloPetFeetFromBottom(
    pet?.feetFromBottom || "0%"
  );

  return [
    `--title-zoo-pet-feet-from-bottom: ${feetFromBottom}`,
    `--title-zoo-pet-ground-shift: calc(-100% + ${feetFromBottom})`
  ].join("; ");
}

function applyTitleZooPetFeetStyle(visitor, pet) {
  if (!visitor || !pet) return;

  const feetFromBottom = normalizeBibloPetFeetFromBottom(
    pet.feetFromBottom || "0%"
  );

  visitor.style.setProperty("--title-zoo-pet-feet-from-bottom", feetFromBottom);
  visitor.style.setProperty("--title-zoo-pet-ground-shift", `calc(-100% + ${feetFromBottom})`);
}

function cleanDisplayName(value, maxLength = DISPLAY_NAME_MAX_LENGTH) {
  const safeMaxLength = Number.isFinite(Number(maxLength))
    ? Math.max(0, Math.floor(Number(maxLength)))
    : DISPLAY_NAME_MAX_LENGTH;

  return String(value ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, safeMaxLength);
}

function normalizeNameForBlocklist(value) {
  return String(value ?? "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]/g, "");
}

function cleanPetName(value) {
  return cleanDisplayName(value, PET_NAME_MAX_LENGTH);
}

function normalizePetNameForBlocklist(value) {
  return normalizeNameForBlocklist(value);
}

function extractBlocklistWordsFromJson(json) {
  if (Array.isArray(json)) {
    return json;
  }

  if (!json || typeof json !== "object") {
    return [];
  }

  const possibleKeys = [
    "words",
    "blocklist",
    "blocked",
    "badWords",
    "profanity",
    "list"
  ];

  for (const key of possibleKeys) {
    if (Array.isArray(json[key])) {
      return json[key];
    }
  }

  return Object.values(json).flatMap((value) => {
    if (Array.isArray(value)) return value;
    if (typeof value === "string") return [value];
    return [];
  });
}

function extractRandomPetNamesFromJson(json) {
  if (Array.isArray(json)) {
    return json;
  }

  if (!json || typeof json !== "object") {
    return [];
  }

  const possibleKeys = [
    "names",
    "petNames",
    "randomNames",
    "list"
  ];

  for (const key of possibleKeys) {
    if (Array.isArray(json[key])) {
      return json[key];
    }
  }

  return Object.values(json).flatMap((value) => {
    if (Array.isArray(value)) return value;
    if (typeof value === "string") return [value];
    return [];
  });
}

async function loadPetRandomNames() {
  if (petRandomNamesLoadPromise) {
    return petRandomNamesLoadPromise;
  }

  petRandomNamesLoadPromise = fetch(PET_RANDOM_NAMES_URL, { cache: "no-store" })
    .then((res) => {
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      return res.json();
    })
    .then((json) => {
      const names = extractRandomPetNamesFromJson(json)
        .map((name) => cleanPetName(name))
        .filter(Boolean)
        .filter((name) => !isPetNameBlocked(name));

      petRandomNames = [...new Set([
        ...names,
        ...PET_RANDOM_NAMES_FALLBACK.map(cleanPetName).filter(Boolean)
      ])];

      return petRandomNames;
    })
    .catch((err) => {
      console.warn("Could not load BibloPet random names", err);

      petRandomNames = PET_RANDOM_NAMES_FALLBACK
        .map(cleanPetName)
        .filter(Boolean);

      return petRandomNames;
    });

  return petRandomNamesLoadPromise;
}

async function loadNameBlocklist() {
  if (petNameBlocklistLoadPromise) {
    return petNameBlocklistLoadPromise;
  }

  petNameBlocklistLoadPromise = fetch(PET_NAME_BLOCKLIST_URL, { cache: "no-store" })
    .then((res) => {
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      return res.json();
    })
    .then((json) => {
      const words = extractBlocklistWordsFromJson(json)
        .map((word) => normalizeNameForBlocklist(word))
        .filter(Boolean);

      petNameBlocklist = [...new Set([
        ...PET_NAME_FALLBACK_BLOCKLIST.map(normalizeNameForBlocklist).filter(Boolean),
        ...words
      ])];

      return petNameBlocklist;
    })
    .catch((err) => {
      console.warn("Could not load display-name blocklist", err);

      petNameBlocklist = PET_NAME_FALLBACK_BLOCKLIST
        .map(normalizeNameForBlocklist)
        .filter(Boolean);

      return petNameBlocklist;
    });

  return petNameBlocklistLoadPromise;
}

function isDisplayNameBlocked(value) {
  const normalized = normalizeNameForBlocklist(value);
  if (!normalized) return false;

  return petNameBlocklist.some((blocked) => {
    const cleanBlocked = normalizeNameForBlocklist(blocked);
    return cleanBlocked && normalized === cleanBlocked;
  });
}

async function loadPetNameBlocklist() {
  return loadNameBlocklist();
}

function isPetNameBlocked(value) {
  return isDisplayNameBlocked(value);
}

window.BibloZooNameValidation = Object.freeze({
  MAX_LENGTH: DISPLAY_NAME_MAX_LENGTH,
  cleanDisplayName,
  normalizeNameForBlocklist,
  loadNameBlocklist,
  isDisplayNameBlocked
});

function getSavedPetNameForVerseId(verseId) {
  const verseProgress = getVerseProgress(verseId);
  const saved = cleanPetName(verseProgress?.petName || "");

  return saved || "";
}

function getBibloPetDisplayNameForVerseId(verseId) {
  return getSavedPetNameForVerseId(verseId) || getBibloPetDefaultNameForVerseId(verseId);
}

function getUnlockedTitleZooPets() {
  if (!Array.isArray(VERSE_LIST)) return [];

  return VERSE_LIST
    .map((item) => {
      const verseId = item?.id || "";
      const verseProgress = getVerseProgress(verseId);
      const unlocked = isBibloPetUnlocked(verseProgress);

      if (!verseId || !unlocked) return null;

      return {
        verseId,
        emoji: getBibloPetEmojiForVerseId(verseId),
        name: getBibloPetDisplayNameForVerseId(verseId),
        feetFromBottom: getBibloPetFeetFromBottomForVerseId(verseId)
      };
    })
    .filter(Boolean);
}

function chooseTitleZooPet({ avoidVerseId = "" } = {}) {
  const unlockedPets = getUnlockedTitleZooPets();

  if (!unlockedPets.length) {
    titleZooPetVerseId = "";
    return null;
  }

  let candidates = unlockedPets;

  if (avoidVerseId && unlockedPets.length > 1) {
    candidates = unlockedPets.filter((pet) => pet.verseId !== avoidVerseId);
  }

  const randomPet = candidates[Math.floor(Math.random() * candidates.length)];
  titleZooPetVerseId = randomPet.verseId;

  return randomPet;
}

function getTitleZooPet() {
  const unlockedPets = getUnlockedTitleZooPets();

  if (!unlockedPets.length) {
    titleZooPetVerseId = "";
    return null;
  }

  const rememberedPet = unlockedPets.find((pet) => pet.verseId === titleZooPetVerseId);
  if (rememberedPet) {
    return rememberedPet;
  }

  return chooseTitleZooPet();
}

function advanceTitleZooPet() {
  return chooseTitleZooPet({
    avoidVerseId: titleZooPetVerseId
  });
}

function bindTitleZooPetRotation(rootEl) {
  const visitor = rootEl?.querySelector?.(".title-zoo-pet-visitor");
  if (!visitor) return;

  let rotationInProgress = false;

  visitor.addEventListener("animationend", async (event) => {
    if (State.screen !== Screen.TITLE) return;

    const isRoamAnimation =
      event.animationName === "titleZooPetRoamFromLeft" ||
      event.animationName === "titleZooPetRoamFromRight";

    if (!isRoamAnimation) return;
    if (rotationInProgress) return;

    rotationInProgress = true;

    const nextPet = advanceTitleZooPet();

    if (!nextPet) {
      rotationInProgress = false;
      return;
    }

    await preloadBibloPetImageForVerseId(nextPet.verseId);

    if (State.screen !== Screen.TITLE) {
      rotationInProgress = false;
      return;
    }

    updateTitleZooPetVisitor(rootEl, nextPet);
    restartTitleZooPetAnimation(rootEl);

    rotationInProgress = false;
  });
}

function hasCustomPetNameForVerseId(verseId) {
  return !!getSavedPetNameForVerseId(verseId);
}

function savePetNameForVerseId(verseId, rawName) {
  if (!verseId) return { ok: false, message: "No verse selected." };

  const cleaned = cleanPetName(rawName);

  if (isPetNameBlocked(cleaned)) {
    return {
      ok: false,
      message: "Please choose a different name."
    };
  }

  updateVerseProgress(verseId, (verseProgress) => {
    if (cleaned) {
      verseProgress.petName = cleaned;
    } else {
      delete verseProgress.petName;
    }
  });

  return { ok: true, name: cleaned };
}

function getRandomPetName() {
  if (!petRandomNames.length) return "Buddy";
  return petRandomNames[Math.floor(Math.random() * petRandomNames.length)];
}

function getBibloPetStatusImageSrcForStatus(status) {
  if (status === "happy") return PET_STATUS_HAPPY_ICON;
  if (status === "hungry") return PET_STATUS_HUNGRY_ICON;
  if (status === "sleeping") return PET_STATUS_ASLEEP_ICON;

  return "";
}

function bibloPetStatusImageHtml(
  statusOrProgress,
  className = "pet-status-img"
) {
  const status =
    typeof statusOrProgress === "string"
      ? statusOrProgress
      : getBibloPetStatus(statusOrProgress);

  const src =
    getBibloPetStatusImageSrcForStatus(
      status
    );

  if (!src) return "";

  return `
    <img
      class="${escapeHtml(className)}"
      src="${escapeHtml(src)}"
      alt=""
      aria-hidden="true"
      draggable="false"
      onerror="this.style.display='none'"
    >
  `;
}

function getBibloPetStatusText(verseProgress) {
  const status = getBibloPetStatus(verseProgress);

  if (status === "locked") {
    return "Practice more to unlock your BibloPet.";
  }

  if (status === "happy") {
    return "Your BibloPet is happy!";
  }

  if (status === "hungry") {
    return "Your BibloPet is getting hungry. Practice this verse to feed it!";
  }

  if (status === "sleeping") {
    return "Your BibloPet is asleep. Practice to wake it up.";
  }

  return "";
}

function getBibloPetStatus(verseProgress) {
  if (!isBibloPetUnlocked(verseProgress)) return "locked";

  const last = verseProgress.lastPracticedAt;
  if (!last) {
    // If unlocked but never practiced timestamped,
    // treat as hungry to encourage first interaction
    return "hungry";
  }

  const now = Date.now();
  const diffDays = (now - last) / (1000 * 60 * 60 * 24);

  if (diffDays < 2) return "happy";
  if (diffDays < 7) return "hungry";
  return "sleeping";
}

function getBibloPetStats() {
  const totalPets =
    Array.isArray(VERSE_LIST)
      ? VERSE_LIST.length
      : 0;

  const trackedGameCount =
    getTrackedGameIds().length;

  const stats = {
    totalPets,
    unlocked: 0,
    medalsEarned: 0,
    medalsPossible:
      totalPets *
      trackedGameCount *
      3,
    happy: 0,
    hungry: 0,
    sleeping: 0
  };

  if (!Array.isArray(VERSE_LIST)) return stats;

  for (const item of VERSE_LIST) {
    const verseProgress =
      getVerseProgress(item.id);

    stats.medalsEarned +=
      getVerseCompletedMedalCount(
        verseProgress
      );

    const unlocked =
      isBibloPetUnlocked(verseProgress);

    if (!unlocked) continue;

    stats.unlocked += 1;

    const status =
      getBibloPetStatus(verseProgress);

    if (status === "happy") stats.happy += 1;
    if (status === "hungry") stats.hungry += 1;
    if (status === "sleeping") stats.sleeping += 1;
  }

  return stats;
}

const HAPPY_PET_ANIMATIONS = [
  { class: "pet-happy-pace", duration: 2400 },
  { class: "pet-happy-flip", duration: 1800 },
  { class: "pet-happy-jump", duration: 2600 },
  { class: "pet-happy-lean", duration: 2000 },
  { class: "pet-happy-zoomies", duration: 2800 },
  { class: "pet-happy-roll-bob", duration: 4800 },
  { class: "pet-happy-hop-combo", duration: 5200 },
  { class: "pet-happy-hop-dance", duration: 18000 }
];

function isVerseMastered(verseProgress) {
  if (!verseProgress || !verseProgress.games) return false;

  const trackedGameIds = getTrackedGameIds();
  if (!trackedGameIds.length) return false;

  for (const gameId of trackedGameIds) {
    const gp = verseProgress.games[gameId];

    if (gameId === "traffic") {
      if (!gp?.roadCompleted || !gp?.trailCompleted || !gp?.riverCompleted) {
        return false;
      }
    } else {
      if (!gp?.easyCompleted || !gp?.mediumCompleted || !gp?.hardCompleted) {
        return false;
      }
    }
  }

  return true;
}

const LEGACY_PET_BACKGROUND_MIGRATIONS = [
  {
    legacyId: "builtin:rainbow",
    replacementId: "image:rainbow"
  },
  {
    legacyId: "builtin:stars",
    replacementId: "image:twilight_stars"
  },
  {
    legacyId: "builtin:clouds",
    replacementId: "image:clouds"
  },
  {
    legacyId: "builtin:space",
    replacementId: "image:twilight_stars"
  },
  {
    legacyId: "builtin:aurora-green",
    replacementId: "image:aurora"
  },
  {
    legacyId: "builtin:aurora-pink",
    replacementId: "image:aurora"
  },
  {
    legacyId: "builtin:aurora-ice",
    replacementId: "image:aurora"
  },
  {
    legacyId: "builtin:checker-classic",
    replacementId: "image:plaid"
  },
  {
    legacyId: "builtin:checker-sunset",
    replacementId: "image:plaid"
  },
  {
    legacyId: "builtin:checker-mint",
    replacementId: "image:plaid"
  },
  {
    legacyId: "builtin:checker-night",
    replacementId: "image:plaid"
  },
  {
    legacyId: "builtin:confetti",
    replacementId: "image:confetti"
  },
  {
    legacyId: "builtin:sunset",
    replacementId: "image:twilight_stars"
  },
  {
    legacyId: "builtin:bubbles",
    replacementId: "image:bubbles"
  },
  {
    legacyId: "builtin:lava",
    replacementId: "image:lava"
  },
  {
    legacyId: "builtin:water",
    replacementId: "image:water"
  },
  {
    legacyId: "builtin:ice",
    replacementId: "image:snow"
  },
  {
    legacyId: "builtin:plain",
    replacementId: "image:stone"
  },
  {
    legacyId: "builtin:desert",
    replacementId: "image:sand"
  },
  {
    legacyId: "builtin:library",
    replacementId: "image:books"
  },
  {
    legacyId: "builtin:denim-blue",
    replacementId: "image:plaid"
  },
  {
    legacyId: "builtin:denim-red",
    replacementId: "image:plaid"
  },
  {
    legacyId: "builtin:denim-green",
    replacementId: "image:plaid"
  },
  {
    legacyId: "builtin:blueprint",
    replacementId: "image:map"
  }
];

let imagePetBackgrounds = [];
let petBackgroundCatalogLoadPromise = null;

function normalizePetBackgroundEntry(value) {
  const item =
    typeof value === "string"
      ? { file: value }
      : value;

  if (
    !item ||
    typeof item !== "object" ||
    Array.isArray(item)
  ) {
    return null;
  }

  const file = String(item.file || "").trim();

  if (!/^[A-Za-z0-9_-]+\.jpg$/i.test(file)) {
    return null;
  }

  const fallbackId =
    file.replace(/\.jpg$/i, "").toLowerCase();

  const idPart =
    String(item.id || fallbackId)
      .trim()
      .toLowerCase();

  if (!/^[a-z0-9_-]+$/.test(idPart)) {
    return null;
  }

  return {
    id: `image:${idPart}`,
    name: String(item.name || idPart).trim(),
    className: "pet-stage-image-bg",
    imageUrl: `${PET_BACKGROUND_DIR}${file}`
  };
}

function getPetBackgroundCatalog() {
  return [...imagePetBackgrounds];
}

async function loadPetBackgroundCatalog() {
  if (petBackgroundCatalogLoadPromise) {
    return petBackgroundCatalogLoadPromise;
  }

  petBackgroundCatalogLoadPromise = fetch(
    PET_BACKGROUND_MANIFEST_URL,
    { cache: "no-store" }
  )
    .then((res) => {
      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      return res.json();
    })
    .then((json) => {
      const entries = Array.isArray(json)
        ? json
        : Array.isArray(json?.backgrounds)
          ? json.backgrounds
          : [];

      const seen = new Set();

      imagePetBackgrounds = entries
        .map(normalizePetBackgroundEntry)
        .filter((background) => {
          if (
            !background ||
            seen.has(background.id)
          ) {
            return false;
          }

          seen.add(background.id);
          return true;
        });

      return getPetBackgroundCatalog();
    })
    .catch((err) => {
      console.warn(
        "Could not load BibloPet background catalog",
        err
      );

      imagePetBackgrounds = [];

      return getPetBackgroundCatalog();
    });

  return petBackgroundCatalogLoadPromise;
}

function getDefaultPetBackgroundId() {
  const catalog =
    getPetBackgroundCatalog();

  const rainbow =
    catalog.find(
      (background) =>
        background.id === "image:rainbow"
    );

  return (
    rainbow?.id ||
    catalog[0]?.id ||
    ""
  );
}

function getLegacyPetBackgroundReplacementId(
  savedId,
  legacyIndex
) {
  const cleanSavedId =
    String(savedId || "").trim();

  if (
    cleanSavedId.startsWith("builtin:")
  ) {
    const migration =
      LEGACY_PET_BACKGROUND_MIGRATIONS.find(
        (item) =>
          item.legacyId === cleanSavedId
      );

    return migration?.replacementId || "";
  }

  if (
    !cleanSavedId &&
    Number.isInteger(legacyIndex)
  ) {
    return (
      LEGACY_PET_BACKGROUND_MIGRATIONS[
        legacyIndex
      ]?.replacementId ||
      ""
    );
  }

  return "";
}

function getVerseBackgroundId(verseId) {
  const verseProgress =
    getVerseProgress(verseId);

  const savedId =
    String(
      verseProgress.petBackgroundId || ""
    ).trim();

  const catalog =
    getPetBackgroundCatalog();

  if (
    savedId &&
    catalog.some(
      (background) =>
        background.id === savedId
    )
  ) {
    return savedId;
  }

  const legacyReplacementId =
    getLegacyPetBackgroundReplacementId(
      savedId,
      verseProgress.bgIndex
    );

  if (
    legacyReplacementId &&
    catalog.some(
      (background) =>
        background.id ===
        legacyReplacementId
    )
  ) {
    return legacyReplacementId;
  }

  return getDefaultPetBackgroundId();
}

function setVerseBackgroundId(
  verseId,
  backgroundId
) {
  const background =
    getPetBackgroundCatalog().find(
      (item) =>
        item.id === backgroundId
    );

  if (!background) return;

  updateVerseProgress(
    verseId,
    (verseProgress) => {
      verseProgress.petBackgroundId =
        background.id;

      delete verseProgress.bgIndex;
    }
  );
}

function cycleVerseBackground(verseId) {
  const catalog =
    getPetBackgroundCatalog();

  if (!catalog.length) return;

  const currentId =
    getVerseBackgroundId(verseId);

  const currentIndex =
    catalog.findIndex(
      (background) =>
        background.id === currentId
    );

  const nextIndex =
    currentIndex >= 0
      ? (currentIndex + 1) %
      catalog.length
      : 0;

  setVerseBackgroundId(
    verseId,
    catalog[nextIndex].id
  );
}

function getVerseBackgroundEntry(
  verseId,
  verseProgress
) {
  if (
    !canUseCustomPetBackgrounds(
      verseProgress
    )
  ) {
    return null;
  }

  const catalog =
    getPetBackgroundCatalog();

  const backgroundId =
    getVerseBackgroundId(verseId);

  return (
    catalog.find(
      (background) =>
        background.id === backgroundId
    ) ||
    catalog.find(
      (background) =>
        background.id ===
        getDefaultPetBackgroundId()
    ) ||
    null
  );
}

function getVerseBackgroundClass(
  verseId,
  verseProgress
) {
  const background =
    getVerseBackgroundEntry(
      verseId,
      verseProgress
    );

  return background?.className || "";
}

function getVerseBackgroundImageUrl(
  verseId,
  verseProgress
) {
  const background =
    getVerseBackgroundEntry(
      verseId,
      verseProgress
    );

  return background?.imageUrl || "";
}

const HUNGRY_FOOD_POOL = [
  "🍎", "🥩", "🧀", "🍓", "🥕", "🌮", "🍇", "🍪", "🥨", "🍌"
];

let hungryFoodTimer = null;

function getRandomHungryFoodPair() {
  if (HUNGRY_FOOD_POOL.length < 2) {
    return { left: "🍎", right: "🍞" };
  }

  const leftIndex = Math.floor(Math.random() * HUNGRY_FOOD_POOL.length);
  let rightIndex = Math.floor(Math.random() * HUNGRY_FOOD_POOL.length);

  while (rightIndex === leftIndex) {
    rightIndex = Math.floor(Math.random() * HUNGRY_FOOD_POOL.length);
  }

  return {
    left: HUNGRY_FOOD_POOL[leftIndex],
    right: HUNGRY_FOOD_POOL[rightIndex]
  };
}

function clearHungryFoodCycle() {
  if (hungryFoodTimer) {
    clearInterval(hungryFoodTimer);
    hungryFoodTimer = null;
  }
}

function updateHungryFoodTargets(rootEl) {
  const leftEl = rootEl?.querySelector(".pet-hungry-food-target.left");
  const rightEl = rootEl?.querySelector(".pet-hungry-food-target.right");
  if (!leftEl || !rightEl) return;

  const pair = getRandomHungryFoodPair();
  leftEl.textContent = pair.left;
  rightEl.textContent = pair.right;
}

function startHungryFoodCycle(rootEl, petStatus) {
  clearHungryFoodCycle();

  if (petStatus !== "hungry") return;

  updateHungryFoodTargets(rootEl);

  hungryFoodTimer = setInterval(() => {
    if (!rootEl || !rootEl.isConnected) {
      clearHungryFoodCycle();
      return;
    }

    updateHungryFoodTargets(rootEl);
  }, 6000);
}

function applyPetMotionVars(rootEl) {
  const stage = rootEl?.querySelector(".pet-stage");
  if (!stage) return;

  const stageWidth = stage.clientWidth || 0;
  if (!stageWidth) return;

  const paceDistance = Math.max(42, Math.min(180, Math.round(stageWidth * 0.22)));
  const zoomNear = Math.max(180, Math.min(700, Math.round(stageWidth * 0.9)));
  const zoomFar = Math.max(210, Math.min(900, Math.round(stageWidth * 0.9)));

  const jump1 = Math.max(48, Math.min(90, Math.round(stageWidth * 0.14)));
  const jump2 = Math.max(92, Math.min(150, Math.round(stageWidth * 0.27)));
  const jump3 = Math.max(220, Math.min(360, Math.round(stageWidth * 0.52)));

  const rollLeft = Math.round(stageWidth * -0.42);
  const rollRight = Math.round(stageWidth * 0.42);
  const hopSide = Math.round(stageWidth * 0.27);

  stage.style.setProperty("--pet-pace-distance", `${paceDistance}px`);
  stage.style.setProperty("--pet-zoomies-near", `${zoomNear}px`);
  stage.style.setProperty("--pet-zoomies-far", `${zoomFar}px`);
  stage.style.setProperty("--pet-jump-1", `${jump1}px`);
  stage.style.setProperty("--pet-jump-2", `${jump2}px`);
  stage.style.setProperty("--pet-jump-3", `${jump3}px`);
  stage.style.setProperty("--pet-roll-left", `${rollLeft}px`);
  stage.style.setProperty("--pet-roll-right", `${rollRight}px`);
  stage.style.setProperty("--pet-hop-side", `${hopSide}px`);
}

function getRandomHappyPetAnimationClass() {
  const options = [
    "pet-happy-pace",
    "pet-happy-flip"
  ];

  return options[Math.floor(Math.random() * options.length)];
}

function getBibloPetAnimationClass(verseId, verseProgress) {
  const status = getBibloPetStatus(verseProgress);

  if (status === "locked") return "";

  // Sleeping = fixed
  if (status === "sleeping") {
    return "pet-sleeping";
  }

  // Hungry = pacing with disappearing food targets
  if (status === "hungry") {
    return "pet-hungry-pace";
  }

  // Happy = controlled system
  if (status === "happy") {
    if (State.petAnimPhase === "action") {
      return State.petAnimActionClass;
    }

    return "pet-happy-idle";
  }

  return "";
}

function startPetAnimationCycle(verseId, verseProgress) {
  const ownerScreen = State.screen;
  if (![Screen.MY_VERSES, Screen.VERSE_DETAIL].includes(ownerScreen)) return;
  const status = getBibloPetStatus(verseProgress);

  if (status !== "happy") {
    clearPetAnimationCycle();
    State.petAnimPhase = "idle";
    State.petAnimActionClass = "";
    return;
  }

  if (State.petAnimTimer) return;

  function scheduleIdle() {
    if (State.screen !== ownerScreen) {
      clearPetAnimationCycle();
      return;
    }
    State.petAnimPhase = "idle";
    State.petAnimActionClass = "";
    render();

    const idleTime = 2000 + Math.random() * 4000;

    State.petAnimTimer = setTimeout(() => {
      State.petAnimTimer = null;
      scheduleAction();
    }, idleTime);
  }

  function scheduleAction() {
    if (State.screen !== ownerScreen) {
      clearPetAnimationCycle();
      return;
    }
    const action =
      HAPPY_PET_ANIMATIONS[Math.floor(Math.random() * HAPPY_PET_ANIMATIONS.length)];

    State.petAnimActionClass = action.class;
    State.petAnimActionDuration = action.duration;
    State.petAnimPhase = "action";
    render();

    const actionTime = State.petAnimActionDuration || 2000;

    State.petAnimTimer = setTimeout(() => {
      State.petAnimTimer = null;
      scheduleIdle();
    }, actionTime);
  }

  // Start on the next tick, not during render
  State.petAnimTimer = setTimeout(() => {
    State.petAnimTimer = null;
    scheduleIdle();
  }, 0);
}

function clearPetAnimationCycle() {
  if (State.petAnimTimer) {
    clearTimeout(State.petAnimTimer);
    State.petAnimTimer = null;
  }

  State.petAnimPhase = "idle";
  State.petAnimActionClass = "";
}

let verseDetailListenToken = 0;
let cancelVerseDetailListenWait = null;
let verseDetailListenActive = false;

// N6a: the same reference→verse preview is shared by BibloPet Detail and
// Flashcards. Only the Detail screen has this status element; Flashcards
// owns its existing independent Listen/retry button.
function setVerseDetailPreviewStatus(message = "") {
  // The shared preview API also runs in Flashcards and in the historical
  // source-level HTML-audio recovery harness without a rendered Detail UI.
  if (typeof State === "undefined" || typeof Screen === "undefined" ||
      State.screen !== Screen.VERSE_DETAIL ||
      typeof document.getElementById !== "function") return;
  const button = document.getElementById("btnDetailListen");
  if (button) button.textContent = verseDetailListenActive
    ? "Stop Listening" : "Listen to the Verse";
  // N6b UX cleanup: no visible playback/status paragraph under this button.
  // Stop Listening still changes the button itself, and failures allow
  // the normal explicit Listen retry; native audio lifecycle is unchanged.
}

function cancelVerseDetailListen() {
  verseDetailListenToken += 1;
  const hadNativePreview = verseDetailListenActive &&
    typeof isNativeLearnListenMode === "function" &&
    isNativeLearnListenMode();
  verseDetailListenActive = false;
  // N6a: stop only a preview owned by this function; leaving Verse Detail
  // or Flashcards must never cut a newer unrelated Learn narration request.
  if (hadNativePreview) window.BibloZooNativeLearnListen.stop();
  setVerseDetailPreviewStatus();

  const cancelWait =
    cancelVerseDetailListenWait;

  cancelVerseDetailListenWait = null;

  if (
    typeof cancelWait === "function"
  ) {
    cancelWait();
  }

  try {
    audioEl.pause();
    audioEl.currentTime = 0;
  } catch (err) { }

  try {
    setAudioSrc(AUDIO_FILE);
  } catch (err) { }

  return verseDetailListenToken;
}

function waitForVerseDetailAudioEnd(token) {
  return new Promise((resolve) => {
    let settled = false;

    const finish = (completed = false) => {
      if (settled) return;
      settled = true;
      audioEl.removeEventListener("ended", onEnd);
      audioEl.removeEventListener("error", onError);
      if (cancelVerseDetailListenWait === cancel) {
        cancelVerseDetailListenWait = null;
      }
      resolve(completed);
    };

    const onEnd = () => finish(true);
    const onError = () => finish(false);
    const cancel = () => finish(false);
    cancelVerseDetailListenWait = cancel;
    audioEl.addEventListener("ended", onEnd);
    audioEl.addEventListener("error", onError);

    if (token !== verseDetailListenToken || document.hidden) cancel();
  });
}

async function playVerseDetailListen(verseId, { onInterrupted } = {}) {
  const listenToken =
    cancelVerseDetailListen();
  if (muted || document.hidden) return false;
  verseDetailListenActive = true;

  if (typeof isNativeLearnListenMode === "function" &&
      isNativeLearnListenMode()) {
    // This function is called synchronously from the real Verse Detail or
    // Flashcards Listen button. N5b.2's source-owner invokes Swift
    // activateFromGesture BEFORE any await, then independently validates
    // published ref+whole-verse files and request IDs. No HTML/Web fallback.
    return new Promise((resolve) => {
      let settled = false;
      const finish = (completed, message = "") => {
        if (settled) return;
        settled = true;
        if (cancelVerseDetailListenWait === cancel)
          cancelVerseDetailListenWait = null;
        if (listenToken === verseDetailListenToken) {
          verseDetailListenActive = false;
          setVerseDetailPreviewStatus(message);
        }
        resolve(completed === true);
      };
      const cancel = () => finish(false);
      cancelVerseDetailListenWait = cancel;
      setVerseDetailPreviewStatus("Preparing the verse…");
      try {
        const start = window.BibloZooNativeLearnListen.startFromGesture({
          verseId,
          onEvent: (event) => {
            if (settled || listenToken !== verseDetailListenToken ||
                !verseDetailListenActive || document.hidden ||
                ![Screen.VERSE_DETAIL, Screen.FLASHCARDS,
                  Screen.DAILY_SESSION].includes(State.screen))
              return;
            if (event.kind === "stage" || event.kind === "playing") {
              setVerseDetailPreviewStatus(
                event.stage === "verse" ? "Reading the verse…" :
                  "Reading the verse reference…"
              );
            } else if (event.kind === "completed" &&
                       event.stage === "verse") {
              // Flashcards' async Listen button awaits exactly this true
              // completion; reference end, native accepted, position clock
              // and stale completion must never count as success.
              finish(true);
            } else if (event.kind === "interrupted") {
              // Flashcards and Daily Check the Verse own their own
              // Welcome Back for external media taking the native session
              // while UIKit may remain active. Notify those controllers
              // BEFORE finish(false) resolves the interrupted request.
              if ([Screen.FLASHCARDS, Screen.DAILY_SESSION]
                    .includes(State.screen) &&
                  typeof onInterrupted === "function") {
                try { onInterrupted(); } catch (_) {}
              }
              finish(false, "Playback paused. Tap Listen to start again.");
            } else if (event.kind === "failed") {
              finish(false, "Sound isn't ready. Tap Listen to try again.");
            }
          }
        });
        Promise.resolve(start).then(result => {
          if (result?.ready !== true && result?.reason !== "stale")
            finish(false, "Sound isn't ready. Tap Listen to try again.");
        }).catch(() => {
          finish(false, "Sound isn't ready. Tap Listen to try again.");
        });
      } catch (_) {
        finish(false, "Sound isn't ready. Tap Listen to try again.");
      }
    });
  }

  // Existing Web/PWA/Android HTML audio and Flashcards completion contract
  // remain byte-for-byte unchanged below this native-only branch.
  const verseRefAudioFile =
    `${AUDIO_DIR}${verseId}_ref.mp3`;

  const verseAudioFile =
    `${AUDIO_DIR}${verseId}.mp3`;

  try {
    setAudioSrc(verseRefAudioFile);
    audioEl.currentTime = 0;

    await safePlay();

    if (
      listenToken !==
      verseDetailListenToken
    ) {
      return false;
    }

    const referenceCompleted = await waitForVerseDetailAudioEnd(listenToken);

    if (!referenceCompleted || listenToken !== verseDetailListenToken) {
      return false;
    }

    setAudioSrc(verseAudioFile);
    audioEl.currentTime = 0;

    await safePlay();

    if (
      listenToken !==
      verseDetailListenToken
    ) {
      return false;
    }

    const verseCompleted = await waitForVerseDetailAudioEnd(listenToken);

    return verseCompleted && listenToken === verseDetailListenToken;
  } catch (err) {
    if (
      listenToken ===
      verseDetailListenToken
    ) {
      console.warn(
        "Verse detail listen failed",
        err
      );
    }

    return false;
  } finally {
    if (listenToken === verseDetailListenToken) {
      verseDetailListenActive = false;
      cancelVerseDetailListenWait = null;
      setAudioSrc(AUDIO_FILE);
    }
  }
}

// Verse-detail reference and verse segments must not bridge interruptions.
document.addEventListener("visibilitychange", () => {
  if (document.hidden && verseDetailListenActive) cancelVerseDetailListen();
});
window.addEventListener("pagehide", () => {
  if (verseDetailListenActive) cancelVerseDetailListen();
});

// tokenization (copied conceptually from old engine)
const TokenType = { SPACE: "space", WORD: "word", PUNCT: "punct", OTHER: "other" };
function tokenize(text) {
  const re = /(\s+|[A-Za-z]+(?:'[A-Za-z]+)?|[0-9]+|[^\sA-Za-z0-9]+)/g;
  const raw = text.match(re) || [];
  return raw.map(t => {
    if (/^\s+$/.test(t)) return { type: TokenType.SPACE, text: t };
    if (/^[A-Za-z]+(?:'[A-Za-z]+)?$/.test(t)) return { type: TokenType.WORD, text: t };
    if (/^[0-9]+$/.test(t)) return { type: TokenType.WORD, text: t };
    if (/^[^\sA-Za-z0-9]+$/.test(t)) return { type: TokenType.PUNCT, text: t };
    return { type: TokenType.OTHER, text: t };
  });
}

let tokens = [];
let planResolved = [];
let planMixed = [];
function shuffleArray(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
function resolveHidePlanToTokenIndices(tokens, plan) {
  const wordPositionsByLower = new Map();
  tokens.forEach((tok, idx) => {
    if (tok.type !== TokenType.WORD) return;
    const key = tok.text.toLowerCase();
    if (!wordPositionsByLower.has(key)) wordPositionsByLower.set(key, []);
    wordPositionsByLower.get(key).push(idx);
  });

  return plan.map((item) => {
    const key = String(item.word).toLowerCase();
    const list = wordPositionsByLower.get(key) || [];
    const occ = item.occurrence ?? 1;
    const tokenIndex = list[occ - 1];
    return { ...item, tokenIndex };
  }).filter(x => Number.isFinite(x.tokenIndex));
}
function reshuffleHidePlan() {
  planMixed = shuffleArray([...planResolved]);
}

function verseIdToRef(verseId, translation) {
  const parts = String(verseId || "").split("_").filter(Boolean);

  let nums = [];
  while (parts.length && /^\d+$/.test(parts[parts.length - 1])) {
    nums.unshift(parts.pop());
  }

  const bookSlug = parts.join(" ");
  const book = bookSlug.replace(/\b\w/g, c => c.toUpperCase());

  const chapter = nums[0] || "1";
  const verse = nums[1] || "1";
  const verseEnd = nums[2] || "";

  const versePart = verseEnd ? `${verse}–${verseEnd}` : verse;
  const t = translation ? ` (${translation})` : "";

  return `${book} ${chapter}:${versePart}${t}`;
}

function getLearnTranslationName() {
  const translation =
    String(TRANSLATION || "")
      .trim()
      .toUpperCase();

  if (translation === "ESV") {
    return "English Standard Version";
  }

  if (translation === "BSB") {
    return "Berean Standard Bible";
  }

  return translation;
}

function getTitleSubtitle() {
  if (!HAS_VERSE_SELECTION) {
    return "Choose a verse to begin";
  }
  return VERSE_REF;
}

function getVerseFitClass(text) {
  const raw = String(text || "").trim();

  if (!raw) return "verse-fit-medium";

  const compact = raw.replace(/\s+/g, " ").trim();
  const len = compact.length;

  if (len <= 38) return "verse-fit-short";
  if (len <= 90) return "verse-fit-medium";
  if (len <= 135) return "verse-fit-long";
  return "verse-fit-extra-long";
}

function smartLearnTextHtml({ title = "", body = "", extraClass = "" } = {}) {
  return `
    <div class="smart-learn-text ${escapeHtml(extraClass)}" data-smart-learn-text>
      ${title
      ? `<div class="smart-learn-title">${escapeHtml(title)}</div>`
      : ``
    }
      <div class="smart-learn-body">${escapeHtml(body)}</div>
    </div>
  `;
}

const LEARN_CHUNK_COLORS = [
  "#ff5a51",
  "#ffa351",
  "#ffc751",
  "#a7cb6f",
  "#40b9c5",
  "#7f66c6"
];

let learnChunkColorCacheKey = "";
let learnChunkColorOrder = [];

function shuffleLearnChunkColors(colors) {
  const arr = colors.slice();

  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = arr[i];
    arr[i] = arr[j];
    arr[j] = temp;
  }

  return arr;
}

function getLearnChunkColorOrder(count) {
  const cacheKey = `${VERSE_ID}`;

  if (learnChunkColorCacheKey !== cacheKey || learnChunkColorOrder.length !== LEARN_CHUNK_COLORS.length) {
    learnChunkColorCacheKey = cacheKey;
    learnChunkColorOrder = shuffleLearnChunkColors(LEARN_CHUNK_COLORS);
  }

  return Array.from({ length: count }, (_, i) => {
    return learnChunkColorOrder[i % learnChunkColorOrder.length];
  });
}

function getChunkVisibleCount(learnParts) {
  const count = Array.isArray(learnParts) ? learnParts.length : 0;

  if (!count) return 0;

  if (State.chunkAutoStarting) {
    return 0;
  }

  const paused = State.learnManualPause?.mode === "chunk" ? State.learnManualPause : null;
  if (State.chunkRunning || paused) {
    return Math.max(0, Math.min(count, (paused?.index ?? State.chunkIndex) + 1));
  }

  if (State.chunkPassCount > 0) {
    return count;
  }

  return 0;
}

function learnChunkStageHtml(learnParts, visibleCount = 0) {
  const chunks = Array.isArray(learnParts) && learnParts.length
    ? learnParts
    : [{ text: VERSE_TEXT }];

  const fitText = chunks
    .map((part) => part?.text || "")
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();

  const chunkColors = getLearnChunkColorOrder(chunks.length);

  return `
    <div
      class="learn-chunk-stage"
      data-smart-learn-text
      data-smart-fit-text="${escapeHtml(fitText)}"
    >
      <div class="smart-learn-body learn-chunk-body">
        ${chunks.map((part, i) => {
    const color = chunkColors[i];
    const visibleClass = i < visibleCount ? " is-visible" : "";

    return `
          <span
            class="learn-chunk-piece${visibleClass}"
            style="--chunk-color:${escapeHtml(color)};"
          >${escapeHtml(part?.text || "")}</span>
        `;
  }).join("")}
      </div>
    </div>
  `;
}

function getEchoChunkStateClass(index) {
  if (State.echoAutoStarting) {
    return "is-future";
  }

  const paused = State.learnManualPause?.mode === "echo" ? State.learnManualPause : null;
  if (!State.echoRunning && !State.echoDone && !paused) {
    return "is-future";
  }

  if (State.echoDone) {
    return "is-completed";
  }

  const activeIndex = paused?.index ?? State.echoIndex;
  if (index < activeIndex) {
    return "is-completed";
  }

  if (index > activeIndex) {
    return "is-future";
  }

  return (paused ? paused.quietPhase === "echo-repeat" : State.echoSpeaking)
    ? "is-echoing" : "is-listening";
}

function learnEchoStageHtml(learnParts) {
  const chunks = Array.isArray(learnParts) && learnParts.length
    ? learnParts
    : [{ text: VERSE_TEXT }];

  const fitText = chunks
    .map((part) => part?.text || "")
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();

  return `
    <div
      class="learn-echo-stage"
      data-smart-learn-text
      data-smart-fit-text="${escapeHtml(fitText)}"
    >
      <div class="smart-learn-body learn-echo-body">
        ${chunks.map((part, i) => {
    const stateClass = getEchoChunkStateClass(i);

    return `
          <span class="learn-echo-piece ${stateClass}">
            ${escapeHtml(part?.text || "")}
          </span>
        `;
  }).join("")}
      </div>
    </div>
  `;
}

function updateEchoStageState(root = document) {
  const stateClasses = [
    "is-future",
    "is-listening",
    "is-echoing",
    "is-completed"
  ];

  root
    .querySelectorAll(".learn-screen-echo .learn-echo-piece")
    .forEach((piece, index) => {
      piece.classList.remove(...stateClasses);
      piece.classList.add(
        getEchoChunkStateClass(index)
      );
    });
}

function getSmartLearnLineHeight(textLength, stageRatio) {
  if (stageRatio > 1.35) {
    if (textLength <= 90) return 1.10;
    if (textLength <= 190) return 1.08;
    return 1.05;
  }

  if (textLength <= 80) return 1.18;
  if (textLength <= 170) return 1.12;
  return 1.06;
}

function getSmartLearnWidthRatio(textLength, stageRatio) {
  if (stageRatio > 1.35) {
    return 0.96;
  }

  if (stageRatio > 1.05) {
    return 0.93;
  }

  if (textLength <= 80) {
    return 0.92;
  }

  return 0.98;
}

function getSmartLearnMaxFontSize(textLength, stageRatio, block) {
  const isMissingWords =
    block?.classList?.contains("smart-learn-text-remove") ||
    block?.classList?.contains("smart-learn-text-final");

  if (stageRatio > 1.35) {
    if (isMissingWords) {
      if (textLength <= 70) return 82;
      if (textLength <= 140) return 76;
      if (textLength <= 240) return 68;
      return 56;
    }

    if (textLength <= 70) return 64;
    if (textLength <= 140) return 58;
    if (textLength <= 240) return 50;
    return 42;
  }

  if (stageRatio > 1.05) {
    if (isMissingWords) {
      if (textLength <= 70) return 88;
      if (textLength <= 140) return 82;
      if (textLength <= 240) return 72;
      return 60;
    }

    if (textLength <= 70) return 74;
    if (textLength <= 140) return 66;
    if (textLength <= 240) return 56;
    return 46;
  }

  if (isMissingWords) {
    if (textLength > 220) return 76;
    if (textLength > 140) return 86;
    return 104;
  }

  if (textLength > 220) return 62;
  if (textLength > 140) return 74;
  return 96;
}

function getElementHorizontalPaddingPx(el) {
  const styles = window.getComputedStyle(el);
  const left = parseFloat(styles.paddingLeft) || 0;
  const right = parseFloat(styles.paddingRight) || 0;
  return left + right;
}

function getElementVerticalPaddingPx(el) {
  const styles = window.getComputedStyle(el);
  const top = parseFloat(styles.paddingTop) || 0;
  const bottom = parseFloat(styles.paddingBottom) || 0;
  return top + bottom;
}

// IP07: size the one-piece Final Test blanks from the same Baloo font
// metrics that the existing smart fitter uses. Store only a token index
// in the DOM: the unrevealed letters never become visible DOM/ARIA text.
// Fixed 100px canvas measurements become em values, so every binary-search
// font size and every resize uses proportionate line widths automatically.
function measureFinalRecallUnderlines(block) {
  if (!block?.classList?.contains("smart-learn-text-final")) return;
  const lines = block.querySelectorAll(".final-recall-remaining-line");
  if (!lines.length) return;

  const canvas = document.createElement("canvas");
  const context = canvas.getContext?.("2d");
  if (!context) return; // Renderer supplies a count-based em fallback.

  const sample = block.querySelector(".final-recall-missing-word");
  if (!sample) return;
  const styles = window.getComputedStyle(sample);
  context.font = `${styles.fontStyle || "normal"} ${styles.fontWeight || "900"} 100px ${styles.fontFamily || '"Baloo 2", sans-serif'}`;

  lines.forEach((line) => {
    const index = Number(line.dataset.finalTokenIndex);
    const word = tokens[index];
    if (!Number.isInteger(index) || word?.type !== TokenType.WORD) return;

    const remainingLetters = Array.from(word.text).slice(1).join("");
    const letterCount = Array.from(remainingLetters).length;
    if (!letterCount) return;
    const measured = context.measureText(remainingLetters).width;
    if (!Number.isFinite(measured) || measured <= 0) return;

    // Match the hint's existing 0.02em Baloo tracking, but paint one
    // continuous stroke rather than separated underscore glyphs.
    const emWidth = measured / 100 + letterCount * 0.02;
    line.style.width = `${emWidth.toFixed(3)}em`;
  });
}

function fitSmartLearnText(root = document) {
  const blocks = root.querySelectorAll("[data-smart-learn-text]");

  blocks.forEach((block) => {
    const stage = block.closest(".learn-stage");
    const body = block.querySelector(".smart-learn-body");

    if (!stage || !body) return;

    const stageWidth = stage.clientWidth;
    const stageHeight = stage.clientHeight;

    if (stageWidth <= 0 || stageHeight <= 0) return;

    // Set line widths BEFORE the existing ten-step fit search, and again
    // whenever this fitter runs after Web fonts settle or a resize.
    measureFinalRecallUnderlines(block);

    const stageContentWidth = Math.max(120, stageWidth - getElementHorizontalPaddingPx(stage));
    const stageContentHeight = Math.max(120, stageHeight - getElementVerticalPaddingPx(stage));

    const bodyText = block.getAttribute("data-smart-fit-text") || body.textContent || "";
    const textLength = bodyText.replace(/\s+/g, " ").trim().length;
    const stageRatio = stageContentWidth / stageContentHeight;

    const lineHeight = getSmartLearnLineHeight(textLength, stageRatio);
    const widthRatio = getSmartLearnWidthRatio(textLength, stageRatio);
    const targetWidth = Math.floor(stageContentWidth * widthRatio);

    block.style.setProperty("--smart-line-height", String(lineHeight));
    block.style.width = `${targetWidth}px`;
    block.style.maxWidth = `${targetWidth}px`;

    let low = 18;
    let high = getSmartLearnMaxFontSize(textLength, stageRatio, block);
    let best = low;

    for (let i = 0; i < 10; i++) {
      const mid = (low + high) / 2;

      block.style.setProperty("--smart-font-size", `${mid}px`);

      const fits =
        block.scrollHeight <= stageContentHeight &&
        block.scrollWidth <= stageContentWidth;

      if (fits) {
        best = mid;
        low = mid;
      } else {
        high = mid;
      }
    }

    block.style.setProperty("--smart-font-size", `${Math.floor(best)}px`);
  });
}

function scheduleSmartLearnTextFit(root) {
  const run = () => fitSmartLearnText(root);

  requestAnimationFrame(run);
  setTimeout(run, 120);
  setTimeout(run, 420);

  if (document.fonts?.ready) {
    document.fonts.ready.then(run).catch(() => { });
  }
}

/* =========================
   4. Verse Loading
   ========================= */


function clearLoadedVerseSelection() {
  if (State.meaningActivity || learnAudioInterrupted?.mode === "meaning" ||
      learnAudioResumeAttempt?.recovery?.mode === "meaning") {
    cancelLearnAudio();
    learnAudioInterrupted = null;
    clearLearnAudioResumeTimers(learnAudioResumeAttempt);
    learnAudioResumeAttempt = null;
    learnAudioResumeError = "";
    syncLearnAudioResumeOverlay();
  }
  cfg = null;
  VERSE_ID = null;
  VERSE_TEXT = "";
  VERSE_MEANING = "";
  ECHO_PARTS = [];
  HIDE_PLAN = [];
  TRANSLATION = "";
  ATTRIBUTION = "";
  VERSE_REF = "";
  AUDIO_FILE = "";

  tokens = [];
  planResolved = [];
  planMixed = [];

  HAS_VERSE_SELECTION = false;
  State.hasLearnedVerse = false;
  State.selectedVerseId = null;
}

async function loadVerse(verseId) {
  let json;

  try {
    const res = await fetch(`${DATA_DIR}${verseId}.json`, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    json = await res.json();
  } catch (err) {
    if (DEBUG_MODE) {
      console.warn("Fetch failed — using DEBUG_VERSE_JSON instead.", err);
      json = DEBUG_VERSE_JSON;
    } else {
      throw new Error(`Could not load ${DATA_DIR}${verseId}.json (and DEBUG_MODE is off).`);
    }
  }

  // Unpublished content remains packaged for development but is not playable
  // through the ordinary parent app, including a stale explicit verse link.
  if (json.published === false) {
    throw new Error("This verse is not available.");
  }

  if (State.meaningActivity && VERSE_ID !== json.verseId) cancelLearnAudio();
  cfg = json;
  VERSE_ID = json.verseId;
  TRANSLATION = json.translation || "";
  ATTRIBUTION = json.attribution || "";
  VERSE_TEXT = json.verseText || "";
  VERSE_MEANING = json.meaning || "This verse teaches us something important about God.";
  ECHO_PARTS = Array.isArray(json.echoParts) ? json.echoParts : [];
  HIDE_PLAN = Array.isArray(json.hidePlan) ? json.hidePlan : [];

  void preloadAndymojiImages(HIDE_PLAN);

  VERSE_REF = verseIdToRef(VERSE_ID, TRANSLATION);
  AUDIO_FILE = `${AUDIO_DIR}${VERSE_ID}.mp3`;

  document.title = `Verse Memory • ${VERSE_REF}`;

  tokens = tokenize(VERSE_TEXT);
  planResolved = resolveHidePlanToTokenIndices(tokens, HIDE_PLAN);
  reshuffleHidePlan();

  const verseProgress = getVerseProgress(VERSE_ID);
  State.hasLearnedVerse = !!verseProgress.learnCompleted;

  rememberActiveVerse(VERSE_ID);
}

async function loadVerseList() {
  try {
    const res = await fetch(`${DATA_DIR}verse_list.json`, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const json = await res.json();

    const verseIds = Array.isArray(json)
      ? [...new Set(
          json
            .map((item) => String(item || "").trim())
            .filter(Boolean)
        )]
      : [];

    const enrichedList = await Promise.all(
      verseIds.map(async (verseId) => {
        try {
          const verseRes = await fetch(
            `${DATA_DIR}${verseId}.json`,
            { cache: "no-store" }
          );

          if (!verseRes.ok) {
            throw new Error(`HTTP ${verseRes.status}`);
          }

          const verseJson = await verseRes.json();

          if (verseJson.published !== true) {
            return null;
          }

          const jsonVerseId =
            String(verseJson.verseId || "").trim();

          if (jsonVerseId !== verseId) {
            console.warn(
              `Skipping ${verseId}: verseId does not match its filename`
            );
            return null;
          }

          const ref = String(verseJson.ref || "").trim();

          if (!ref) {
            console.warn(
              `Skipping ${verseId}: verse JSON is missing ref`
            );
            return null;
          }

          return {
            id: verseId,
            ref,
            translation:
              String(
                verseJson.translation || ""
              ).trim(),
            verseText:
              String(
                verseJson.verseText || ""
              ).trim(),
            ...(window.BibloZooVersePickerMetadata?.normalize?.(verseJson) ||
              { summary: "", topics: [] }),
            echoParts: Array.isArray(verseJson.echoParts)
              ? verseJson.echoParts : [],
            hidePlan: Array.isArray(verseJson.hidePlan)
              ? verseJson.hidePlan : [],
            reflection:
              window.BibloZooDailyQuestions
                ?.normalizeReflection?.(
                  verseJson.reflection
                ) || null,
            biblopetDefaultName:
              verseJson.biblopetDefaultName || "",
            biblopet:
              verseJson.biblopet || "",
            biblopetFeetFromBottom:
              verseJson.biblopetFeetFromBottom || "0%"
          };
        } catch (err) {
          console.warn(
            `Could not load verse data for ${verseId}`,
            err
          );
          return null;
        }
      })
    );

    VERSE_LIST = enrichedList.filter(Boolean);

    const getVerseReferenceSortParts =
      (value) => {
        const ref =
          String(value || "").trim();

        /*
          Separate a leading numbered-book prefix
          from the actual alphabetic book name.

          Examples:
          1 Chronicles 16:11
            -> Chronicles / 1 / 16:11

          2 Timothy 3:16
            -> Timothy / 2 / 3:16

          Romans 8:28
            -> Romans / 0 / 8:28
        */
        const match =
          ref.match(
            /^(?:(\d+)\s+)?(.+?)\s+(\d.*)$/
          );

        if (!match) {
          return {
            book: ref,
            bookNumber: 0,
            passage: ""
          };
        }

        return {
          book: match[2],
          bookNumber:
            Number(match[1] || 0),
          passage: match[3]
        };
      };

    VERSE_LIST.sort((a, b) => {
      const partsA =
        getVerseReferenceSortParts(
          a?.ref
        );

      const partsB =
        getVerseReferenceSortParts(
          b?.ref
        );

      const bookCompare =
        partsA.book.localeCompare(
          partsB.book,
          undefined,
          {
            sensitivity: "base"
          }
        );

      if (bookCompare !== 0) {
        return bookCompare;
      }

      if (
        partsA.bookNumber !==
        partsB.bookNumber
      ) {
        return (
          partsA.bookNumber -
          partsB.bookNumber
        );
      }

      return partsA.passage.localeCompare(
        partsB.passage,
        undefined,
        {
          numeric: true,
          sensitivity: "base"
        }
      );
    });
  } catch (err) {
    console.warn("Could not load verse_list.json", err);
    VERSE_LIST = [];
  }
}

/* =========================
   5. Screen Definitions
   ========================= */
const Screen = {
  INTRO: "intro",
  TITLE_SEQUENCE: "title_sequence",
  PROFILE_WELCOME: "profile_welcome",
  PROFILE_PICKER: "profile_picker",
  PROFILE_EDITOR: "profile_editor",
  PROFILE_MANAGE: "profile_manage",
  TITLE: "title",
  MY_VERSES: "my_verses",
  DAILY_SESSION: "daily_session",
  DAILY_SNACK: "daily_snack",
  SETTINGS: "settings",
  PRIVACY: "privacy",
  ABOUT_ME: "about_me",
  TODO: "todo",
  TODO_DEV: "todo_dev",
  NEW_VERSE_PICKER: "new_verse_picker",
  PROGRESS: "progress",
  VERSE_DETAIL: "verse_detail",
  LEARN_HUB: "learn_hub",
  LISTEN_ACTIVITIES: "listen_activities",
  LEARN_LEVEL: "learn_level",
  PRACTICE_GATE: "practice_gate",
  LEARN_INSTRUCTION: "learn_instruction",
  LISTEN: "listen",
  MEANING: "meaning",
  CHUNKS: "chunks",
  ECHO: "echo",
  HIDE: "hide",
  FINAL_RECALL: "final_recall",
  CELEBRATION: "celebration",
  PET_UNLOCK: "pet_unlock",
  PET_STATS: "pet_stats",
  ZOOKEEPER_STATS: "zookeeper_stats",
  PRACTICE_HUB: "practice_hub",
  PRACTICE: "practice",
  PLAYGROUND: "playground",
  FLASHCARDS: "flashcards",
  READ_MY_VERSE: "read_my_verse",
  GAME_MIX_FINISHED: "game_mix_finished"
};

const SCREEN_ORDER = Object.freeze([
  Screen.INTRO,
  Screen.TITLE_SEQUENCE,
  Screen.PROFILE_WELCOME,
  Screen.PROFILE_PICKER,
  Screen.PROFILE_EDITOR,
  Screen.TITLE,
  Screen.MY_VERSES,
  Screen.DAILY_SESSION,
  Screen.PROFILE_MANAGE,
  Screen.SETTINGS,
  Screen.PRIVACY,
  Screen.ABOUT_ME,
  Screen.TODO,
  Screen.TODO_DEV,
  Screen.DAILY_SNACK,
  Screen.NEW_VERSE_PICKER,
  Screen.PROGRESS,
  Screen.PET_STATS,
  Screen.ZOOKEEPER_STATS,
  Screen.VERSE_DETAIL,
  Screen.LEARN_HUB,
  Screen.LISTEN_ACTIVITIES,
  Screen.LEARN_LEVEL,
  Screen.PRACTICE_GATE,
  Screen.LEARN_INSTRUCTION,
  Screen.LISTEN,
  Screen.MEANING,
  Screen.CHUNKS,
  Screen.ECHO,
  Screen.HIDE,
  Screen.FINAL_RECALL,
  Screen.CELEBRATION,
  Screen.PET_UNLOCK,
    recordFlashcardAttempt,
  Screen.PRACTICE_HUB,
  Screen.PRACTICE,
  Screen.PLAYGROUND,
  Screen.FLASHCARDS,
  Screen.READ_MY_VERSE,
  Screen.GAME_MIX_FINISHED
]);

window.BibloZooFlashcards
  ?.initialize?.({
    isActive: () => State.screen === Screen.FLASHCARDS,
    getVerseList: () =>
      VERSE_LIST,
    isMuted: () => muted,
    getExistingAudioContext: () => appAudioUnlocked && !appAudioRecoveryPending
      ? appAudioContext : null,

    getVerseProgress,
    getVerseProgressSnapshot: () => loadProgress().verses,
    getCurrentVerseId: () => VERSE_ID,
    getRecordingLimit: getFlashcardRecordingLimit,
    getMemoryBadge,
    playVersePreview: playVerseDetailListen,
    stopVersePreview: cancelVerseDetailListen,
    recordFlashcardAttempt,
    onContextComplete:
      completeFlashcardContext,
    onContextExit:
      exitDailyTodoFlashcard,
    goToZooTodo: () => {
      State.activeTodo = null;
      State.todoInfoPage = "";
      // Return to the *post-Daily* Zoo To-Do list, not the Daily preview.
      setDailyTodoPreviewMode("");
      transitionToAppScreen(Screen.TODO_DEV);
    },
    showRecordingFallback: (continueWithoutRecording) => showDialog({
      title: "Continue without recording?",
      body: "The microphone is unavailable or permission wasn't granted. You can still practice this verse.",
      actions: [
        dlgBtn("Continue without recording", { onClick: () => {
          closeDialog();
          continueWithoutRecording();
        } }),
        dlgBtn("Cancel", { secondary: true, onClick: closeDialog })
      ]
    }),
    tokenizeVerseText: tokenize,
    scheduleSmartLearnTextFit,
    isMuted: () => muted,
    createHiddenVerseNode: (verse) => {
      const verseTokens = tokenize(verse.verseText || "");
      const hidden = new Map(
        resolveHidePlanToTokenIndices(verseTokens, verse.hidePlan || [])
          .map((item) => [item.tokenIndex, item])
      );
      return verseNode({
        tokens: verseTokens,
        hiddenAt: (index) => hidden.has(index),
        infoAt: (index) => hidden.get(index),
        revealed: new Set(),
        interactive: false
      });
    },

    makeSlide,

    requestRender: () =>
      render(),

    goToHome: () =>
      go(Screen.TITLE),

    goToPractice: () =>
      go(Screen.PRACTICE_HUB),

    goToNewVerse: () =>
      go(Screen.NEW_VERSE_PICKER)
  });

window.BibloZooReadMyVerse
  ?.initialize?.({
    getVerseList: () => VERSE_LIST,
    getActiveProfileId: () => getProfileApi()?.getActiveProfileId?.() || "",
    makeSlide,
    scheduleSmartLearnTextFit,
    isMuted: () => muted,
    getExistingAudioContext: () => appAudioUnlocked && !appAudioRecoveryPending
      ? appAudioContext : null,
    unlockAudio: unlockAppAudio,
    requestRender: () => render(),
    onWordActivated: () => true,
    onContextComplete:
      completeReadMyVerseContext,
    onContextExit:
      exitReadMyVerseContext,
    goToHome: () => go(Screen.TITLE)
  });

function isLearnFlowScreen(screen) {
  return (
    screen === Screen.LEARN_INSTRUCTION ||
    screen === Screen.LISTEN ||
    screen === Screen.MEANING ||
    screen === Screen.CHUNKS ||
    screen === Screen.ECHO ||
    screen === Screen.HIDE ||
    screen === Screen.FINAL_RECALL
  );
}

/* =========================
   1. Global State
   ========================= */
const State = {
  screen: Screen.INTRO,
  slideX: 0,                // numeric index used for transforms
  isSliding: false,
  transitionFromIdx: null,
  transitionToIdx: null,
  forceSlideForward: false,

  // Learn progression
  hasLearnedVerse: false,
  audioMode: null,
  instructionPlaying: false,
  instructionKey: "",
  learnInstructionKey: "",
  learnInstructionReturnScreen: null,
  // In-memory only; a fresh picker entry starts at the onboarding pack.
  tutorialPickerLibraryProfileId: null,
  suggestedPickerLibraryKey: null,
  suggestedPickerSession: null,
  versePickerTopicView: null,
  learnInstructionReady: false,
  learnInstructionAudioStarted: false,
  listenInstructionDone: false,
  meaningInstructionDone: false,
  meaningActivity: null,
  meaningError: false,
  meaningRetryPositionMs: 0,
  chunksIntroDone: false,
  chunksReplayPromptDone: false,
  echoIntroPromptDone: false,
  removeIntroPromptDone: false,
  finalIntroPromptDone: false,
  selectedVerseId: null,
  pendingPetUnlockVerseId: null,
  activeTodo: null,
  pendingZooTodoGameId: "",
  dailySnackSession: null,
  dailyNewPetMissionContext: null,
  dailyNewPetUnlockContext: null,
  dailyHomeOfferKey: "",
  dailyHomeOfferGreetingKey: "",
  dailyHomeOfferGreeting: "",
  todoTutorialPage: 1,
  todoTutorialReviewPage: 0,
  todoTutorialReplayPage: 0,
  todoTutorialJustFinishedLearn: false,
  tutorialPracticeMode: false,
  todoInfoPage: "",
  petAnimationVerseId: null,
  petAnimationStatus: "",
  petAnimationClass: "",
  petAnimTimer: null,
  petAnimPhase: "idle", // "idle" | "action"
  petAnimActionClass: "",
  petAnimActionDuration: 0,

  listenDone: false,
  listenPlaying: false,
  listenAutoStarting: false,
  listenAutoFallbackReady: false,

  learnManualPause: null,
  learnWebPart: null,
  chunkDone: false,
  chunkRunning: false,
  chunkAutoStarting: false,
  chunkAutoFallbackReady: false,
  chunkIndex: 0,
  chunkPassCount: 0,

  echoDone: false,
  echoRunning: false,
  echoAutoStarting: false,
  echoAutoFallbackReady: false,
  echoNeedsSecondPass: false,
  echoIndex: 0,
  echoSpeaking: false,
  hideCount: 0,
  revealedTokenIdx: new Set(),
  hideAutoStarting: false,
  hideAutoFallbackReady: false,
  hidePoofActive: false,
  hideTransitionPhase: "",
  sayVerseActive: false,
  sayVerseStartedAt: 0,
  sayVerseDurationMs: 0,
  hideReadyForFinal: false,
  finalRecallAutoStarting: false,
  finalRecallAutoFallbackReady: false,
  finalRecallActive: false,
  finalRecallStartedAt: 0,
  finalRecallDurationMs: 0,
  finalRecallDone: false,
  finalRecallRevealed: false,
  fireworksTimer: null,

  // Zookeeper profile boot and screens
  pendingBootRoute: null,
  profileWelcomeNext: "picker",
  profileWelcomeStarted: false,
  profileWelcomeTimer: null,

  profileEditorReturnScreen: Screen.PROFILE_PICKER,
  profileEditorMode: "add-profile",
  editingProfileId: "",
  profileEditorName: "",
  profileEditorError: "",
  profileEditorTouched: false,
  profileEditorBusy: false,
  profileEditorOriginalAvatarVerseId: "",
  profilePictureSelectionChanged: false,
  profileEditorMigrationCode: "",
  profileEditorMigrationMessage: "",
  profileEditorImportedProgress: null,
  profileEditorImportedProgressLabel: "",

  // Profile picture carousel
  profilePictureIndex: 0,

  // Title carousel
  titleOptionIndex: 0,

  // Learn level carousel
  learnLevelIndex: 0,
  learnLevel: null,
  learnStartScreen: null,

  // Practice carousel
  practiceIndex: 0,
};

function getProfilePictureCatalogForUi() {
  return (
    window.BibloZooProfiles
      ?.getProfilePictureCatalog?.() || []
  );
}

function normalizeProfilePictureIndex(
  index = State.profilePictureIndex
) {
  const catalog = getProfilePictureCatalogForUi();
  const count = catalog.length;

  if (!count) return 0;

  const numericIndex = Number(index);
  const safeIndex = Number.isFinite(numericIndex)
    ? Math.trunc(numericIndex)
    : 0;

  return ((safeIndex % count) + count) % count;
}

function setProfilePictureIndex(index) {
  State.profilePictureIndex =
    normalizeProfilePictureIndex(index);

  const catalog = getProfilePictureCatalogForUi();
  const verseId =
    catalog[State.profilePictureIndex] || "";
  const preloadPromise =
    window.BibloZooProfiles
      ?.preloadProfilePictureNeighborhood?.(
        verseId
      );

  if (
    preloadPromise &&
    typeof preloadPromise.catch === "function"
  ) {
    preloadPromise.catch((err) => {
      console.warn(
        "Could not preload nearby profile pictures",
        err
      );
    });
  }

  return State.profilePictureIndex;
}

function moveProfilePictureIndex(offset = 1) {
  const numericOffset = Number(offset);
  const safeOffset = Number.isFinite(numericOffset)
    ? Math.trunc(numericOffset)
    : 0;

  return setProfilePictureIndex(
    State.profilePictureIndex + safeOffset
  );
}

function getSelectedProfilePictureVerseId() {
  const catalog = getProfilePictureCatalogForUi();

  if (!catalog.length) return "";

  State.profilePictureIndex =
    normalizeProfilePictureIndex(
      State.profilePictureIndex
    );

  return catalog[State.profilePictureIndex] || "";
}

const TITLE_OPTIONS = [
  {
    id: "learn",
    label: "Learn the Verse",
    action: () => {
      if (State.hasLearnedVerse && HAS_VERSE_SELECTION) {
        go(Screen.LEARN_HUB);
        return;
      }
      State.learnLevel = "not_at_all";
      State.learnStartScreen = Screen.LISTEN;

      resetLearn(false);
      startLearnInstruction("listen");
    }
  },
  {
    id: "practice", label: "Practice", action: () => {
      if (State.hasLearnedVerse) go(Screen.PRACTICE_HUB);
      else go(Screen.PRACTICE_GATE);
    }
  },
  { id: "progress", label: "BibloPet Zoo", action: () => go(Screen.PROGRESS) },
];

function renderTitleActionButton({ id, label, image, color, textColor, disabled = false }) {
  const disabledClass = disabled ? " is-disabled" : "";
  const disabledAttr = disabled ? " disabled" : "";
  const ariaDisabled = disabled ? ` aria-disabled="true"` : "";

  return `
    <button
      class="title-action-btn title-action-${id} no-zoom${disabledClass}"
      type="button"
      data-title-action="${id}"
      style="--title-action-bg:${color}; --title-action-text:${textColor};"
      aria-label="${label}"${ariaDisabled}${disabledAttr}
    >
      <img
        class="title-action-img"
        src="${IMG_DIR}${image}"
        alt=""
        draggable="false"
        onerror="this.style.display='none'"
      >
      <span class="title-action-label">${label}</span>
    </button>
  `;
}

const LEARN_LEVEL_OPTIONS = [
  {
    label: "Not at all",
    emoji: "👎",
    color: "#a7cb6f",
    textColor: "#ffffff",
    startScreen: Screen.LISTEN,
    level: "not_at_all"
  },
  {
    label: "A little bit",
    emoji: "👌",
    color: "#f2f2f2",
    textColor: "#333333",
    startScreen: Screen.ECHO,
    level: "a_little"
  },
  {
    label: "Pretty well",
    emoji: "👍",
    color: "#ff5a51",
    textColor: "#ffffff",
    startScreen: Screen.ECHO,
    level: "pretty_well"
  }
];

const BUILTIN_PRACTICE_GAMES = [];

const HIDDEN_PRACTICE_GAME_ID = "dino_dash_2";
const HIDDEN_PRACTICE_LONG_PRESS_MS = 2000;
const HIDDEN_LEARN_COMPLETE_LONG_PRESS_MS = 2000;
const HIDDEN_UTILITIES_LONG_PRESS_MS = 2000;
const HIDDEN_DAILY_TODO_RESET_LONG_PRESS_MS = 2000;

function getExternalPracticeGames() {
  const list = Array.isArray(window.EXTERNAL_VERSE_GAMES) ? window.EXTERNAL_VERSE_GAMES : [];

  return list
    .filter(entry => entry && entry.enabled !== false)
    .map(entry => entry.manifest)
    .filter(manifest => manifest && manifest.visibleInCarousel !== false)
    .map(manifest => ({
      id: manifest.id,
      title: manifest.title || "Practice Game",
      icon: manifest.icon || "🎮",
      iconImage: manifest.iconImage || "",
      iconAlt: manifest.iconAlt || `${manifest.title || "Practice Game"} icon`,
      desc: manifest.description || "",
      cardColor: manifest.cardColor || "#7f66c6",
      cardTextColor: manifest.cardTextColor || "#ffffff",
      source: "external",
      manifest
    }));
}

function getPracticeGames() {
  return [...BUILTIN_PRACTICE_GAMES, ...getExternalPracticeGames()];
}

function getExternalPlaygroundActivities() {
  const list = Array.isArray(window.EXTERNAL_VERSE_PLAYGROUND) ? window.EXTERNAL_VERSE_PLAYGROUND : [];

  return list
    .filter(entry => entry && entry.enabled !== false)
    .map(entry => entry.manifest)
    .filter(manifest => manifest && manifest.visibleInCarousel !== false)
    .map(manifest => ({
      id: manifest.id,
      title: manifest.title || "Playground Activity",
      icon: manifest.icon || "🎵",
      iconImage: manifest.iconImage || "",
      iconAlt: manifest.iconAlt || `${manifest.title || "Playground Activity"} icon`,
      desc: manifest.description || "",
      cardColor: manifest.cardColor || "#2b1748",
      cardTextColor: manifest.cardTextColor || "#ffffff",
      source: "external",
      manifest
    }));
}

function getPlaygroundActivities() {
  return getExternalPlaygroundActivities();
}

/* =========================
   Game Mix Session
   ========================= */

const GAME_MIX_STORAGE_KEY = "verseMemoryGameMix";
const GAME_MIX_VERSION = 2;
const GAME_MIX_MODES = ["easy", "medium", "hard"];
const GAME_MIX_PRIORITY_POOL_SIZE = 3;
const GAME_MIX_LOADING_MIN_MS = 600;

let gameMixLaunchTimer = null;
// The debug shortcut displays the real ending without changing saved Mix progress.
let gameMixFinishedPreview = false;

function createGameMixState(verseId) {
  const profileId =
    window.BibloZooProfiles?.getActiveProfileId?.() || "";

  return {
    version: GAME_MIX_VERSION,
    active: true,
    profileId,
    verseId: verseId || "",
    playedGameIds: [],
    currentGameId: "",
    currentMode: "",
    startedAt: Date.now()
  };
}

function getGameMixState() {
  try {
    const raw = sessionStorage.getItem(GAME_MIX_STORAGE_KEY);
    if (!raw) return null;

    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    if (parsed.version !== GAME_MIX_VERSION) return null;
    if (!parsed.active) return null;

    const activeProfileId =
      window.BibloZooProfiles?.getActiveProfileId?.() || "";

    if (
      !activeProfileId ||
      parsed.profileId !== activeProfileId
    ) {
      clearGameMixState();
      return null;
    }

    if (!Array.isArray(parsed.playedGameIds)) {
      parsed.playedGameIds = [];
    }

    return parsed;
  } catch (err) {
    console.warn("Could not load Game Mix state", err);
    return null;
  }
}

function saveGameMixState(state) {
  try {
    sessionStorage.setItem(GAME_MIX_STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.warn("Could not save Game Mix state", err);
  }
}

function clearGameMixState() {
  try {
    sessionStorage.removeItem(GAME_MIX_STORAGE_KEY);
  } catch (err) {
    console.warn("Could not clear Game Mix state", err);
  }
}

function getEligibleGameMixGames() {
  return getPracticeGames().filter(game =>
    game &&
    game.source === "external" &&
    game.manifest &&
    game.id
  );
}

function pickRandomFromList(list) {
  if (!Array.isArray(list) || !list.length) return null;
  return list[Math.floor(Math.random() * list.length)];
}

function showGameMixLoadingScreen() {
  if (gameMixLaunchTimer) {
    clearTimeout(gameMixLaunchTimer);
    gameMixLaunchTimer = null;
  }

  try {
    navBar.style.display = "none";
  } catch (e) { }

  app.innerHTML = `
    <div class="game-mix-loading-screen">
      <div class="game-mix-loading-card" role="status" aria-live="polite">
        <div class="game-mix-loading-icon-wrap" aria-hidden="true">
          <div class="game-mix-loading-rainbow"></div>
          <img
            class="game-mix-loading-image"
            src="${IMG_DIR}verse_mix.png"
            alt=""
          >
        </div>

        <div class="game-mix-loading-text">
          Loading Mix
        </div>
      </div>
    </div>
  `;
}

function getGameMixModeForGame(gameId) {
  const verseProgress = getVerseProgress(VERSE_ID);
  const gameProgress = verseProgress?.games?.[gameId];

  if (!gameProgress?.easyCompleted) return "easy";
  if (!gameProgress?.mediumCompleted) return "medium";
  if (!gameProgress?.hardCompleted) return "hard";

  return pickRandomFromList(GAME_MIX_MODES) || "easy";
}

function pickNextGameMixGame() {
  const state = getGameMixState();
  if (!state || state.verseId !== VERSE_ID) return null;

  const played = new Set(state.playedGameIds || []);
  const eligible = getEligibleGameMixGames();
  const unplayed = eligible.filter(game => !played.has(game.id));

  if (!unplayed.length) return null;

  const verseProgress = getVerseProgress(VERSE_ID);

  const ranked = unplayed
    .map(game => {
      const gameProgress =
        verseProgress?.games?.[game.id];

      const medalStars =
        getGameStars(game.id, gameProgress);

      const timesPlayedValue =
        Number(gameProgress?.timesPlayed || 0);

      const lastPlayedAtValue =
        Number(gameProgress?.lastPlayedAt || 0);

      return {
        game,
        medalStars,
        timesPlayed:
          Number.isFinite(timesPlayedValue)
            ? timesPlayedValue
            : 0,
        lastPlayedAt:
          Number.isFinite(lastPlayedAtValue)
            ? lastPlayedAtValue
            : 0,
        tieBreaker: Math.random()
      };
    })
    .sort((a, b) => {
      if (a.medalStars !== b.medalStars) {
        return a.medalStars - b.medalStars;
      }

      if (a.timesPlayed !== b.timesPlayed) {
        return a.timesPlayed - b.timesPlayed;
      }

      if (a.lastPlayedAt !== b.lastPlayedAt) {
        return a.lastPlayedAt - b.lastPlayedAt;
      }

      return a.tieBreaker - b.tieBreaker;
    });

  const priorityPool =
    ranked
      .slice(0, GAME_MIX_PRIORITY_POOL_SIZE)
      .map(item => item.game);

  return pickRandomFromList(priorityPool);
}

function launchGameMixGame(game) {
  if (!game?.manifest) return false;

  let state = getGameMixState();

  const activeProfileId =
    window.BibloZooProfiles?.getActiveProfileId?.() || "";

  if (
    !state ||
    state.verseId !== VERSE_ID ||
    state.profileId !== activeProfileId
  ) {
    state = createGameMixState(VERSE_ID);
  }

  const mode = getGameMixModeForGame(game.id);

  state.currentGameId = game.id;
  state.currentMode = mode;

  saveGameMixState(state);

  showGameMixLoadingScreen();

  gameMixLaunchTimer = setTimeout(() => {
    gameMixLaunchTimer = null;

    launchExternalGame(game.manifest, {
      mix: true,
      mode
    });
  }, GAME_MIX_LOADING_MIN_MS);

  return true;
}

function startGameMix() {
  const eligible = getEligibleGameMixGames();

  if (!eligible.length) {
    showDialog({
      title: "No games yet",
      body: "No practice games are available for Game Mix right now.",
      actions: [dlgBtn("OK", { onClick: closeDialog })]
    });
    return;
  }

  const state = createGameMixState(VERSE_ID);
  saveGameMixState(state);

  const firstGame = pickRandomFromList(eligible);
  launchGameMixGame(firstGame);
}

function recordGameMixCompletedGame(gameId) {
  const state = getGameMixState();
  if (!state || state.verseId !== VERSE_ID) return null;

  const safeGameId = String(gameId || state.currentGameId || "").trim();

  if (safeGameId && !state.playedGameIds.includes(safeGameId)) {
    state.playedGameIds.push(safeGameId);
  }

  state.currentGameId = "";
  state.currentMode = "";

  saveGameMixState(state);
  return state;
}

function cleanGameMixUrlParams() {
  try {
    const url = new URL(window.location.href);
    url.searchParams.delete("mixNext");
    url.searchParams.delete("completedGameId");
    url.searchParams.delete("mixPetUnlock");
    window.history.replaceState({}, "", url.href);
  } catch (err) {
    console.warn("Could not clean Game Mix URL params", err);
  }
}

function continueGameMixAfterCompletion(completedGameId) {
  const state = recordGameMixCompletedGame(completedGameId);

  if (!state) {
    clearGameMixState();
    cleanGameMixUrlParams();
    setScreen(Screen.TITLE);
    return true;
  }

  const nextGame = pickNextGameMixGame();

  if (nextGame) {
    launchGameMixGame(nextGame);
    return true;
  }

  cleanGameMixUrlParams();
  gameMixFinishedPreview = false;
  setScreen(Screen.GAME_MIX_FINISHED);
  return true;
}

function handleGameMixNextFromUrl(params) {
  if (!params || params.get("mixNext") !== "1") return false;

  const completedGameId = params.get("completedGameId") || "";
  return continueGameMixAfterCompletion(completedGameId);
}

function isGameMixPetUnlockRequest() {
  const params = new URLSearchParams(window.location.search);
  return params.get("mixPetUnlock") === "1";
}

function getGameMixCompletedGameIdFromUrl() {
  const params = new URLSearchParams(window.location.search);
  return params.get("completedGameId") || "";
}

function getExternalGameManifestById(gameId) {
  const sources = [
    window.EXTERNAL_VERSE_GAMES,
    window.EXTERNAL_VERSE_PLAYGROUND
  ];

  for (const source of sources) {
    const list = Array.isArray(source) ? source : [];

    for (const entry of list) {
      if (!entry || entry.enabled === false) continue;

      const manifest = entry.manifest;
      if (manifest && manifest.id === gameId) return manifest;
    }
  }

  return null;
}

function launchHiddenPracticeGame(gameId = HIDDEN_PRACTICE_GAME_ID) {
  const manifest = getExternalGameManifestById(gameId);
  if (!manifest) {
    console.warn(`Hidden practice game not found: ${gameId}`);
    return;
  }

  launchExternalGame(manifest);
}

function bindLongPress(element, {
  delay = 2000,
  onLongPress = () => { },
  shouldStart = () => true
} = {}) {
  if (!element) return;

  let timer = null;
  let fired = false;
  let startX = 0;
  let startY = 0;

  const clearPress = () => {
    if (timer) {
      clearTimeout(timer);
      timer = null;
    }
  };

  const startPress = (event) => {
    if (!shouldStart()) return;

    const point = event.touches?.[0] || event;
    startX = point?.clientX ?? 0;
    startY = point?.clientY ?? 0;

    fired = false;
    clearPress();

    timer = setTimeout(() => {
      timer = null;
      fired = true;
      onLongPress(event);
    }, delay);
  };

  const movePress = (event) => {
    if (!timer) return;
    const point = event.touches?.[0] || event;
    const x = point?.clientX ?? startX;
    const y = point?.clientY ?? startY;
    const dx = x - startX;
    const dy = y - startY;
    if (Math.hypot(dx, dy) > 12) {
      clearPress();
    }
  };

  const endPress = () => {
    clearPress();
  };

  element.style.webkitTouchCallout = "none";
  element.style.webkitUserSelect = "none";
  element.style.userSelect = "none";
  element.style.touchAction = "manipulation";

  element.addEventListener("contextmenu", (event) => {
    event.preventDefault();
  });

  element.addEventListener("pointerdown", startPress, { passive: true });
  element.addEventListener("pointermove", movePress, { passive: true });
  element.addEventListener("pointerup", endPress, { passive: true });
  element.addEventListener("pointercancel", endPress, { passive: true });
  element.addEventListener("pointerleave", endPress, { passive: true });

  element.addEventListener("touchstart", startPress, { passive: true });
  element.addEventListener("touchmove", movePress, { passive: true });
  element.addEventListener("touchend", endPress, { passive: true });
  element.addEventListener("touchcancel", endPress, { passive: true });

  element.addEventListener("mousedown", startPress, { passive: true });
  element.addEventListener("mousemove", movePress, { passive: true });
  element.addEventListener("mouseup", endPress, { passive: true });
  element.addEventListener("mouseleave", endPress, { passive: true });

  element.addEventListener("click", (event) => {
    if (fired) {
      event.preventDefault();
      event.stopPropagation();
      fired = false;
    }
  }, true);
}

const preloadedPracticeMenuImages =
  new Map();

function preloadPracticeMenuImage(src) {
  const safeSrc =
    String(src || "").trim();

  if (
    !safeSrc ||
    preloadedPracticeMenuImages.has(
      safeSrc
    )
  ) {
    return;
  }

  const img =
    new Image();

  img.decoding = "async";
  img.src = safeSrc;

  preloadedPracticeMenuImages.set(
    safeSrc,
    img
  );

  if (
    typeof img.decode === "function"
  ) {
    img.decode().catch(() => { });
  }
}

function preloadPracticeHubImages() {
  [
    IMG_DIR + "app_icon_controller.png",
    IMG_DIR + "app_icon_slide.png"
  ].forEach(
    preloadPracticeMenuImage
  );
}

function preloadPracticeListImages() {
  const items = [
    ...getPracticeGames(),
    ...getPlaygroundActivities()
  ];

  items.forEach((item) => {
    preloadPracticeMenuImage(
      item?.iconImage
    );
  });
}


function renderPracticeCardIcon({ icon = "🎮", iconImage = "", iconAlt = "", title = "Practice Game" } = {}) {
  const safeIcon = escapeHtml(icon || "🎮");
  const safeIconImage = escapeHtml(iconImage || "");
  const safeIconAlt = escapeHtml(iconAlt || `${title || "Practice Game"} icon`);

  if (!safeIconImage) {
    return `<span class="practice-game-icon-emoji" aria-hidden="true">${safeIcon}</span>`;
  }

  return `
    <img
      class="practice-game-icon-img"
      src="${safeIconImage}"
      alt="${safeIconAlt}"
      loading="eager"
      decoding="async"
      draggable="false"
      onerror="this.hidden=true; this.nextElementSibling.hidden=false;"
    >
    <span class="practice-game-icon-emoji" hidden aria-hidden="true">${safeIcon}</span>
  `;
}

function getPracticeGameIcon(game) {
  if (!game) return "🎮";

  const title = String(game.title || "").trim();

  const firstSymbolMatch = title.match(/^(\p{Extended_Pictographic}|\p{Emoji_Presentation}|[\u2600-\u27BF])/u);
  if (firstSymbolMatch) return firstSymbolMatch[0];

  return "🎮";
}

function getPracticeIconWindow(total, current, maxVisible = 5) {
  if (total <= 0) return [];

  const visible = Math.min(maxVisible, total);
  const half = Math.floor(visible / 2);

  let start = current - half;
  let end = start + visible;

  if (start < 0) {
    start = 0;
    end = visible;
  }

  if (end > total) {
    end = total;
    start = total - visible;
  }

  const out = [];
  for (let i = start; i < end; i++) {
    out.push(i);
  }
  return out;
}

function renderPracticeIconStrip(practiceGames, currentIndex) {
  const windowIndices = getPracticeIconWindow(practiceGames.length, currentIndex, 5);

  return windowIndices.map((gameIndex) => {
    const game = practiceGames[gameIndex];
    const icon = getPracticeGameIcon(game);
    const distance = Math.abs(gameIndex - currentIndex);

    let cls = "practice-icon";
    if (gameIndex === currentIndex) cls += " active";
    else if (distance === 1) cls += " near";
    else cls += " far";

    return `<span class="${cls}" aria-hidden="true">${icon}</span>`;
  }).join("");
}

function renderPracticeGameMedals(gameProgress) {
  const medals = [
    { mode: "easy", label: "Easy", earned: !!gameProgress?.easyCompleted },
    { mode: "medium", label: "Medium", earned: !!gameProgress?.mediumCompleted },
    { mode: "hard", label: "Hard", earned: !!gameProgress?.hardCompleted }
  ];

  return medals.map(medal => `
    <span
      class="practice-card-medal ${medal.earned ? "earned" : "unearned"}"
      aria-label="${medal.label} medal ${medal.earned ? "earned" : "not earned"}"
      title="${medal.label} medal ${medal.earned ? "earned" : "not earned"}"
    >
      ${medalIconHtml(medal.mode, "practice-card-medal-img")}
    </span>
  `).join("");
}

function getRandomPracticeGame(practiceGames) {
  const availableGames = Array.isArray(practiceGames)
    ? practiceGames.filter(game => game && game.source === "external" && game.manifest)
    : [];

  if (!availableGames.length) return null;

  const randomIndex = Math.floor(Math.random() * availableGames.length);
  return availableGames[randomIndex];
}

function renderGameMixCard() {
  return `
    <button
      class="practice-game-card practice-game-mix-card no-zoom"
      type="button"
      data-practice-game-mix
      aria-label="Play Game Mix"
    >
      <div class="practice-game-card-top">
        <div class="practice-game-icon-wrap" aria-hidden="true">
          ${renderPracticeCardIcon({
    icon: "🔀",
    title: "Game Mix"
  })}
        </div>

        <div class="practice-game-title">
          Game Mix
        </div>
      </div>

      <div class="practice-game-card-bottom practice-game-mix-bottom">
        Surprise me!
      </div>
    </button>
  `;
}

function renderPracticeHubCard({ id, title, icon, iconImage = "", iconAlt = "", cardColor, cardTextColor }) {
  return `
    <button
      class="practice-game-card practice-simple-card no-zoom"
      type="button"
      data-practice-hub-choice="${id}"
      style="--practice-card-color: ${cardColor}; --practice-card-text: ${cardTextColor};"
      aria-label="${title}"
    >
      <div class="practice-game-card-top">
        <div class="practice-game-icon-wrap" aria-hidden="true">
          ${renderPracticeCardIcon({
    icon,
    iconImage,
    iconAlt,
    title
  })}
        </div>

        <div class="practice-game-title">
          ${title}
        </div>
      </div>
    </button>
  `;
}

function renderPlaygroundActivityCard(activity) {
  return `
    <button
      class="practice-game-card practice-simple-card no-zoom"
      type="button"
      data-playground-activity-id="${activity.id}"
      style="--practice-card-color: ${activity.cardColor}; --practice-card-text: ${activity.cardTextColor};"
      aria-label="Play ${activity.title}"
    >
      <div class="practice-game-card-top">
        <div class="practice-game-icon-wrap" aria-hidden="true">
          ${renderPracticeCardIcon(activity)}
        </div>

        <div class="practice-game-title">
          ${activity.title}
        </div>
      </div>
    </button>
  `;
}

function renderPracticeGameCard(game, verseProgress) {
  const gameProgress = verseProgress?.games?.[game.id];

  return `
    <button
      class="practice-game-card no-zoom"
      type="button"
      data-practice-game-id="${game.id}"
      style="--practice-card-color: ${game.cardColor}; --practice-card-text: ${game.cardTextColor};"
      aria-label="Play ${game.title}"
    >
      <div class="practice-game-card-top">
        <div class="practice-game-icon-wrap" aria-hidden="true">
          ${renderPracticeCardIcon(game)}
        </div>

        <div class="practice-game-title">
          ${game.title}
        </div>
      </div>

      <div class="practice-game-card-bottom" aria-label="Progress for ${game.title}">
        ${renderPracticeGameMedals(gameProgress)}
      </div>
    </button>
  `;
}


function resetLearn(goTitle = false) {
  nativeLearnPartCheckpoint = null;
  nativeLearnTrackError = "";
  learnAudioInterrupted = null;
  clearLearnAudioResumeTimers(learnAudioResumeAttempt);
  learnAudioResumeAttempt = null;
  learnAudioResumeError = "";
  learnShortInstructionNeedsRender = false;
  syncLearnAudioResumeOverlay();
  const keepLearnLevel = State.learnLevel;
  const keepLearnStartScreen = State.learnStartScreen;

  State.audioMode = null;
  State.instructionPlaying = false;
  State.instructionKey = "";
  State.learnInstructionKey = "";
  State.learnInstructionReturnScreen = null;
  State.learnInstructionReady = false;
  State.learnInstructionAudioStarted = false;
  State.listenInstructionDone = false;
  State.meaningInstructionDone = false;
  State.chunksIntroDone = false;
  State.chunksReplayPromptDone = false;
  State.echoIntroPromptDone = false;
  State.removeIntroPromptDone = false;
  State.finalIntroPromptDone = false;

  State.listenDone = false;
  State.listenPlaying = false;
  State.listenAutoStarting = false;
  State.listenAutoFallbackReady = false;

  State.learnLevel = keepLearnLevel;
  State.learnStartScreen = keepLearnStartScreen;

  State.chunkDone = false;
  State.chunkRunning = false;
  State.chunkAutoStarting = false;
  State.chunkAutoFallbackReady = false;
  State.chunkIndex = 0;
  State.chunkPassCount = 0;

  State.echoDone = false;
  State.echoRunning = false;
  State.echoAutoStarting = false;
  State.echoAutoFallbackReady = false;
  State.echoNeedsSecondPass = false;
  State.echoIndex = 0;
  State.echoSpeaking = false;

  State.hideCount = 0;
  State.revealedTokenIdx = new Set();
  State.hideAutoStarting = false;
  State.hideAutoFallbackReady = false;
  State.hidePoofActive = false;
  State.hideTransitionPhase = "";
  State.sayVerseActive = false;
  State.sayVerseStartedAt = 0;
  State.sayVerseDurationMs = 0;
  State.hideReadyForFinal = false;

  reshuffleHidePlan();

  State.finalRecallAutoStarting = false;
  State.finalRecallAutoFallbackReady = false;
  State.finalRecallActive = false;
  State.finalRecallStartedAt = 0;
  State.finalRecallDurationMs = 0;
  State.finalRecallDone = false;
  State.finalRecallRevealed = false;

  stopFireworks();

  cancelLearnAudio();
  if (goTitle) {
    if (
      getDailyNewPetMissionContext()
        ?.source === "daily_new_pet"
    ) {
      returnFromDailyNewPetLearn();
      return;
    }

    go(Screen.TITLE);
  }
  render();
}

function startListenInstructionIfNeeded() {
  if (State.screen !== Screen.LISTEN) return;
  if (State.learnLevel !== "not_at_all") return;
  if (State.listenInstructionDone) return;
  if (State.listenDone || State.listenPlaying || State.instructionPlaying) return;

  playInstruction("listen", {
    doneFlag: "listenInstructionDone"
  });
}

/* Slide navigation */
function screenToIndex(screen) {
  return SCREEN_ORDER.indexOf(screen);
}

function go(nextScreen) {
  const from = State.screen;

  if (from === nextScreen) {
    State.forceSlideForward = false;
    return;
  }

  const fromIdx = screenToIndex(from);
  const toIdx = screenToIndex(nextScreen);

  if (State.isSliding) {
    State.forceSlideForward = false;
    return;
  }

  // Preserve the exact picker view and shuffle bag on the first-instruction
  // round trip. A genuinely new visit must start fresh.
  const preservePicker = isFirstLearnPickerRoundTrip(from, nextScreen);
  if (nextScreen === Screen.NEW_VERSE_PICKER && !preservePicker) {
    State.tutorialPickerLibraryProfileId = null;
    State.suggestedPickerLibraryKey = null;
    State.suggestedPickerSession = null;
    State.versePickerTopicView = null;
  }
  // Leaving the parent-area screen family expires its in-memory approval.
  parentAreaGate?.onScreenChange?.(nextScreen);

  if (from === Screen.ABOUT_ME) stopAboutMeMusic();
  if (from === Screen.TODO_DEV) stopZooTodoTutorialPageAudio({ offerRetry: true });
  if (from === Screen.VERSE_DETAIL) cancelVerseDetailListen();
  if (from === Screen.PET_UNLOCK) stopPetUnlockPackageSound();
  if (from === Screen.FLASHCARDS) window.BibloZooFlashcards?.stopSession?.();
  if (from === Screen.READ_MY_VERSE) {
    window.BibloZooReadMyVerse
      ?.stopSession?.();
  }
  if (from === Screen.DAILY_SNACK) {
    window.BibloZooDailyFeedGame?.stop?.();
  }
  if (from === Screen.NEW_VERSE_PICKER) {
    if (typeof newVersePickerInfo !== "undefined" && newVersePickerInfo) closeDialog();
    else stopNewVersePickerPreviewAudio();
  }
  State.isSliding = true;

  // A screen change invalidates any pending overlay and unlock result.
  learnAudioInterrupted = null;
  clearLearnAudioResumeTimers(learnAudioResumeAttempt);
  learnAudioResumeAttempt = null;
  learnAudioResumeError = "";
  learnShortInstructionNeedsRender = false;
  syncLearnAudioResumeOverlay();
  // stop any learn audio/echo sequence when leaving a screen
  cancelLearnAudio();

  if (from === Screen.HIDE && nextScreen !== Screen.HIDE) {
    releaseHideActivityVisuals();
    learnHideMenuPaused = false;
    appReturnPausedAt = 0;
    State.sayVerseActive = false;
    State.sayVerseStartedAt = 0;
    State.sayVerseDurationMs = 0;
  }

  if (from === Screen.FINAL_RECALL && nextScreen !== Screen.FINAL_RECALL) {
    State.finalRecallActive = false;
    State.finalRecallStartedAt = 0;
    State.finalRecallDurationMs = 0;
    State.finalRecallDone = false;
    State.finalRecallRevealed = false;
  }

  // Auto-shuffle when entering the missing-words section (no user button)
  if (nextScreen === Screen.HIDE && from !== Screen.HIDE) {
    reshuffleHidePlan();
    State.hideCount = 0;
    State.revealedTokenIdx = new Set();
    State.hideReadyForFinal = false;
  }

  // Track the exact screens involved in this transition
  State.transitionFromIdx = fromIdx;
  State.transitionToIdx = toIdx;

  // Keep the old screen centered first
  State.slideX = fromIdx;

  // Update to the new logical screen, but don't jump visually yet
  State.screen = nextScreen;
  render();
  // Render the outgoing slide before discarding its discovery state.
  if (!preservePicker && (from === Screen.NEW_VERSE_PICKER || from === Screen.LEARN_INSTRUCTION)) {
    State.suggestedPickerSession = null;
    State.versePickerTopicView = null;
  }

  if (nextScreen === Screen.VERSE_DETAIL) {
    setTimeout(() => {
      if (State.screen !== Screen.VERSE_DETAIL) return;

      const verseId = State.selectedVerseId;
      const verseProgress = getVerseProgress(verseId);

      startPetAnimationCycle(verseId, verseProgress);
    }, 0);
  } else {
    clearPetAnimationCycle();
  }


  // Give the freshly-built incoming slide one committed frame at its
  // offscreen starting position before moving it. Older WebKit can
  // otherwise coalesce both transform states and skip the visible slide.
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      if (
        !State.isSliding ||
        State.transitionFromIdx !== fromIdx ||
        State.transitionToIdx !== toIdx
      ) {
        return;
      }

      State.slideX = toIdx;
      updateSlideTransforms();

      setTimeout(() => {
        State.isSliding = false;
        State.transitionFromIdx = null;
        State.transitionToIdx = null;
        State.forceSlideForward = false;

        /*
          Menu, picker and About Me screens are already
          fully rendered in their arrived position.

          Keep that existing DOM instead of
          destroying and recreating it after the
          slide animation. Rebuilding these screens
          can make WebKit briefly repaint/redecode
          their card images or restart the About Me video.
        */
        const keepArrivedMenuScreen =
          nextScreen ===
            Screen.PRACTICE_HUB ||
          nextScreen ===
            Screen.LEARN_HUB ||
          nextScreen ===
            Screen.LISTEN_ACTIVITIES ||
          nextScreen ===
            Screen.PRACTICE ||
          nextScreen ===
            Screen.PLAYGROUND ||
          nextScreen ===
            Screen.FLASHCARDS ||
          nextScreen ===
            Screen.NEW_VERSE_PICKER ||
          nextScreen ===
            Screen.ABOUT_ME;

        if (keepArrivedMenuScreen) {
          const outgoingSlide =
            Array.from(
              app.children
            ).find(
              (child) =>
                child.classList.contains(
                  "slide"
                ) &&
                Number(
                  child.dataset.idx
                ) === fromIdx
            );

          outgoingSlide?.remove();

          renderNav();
          return;
        }

        render();
      }, 340);
    });
  });
}


/* If you jump directly (no transition), call this */
function setScreen(screen) {
  if (screen === Screen.NEW_VERSE_PICKER && State.screen !== screen) {
    State.tutorialPickerLibraryProfileId = null;
    State.suggestedPickerLibraryKey = null;
    State.suggestedPickerSession = null;
    State.versePickerTopicView = null;
  }
  if ((State.screen === Screen.NEW_VERSE_PICKER || State.screen === Screen.LEARN_INSTRUCTION) &&
      screen !== State.screen) {
    State.suggestedPickerSession = null;
    State.versePickerTopicView = null;
  }
  if (State.screen !== screen)
    parentAreaGate?.onScreenChange?.(screen);
  if (State.screen !== screen) {
    if (State.screen === Screen.TODO_DEV) stopZooTodoTutorialPageAudio({ offerRetry: true });
    if (State.screen === Screen.VERSE_DETAIL) cancelVerseDetailListen();
    if (State.screen === Screen.PET_UNLOCK) stopPetUnlockPackageSound();
  }
  if (State.screen === Screen.HIDE && screen !== Screen.HIDE) {
    releaseHideActivityVisuals();
    learnHideMenuPaused = false;
    appReturnPausedAt = 0;
  }
  // The app fade uses setScreen() rather than go(). Preserve go()'s Final
  // Test teardown so a later Learn/Back visit cannot inherit reveal/timer.
  if (State.screen === Screen.FINAL_RECALL && screen !== Screen.FINAL_RECALL) {
    State.finalRecallActive = false;
    State.finalRecallStartedAt = 0;
    State.finalRecallDurationMs = 0;
    State.finalRecallDone = false;
    State.finalRecallRevealed = false;
  }
  if (State.screen === Screen.FLASHCARDS && screen !== Screen.FLASHCARDS) {
    window.BibloZooFlashcards?.stopSession?.();
  }
  if (
    State.screen === Screen.READ_MY_VERSE &&
    screen !== Screen.READ_MY_VERSE
  ) {
    window.BibloZooReadMyVerse
      ?.stopSession?.();
  }
  if (
    State.screen === Screen.DAILY_SNACK &&
    screen !== Screen.DAILY_SNACK
  ) {
    window.BibloZooDailyFeedGame?.stop?.();
  }
  if (
    State.screen === Screen.NEW_VERSE_PICKER &&
    screen !== Screen.NEW_VERSE_PICKER
  ) {
    if (typeof newVersePickerInfo !== "undefined" && newVersePickerInfo) closeDialog();
    else stopNewVersePickerPreviewAudio();
  }
  if (State.screen !== screen) {
    // Direct navigation must release Learn audio just like go().
    // Otherwise a pending narration/echo can outlive its screen when a
    // profile change, Game Mix or a non-sliding transition uses setScreen().
    cancelLearnAudio();
    learnAudioInterrupted = null;
    clearLearnAudioResumeTimers(learnAudioResumeAttempt);
    learnAudioResumeAttempt = null;
    learnAudioResumeError = "";
    learnShortInstructionNeedsRender = false;
  }
  State.screen = screen;
  State.slideX = screenToIndex(screen);
  render();
}

function updateSlideTransforms() {
  const slides = document.querySelectorAll(".slide");

  const forceForward =
    State.isSliding &&
    State.forceSlideForward &&
    State.transitionFromIdx !== null &&
    State.transitionToIdx !== null;

  slides.forEach(slide => {
    const idx = Number(slide.dataset.idx || 0);
    let dx;

    if (forceForward) {
      if (idx === State.transitionFromIdx) {
        dx = (State.slideX === State.transitionFromIdx) ? 0 : -100;
      } else if (idx === State.transitionToIdx) {
        dx = (State.slideX === State.transitionFromIdx) ? 100 : 0;
      } else {
        dx = (idx - State.slideX) * 100;
      }
    } else {
      dx = (idx - State.slideX) * 100;
    }

    slide.style.transform = `translateX(${dx}%)`;
  });
}

/* Title carousel controls */
function titlePrev() {
  State.titleOptionIndex = (State.titleOptionIndex - 1 + TITLE_OPTIONS.length) % TITLE_OPTIONS.length;
  render();
}
function titleNext() {
  State.titleOptionIndex = (State.titleOptionIndex + 1) % TITLE_OPTIONS.length;
  render();
}

function titleRun() {
  if (!HAS_VERSE_SELECTION) {
    showDialog({
      title: "Pick a verse first 🙂",
      body: "Choose a verse from the dropdown before you start.",
      actions: [dlgBtn("OK", { onClick: closeDialog })]
    });
    return;
  }

  TITLE_OPTIONS[State.titleOptionIndex].action();
}

/* Learn level carousel controls */
function learnLevelPrev() {
  State.learnLevelIndex = (State.learnLevelIndex - 1 + LEARN_LEVEL_OPTIONS.length) % LEARN_LEVEL_OPTIONS.length;
  render();
}

function learnLevelNext() {
  State.learnLevelIndex = (State.learnLevelIndex + 1) % LEARN_LEVEL_OPTIONS.length;
  render();
}

function learnLevelRun() {
  primeNativeLearnTracks(); // real user tap before instruction slide
  const opt = LEARN_LEVEL_OPTIONS[State.learnLevelIndex];

  State.learnLevel = opt.level;
  State.learnStartScreen = opt.startScreen;

  resetLearn(false);

  if (State.learnStartScreen === Screen.ECHO) {
    startLearnInstruction("echo1");
    return;
  }

  startLearnInstruction("listen");
}

/* Practice carousel controls */
function practicePrev() {
  const games = getPracticeGames();
  if (!games.length) return;

  State.practiceIndex = (State.practiceIndex - 1 + games.length) % games.length;
  render();
}

function practiceNext() {
  const games = getPracticeGames();
  if (!games.length) return;

  State.practiceIndex = (State.practiceIndex + 1) % games.length;
  render();
}

function getReturnToScreenUrl(screenName = "practice") {
  const url = new URL("index.html", window.location.href);
  const profileId =
    window.BibloZooProfiles?.getActiveProfileId?.() || "";

  if (VERSE_ID) {
    url.searchParams.set("v", VERSE_ID);
  }

  url.searchParams.set("screen", screenName);

  if (profileId) {
    url.searchParams.set("internalReturn", "1");
    url.searchParams.set("profileId", profileId);
  }

  return url.href;
}

function getReturnToPracticeUrl() {
  const url = new URL(getReturnToScreenUrl("practice"));

  if (State.tutorialPracticeMode && isTutorialActive()) {
    url.searchParams.set("tutorialPractice", "1");
  }

  return url.href;
}

function getReturnToPlaygroundUrl() {
  return getReturnToScreenUrl("playground");
}

function appendZooTodoLaunchParams(params, { gameId = "" } = {}) {
  if (!params || !State.activeTodo) return;
  const activeTodo = State.activeTodo;
  if (!activeTodo.verseId || activeTodo.verseId !== VERSE_ID) return;

  const isCare = activeTodo.type === "feed_pet" ||
    activeTodo.type === "wake_pet";
  const isMedal = activeTodo.type === "earn_medal" &&
    !!gameId && activeTodo.gameId === gameId;
  if (!isCare && !isMedal) return;

  params.set("todoSource", "zoo_todo");
  params.set("todoType", activeTodo.type);
  params.set("todoVerseId", activeTodo.verseId);
  if (isMedal) {
    params.set("todoGameId", activeTodo.gameId);
    return;
  }
  params.set("todoPetName", activeTodo.petName || getBibloPetDisplayNameForVerseId(activeTodo.verseId));
  params.set("todoPetEmoji", activeTodo.petEmoji || getBibloPetEmojiForVerseId(activeTodo.verseId));
  params.set("todoText", activeTodo.text || getZooTodoActionText(activeTodo.type, activeTodo.petName || "BibloPet"));
}

function launchExternalGame(manifest, options = {}) {
  if (!manifest || !manifest.launchUrl || !VERSE_ID) return;

  const profileId =
    window.BibloZooProfiles?.getActiveProfileId?.() || "";

  const params = new URLSearchParams({
    verseId: VERSE_ID,
    ref: VERSE_REF || "",
    translation: TRANSLATION || "",
    returnTo: getReturnToPracticeUrl(),
    source: "verse_memory_app",
    profileId
  });

  if (options.mix) {
    params.set("mix", "1");
  }

  if (options.mode) {
    params.set("mode", options.mode);
  }

  appendZooTodoLaunchParams(params, { gameId: manifest.id });

  navigateToExternalPage(
  `${manifest.launchUrl}?${params.toString()}`
);
}

function launchExternalPlaygroundActivity(manifest) {
  if (!manifest || !manifest.launchUrl || !VERSE_ID) return;

  const profileId =
    window.BibloZooProfiles?.getActiveProfileId?.() || "";

  const params = new URLSearchParams({
    verseId: VERSE_ID,
    ref: VERSE_REF || "",
    translation: TRANSLATION || "",
    returnTo: getReturnToPlaygroundUrl(),
    source: "verse_memory_app",
    profileId
  });

  appendZooTodoLaunchParams(params);

  navigateToExternalPage(
  `${manifest.launchUrl}?${params.toString()}`
);
}

function practiceRun() {
  const games = getPracticeGames();
  const g = games[State.practiceIndex];
  if (!g) return;

  if (g.source === "external") {
    launchExternalGame(g.manifest);
    return;
  }

  console.warn("Practice game is not external and cannot be launched:", g);
}

/* Build verse display with hidden items */
function underscoresForWord(word) {
  if (!word) return "";
  const first = word[0];
  const restLen = Math.max(0, word.length - 1);
  return first + "_".repeat(restLen);
}

function isTokenHidden(tokenIdx) {
  if (State.revealedTokenIdx.has(tokenIdx)) return false;
  // hidden if it's in first hideCount items of the mixed plan
  for (let i = 0; i < Math.min(State.hideCount, planMixed.length); i++) {
    if (planMixed[i].tokenIndex === tokenIdx) return true;
  }
  return false;
}

function hideInfoForToken(tokenIdx) {
  for (let i = 0; i < Math.min(State.hideCount, planMixed.length); i++) {
    const item = planMixed[i];
    if (item.tokenIndex === tokenIdx) return item;
  }
  return null;
}

function isTrailingLearnPunctuation(token) {
  if (token?.type !== TokenType.PUNCT) {
    return false;
  }

  const text = String(token.text || "");

  return (
    /^[,.;:!?%…)\]}]+(?:["”’]+)?$/.test(text) ||
    /^[”’]+$/.test(text)
  );
}

function verseNode(options = {}) {
  const verseTokens = options.tokens || tokens;
  const hiddenAt = options.hiddenAt || isTokenHidden;
  const infoAt = options.infoAt || hideInfoForToken;
  const revealedIndices = options.revealed || State.revealedTokenIdx;
  const p = document.createElement("p");
  p.className = "verse";

  let tokenAnimationIndex = 0;

  function makeLearnTokenSpan(text, className = "") {
    const span = document.createElement("span");
    span.className = `learn-token${className ? " " + className : ""}`;
    span.style.setProperty("--token-index", String(tokenAnimationIndex));
    span.textContent = text;
    tokenAnimationIndex += 1;
    return span;
  }

  function appendWithTrailingPunctuation(
    node,
    tokenIndex
  ) {
    const nextToken = verseTokens[tokenIndex + 1];

    if (!isTrailingLearnPunctuation(nextToken)) {
      p.appendChild(node);
      return false;
    }

    const group = document.createElement("span");
    group.className =
      "learn-token-with-punctuation";

    group.appendChild(node);
    group.appendChild(
      makeLearnTokenSpan(nextToken.text)
    );

    p.appendChild(group);

    return true;
  }

  for (let i = 0; i < verseTokens.length; i++) {
    const t = verseTokens[i];

    if (t.type === TokenType.SPACE) {
      p.appendChild(document.createTextNode(t.text));
      continue;
    }

    if (!hiddenAt(i)) {
      const visibleSpan =
        revealedIndices.has(i)
          ? makeLearnTokenSpan(
            t.text,
            "revealed-word"
          )
          : makeLearnTokenSpan(t.text);

      if (
        appendWithTrailingPunctuation(
          visibleSpan,
          i
        )
      ) {
        i += 1;
      }

      continue;
    }

    const info = infoAt(i);
    const isEmoji = info?.type === "emoji";
    const isImage = info?.type === "image";

    const span = makeLearnTokenSpan(
      isEmoji
        ? (info.emoji || "❓")
        : isImage
          ? ""
          : underscoresForWord(t.text),
      "hintable no-zoom " +
      (isEmoji
        ? "emoji"
        : isImage
          ? "image"
          : "underscore")
    );

    if (isImage) {
      const src =
        getAndymojiSrc(info?.image);

      if (src) {
        const img =
          document.createElement("img");

        img.className =
          "learn-word-image";
        img.alt = "";
        img.width = 512;
        img.height = 512;
        img.draggable = false;

        img.onload = () => {
          scheduleSmartLearnTextFit(document);
        };

        img.onerror = () => {
          span.classList.remove("image");
          span.classList.add("emoji");
          span.textContent = "❓";

          scheduleSmartLearnTextFit(document);
        };

        img.src = src;

        span.appendChild(img);
      } else {
        span.classList.remove("image");
        span.classList.add("emoji");
        span.textContent = "❓";
      }
    }

    if (options.interactive !== false) span.onclick = () => {
      revealedIndices.add(i);

      const revealed = document.createElement("span");
      revealed.className = "learn-token revealed-word";
      revealed.style.setProperty(
        "--token-index",
        span.style.getPropertyValue("--token-index") || "0"
      );
      revealed.textContent = t.text;

      span.replaceWith(revealed);

      scheduleSmartLearnTextFit(document);
    };

    if (
      appendWithTrailingPunctuation(
        span,
        i
      )
    ) {
      i += 1;
    }
  }

  return p;
}

function finalRecallNode(showVerse = false) {
  const p = document.createElement("p");
  p.className = "verse";

  function appendWithTrailingPunctuation(
    node,
    tokenIndex
  ) {
    const nextToken = tokens[tokenIndex + 1];

    if (!isTrailingLearnPunctuation(nextToken)) {
      p.appendChild(node);
      return false;
    }

    const group = document.createElement("span");
    group.className =
      "learn-token-with-punctuation";

    group.appendChild(node);
    group.appendChild(
      document.createTextNode(nextToken.text)
    );

    p.appendChild(group);

    return true;
  }

  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];

    if (t.type === TokenType.SPACE) {
      p.appendChild(document.createTextNode(t.text));
      continue;
    }

    let node;

    if (showVerse) {
      node = document.createTextNode(t.text);
    } else if (t.type === TokenType.WORD) {
      const letters = Array.from(t.text);
      const first = letters[0] || "";
      const missingCount = Math.max(0, letters.length - 1);
      const span = document.createElement("span");
      span.className =
        "hintable no-zoom underscore final-recall-missing-word";
      // Screen readers hear the actual first-letter clue and how many
      // letters are missing, never an invented word or the hidden answer.
      if (missingCount) {
        span.setAttribute(
          "aria-label",
          `${first}, ${missingCount} ${missingCount === 1 ? "letter" : "letters"} missing`
        );
      }
      span.appendChild(document.createTextNode(first));

      if (missingCount) {
        const line = document.createElement("span");
        line.className = "final-recall-remaining-line";
        line.setAttribute("aria-hidden", "true");
        line.dataset.finalTokenIndex = String(i);
        // This count-based fallback is overridden by measured Baloo
        // glyph widths before smart fitting, including when fonts load.
        line.style.width = `${(missingCount * 0.55).toFixed(2)}em`;
        span.appendChild(line);
      }

      node = span;
    } else {
      node = document.createTextNode(t.text);
    }

    if (
      appendWithTrailingPunctuation(
        node,
        i
      )
    ) {
      i += 1;
    }
  }

  return p;
}

function instructionAudioFile(key) {
  return `${AUDIO_DIR}instructions_${key}.mp3`;
}

// The overlay lives outside #app, so rendering a recovery control never
// changes the verse card's fit measurements or the bottom coach region.
function isLearnAudioOverlayRecovery(recovery) {
  return !!recovery && recovery.screen === State.screen &&
    (["listen", "chunk", "echo"].includes(recovery.mode) ||
      (recovery.mode === "meaning" && meaningIdentityMatches(recovery)));
}

// Patch 72.1C: Learn keeps its original listen/chunk/echo recovery.
// Zoo Escape presents the pauses, and observes the actual verified outcome.
let learnZooEscape = null;
let learnZooRecovery = null;
let learnZooHoldingForSurprise = false;
let learnZooCue = null;
let learnZooCueVerified = false;
let learnZooCueGeneration = 0;
function beginLearnZooRecovery(info = {}) {
  const recovery = learnAudioInterrupted;
  if (!isLearnAudioOverlayRecovery(recovery)) return false;
  if (info?.plannedSurprise) {
    if (recovery.mode === "meaning") return false;
    // Selected Break/Escape: verify ONLY the fixed BibloPet unlock cue
    // during Let's go. The original Listen / Chunks / Echo narration,
    // checkpoints and quiet-turn clocks stay frozen until LOCK GATE.
    ++learnZooCueGeneration;
    const token = learnZooCueGeneration;
    learnZooCueVerified = false;
    learnZooCue?.stop();
    return learnZooCue?.playFromGesture({
      isMuted: () => muted, assetRoot: "",
      isCurrent: () => token === learnZooCueGeneration &&
        !document.hidden && State.screen === recovery.screen &&
        learnAudioInterrupted === recovery && learnZooRecovery === recovery
    }).then(ok => {
      if (token !== learnZooCueGeneration || document.hidden ||
          learnAudioInterrupted !== recovery) return false;
      if (ok === true) learnZooCueVerified = true;
      return ok === true;
    }, () => false) || false;
  }
  const started = resumeInterruptedLearnAudio(); // inside the real click
  if (!started) return false;
  return new Promise(resolve => {
    function check() {
      if (document.hidden || State.screen !== recovery.screen) return resolve(false);
      if (learnAudioResumeAttempt?.recovery === recovery) {
        setTimeout(check, 65);
      } else if (learnAudioInterrupted === recovery || learnAudioResumeError) {
        resolve(false);
      } else {
        // Only advancing Learn narration was verified by the activity owner
        // before finishLearnAudioResumeAttempt cleared this attempt.
        resolve(!learnAudioResumeAttempt && !learnAudioInterrupted);
      }
    }
    check();
  });
}

function ensureLearnAudioResumeOverlay() {
  let overlay = document.getElementById("learnAudioResumeOverlay");
  if (overlay) return overlay;
  if (!document.body) return null;

  overlay = document.createElement("div");
  overlay.id = "learnAudioResumeOverlay";
  overlay.hidden = true;
  overlay.setAttribute("role", "dialog");
  overlay.setAttribute("aria-modal", "true");
  overlay.setAttribute("aria-labelledby", "learnAudioResumeTitle");
  overlay.innerHTML = window.BibloZooWelcomeBack?.markup?.("learn") || `
    <div class="learn-audio-resume-card bz-welcome-card">
      <h2 class="bz-welcome-title" id="learnAudioResumeTitle">Welcome back!</h2>
      <button class="learn-audio-resume-button bz-welcome-action no-zoom"
        type="button" id="learnAudioResumeButton" data-no-ui-sound>Let's go!</button>
      <p class="learn-audio-resume-status bz-welcome-status"
        id="learnAudioResumeStatus" role="status" aria-live="polite" hidden></p>
    </div>`;
  document.body.appendChild(overlay);
  const action = overlay.querySelector("#learnAudioResumeButton");
  if (!isNativeLearnListenMode() &&
      window.BibloZooZooEscape?.create && window.BibloZooWelcomeBack?.markup) {
    // N5b.3: native-only lesson recovery is a plain explicit retry, NOT
    // a Zoo Escape/ZOO BREAK triggered by unconverted or missing clips.
    learnZooCue = window.BibloZooWelcomeBackReturn?.createZooAudioCue?.() || null;
    if (learnZooCue) action?.setAttribute("data-no-ui-sound", "");
    learnZooEscape = window.BibloZooZooEscape.create({
      // Learn is never a recreational Zoo surprise source on any platform.
      surpriseEnabled: false,
      recoveryOnly: true,
      preselectWelcomeSurprise: false,
      overlay, verseId: () => VERSE_ID,
      petName: () => getBibloPetDisplayNameForVerseId(VERSE_ID),
      getSoundContext: () => appAudioUnlocked && !appAudioRecoveryPending
        ? appAudioContext : null,
      isSoundMuted: () => muted,
      recover: beginLearnZooRecovery,
      onSurpriseStart: () => {
        learnZooHoldingForSurprise = true;
        // Cue-first: the original interrupted lesson has not restarted, so
        // pausing it again can invalidate its native part/gap checkpoint.
        // Legacy non-cue recovery still uses its old verified re-pause.
        if (!learnZooCueVerified) pauseLearnAudioForInterruption();
      },
      onRecovered: () => {
        if (!learnZooHoldingForSurprise) {
          if (learnZooCueVerified) {
            // Cue verified but provisional odds commit did NOT produce a pet.
            // Never dismiss Welcome Back with the lesson still frozen.
            learnZooCue?.stop();
            learnZooCueVerified = false;
            ++learnZooCueGeneration;
            learnZooEscape.start();
            overlay.hidden = false;
            return;
          }
          learnZooRecovery = null;
          overlay.hidden = true;
          return;
        }
        // LOCK GATE is the second real gesture. Retire the cue before the
        // original Learn owner starts sound and verifies its source clock.
        learnZooCue?.stop();
        learnZooCueVerified = false;
        ++learnZooCueGeneration;
        const recovery = learnZooRecovery;
        const resume = learnAudioInterrupted
          ? beginLearnZooRecovery() : Promise.resolve(false);
        const finish = ok => {
          if (document.hidden || State.screen !== recovery?.screen ||
              learnZooRecovery !== recovery) return;
          learnZooHoldingForSurprise = false;
          if (ok === true) {
            learnZooRecovery = null;
            overlay.hidden = true;
          } else {
            // Failed native/HTML narration remains frozen and retryable.
            learnZooEscape.start();
            syncLearnAudioResumeOverlay();
          }
        };
        Promise.resolve(resume).then(finish, () => finish(false));
      },
      onExit: () => {
        learnZooCue?.stop();
        ++learnZooCueGeneration;
        learnZooCueVerified = false;
        learnZooHoldingForSurprise = false;
        learnZooRecovery = null;
        go(Screen.TITLE);
      }
    });
  }
  if (!learnZooEscape && action) action.onclick = resumeInterruptedLearnAudio;
  return overlay;
}

function syncLearnAudioResumeOverlay() {
  if (learnZooHoldingForSurprise && learnZooEscape) {
    // Keep the pet rescue in front while Learn owns a second intentional
    // pause or the final-pen gesture is re-verifying native narration.
    const overlay = document.getElementById("learnAudioResumeOverlay");
    if (overlay) overlay.hidden = document.hidden;
    return;
  }
  const recovery = learnAudioResumeAttempt?.recovery || learnAudioInterrupted;
  // The menu's genuine Close gesture can resume native playback without
  // treating an intentional in-app pause as an OS interruption. Preserve the
  // existing Welcome Back gate for real inactivity or a failed menu resume.
  const show = !document.hidden && !learnMenuOpen &&
    !learnAudioResumeAttempt?.menuClose &&
    isLearnAudioOverlayRecovery(recovery);
  const existing = document.getElementById("learnAudioResumeOverlay");
  if (!show) {
    // The owner may verify playback before the Zoo controller's Promise
    // settles. Keep its dialog visible for the final verified callback;
    // otherwise the controller would see a hidden overlay and miss success.
    const finishingZoo = !!learnZooEscape && !!learnZooRecovery &&
      !recovery && !document.hidden && State.screen === learnZooRecovery.screen;
    if (existing && !finishingZoo) existing.hidden = true;
    if (!finishingZoo && !recovery) learnZooRecovery = null;
    return;
  }
  const overlay = ensureLearnAudioResumeOverlay();
  if (!overlay) return;
  window.BibloZooWelcomeBack?.populate?.(overlay);
  overlay.hidden = false;
  if (learnZooEscape) {
    if (learnZooRecovery !== recovery) {
      learnZooRecovery = recovery;
      learnZooEscape.start();
    }
    // Zoo Escape owns the button, retry count, and staged rescue visuals.
    return;
  }
  const button = overlay.querySelector("#learnAudioResumeButton");
  window.BibloZooWelcomeBack?.setAction?.(overlay, {
    busy: !!learnAudioResumeAttempt,
    retry: !!learnAudioResumeError
  });
  if (button) button.disabled = !!learnAudioResumeAttempt;
  const status = overlay.querySelector("#learnAudioResumeStatus");
  // R11 / LEARN-01: shared Welcome Back already rotates its playful
  // progress message in the reserved action/button slot. Never mirror that
  // message into this separate aria-live status row underneath it. Keep the
  // row available for a REAL failed verification / "Try again!" explanation.
  // If shared markup is unavailable, retain a nonduplicated busy status
  // for the older local fallback that has no progress slot.
  const hasInlineProgress = !!overlay.querySelector("[data-welcome-back-progress]");
  status.textContent = learnAudioResumeAttempt
    ? (hasInlineProgress ? "" : "Checking sound...")
    : learnAudioResumeError;
  status.hidden = !status.textContent;
}

function clearLearnAudioResumeTimers(attempt) {
  if (!attempt) return;
  clearTimeout(attempt.watchdog);
  clearTimeout(attempt.progressTimer);
  attempt.watchdog = null;
  attempt.progressTimer = null;
}

// Learn's HTML narration is the audio that must actually be working.
// A resolved play() or a recovered UI-effect AudioContext is not evidence.
// The existing 3.5s attempt watchdog bounds these small progress polls.
function verifyLearnNarrationProgress(attempt, narrationSrc, startingTime) {
  if (learnAudioResumeAttempt !== attempt || attempt.narrationVerified ||
      attempt.progressTimer != null) return;
  const check = () => {
    attempt.progressTimer = null;
    if (learnAudioResumeAttempt !== attempt || document.hidden ||
        State.screen !== attempt.recovery.screen || audioEl.src !== narrationSrc) return;
    const position = Number(audioEl.currentTime);
    if (Number.isFinite(position) && position > startingTime + 0.03 &&
        (!audioEl.paused || audioEl.ended)) {
      attempt.narrationVerified = true;
      finishLearnAudioResumeAttempt(attempt);
      return;
    }
    if (audioEl.error) return failLearnAudioResumeAttempt(attempt);
    attempt.progressTimer = setTimeout(check, 80);
  };
  check();
}

function finishLearnAudioResumeAttempt(attempt) {
  if (learnAudioResumeAttempt !== attempt ||
      (!attempt.narrationVerified && !attempt.quietPhaseVerified) ||
      document.hidden || State.screen !== attempt.recovery.screen) {
    return;
  }
  clearLearnAudioResumeTimers(attempt);
  learnAudioResumeAttempt = null;
  learnAudioResumeError = "";
  syncLearnAudioResumeOverlay();
  if (attempt.recovery.mode === "chunk" || attempt.recovery.mode === "echo") render();
}

function failLearnAudioResumeAttempt(attempt) {
  if (learnAudioResumeAttempt !== attempt) return;
  clearLearnAudioResumeTimers(attempt);
  learnAudioResumeAttempt = null;
  cancelLearnAudio();
  if (State.screen !== attempt.recovery.screen) {
    syncLearnAudioResumeOverlay();
    return;
  }
  learnAudioInterrupted = attempt.recovery;
  learnAudioResumeError = "Sound isn't ready yet. Please try again.";
  if (!document.hidden) render();
}

function resumeInterruptedLearnAudio(fromMenuClose = false, fromManualPause = false) {
  const recovery = learnAudioInterrupted;
  if (document.hidden || learnMenuOpen || learnAudioResumeAttempt ||
      !isLearnAudioOverlayRecovery(recovery)) return false;

  // The genuine tap begins optional UI sound recovery and HTML narration.
  // An unrelated UI AudioContext must never veto successfully advancing
  // narration. Keep unlockAppAudio() best-effort and non-blocking.
  if (muted && recovery.mode !== "meaning") toggleMute();
  // An iOS native-only Listen resume must not create or unlock Web sound.
  // Existing Web/PWA/Android HTML recovery keeps its previous UI primer.
  if (recovery.mode !== "meaning" &&
      window.BibloZooNativeLearnListen?.isAvailable?.() !== true) {
    try { void Promise.resolve(unlockAppAudio()).catch(() => {}); }
    catch (_) { /* Optional UI effects may remain silent. */ }
  }
  const attempt = { recovery, narrationVerified: false, progressTimer: null,
    watchdog: null, menuClose: fromMenuClose === true, manualPause: fromManualPause === true };
  learnAudioResumeAttempt = attempt;
  learnAudioInterrupted = null;
  learnAudioResumeError = "";

  if (recovery.mode === "meaning") {
    startMeaningFromGesture(recovery.positionMs || 0);
  } else if (recovery.mode === "listen") {
    listenPlay(recovery.listenMode, recovery.positionMs || 0);
  } else if (recovery.mode === "chunk") {
    primeNativeLearnTracks(); // actual Welcome Back tap, not after slide
    learnAudioInterrupted = recovery;
    void startChunkFlow();
  } else if (recovery.mode === "echo") {
    primeNativeLearnTracks();
    learnAudioInterrupted = recovery;
    void startEchoFlow();
  }

  // A play() request can resolve even when the media timeline is frozen.
  // Only verified currentTime progress clears the gate; the watchdog keeps a
  // hung play() or frozen timeline retryable, without changing Learn progress.
  attempt.watchdog = setTimeout(() => failLearnAudioResumeAttempt(attempt),
    isNativeLearnTracksMode() && ["chunk", "echo", "meaning"].includes(recovery.mode)
      ? 7500 : 3500);
  syncLearnAudioResumeOverlay();
  return true;
}

// Intentional pause is transient activity state, not a Welcome Back or Zoo
// recovery request. Capture through the existing owner before retiring it.
function pauseLearnSequenceManually() {
  if (State.learnManualPause || State.isSliding || document.hidden || learnMenuOpen ||
      learnAudioInterrupted || learnAudioResumeAttempt) return false;
  if (!((State.screen === Screen.CHUNKS && State.chunkRunning) ||
        (State.screen === Screen.ECHO && State.echoRunning))) return false;
  pauseLearnAudioForInterruption();
  const recovery = learnAudioInterrupted;
  if (!recovery || !["chunk", "echo"].includes(recovery.mode)) return false;
  State.learnManualPause = { ...recovery, verseId: VERSE_ID };
  learnAudioInterrupted = null;
  learnAudioResumeError = "";
  render();
  return true;
}

function resumeLearnSequenceManually() {
  const paused = State.learnManualPause;
  if (!paused || paused.screen !== State.screen || paused.verseId !== VERSE_ID ||
      State.isSliding || document.hidden || learnMenuOpen ||
      learnAudioInterrupted || learnAudioResumeAttempt) return false;
  State.learnManualPause = null;
  learnAudioInterrupted = paused;
  // Same verified playback path as Welcome Back, but no overlay on a normal
  // manual resume. A real failure/interruption re-enters ordinary recovery.
  if (!resumeInterruptedLearnAudio(true, true)) {
    State.learnManualPause = paused;
    learnAudioInterrupted = null;
    return false;
  }
  render();
  return true;
}

function pauseLearnAudioForInterruption() {
  if (State.learnManualPause) return;
  // A second iOS task switch during a Zoo cue/pet/LOCK GATE invalidates
  // that sound attempt; never reuse the earlier AVAudioPlayer clock proof.
  if ((typeof learnZooCueVerified !== "undefined" && learnZooCueVerified) ||
      (typeof learnZooHoldingForSurprise !== "undefined" &&
        learnZooHoldingForSurprise)) {
    learnZooCue?.stop();
    learnZooCueVerified = false;
    ++learnZooCueGeneration;
  }
  if (learnMenuOpen) return;
  if (learnAudioResumeAttempt) {
    // A second background event while restoration is pending cannot be
    // allowed to complete the old attempt after a later foreground return.
    const recovery = learnAudioResumeAttempt.recovery;
    if (recovery.mode === "meaning" && State.meaningActivity)
      recovery.positionMs = meaningPositionMs(State.meaningActivity);
    clearTimeout(learnAudioResumeAttempt.watchdog);
    learnAudioResumeAttempt = null;
    cancelLearnAudio();
    learnAudioInterrupted = recovery;
    return;
  }
  if (learnAudioInterrupted) return;
  const screen = State.screen;

  // These short narrations are also printed on screen. End their audio-only
  // wait and make the ORIGINAL instruction button available on return.
  if (screen === Screen.LEARN_INSTRUCTION && !State.learnInstructionReady) {
    cancelLearnAudio();
    State.learnInstructionAudioStarted = true;
    State.learnInstructionReady = true;
    learnShortInstructionNeedsRender = true;
    return;
  }
  if (State.instructionPlaying && activeLearnInstructionRequest &&
      [Screen.LISTEN, Screen.MEANING].includes(screen)) {
    const request = activeLearnInstructionRequest;
    cancelLearnAudio();
    if (request.doneFlag) State[request.doneFlag] = true;
    learnShortInstructionNeedsRender = true;
    return;
  }

  let recovery = null;
  if (screen === Screen.MEANING && State.meaningActivity &&
      meaningIdentityMatches(State.meaningActivity)) {
    const activity = State.meaningActivity;
    recovery = { screen, mode: "meaning", verseId: activity.verseId,
      profileId: activity.profileId, positionMs: meaningPositionMs(activity) };
  } else if (screen === Screen.CHUNKS && (State.chunkRunning || State.chunkAutoStarting)) {
    const checkpoint = isNativeLearnTracksMode() &&
      nativeLearnPartCheckpoint?.verseId === VERSE_ID &&
      nativeLearnPartCheckpoint.mode === "chunk" ? nativeLearnPartCheckpoint : null;
    const web = State.learnWebPart?.verseId === VERSE_ID &&
      State.learnWebPart.mode === "chunk" && State.learnWebPart.src === audioEl.src
      ? State.learnWebPart : null;
    const quiet = (isNativeLearnTracksMode() || web) &&
      nativeLearnQuietCheckpoint?.verseId === VERSE_ID &&
      nativeLearnQuietCheckpoint.mode === "chunk" &&
      nativeLearnQuietCheckpoint.phase === "chunk-gap"
      ? nativeLearnQuietCheckpoint : null;
    recovery = {
      screen, mode: "chunk",
      index: quiet?.index ?? checkpoint?.index ?? web?.index ??
        (State.chunkRunning ? State.chunkIndex : 0),
      ...(quiet ? { positionMs: 0, quietPhase: quiet.phase,
          quietRemainingMs: quiet.remainingMs } :
        checkpoint ? { positionMs: checkpoint.positionMs } :
        web ? { positionMs: Math.max(0, Math.round((Number(audioEl.currentTime) || 0) * 1000)) } : {})
    };
  } else if (screen === Screen.ECHO && (State.echoRunning || State.echoAutoStarting)) {
    const checkpoint = isNativeLearnTracksMode() &&
      nativeLearnPartCheckpoint?.verseId === VERSE_ID &&
      nativeLearnPartCheckpoint.mode === "echo" ? nativeLearnPartCheckpoint : null;
    const web = State.learnWebPart?.verseId === VERSE_ID &&
      State.learnWebPart.mode === "echo" && State.learnWebPart.src === audioEl.src
      ? State.learnWebPart : null;
    const quiet = (isNativeLearnTracksMode() || web) &&
      nativeLearnQuietCheckpoint?.verseId === VERSE_ID &&
      nativeLearnQuietCheckpoint.mode === "echo" &&
      nativeLearnQuietCheckpoint.phase === "echo-repeat"
      ? nativeLearnQuietCheckpoint : null;
    recovery = {
      screen, mode: "echo",
      index: quiet?.index ?? checkpoint?.index ?? web?.index ??
        (State.echoRunning ? State.echoIndex : 0),
      ...(quiet ? { positionMs: 0, quietPhase: quiet.phase,
          quietRemainingMs: quiet.remainingMs } :
        checkpoint ? { positionMs: checkpoint.positionMs } :
        web ? { positionMs: Math.max(0, Math.round((Number(audioEl.currentTime) || 0) * 1000)) } : {})
    };
  } else if (screen === Screen.LISTEN && (State.listenPlaying || State.listenAutoStarting)) {
    const checkpoint = isNativeLearnListenMode() &&
      nativeListenCheckpoint?.verseId === VERSE_ID
      ? nativeListenCheckpoint : null;
    recovery = {
      screen, mode: "listen",
      listenMode: checkpoint?.mode ||
        (State.listenPlaying ? State.audioMode : "listen_ref"),
      ...(isNativeLearnListenMode() ? {
        verseId: VERSE_ID, positionMs: checkpoint?.positionMs || 0
      } : {})
    };
  }
  if (!recovery) return;

  cancelLearnAudio();
  learnAudioInterrupted = recovery;
  learnAudioResumeError = "";
  State.listenAutoStarting = false;
  State.listenAutoFallbackReady = true;
  State.chunkAutoStarting = false;
  State.chunkAutoFallbackReady = true;
  State.echoAutoStarting = false;
  State.echoAutoFallbackReady = true;
}

document.addEventListener("visibilitychange", () => {
  if (document.hidden) pauseLearnAudioForInterruption();
  else if (learnAudioInterrupted || learnShortInstructionNeedsRender) {
    learnShortInstructionNeedsRender = false;
    render();
  }
});
window.addEventListener("pagehide", pauseLearnAudioForInterruption);
window.addEventListener("blur", () => {
  if (State.screen !== Screen.MEANING || !State.meaningActivity) return;
  pauseLearnAudioForInterruption();
  if (!document.hidden && learnAudioInterrupted) render();
});
window.addEventListener("pageshow", () => {
  if (!document.hidden && (learnAudioInterrupted || learnShortInstructionNeedsRender)) {
    learnShortInstructionNeedsRender = false;
    render();
  }
});

function waitForAudioEnd() {
  return new Promise((resolve) => {
    let settled = false;
    const finish = (completed) => {
      if (settled) return;
      settled = true;
      audioEl.removeEventListener("ended", onEnd);
      audioEl.removeEventListener("error", onError);
      if (activeLearnAudioWaitCancel === cancel) activeLearnAudioWaitCancel = null;
      resolve(completed);
    };
    const onEnd = () => finish(true);
    const onError = () => finish(false);
    const cancel = () => finish(false);
    if (activeLearnAudioWaitCancel) activeLearnAudioWaitCancel();
    activeLearnAudioWaitCancel = cancel;
    audioEl.addEventListener("ended", onEnd);
    audioEl.addEventListener("error", onError);
  });
}

function waitForPausableDelay(ms, generation = echoCancelToken, onRemaining = null) {
  return new Promise((resolve) => {
    let remaining = ms;
    let last = performance.now();

    function tick() {
      if (generation !== echoCancelToken) return resolve(false);
      const now = performance.now();
      if (!learnMenuOpen && !document.hidden) remaining -= now - last;
      last = now;
      if (typeof onRemaining === "function") onRemaining(Math.max(0, remaining));
      if (remaining <= 0) return resolve(true);
      setTimeout(tick, 50);
    }
    tick();
  });
}

async function playInstruction(key, { doneFlag = null, delayMs = 0, after = null } = {}) {
  if (document.hidden) return;
  const my = ++echoCancelToken;
  activeLearnInstructionRequest = { key, doneFlag, delayMs, after };

  State.instructionPlaying = true;
  State.instructionKey = key;
  State.audioMode = "instruction";
  render();

  try {
    if (delayMs > 0) {
      await new Promise(r => setTimeout(r, delayMs));
      if (my !== echoCancelToken) return;
    }

    const file = instructionAudioFile(key);
    if (isNativeLearnTracksMode()) {
      const id = nativeInstructionSoundId(key);
      const result = id && !muted
        ? await window.BibloZooNativeLearnTracks.play(id)
        : { ended: false, reason: "muted-or-unknown-instruction" };
      if (my !== echoCancelToken || document.hidden) return;
      // Original short prompt is nonblocking; the text remains on screen
      // and failure does not corrupt the lesson or trigger a Zoo Escape.
      if (!result.ended) {
        if (doneFlag) State[doneFlag] = true;
        return;
      }
    } else {
      setAudioSrc(file);
      audioEl.currentTime = 0;

      try {
        await safePlay();
    } catch (e) {
      if (my !== echoCancelToken || document.hidden) return;
      if (e?.name === "NotAllowedError" || e?.name === "AbortError") {
        // Short instructions are readable on screen. The next normal
        // activity button provides the gesture for reactivating audio.
        if (doneFlag) State[doneFlag] = true;
        return;
      }
      showDialog({
        title: "Instruction audio missing",
        body: `Couldn't play: ${file}`,
        actions: [dlgBtn("OK", { onClick: closeDialog })]
      });
      return;
    }

      const ended = await waitForAudioEnd();
      if (my !== echoCancelToken || document.hidden) return;
      if (!ended) {
        if (doneFlag) State[doneFlag] = true;
        return;
      }
    }

    if (doneFlag) {
      State[doneFlag] = true;
    }

    State.instructionPlaying = false;
    State.instructionKey = "";
    State.audioMode = null;
    setAudioSrc(AUDIO_FILE);
    render();

    if (typeof after === "function") {
      after();
    }
  } finally {
    if (my === echoCancelToken) {
      activeLearnInstructionRequest = null;
      State.instructionPlaying = false;
      State.instructionKey = "";
      if (State.audioMode === "instruction") {
        State.audioMode = null;
      }
      setAudioSrc(AUDIO_FILE);
      render();
    }
  }
}

// N5b.2: only packaged .audiotest iOS uses native narration in Listen.
// Keep the same HTML audio source, timing and completion for Web/PWA/Android.
function isNativeLearnListenMode() {
  return window.BibloZooNativeLearnListen?.isAvailable?.() === true;
}

function handleNativeLearnListenEvent(event) {
  if (!isNativeLearnListenMode() || !event ||
      event.verseId !== VERSE_ID || State.screen !== Screen.LISTEN) return;

  // A native UIKit App Switcher inactive signal can arrive while WebKit is
  // still visibly rendering the thumbnail. Preserve current stage/checkpoint
  // and enter the existing owner-controlled Welcome Back immediately.
  if (event.kind === "interrupted") {
    nativeListenCheckpoint = {
      verseId: event.verseId,
      mode: event.stage === "verse" ? "listen_verse" : "listen_ref",
      positionMs: event.positionMs || 0
    };
    if (State.listenPlaying || learnAudioResumeAttempt)
      pauseLearnAudioForInterruption();
    if (!document.hidden) render();
    return;
  }
  if (!State.listenPlaying || document.hidden || muted ||
      learnAudioInterrupted) return;

  const mode = event.stage === "verse" ? "listen_verse" : "listen_ref";
  if (event.kind === "stage" || event.kind === "playing" ||
      event.kind === "progress" || event.kind === "stage-ended") {
    State.audioMode = mode;
    nativeListenCheckpoint = {
      verseId: event.verseId, mode,
      positionMs: event.positionMs || 0
    };
    const attempt = learnAudioResumeAttempt;
    if (attempt?.recovery?.mode === "listen") {
      // A native player timeline must actually progress before Welcome Back
      // closes. A resolved AVAudioPlayer.play() / UI pop never passes.
      const expectedMode = attempt.recovery.listenMode || "listen_ref";
      const previousMs = Number(attempt.recovery.positionMs) || 0;
      if (event.kind === "stage-ended" ||
          (event.kind === "progress" &&
            (mode !== expectedMode ||
              event.positionMs > previousMs + 40))) {
        attempt.narrationVerified = true;
        finishLearnAudioResumeAttempt(attempt);
      }
    }
    if (event.kind === "stage") render();
    return;
  }
  if (event.kind === "failed") {
    if (learnAudioResumeAttempt?.recovery?.mode === "listen") {
      failLearnAudioResumeAttempt(learnAudioResumeAttempt);
      return;
    }
    // Do not start a known-silent Listen pass or award Listen completion.
    State.listenPlaying = false;
    State.listenAutoFallbackReady = true;
    State.audioMode = null;
    nativeListenError = "Sound isn't ready yet. Tap to try again.";
    render();
    return;
  }
  if (event.kind === "completed" && event.stage === "verse") {
    // Only the currently owned, native-validated verse-ended event advances
    // Learn. A reference end, UI pop, Web HTML ended or stale ID cannot.
    nativeListenError = "";
    State.listenPlaying = false;
    State.audioMode = null;
    State.listenDone = true;
    nativeListenCheckpoint = null;
    startLearnInstruction("meaning");
  }
}

function listenPlay(resumeMode = "listen_ref", nativeResumeMs = 0,
    fromPrimedGesture = false) {
  if (document.hidden) return;
  if (isNativeLearnListenMode() && muted) {
    State.listenPlaying = false;
    State.listenAutoFallbackReady = true;
    State.audioMode = null;
    nativeListenError = "Unmute to hear this verse.";
    render();
    return;
  }
  const mode = resumeMode === "listen_verse" ? "listen_verse" : "listen_ref";
  learnAudioInterrupted = null;
  State.listenAutoStarting = false;
  State.listenAutoFallbackReady = false;
  State.listenPlaying = true;
  State.listenDone = false;
  State.audioMode = mode;

  if (isNativeLearnListenMode()) {
    nativeListenError = "";
    nativeListenCheckpoint = {
      verseId: VERSE_ID, mode,
      positionMs: nativeResumeMs
    };
    // The genuine Listen/Let's go! click is the ONLY activation entrypoint.
    // This call invokes Swift activateFromGesture synchronously (pre-await).
    void window.BibloZooNativeLearnListen.startFromGesture({
      verseId: VERSE_ID,
      stage: mode === "listen_verse" ? "verse" : "reference",
      positionMs: nativeResumeMs,
      fromPrimedGesture,
      onEvent: handleNativeLearnListenEvent
    }).then(result => {
      if (result?.ready !== true && result?.reason !== "stale" &&
          State.screen === Screen.LISTEN && State.listenPlaying &&
          !document.hidden && !learnAudioInterrupted) {
        // The controller also sends a request-owned failure event; this is
        // only a safe fallback if the bridge failed before event delivery.
        handleNativeLearnListenEvent({
          kind: "failed", verseId: VERSE_ID,
          stage: mode === "listen_verse" ? "verse" : "reference"
        });
      }
    }).catch(() => {
      if (State.screen === Screen.LISTEN && State.listenPlaying &&
          !document.hidden && !learnAudioInterrupted) {
        handleNativeLearnListenEvent({
          kind: "failed", verseId: VERSE_ID, stage: "reference"
        });
      }
    });
    render();
    return;
  }

  setAudioSrc(mode === "listen_verse" ? AUDIO_FILE : refAudioFile());
  audioEl.currentTime = 0;

  safePlay()
    .then(() => {
      if (State.screen === Screen.LISTEN && State.listenPlaying && !document.hidden) render();
    })
    .catch(() => {
      if (document.hidden || learnAudioInterrupted || State.screen !== Screen.LISTEN) return;
      State.listenPlaying = false;
      State.listenAutoStarting = false;
      State.listenAutoFallbackReady = true;
      State.audioMode = null;
      render();

      if (document.hidden || learnAudioInterrupted || State.screen !== Screen.LISTEN) return;
      showDialog({
        title: "Reference audio missing",
        body: `Couldn't play: ${refAudioFile()}`,
        actions: [dlgBtn("OK", { onClick: closeDialog })]
      });
    });
}

audioEl.addEventListener("ended", () => {
  // A stale HTMLMediaElement ended must not complete native Listen.
  if (document.hidden || learnAudioInterrupted ||
      (isNativeLearnListenMode() && State.screen === Screen.LISTEN)) return;
  if (State.screen === Screen.LISTEN && State.listenPlaying && State.audioMode === "listen_ref") {
    State.audioMode = "listen_verse";

    setAudioSrc(AUDIO_FILE);
    audioEl.currentTime = 0;

    safePlay()
      .then(() => {
        if (State.screen === Screen.LISTEN && State.listenPlaying && !document.hidden) render();
      })
      .catch(() => {
        if (document.hidden || learnAudioInterrupted || State.screen !== Screen.LISTEN) return;
        State.listenPlaying = false;
        State.audioMode = null;
        render();

        showDialog({
          title: "Verse audio missing",
          body: `Couldn't play: ${AUDIO_FILE}`,
          actions: [dlgBtn("OK", { onClick: closeDialog })]
        });
      });

    return;
  }

  if (State.screen === Screen.LISTEN && State.listenPlaying && State.audioMode === "listen_verse") {
    State.listenPlaying = false;
    State.audioMode = null;
    State.listenDone = true;

    startLearnInstruction("meaning");
  }
});

function echoPartFileByIndex(i) {
  // a, b, c...
  const suffix = String.fromCharCode("a".charCodeAt(0) + i);
  return `${AUDIO_DIR}${VERSE_ID}${suffix}.mp3`;
}

function refAudioFile() {
  return `${AUDIO_DIR}${VERSE_ID}_ref.mp3`;
}

function getLearnAudioParts() {
  const parts = [
    {
      text: verseIdToRef(VERSE_ID, ""),
      file: refAudioFile()
    }
  ];

  if (ECHO_PARTS.length) {
    for (let i = 0; i < ECHO_PARTS.length; i++) {
      parts.push({
        text: ECHO_PARTS[i],
        file: echoPartFileByIndex(i)
      });
    }
  } else {
    parts.push({
      text: VERSE_TEXT,
      file: AUDIO_FILE
    });
  }

  return parts;
}

function waitForDuration(timeoutMs = 2000) {
  return new Promise((resolve) => {
    // If duration is already known, resolve immediately
    if (isFinite(audioEl.duration) && audioEl.duration > 0) return resolve(audioEl.duration);

    const t0 = Date.now();

    const done = () => {
      audioEl.removeEventListener("loadedmetadata", done);
      audioEl.removeEventListener("durationchange", done);
      const d = (isFinite(audioEl.duration) && audioEl.duration > 0) ? audioEl.duration : NaN;
      resolve(d);
    };

    audioEl.addEventListener("loadedmetadata", done);
    audioEl.addEventListener("durationchange", done);

    // Fallback: don’t hang forever
    const timer = setInterval(() => {
      if (isFinite(audioEl.duration) && audioEl.duration > 0) {
        clearInterval(timer);
        done();
      } else if (Date.now() - t0 > timeoutMs) {
        clearInterval(timer);
        done();
      }
    }, 50);
  });
}

// Patch 71: app-owned quiet activity return gate. Existing Learn narration,
// Feeding, Flashcards and Read My Verse retain their own recovery controllers.
// Informational screens, settings and the title/home screen deliberately do not
// prompt. Timed Learn exercise clocks remain frozen until the child's gesture.
let appActivityReturn = null;
let appReturnPausedAt = 0;
// R04 menu follow-up: this is a purely in-app paused HIDE, never an OS
// interruption or a new Welcome Back. Share the same frozen clock to
// avoid double-counting if UIKit becomes inactive while the menu is open.
let learnHideMenuPaused = false;
// R04: UIKit may report inactive while held App Switcher keeps WebKit
// visible. Freeze the current Missing Words clock and live visual animations
// at that event; recover through the EXISTING user-tap Welcome Back only.
let appActivityNativeLifecycleBound = false;
let pausedHideAnimations = [];
let hideActivityVisualsPaused = false;
function pauseHideActivityVisuals() {
  // Menu plus UIKit can pause the same frame; never overwrite the
  // original running-animation handles with already-paused animations.
  if (State.screen !== Screen.HIDE || hideActivityVisualsPaused) return;
  hideActivityVisualsPaused = true;
  const stage = document.querySelector?.(".learn-screen-remove");
  pausedHideAnimations = Array.from(stage?.getAnimations?.({ subtree: true }) || [])
    .filter(animation => animation.playState === "running");
  for (const animation of pausedHideAnimations) {
    try { animation.pause(); } catch (_) {}
  }
  // Also pauses CSS animations if a render replaces the original nodes.
  document.documentElement?.classList?.add("learn-hide-native-paused");
}
function releaseHideActivityVisuals(resume = false) {
  hideActivityVisualsPaused = false;
  document.documentElement?.classList?.remove("learn-hide-native-paused");
  const paused = pausedHideAnimations;
  pausedHideAnimations = [];
  if (!resume) return;
  for (const animation of paused) {
    try { if (animation.playState === "paused") animation.play(); }
    catch (_) {}
  }
}
function pauseHideForMenu() {
  if (State.screen !== Screen.HIDE || learnHideMenuPaused) return;
  learnHideMenuPaused = true;
  if (!appReturnPausedAt) appReturnPausedAt = performance.now();
  pauseHideActivityVisuals();
}
function resumeHideFromMenu() {
  if (!learnHideMenuPaused) return;
  learnHideMenuPaused = false;
  // A real OS switch while the menu was open still needs Let's go!.
  // Menu Close is not permission to dismiss the native interruption.
  if (document.hidden || appActivityReturn?.isPaused?.()) return;
  if (appReturnPausedAt) {
    const delta = Math.max(0, performance.now() - appReturnPausedAt);
    if (State.screen === Screen.HIDE && State.sayVerseStartedAt)
      State.sayVerseStartedAt += delta;
    appReturnPausedAt = 0;
  }
  releaseHideActivityVisuals(State.screen === Screen.HIDE);
}
function bindNativeAppActivityReturn() {
  if (appActivityNativeLifecycleBound || !appActivityReturn ||
      window.BibloZooNativeOnlyOutput?.enabled !== true ||
      window.Capacitor?.getPlatform?.() !== "ios") return;
  const bridge = window.Capacitor?.Plugins?.BibloZooNativeSound;
  if (typeof bridge?.addListener !== "function") return;
  appActivityNativeLifecycleBound = true;
  try {
    Promise.resolve(bridge.addListener("biblozooAppLifecycle", event => {
      // Native .inactive can arrive while document.hidden remains false.
      // Delegate to the existing controller, which deduplicates WebKit
      // visibility and never unfreezes before a child's Let's go! gesture.
      if (State.screen !== Screen.HIDE) return;
      if (event?.active === false)
        appActivityReturn?.pauseFromNativeInactive?.();
      else if (event?.active === true)
        appActivityReturn?.showAfterNativeActive?.();
    })).catch(() => { appActivityNativeLifecycleBound = false; });
  } catch (_) { appActivityNativeLifecycleBound = false; }
}

function shouldPromptAppActivityReturn() {
  if (State.isSliding) return false;
  if (State.screen === Screen.TODO_DEV) {
    // Zoo To-Do is an active task hub; separate informational/tutorial details
    // use their existing retry control rather than an extra modal.
    return !State.todoInfoPage;
  }
  return (State.screen === Screen.HIDE &&
      (State.sayVerseActive || State.hideAutoStarting ||
       !!State.hideTransitionPhase)) ||
    (State.screen === Screen.FINAL_RECALL && State.finalRecallActive);
}

function attachAppActivityReturn() {
  if (appActivityReturn || !window.BibloZooWelcomeBackReturn?.attach) return;
  appActivityReturn = window.BibloZooWelcomeBackReturn.attach({
    verseId: () => VERSE_ID,
    petName: () => getBibloPetDisplayNameForVerseId(VERSE_ID),
    shouldPrompt: shouldPromptAppActivityReturn,
    onPause: () => {
      if (State.screen === Screen.TODO_DEV) {
        stopZooTodoTutorialPageAudio({ offerRetry: true });
      } else if (!appReturnPausedAt) {
        appReturnPausedAt = performance.now();
      }
      if (State.screen === Screen.HIDE) pauseHideActivityVisuals();
    },
    onContinue: () => {
      if (document.hidden) return false;
      // A held switcher can interrupt an OPEN Learn menu. Acknowledging
      // the OS never resumes the HIDE clock through that still-open menu;
      // the eventual Menu Close gesture owns the remaining pause.
      if (State.screen === Screen.HIDE && learnHideMenuPaused) return true;
      // Navigation may have changed while iOS was away: discard stale prompt.
      if (![Screen.TODO_DEV, Screen.HIDE, Screen.FINAL_RECALL]
          .includes(State.screen)) {
        appReturnPausedAt = 0;
        releaseHideActivityVisuals();
        return true;
      }
      if (appReturnPausedAt) {
        const delta = Math.max(0, performance.now() - appReturnPausedAt);
        if (State.screen === Screen.HIDE && State.sayVerseStartedAt)
          State.sayVerseStartedAt += delta;
        if (State.screen === Screen.FINAL_RECALL && State.finalRecallStartedAt)
          State.finalRecallStartedAt += delta;
        appReturnPausedAt = 0;
      }
      releaseHideActivityVisuals(State.screen === Screen.HIDE);
      return true;
    },
    onExit: () => {
      appReturnPausedAt = 0;
      learnHideMenuPaused = false;
      releaseHideActivityVisuals();
      go(Screen.TITLE);
    },
    escapeText: "Back to Title",
    suppressUiSound: true
  });
  bindNativeAppActivityReturn();
}

// These time-limited Learn exercises must not progress during iOS backgrounding
// or while a genuine Welcome Back prompt is waiting for its first gesture.
async function waitForActiveLearnTime(ms) {
  let remaining = Math.max(0, ms);
  let last = performance.now();
  while (remaining > 0 || document.hidden || learnHideMenuPaused ||
         appActivityReturn?.isPaused?.()) {
    await new Promise(resolve => setTimeout(resolve,
      Math.max(25, Math.min(50, remaining))));
    const now = performance.now();
    if (!document.hidden && !learnHideMenuPaused &&
        !appActivityReturn?.isPaused?.()) {
      remaining -= Math.min(100, now - last);
    }
    last = now;
  }
}

function getSayVersePct() {
  if (!State.sayVerseActive || !State.sayVerseDurationMs) return 1;

  const now = appReturnPausedAt ? appReturnPausedAt : performance.now();
  const elapsed = now - State.sayVerseStartedAt;
  return Math.max(0, 1 - elapsed / State.sayVerseDurationMs);
}

function getFinalRecallPct() {
  if (!State.finalRecallActive || !State.finalRecallDurationMs) return 1;

  const now = appReturnPausedAt ? appReturnPausedAt : performance.now();
  const elapsed = now - State.finalRecallStartedAt;
  return Math.max(0, 1 - elapsed / State.finalRecallDurationMs);
}

function runAfterSlide(fn, { timeoutMs = 2200, intervalMs = 50 } = {}) {
  const startedAt = Date.now();

  function check() {
    if (!State.isSliding) {
      fn();
      return;
    }

    if (Date.now() - startedAt >= timeoutMs) {
      State.isSliding = false;
      State.transitionFromIdx = null;
      State.transitionToIdx = null;
      State.forceSlideForward = false;
      State.slideX = screenToIndex(State.screen);

      updateSlideTransforms();

      fn();
      return;
    }

    setTimeout(check, intervalMs);
  }

  setTimeout(check, intervalMs);
}

function goToListenAndStart() {
  nativeListenCheckpoint = null;
  nativeListenError = "";
  const nativePrimed = isNativeLearnListenMode() &&
    window.BibloZooNativeLearnListen.hasPrimedGesture();
  State.listenDone = false;
  State.listenAutoStarting = !isNativeLearnListenMode();
  State.listenAutoFallbackReady = isNativeLearnListenMode();
  if (nativePrimed) {
    State.listenAutoStarting = true;
    State.listenAutoFallbackReady = false;
  }

  go(Screen.LISTEN);
  if (isNativeLearnListenMode()) {
    // The preceding instruction Continue tap already activated the session.
    // Start speech at slide completion without a second button/tap. If that
    // gesture was unavailable, keep the explicit tap-to-play safety fallback.
    if (nativePrimed) runAfterSlide(() => {
      if (State.screen === Screen.LISTEN && State.listenAutoStarting &&
          !State.listenPlaying && !learnAudioInterrupted &&
          !learnAudioResumeAttempt && !document.hidden) {
        listenPlay("listen_ref", 0, true);
      }
    });
    return;
  }

  runAfterSlide(() => {
    if (
      State.screen === Screen.LISTEN &&
      State.listenAutoStarting &&
      !State.listenPlaying &&
      !State.listenDone &&
      !learnAudioInterrupted && !learnAudioResumeAttempt
    ) {
      listenPlay();
    }
  });

  setTimeout(() => {
    if (
      State.screen === Screen.LISTEN &&
      State.listenAutoStarting &&
      !State.listenPlaying &&
      !State.listenDone &&
      !learnAudioInterrupted && !learnAudioResumeAttempt
    ) {
      State.listenAutoFallbackReady = true;
      render();
    }
  }, 1600);
}


// Meaning is a full spoken Learn activity. Request identity belongs to one
// verse/profile/screen, never stored learning progress. Web uses a separate
// request-owned element so stale media events cannot complete a replacement
// lesson; native iOS never constructs that element.
function meaningProfileId() {
  return getProfileApi()?.getActiveProfileId?.() || "";
}

function meaningIdentityMatches(activity) {
  return !!activity && activity.verseId === VERSE_ID &&
    activity.profileId === meaningProfileId();
}

function meaningIsCurrent(activity) {
  return State.meaningActivity === activity &&
    State.screen === Screen.MEANING && meaningIdentityMatches(activity) &&
    !document.hidden && !learnMenuOpen && !learnAudioInterrupted;
}

function meaningPositionMs(activity) {
  if (!activity.player || activity.player.readyState < 1)
    return activity.positionMs;
  const time = Number(activity.player.currentTime);
  return Number.isFinite(time) ? Math.max(0, Math.round(time * 1000)) : activity.positionMs;
}

function stopMeaningNarration() {
  const activity = State.meaningActivity;
  State.meaningActivity = null; // fence before stopping either owner
  if (!activity) return;
  clearTimeout(activity.watchdog);
  if (activity.native) window.BibloZooNativeLearnTracks?.stop?.();
  if (activity.player) {
    try {
      activity.player.pause();
      activity.player.removeAttribute("src");
      activity.player.load();
    } catch (_) {}
  }
}

function failMeaningNarration(activity) {
  if (!meaningIsCurrent(activity)) return;
  const positionMs = meaningPositionMs(activity);
  if (learnAudioResumeAttempt?.recovery?.mode === "meaning") {
    learnAudioResumeAttempt.recovery.positionMs = positionMs;
    failLearnAudioResumeAttempt(learnAudioResumeAttempt);
    return;
  }
  stopMeaningNarration();
  State.meaningError = true;
  State.meaningRetryPositionMs = positionMs;
  render();
}

function armMeaningWatchdog(activity, ms) {
  clearTimeout(activity.watchdog);
  activity.watchdog = setTimeout(() => failMeaningNarration(activity), ms);
}

function noteMeaningProgress(activity, positionMs) {
  if (!meaningIsCurrent(activity) || !Number.isFinite(positionMs) ||
      positionMs <= activity.positionMs + 15) return;
  activity.positionMs = positionMs;
  armMeaningWatchdog(activity, 8000);
  const attempt = learnAudioResumeAttempt;
  if (attempt?.recovery?.mode === "meaning" &&
      meaningIdentityMatches(attempt.recovery)) {
    attempt.narrationVerified = true;
    finishLearnAudioResumeAttempt(attempt);
  }
}

function interruptMeaningNarration(activity, positionMs) {
  // Native invalidation may arrive while WebKit is already hidden.
  if (State.meaningActivity !== activity || !meaningIdentityMatches(activity) ||
      State.screen !== Screen.MEANING) return;
  if (Number.isFinite(positionMs))
    activity.positionMs = Math.max(activity.positionMs, positionMs);
  pauseLearnAudioForInterruption();
  if (!document.hidden && learnAudioInterrupted) render();
}

function completeMeaningNarration(activity) {
  if (!meaningIsCurrent(activity) || State.isSliding) return;
  const attempt = learnAudioResumeAttempt;
  if (attempt?.recovery?.mode === "meaning") {
    attempt.narrationVerified = true;
    finishLearnAudioResumeAttempt(attempt);
  }
  stopMeaningNarration();
  State.meaningError = false;
  State.meaningRetryPositionMs = 0;
  // The matching current recording's genuine completion owns advancement.
  startLearnInstruction("chunks1");
}

function createMeaningActivity(positionMs = 0) {
  const native = isNativeLearnTracksMode() ||
    (window.Capacitor?.isNativePlatform?.() === true &&
      window.Capacitor?.getPlatform?.() === "ios");
  const activity = { verseId: VERSE_ID, profileId: meaningProfileId(),
    native, positionMs: Math.max(0, Math.round(Number(positionMs) || 0)),
    player: null, started: false, watchdog: null };
  State.meaningActivity = activity;
  State.meaningError = false;
  return activity;
}

function playMeaningNarration(activity, primed) {
  if (!meaningIsCurrent(activity) || activity.started) return;
  activity.started = true;
  if (!/^[a-z0-9_]+$/.test(activity.verseId || "") ||
      cfg?.published !== true || cfg.verseId !== activity.verseId) {
    failMeaningNarration(activity);
    return;
  }
  armMeaningWatchdog(activity, activity.native ? 15000 : 8000);
  if (activity.native) {
    if (!primed || !isNativeLearnTracksMode()) {
      failMeaningNarration(activity);
      return;
    }
    const id = "learn-meaning-" + activity.verseId;
    Promise.resolve(window.BibloZooNativeLearnTracks.play(id, {
      positionMs: activity.positionMs,
      onProgress: progress => {
        if (progress.soundId === id)
          noteMeaningProgress(activity, progress.positionMs);
      },
      onInterrupted: progress => {
        if (progress.soundId === id)
          interruptMeaningNarration(activity, progress.positionMs);
      }
    })).then(result => {
      if (!meaningIsCurrent(activity)) return;
      if (result?.ended === true && result.soundId === id &&
          result.reason === "native-ended") {
        completeMeaningNarration(activity);
      } else if (result?.reason === "interrupted") {
        interruptMeaningNarration(activity, result.positionMs);
      } else {
        failMeaningNarration(activity);
      }
    }, () => failMeaningNarration(activity));
    return;
  }
  try {
    const player = new Audio();
    activity.player = player;
    player.preload = "auto";
    player.muted = false; // essential voice, not optional effects
    const resumeMs = activity.positionMs;
    player.addEventListener("loadedmetadata", () => {
      if (!meaningIsCurrent(activity) || player !== activity.player) return;
      if (resumeMs > 0 && Number.isFinite(player.duration)) {
        const target = Math.min(resumeMs / 1000, Math.max(0, player.duration - 0.25));
        try {
          player.currentTime = target;
          activity.positionMs = Math.round(target * 1000);
        } catch (_) { failMeaningNarration(activity); }
      }
    }, { once: true });
    player.addEventListener("timeupdate", () => {
      if (player !== activity.player || player.paused || player.seeking) return;
      noteMeaningProgress(activity, Number(player.currentTime) * 1000);
    });
    player.addEventListener("ended", () => {
      if (player === activity.player && player.ended &&
          Number.isFinite(player.duration) && player.duration > 0)
        completeMeaningNarration(activity);
    }, { once: true });
    player.addEventListener("error", () => failMeaningNarration(activity), { once: true });
    player.src = AUDIO_DIR + activity.verseId + "_meaning.mp3";
    Promise.resolve(player.play()).catch(() => failMeaningNarration(activity));
  } catch (_) {
    failMeaningNarration(activity);
  }
}

function primeMeaningFromGesture() {
  if (!isNativeLearnTracksMode()) return false;
  bindNativeLearnActivityLifecycle();
  return window.BibloZooNativeLearnTracks.primeFromGesture() === true;
}

function startMeaningFromGesture(positionMs = 0) {
  if (State.screen !== Screen.MEANING || State.meaningActivity ||
      document.hidden || learnMenuOpen || learnAudioInterrupted) return;
  const primed = primeMeaningFromGesture();
  const activity = createMeaningActivity(positionMs);
  if (State.isSliding) runAfterSlide(() => playMeaningNarration(activity, primed));
  else playMeaningNarration(activity, primed);
  render();
}

function goToMeaningAndStart() {
  if (State.isSliding || document.hidden || learnMenuOpen) return;
  const primed = primeMeaningFromGesture(); // synchronous in real tap
  go(Screen.MEANING);
  if (State.screen !== Screen.MEANING) return;
  const activity = createMeaningActivity();
  runAfterSlide(() => playMeaningNarration(activity, primed));
}

function goToChunksAndStart() {
  bindNativeLearnActivityLifecycle();
  nativeLearnTrackError = "";
  nativeLearnPartCheckpoint = null; // new pass; not an interrupted resume
  State.chunkAutoStarting = true;
  State.chunkAutoFallbackReady = false;

  go(Screen.CHUNKS);

  runAfterSlide(() => {
    if (
      State.screen === Screen.CHUNKS &&
      State.chunkAutoStarting &&
      !State.chunkRunning &&
      State.chunkPassCount < 2 &&
      !learnAudioInterrupted && !learnAudioResumeAttempt
    ) {
      startChunkFlow();
    } else {
      State.chunkAutoStarting = false;
      State.chunkAutoFallbackReady = false;
      render();
    }
  });

  setTimeout(() => {
    if (
      State.screen === Screen.CHUNKS &&
      State.chunkAutoStarting &&
      !State.chunkRunning &&
      State.chunkPassCount < 2 &&
      !learnAudioInterrupted && !learnAudioResumeAttempt
    ) {
      State.chunkAutoFallbackReady = true;
      render();
    }
  }, 1600);
}


function goToEchoAndStart() {
  bindNativeLearnActivityLifecycle();
  nativeLearnTrackError = "";
  nativeLearnPartCheckpoint = null;
  State.echoDone = false;
  State.echoRunning = false;
  State.echoIndex = 0;
  State.echoSpeaking = false;
  State.echoAutoStarting = true;
  State.echoAutoFallbackReady = false;

  go(Screen.ECHO);

  runAfterSlide(() => {
    if (State.screen !== Screen.ECHO) {
      State.echoAutoStarting = false;
      State.echoAutoFallbackReady = false;
      render();
      return;
    }

    if (
      State.echoAutoStarting &&
      !State.echoRunning &&
      !State.echoDone &&
      !learnAudioInterrupted && !learnAudioResumeAttempt
    ) {
      startEchoFlow();
    }
  });

  setTimeout(() => {
    if (
      State.screen === Screen.ECHO &&
      State.echoAutoStarting &&
      !State.echoRunning &&
      !State.echoDone &&
      !learnAudioInterrupted && !learnAudioResumeAttempt
    ) {
      State.echoAutoFallbackReady = true;
      render();
    }
  }, 1600);
}



function goToHideAndStartRound() {
  State.hideAutoStarting = true;
  State.hideAutoFallbackReady = false;

  go(Screen.HIDE);

  runAfterSlide(() => {
    if (
      State.screen === Screen.HIDE &&
      State.hideAutoStarting &&
      !State.sayVerseActive &&
      State.hideCount === 0
    ) {
      startHideRound();
    } else if (State.screen !== Screen.HIDE) {
      State.hideAutoStarting = false;
      State.hideAutoFallbackReady = false;
      render();
    }
  });

  setTimeout(() => {
    if (
      State.screen === Screen.HIDE &&
      State.hideAutoStarting &&
      !State.sayVerseActive &&
      State.hideCount === 0
    ) {
      State.hideAutoFallbackReady = true;
      render();
    }
  }, 1600);
}

function hideWordsPerRound() {
  return State.learnLevel === "pretty_well" ? 2 : 1;
}

function hideTimerMultiplier() {
  return 1.0;
}

function goToFinalRecallAndStart() {
  State.finalRecallAutoStarting = true;
  State.finalRecallAutoFallbackReady = false;

  go(Screen.FINAL_RECALL);

  runAfterSlide(() => {
    if (
      State.screen === Screen.FINAL_RECALL &&
      State.finalRecallAutoStarting &&
      !State.finalRecallActive &&
      !State.finalRecallDone &&
      !State.finalRecallRevealed
    ) {
      startFinalRecallFlow();
    } else if (State.screen !== Screen.FINAL_RECALL) {
      State.finalRecallAutoStarting = false;
      State.finalRecallAutoFallbackReady = false;
      render();
    }
  });

  setTimeout(() => {
    if (
      State.screen === Screen.FINAL_RECALL &&
      State.finalRecallAutoStarting &&
      !State.finalRecallActive &&
      !State.finalRecallDone &&
      !State.finalRecallRevealed
    ) {
      State.finalRecallAutoFallbackReady = true;
      render();
    }
  }, 1600);
}

function waitMs(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function clearHideTransitionAfterAnimation() {
  // Never clear a visible hide/fade phase on inactive wall-clock time.
  void waitForActiveLearnTime(900).then(() => {
    if (State.screen !== Screen.HIDE) return;
    State.hideTransitionPhase = "";
    render();
  });
}

async function startHideRoundWithTransition() {
  if (State.sayVerseActive) return;
  if (State.hideReadyForFinal) return;

  State.hideTransitionPhase = "out";
  render();

  await waitForActiveLearnTime(180);

  if (State.screen !== Screen.HIDE) {
    State.hideTransitionPhase = "";
    return;
  }

  State.hideTransitionPhase = "in";
  clearHideTransitionAfterAnimation();

  startHideRound().catch((err) => {
    State.hideTransitionPhase = "";
    console.warn("Could not start hide round", err);

    if (State.screen === Screen.HIDE) {
      render();
    }
  });
}

async function startHideRound() {
  if (State.sayVerseActive) return;
  if (State.hideReadyForFinal) return;

  State.hideAutoStarting = false;
  State.hideAutoFallbackReady = false;

  if (State.hideCount >= planMixed.length) {
    State.hideReadyForFinal = true;
    render();
    return;
  }

  State.hideReadyForFinal = false;
  State.hideCount = Math.min(planMixed.length, State.hideCount + hideWordsPerRound());
  State.revealedTokenIdx = new Set();

  State.sayVerseActive = true;
  State.sayVerseStartedAt = 0;
  State.sayVerseDurationMs = 0;
  render();

  setAudioSrc(AUDIO_FILE);
  const d = await waitForDuration();
  // Metadata may resolve after UIKit became inactive: start the visible
  // say-the-verse deadline only after an explicit Welcome Back recovery.
  await waitForActiveLearnTime(0);
  const durationMs = (isFinite(d) && d > 0)
    ? d * 1000 * hideTimerMultiplier()
    : 6500;

  if (State.screen !== Screen.HIDE || !State.sayVerseActive) return;

  State.sayVerseStartedAt = performance.now();
  State.sayVerseDurationMs = durationMs;

  const promptFadeMs = Math.min(360, durationMs);
  const promptHoldMs = Math.max(
    0,
    durationMs - promptFadeMs
  );

  await waitForActiveLearnTime(promptHoldMs);

  if (
    State.screen !== Screen.HIDE ||
    !State.sayVerseActive
  ) {
    return;
  }

  const sayVersePrompt =
    document.querySelector(
      ".learn-say-verse-prompt"
    );

  if (sayVersePrompt) {
    sayVersePrompt.classList.add(
      "is-finishing"
    );
  }

  await waitForActiveLearnTime(promptFadeMs);

  if (
    State.screen !== Screen.HIDE ||
    !State.sayVerseActive
  ) {
    return;
  }

  State.sayVerseActive = false;
  State.sayVerseStartedAt = 0;
  State.sayVerseDurationMs = 0;

  if (State.hideCount >= planMixed.length) {
    State.hideReadyForFinal = true;
    render();
    return;
  }

  render();
}

async function startFinalRecallFlow() {
  if (State.finalRecallActive) return;

  State.finalRecallAutoStarting = false;
  State.finalRecallAutoFallbackReady = false;
  State.finalRecallActive = true;
  State.finalRecallStartedAt = 0;
  State.finalRecallDurationMs = 0;
  State.finalRecallDone = false;
  State.finalRecallRevealed = false;
  render();

  setAudioSrc(AUDIO_FILE);
  const d = await waitForDuration();
  const durationMs = (isFinite(d) && d > 0) ? d * 1000 : 5000;

  if (State.screen !== Screen.FINAL_RECALL || !State.finalRecallActive) return;

  State.finalRecallStartedAt = performance.now();
  State.finalRecallDurationMs = durationMs;
  render();

  await waitForActiveLearnTime(durationMs);

  if (State.screen !== Screen.FINAL_RECALL || !State.finalRecallActive) return;

  State.finalRecallActive = false;
  State.finalRecallStartedAt = 0;
  State.finalRecallDurationMs = 0;
  State.finalRecallDone = true;
  State.hasLearnedVerse = true;

  if (VERSE_ID) {
    markLearnCompleted(VERSE_ID);
  }

  render();
}

async function startChunkFlow() {
  if (State.chunkRunning || State.learnManualPause || document.hidden) return;
  bindNativeLearnActivityLifecycle();
  const recovery = learnAudioInterrupted?.mode === "chunk" &&
    learnAudioInterrupted.screen === Screen.CHUNKS
    ? learnAudioInterrupted : null;
  const checkpoint = isNativeLearnTracksMode() &&
    nativeLearnPartCheckpoint?.verseId === VERSE_ID &&
    nativeLearnPartCheckpoint.mode === "chunk"
    ? nativeLearnPartCheckpoint : null;
  const startIndex = recovery?.index ?? checkpoint?.index ?? 0;
  const startPositionMs = recovery?.positionMs ?? checkpoint?.positionMs ?? 0;
  const resumeQuiet = recovery?.quietPhase === "chunk-gap"
    ? { phase: "chunk-gap", remainingMs: recovery.quietRemainingMs } : null;
  learnAudioInterrupted = null;
  nativeLearnTrackError = "";

  State.chunkAutoStarting = false;
  State.chunkAutoFallbackReady = false;

  // cancel any prior learn audio sequence
  cancelLearnAudio();

  await runChunkSequence(startIndex, startPositionMs, resumeQuiet);
}

async function runChunkSequence(startIndex = 0, resumePositionMs = 0,
    resumeQuiet = null) {
  const my = ++echoCancelToken;
  let completed = false;

  State.chunkDone = false;
  State.chunkRunning = true;
  State.chunkIndex = startIndex;
  State.audioMode = "chunk";
  render();

  try {
    const learnParts = getLearnAudioParts();

    for (let i = startIndex; i < learnParts.length; i++) {
      if (my !== echoCancelToken) return;

      const part = learnParts[i];
      const file = part.file;
      State.chunkIndex = i;
      render();
      let d;
      const resumingGap = i === startIndex &&
        resumeQuiet?.phase === "chunk-gap";

      if (resumingGap) {
        if (!isNativeLearnTracksMode()) State.learnWebPart = {
          verseId: VERSE_ID, mode: "chunk", index: i, src: audioEl.src
        };
        // The preceding chunk actually ended. Continue its quiet pause;
        // do not replay or skip a chunk merely because of an app switch.
      } else if (isNativeLearnTracksMode()) {
        const positionMs = i === startIndex ? resumePositionMs : 0;
        nativeLearnPartCheckpoint = {
          verseId: VERSE_ID, mode: "chunk", index: i, positionMs
        };
        if (muted) {
          failNativeLearnTrack("chunk", i, "muted");
          return;
        }
        const result = await window.BibloZooNativeLearnTracks.play(
          `learn-part-${VERSE_ID}-${i}`, {
            positionMs,
            onProgress: progress => nativeLearnTrackProgress("chunk", i, progress),
            onInterrupted: progress => {
              if (my !== echoCancelToken || State.screen !== Screen.CHUNKS) return;
              nativeLearnPartCheckpoint = {
                verseId: VERSE_ID, mode: "chunk", index: i,
                positionMs: progress.positionMs || 0
              };
              pauseLearnAudioForInterruption();
              if (!document.hidden) render();
            }
          });
        if (my !== echoCancelToken || document.hidden) return;
        if (!result.ended) {
          failNativeLearnTrack("chunk", i, result.reason);
          return;
        }
        // A genuine current native ended event, not a JS timer, allows the
        // *next* part. Duration is from this very same native player.
        d = result.durationMs / 1000;
        nativeLearnPartCheckpoint = {
          verseId: VERSE_ID, mode: "chunk", index: i + 1, positionMs: 0
        };
        const attempt = learnAudioResumeAttempt;
        if (attempt?.recovery?.mode === "chunk" &&
            !attempt.narrationVerified) {
          attempt.narrationVerified = true; // verified native ended
          finishLearnAudioResumeAttempt(attempt);
        }
      } else {
        setAudioSrc(file);
        State.learnWebPart = { verseId: VERSE_ID, mode: "chunk", index: i, src: audioEl.src };
        try {
          audioEl.currentTime = i === startIndex ? Math.max(0, resumePositionMs / 1000) : 0;
          await safePlay();
        } catch (e) {
          if (my !== echoCancelToken || document.hidden) return;
          learnAudioInterrupted = {
            screen: Screen.CHUNKS, mode: "chunk", index: i
          };
          return;
        }
        const ended = await waitForAudioEnd();
        if (my !== echoCancelToken || document.hidden) return;
        if (!ended) {
          learnAudioInterrupted = {
            screen: Screen.CHUNKS, mode: "chunk", index: i
          };
          return;
        }
        // Ended is genuine completion; no metadata wait may leak across
        // cancellation. Use the established fallback if duration is unknown.
        d = Number(audioEl.duration);
        const attempt = learnAudioResumeAttempt;
        if (attempt?.recovery?.mode === "chunk" && !attempt.narrationVerified) {
          attempt.narrationVerified = true;
          finishLearnAudioResumeAttempt(attempt);
        }
      }
      const pauseMs = resumingGap
        ? Math.max(75, Number(resumeQuiet.remainingMs) || 0)
        : (isFinite(d) && d > 0) ? Math.max(500, d * 0.35 * 1000) : 700;
      // Track quiet phases on Web as well as iOS; no active player is needed.
      nativeLearnQuietCheckpoint = {
        verseId: VERSE_ID, mode: "chunk", phase: "chunk-gap",
        index: i, remainingMs: pauseMs
      };
      const elapsed = await waitForPausableDelay(pauseMs, my, remaining => {
        if (nativeLearnQuietCheckpoint?.mode === "chunk" &&
            nativeLearnQuietCheckpoint.index === i)
          nativeLearnQuietCheckpoint.remainingMs = remaining;
        if (resumingGap) nativeLearnQuietResumeProgress("chunk", i,
          "chunk-gap", remaining);
      });
      if (my === echoCancelToken) nativeLearnQuietCheckpoint = null;

      if (!elapsed || my !== echoCancelToken || document.hidden) return;
    }

    setAudioSrc(AUDIO_FILE);
    State.audioMode = null;
    nativeLearnTrackError = "";
    nativeLearnPartCheckpoint = null;
    State.learnWebPart = null;
    State.chunkDone = true;
    State.chunkPassCount = Math.min(2, State.chunkPassCount + 1);
    completed = true;
  } finally {
    if (my === echoCancelToken) {
      State.chunkRunning = false;

      if (completed && State.screen === Screen.CHUNKS && State.chunkPassCount === 1) {
        startLearnInstruction("chunks2");
        return;
      }

      if (completed && State.screen === Screen.CHUNKS && State.chunkPassCount >= 2) {
        startLearnInstruction("echo1");
        return;
      }

      render();
    }
  }
}

async function startEchoFlow() {
  if (State.echoRunning || State.learnManualPause || document.hidden) return;
  bindNativeLearnActivityLifecycle();
  const recovery = learnAudioInterrupted?.mode === "echo" &&
    learnAudioInterrupted.screen === Screen.ECHO
    ? learnAudioInterrupted : null;
  const checkpoint = isNativeLearnTracksMode() &&
    nativeLearnPartCheckpoint?.verseId === VERSE_ID &&
    nativeLearnPartCheckpoint.mode === "echo"
    ? nativeLearnPartCheckpoint : null;
  const startIndex = recovery?.index ?? checkpoint?.index ?? 0;
  const startPositionMs = recovery?.positionMs ?? checkpoint?.positionMs ?? 0;
  const resumeQuiet = recovery?.quietPhase === "echo-repeat"
    ? { phase: "echo-repeat", remainingMs: recovery.quietRemainingMs } : null;
  learnAudioInterrupted = null;
  nativeLearnTrackError = "";

  State.echoAutoStarting = false;
  State.echoAutoFallbackReady = false;

  // cancel any prior
  cancelLearnAudio();

  await runEchoSequence(startIndex, startPositionMs, resumeQuiet);
}

let echoCancelToken = 0;

function cancelLearnAudio() {
  if (State.meaningActivity) stopMeaningNarration();
  State.meaningError = false;
  State.meaningRetryPositionMs = 0;
  echoCancelToken++;
  window.BibloZooNativeLearnListen?.stop?.();
  window.BibloZooNativeLearnTracks?.stop?.();
  activeLearnInstructionRequest = null;
  if (activeLearnAudioWaitCancel) activeLearnAudioWaitCancel();
  try { audioEl.pause(); audioEl.currentTime = 0; } catch (e) { }

  State.audioMode = null;
  State.instructionPlaying = false;
  State.instructionKey = "";

  State.listenPlaying = false;
  State.chunkRunning = false;
  State.echoRunning = false;
  State.echoSpeaking = false;
  State.learnManualPause = null;
  State.learnWebPart = null;
  nativeLearnQuietCheckpoint = null;
}

async function runEchoSequence(startIndex = 0, resumePositionMs = 0,
    resumeQuiet = null) {
  const my = ++echoCancelToken;

  State.echoDone = false;
  State.echoRunning = true;
  State.echoSpeaking = false;
  State.echoIndex = startIndex;
  State.audioMode = "echo";

  // The header changes from instructions to Pause even on auto-start.
  render();

  try {
    const learnParts = getLearnAudioParts();

    for (let i = startIndex; i < learnParts.length; i++) {
      if (my !== echoCancelToken) return;

      const part = learnParts[i];
      const file = part.file;
      State.echoIndex = i;
      State.echoSpeaking = false;
      updateEchoStageState();
      let d;
      const resumingRepeat = i === startIndex &&
        resumeQuiet?.phase === "echo-repeat";

      if (resumingRepeat) {
        if (!isNativeLearnTracksMode()) State.learnWebPart = {
          verseId: VERSE_ID, mode: "echo", index: i, src: audioEl.src
        };
        // Yellow text = the child speaking; there is no AVAudioPlayer to
        // resume. Restore the SAME remaining turn, without re-playing audio.
      } else if (isNativeLearnTracksMode()) {
        const positionMs = i === startIndex ? resumePositionMs : 0;
        nativeLearnPartCheckpoint = {
          verseId: VERSE_ID, mode: "echo", index: i, positionMs
        };
        if (muted) {
          failNativeLearnTrack("echo", i, "muted");
          return;
        }
        const result = await window.BibloZooNativeLearnTracks.play(
          `learn-part-${VERSE_ID}-${i}`, {
            positionMs,
            onProgress: progress => nativeLearnTrackProgress("echo", i, progress),
            onInterrupted: progress => {
              if (my !== echoCancelToken || State.screen !== Screen.ECHO) return;
              nativeLearnPartCheckpoint = {
                verseId: VERSE_ID, mode: "echo", index: i,
                positionMs: progress.positionMs || 0
              };
              pauseLearnAudioForInterruption();
              if (!document.hidden) render();
            }
          });
        if (my !== echoCancelToken || document.hidden) return;
        if (!result.ended) {
          failNativeLearnTrack("echo", i, result.reason);
          return;
        }
        d = result.durationMs / 1000;
        nativeLearnPartCheckpoint = {
          verseId: VERSE_ID, mode: "echo", index: i + 1, positionMs: 0
        };
        const attempt = learnAudioResumeAttempt;
        if (attempt?.recovery?.mode === "echo" &&
            !attempt.narrationVerified) {
          attempt.narrationVerified = true;
          finishLearnAudioResumeAttempt(attempt);
        }
      } else {
        setAudioSrc(file);
        State.learnWebPart = { verseId: VERSE_ID, mode: "echo", index: i, src: audioEl.src };
        try {
          audioEl.currentTime = i === startIndex ? Math.max(0, resumePositionMs / 1000) : 0;
          await safePlay();
        } catch (e) {
          if (my !== echoCancelToken || document.hidden) return;
          learnAudioInterrupted = { screen: Screen.ECHO, mode: "echo", index: i };
          return;
        }
        const ended = await waitForAudioEnd();
        if (my !== echoCancelToken || document.hidden) return;
        if (!ended) {
          learnAudioInterrupted = { screen: Screen.ECHO, mode: "echo", index: i };
          return;
        }
        // Ended is genuine completion; no metadata wait may leak across
        // cancellation. Use the established fallback if duration is unknown.
        d = Number(audioEl.duration);
        const attempt = learnAudioResumeAttempt;
        if (attempt?.recovery?.mode === "echo" && !attempt.narrationVerified) {
          attempt.narrationVerified = true;
          finishLearnAudioResumeAttempt(attempt);
        }
      }

      State.echoSpeaking = true;
      updateEchoStageState();

      // Give the child time to repeat: duration × 1.25 (fallback 2s if unknown)
      const repeatMs = resumingRepeat
        ? Math.max(75, Number(resumeQuiet.remainingMs) || 0)
        : (isFinite(d) && d > 0) ? (d * 1.25 * 1000) : 2000;
      // Track quiet phases on Web as well as iOS; no active player is needed.
      nativeLearnQuietCheckpoint = {
        verseId: VERSE_ID, mode: "echo", phase: "echo-repeat",
        index: i, remainingMs: repeatMs
      };
      const elapsed = await waitForPausableDelay(repeatMs, my, remaining => {
        if (nativeLearnQuietCheckpoint?.mode === "echo" &&
            nativeLearnQuietCheckpoint.index === i)
          nativeLearnQuietCheckpoint.remainingMs = remaining;
        if (resumingRepeat) nativeLearnQuietResumeProgress("echo", i,
          "echo-repeat", remaining);
      });
      if (my === echoCancelToken) nativeLearnQuietCheckpoint = null;

      if (!elapsed || my !== echoCancelToken || document.hidden) return;

      State.echoSpeaking = false;
      updateEchoStageState();
    }

    // restore main verse audio for later
    setAudioSrc(AUDIO_FILE);

    nativeLearnTrackError = "";
    nativeLearnPartCheckpoint = null;
    State.learnWebPart = null;
    State.echoDone = true;
    State.echoRunning = false;
    State.echoSpeaking = false;
    State.audioMode = null;
    updateEchoStageState();

    startLearnInstruction("remove");
    return;

  } finally {
    if (my === echoCancelToken) {
      State.echoRunning = false;
      State.echoSpeaking = false;

      if (State.audioMode === "echo") {
        State.audioMode = null;
      }

      if (State.screen === Screen.ECHO) {
        render();
      }
    }
  }
}

function stopFireworks() {
  if (State.fireworksTimer) {
    clearInterval(State.fireworksTimer);
    State.fireworksTimer = null;
  }
}

function startFireworks(canvas) {
  stopFireworks();

  const ctx = canvas.getContext("2d");
  const particles = [];

  function resize() {
    canvas.width = canvas.clientWidth * window.devicePixelRatio;
    canvas.height = canvas.clientHeight * window.devicePixelRatio;
    ctx.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
  }

  resize();
  window.addEventListener("resize", resize);

  function burst() {
    const x = Math.random() * canvas.clientWidth;
    const y = 80 + Math.random() * (canvas.clientHeight * 0.45);

    for (let i = 0; i < 28; i++) {
      const angle = (Math.PI * 2 * i) / 28;
      const speed = 2 + Math.random() * 3.5;
      particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 40 + Math.random() * 20,
        size: 2 + Math.random() * 3
      });
    }
  }

  burst();
  State.fireworksTimer = setInterval(burst, 1400);

  function tick() {
    ctx.clearRect(0, 0, canvas.clientWidth, canvas.clientHeight);

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.04;
      p.life -= 1;

      if (p.life <= 0) {
        particles.splice(i, 1);
        continue;
      }

      ctx.globalAlpha = Math.max(0, p.life / 60);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = ["#ffd54f", "#ff8a65", "#81c784", "#64b5f6", "#ffffff"][i % 5];
      ctx.fill();
    }

    ctx.globalAlpha = 1;

    if (State.screen === Screen.CELEBRATION) {
      requestAnimationFrame(tick);
    }
  }

  requestAnimationFrame(tick);
}


/* Nav rendering */
function renderNav() {
  // Always show nav except intro/title? Your other apps hide nav on intro.
  const show = (
    State.screen !== Screen.INTRO &&
    State.screen !== Screen.TITLE_SEQUENCE &&
    State.screen !== Screen.PROFILE_WELCOME &&
    State.screen !== Screen.PROFILE_PICKER &&
    State.screen !== Screen.PROFILE_EDITOR &&
    State.screen !== Screen.PROFILE_MANAGE &&
    State.screen !== Screen.TITLE &&
    State.screen !== Screen.MY_VERSES &&
    State.screen !== Screen.DAILY_SESSION &&
    State.screen !== Screen.DAILY_SNACK &&
    State.screen !== Screen.SETTINGS &&
    State.screen !== Screen.PRIVACY &&
    State.screen !== Screen.ABOUT_ME &&
    State.screen !== Screen.TODO &&
    State.screen !== Screen.TODO_DEV &&
    State.screen !== Screen.NEW_VERSE_PICKER &&
    State.screen !== Screen.CELEBRATION &&
    State.screen !== Screen.LEARN_LEVEL &&
    State.screen !== Screen.LEARN_HUB &&
    State.screen !== Screen.LISTEN_ACTIVITIES &&
    State.screen !== Screen.PRACTICE_GATE &&
    State.screen !== Screen.PRACTICE_HUB &&
    State.screen !== Screen.PRACTICE &&
    State.screen !== Screen.PLAYGROUND &&
    State.screen !== Screen.FLASHCARDS &&
    State.screen !== Screen.READ_MY_VERSE &&
    State.screen !== Screen.GAME_MIX_FINISHED &&
    State.screen !== Screen.PROGRESS &&
    State.screen !== Screen.VERSE_DETAIL &&
    State.screen !== Screen.PET_STATS &&
    State.screen !== Screen.ZOOKEEPER_STATS &&
    State.screen !== Screen.PET_UNLOCK &&
    !isLearnFlowScreen(State.screen)
  );

  navBar.style.display = show ? "flex" : "none";
  if (!show) {
    navBar.innerHTML = "";
    return;
  }

  // Determine left/back and right/next behavior
  let left = null;
  let center = "";
  let right = null;

  const muteBtn = `
    <button class="nav-btn no-zoom" id="btnMute" title="Mute / unmute">
      ${muted ? SVG_MUTE : SVG_UNMUTE}
    </button>
  `;

  const backBtn = `
    <button class="nav-btn no-zoom" id="btnBack" title="Back">
      ${SVG_BACK}
    </button>
  `;

  const homeBtn = `
  <button class="nav-btn no-zoom" id="btnHome" title="Home">
    ${SVG_HOME}
  </button>
`;

  const nextBtn = `
    <button class="nav-btn no-zoom" id="btnNext" title="Next">
      ${SVG_FORWARD}
    </button>
  `;

  // left/back destinations
  const isLearnScreen = isLearnFlowScreen(State.screen);

  if (State.screen === Screen.TITLE) left = "";
  else if (isLearnScreen) left = homeBtn;
  else left = backBtn;

  // center label
  if (State.screen === Screen.TITLE) center = "HOME";
  if (State.screen === Screen.PROGRESS) center = "PROGRESS";
  if (State.screen === Screen.PET_STATS) center = "STATS";
  if (State.screen === Screen.VERSE_DETAIL) center = "PROGRESS";
  if (State.screen === Screen.LEARN_LEVEL) center = "LEARN";
  if (State.screen === Screen.PRACTICE_GATE) center = "PRACTICE";
  if (State.screen === Screen.LISTEN) center = "LISTEN TO THE VERSE";
  if (State.screen === Screen.MEANING) center = "WHAT IT MEANS";
  if (State.screen === Screen.CHUNKS) center = "BREAK IT INTO CHUNKS";
  if (State.screen === Screen.ECHO) center = "ECHO THE VERSE";
  if (State.screen === Screen.HIDE) center = "TRY TO SAY THE VERSE";
  if (State.screen === Screen.FINAL_RECALL) center = "FINAL TEST";
  if (State.screen === Screen.PET_UNLOCK) center = "BIBLOPET";
  if (State.screen === Screen.PRACTICE) center = "PRACTICE";

  right = (
    isLearnScreen ||
    State.screen === Screen.PROGRESS ||
    State.screen === Screen.PET_STATS ||
    State.screen === Screen.VERSE_DETAIL ||
    State.screen === Screen.PET_UNLOCK
  ) ? "" : nextBtn;

  const rightControls = isLearnScreen
    ? `${right || ""}`
    : `${muteBtn}${right || ""}`;

  navBar.innerHTML = `
    <div style="display:flex; gap:12px; align-items:center;">
      ${left || `<div style="width:var(--tap);height:var(--tap)"></div>`}
    </div>
    <div class="nav-center">${center}</div>
    <div style="display:flex; gap:12px; align-items:center;">
      ${rightControls}
    </div>
  `;

  // wire events
  const btnMute = document.getElementById("btnMute");
  if (btnMute) btnMute.onclick = toggleMute;

  const btnBack = document.getElementById("btnBack");
  if (btnBack) {
    btnBack.onclick = () => {
      if (State.screen === Screen.LEARN_LEVEL) go(Screen.TITLE);
      else if (State.screen === Screen.PROGRESS) go(Screen.TITLE);
      else if (State.screen === Screen.PET_STATS) go(Screen.PROGRESS);
      else if (State.screen === Screen.VERSE_DETAIL) go(Screen.PROGRESS);
      else if (State.screen === Screen.PRACTICE_GATE) go(Screen.TITLE);
      else if (State.screen === Screen.LISTEN) go(Screen.LEARN_LEVEL);
      else if (State.screen === Screen.MEANING) go(Screen.LISTEN);
      else if (State.screen === Screen.CHUNKS) goToMeaningAndStart();
      else if (State.screen === Screen.ECHO) {
        if (State.learnStartScreen === Screen.ECHO) go(Screen.LEARN_LEVEL);
        else go(Screen.CHUNKS);
      }
      else if (State.screen === Screen.HIDE) go(Screen.ECHO);
      else if (State.screen === Screen.FINAL_RECALL) go(Screen.HIDE);
      else if (State.screen === Screen.PRACTICE) go(Screen.TITLE);
      else go(Screen.TITLE);
    };
  }

  const btnHome = document.getElementById("btnHome");
  if (btnHome) {
    btnHome.onclick = () => {
      if (
        State.screen === Screen.LISTEN ||
        State.screen === Screen.MEANING ||
        State.screen === Screen.CHUNKS ||
        State.screen === Screen.ECHO ||
        State.screen === Screen.HIDE ||
        State.screen === Screen.FINAL_RECALL
      ) {
        resetLearn(true);
        return;
      }

      if (State.screen === Screen.PRACTICE_GATE) {
        go(Screen.TITLE);
        return;
      }

      go(Screen.TITLE);
    };
  }


  const btnNext = document.getElementById("btnNext");
  if (btnNext) {
    const disabled =
      (State.screen === Screen.LISTEN && (!State.listenDone || State.listenPlaying)) ||
      (State.screen === Screen.ECHO && (!State.echoDone || State.echoRunning)) ||
      (State.screen === Screen.FINAL_RECALL);

    btnNext.style.opacity = disabled ? "0.45" : "1";
    btnNext.style.pointerEvents = disabled ? "none" : "auto";

    btnNext.onclick = () => {
      if (State.isSliding) return;

      if (State.screen === Screen.TITLE) go(Screen.LEARN_LEVEL);
      else if (State.screen === Screen.LEARN_LEVEL) learnLevelRun();
      else if (State.screen === Screen.PRACTICE_GATE) {
        resetLearn(false);
        go(Screen.LEARN_LEVEL);
      }
      else if (State.screen === Screen.LISTEN) goToMeaningAndStart();
      else if (State.screen === Screen.MEANING) return; // narration owns advancement
      else if (State.screen === Screen.CHUNKS) {
        if (State.instructionPlaying) return;
        if (State.chunkPassCount >= 2) goToEchoAndStart();
        else if (!State.chunkRunning) startChunkFlow();
      }
      else if (State.screen === Screen.ECHO) goToHideAndStartRound();
      else if (State.screen === Screen.HIDE) {
        if (State.instructionPlaying) return;

        if (State.hideCount >= planMixed.length) {
          goToFinalRecallAndStart();
        } else {
          startHideRound();
        }
      }
      else if (State.screen === Screen.FINAL_RECALL) return;
      else if (State.screen === Screen.PRACTICE) go(Screen.TITLE);
    };
  }
}

/* Screen builders */
function getConcreteAppBackgroundColor(bg) {
  const value = String(bg || "").trim();

  if (!value || value === "var(--appShellDefault)") {
    return "#000000";
  }

  if (value === "var(--purple)") {
    return "#7f66c6";
  }

  if (/^#[0-9a-f]{3,8}$/i.test(value)) {
    return value;
  }

  if (/^rgb/i.test(value)) {
    return value;
  }

  return "#000000";
}

function syncAppBackground(bg) {
  const safeBg =
    bg || "var(--appShellDefault)";

  const concreteBg =
    getConcreteAppBackgroundColor(safeBg);

  /*
    Keep the underlying iOS/app shell black
    throughout the Learn flow.

    The individual Learn slide keeps its own
    visible purple background. This only prevents
    a previous screen color, especially the green
    Zoo To-Do tutorial, from being sampled by iOS
    for the status/safe-area region.
  */
  const shellBg = (
    State.screen === Screen.LEARN_LEVEL ||
    isLearnFlowScreen(State.screen)
  )
    ? "#000000"
    : concreteBg;

  try {
    app?.style?.setProperty(
      "--bg",
      safeBg
    );

    app.style.backgroundColor =
      shellBg;

    document.documentElement.style.setProperty(
      "--bg",
      safeBg
    );

    document.documentElement.style.backgroundColor =
      shellBg;

    document.body.style.setProperty(
      "--bg",
      safeBg
    );

    document.body.style.backgroundColor =
      shellBg;

    /*
      Do not update <meta name="theme-color"> here.

      Newer iOS/iPadOS appears to sample body/fixed-element
      background color for the top status/title area instead.
    */
  } catch (err) {
    console.warn(
      "Could not sync app background",
      err
    );
  }
}



function makeSlide({ idx, bg, navHidden = false, inner }) {
  const learnLayout = inner?.querySelector?.(".learn-layout");
  const learnRef = learnLayout?.querySelector?.(".learn-ref");
  const isInstructionLayout = !!learnLayout?.classList?.contains("learn-layout-instruction");
  const hasLearnMenu = !!learnLayout && !!learnRef && !isInstructionLayout;

  if (hasLearnMenu) {
    navHidden = true;
    learnLayout.classList.add("learn-layout-with-menu");

    const menuBtn = document.createElement("button");
    menuBtn.className = "learn-menu-btn no-zoom";
    menuBtn.type = "button";
    menuBtn.textContent = "☰";
    menuBtn.setAttribute("aria-label", "Learn Menu");
    menuBtn.onclick = openLearnMenu;

    learnRef.prepend(menuBtn);
  }

  const s = document.createElement("div");
  // Use the actual slide index, not State.screen: transitions render both
  // the outgoing and incoming slides at the same time.
  const slideScreen = SCREEN_ORDER[idx];
  const hasLearnVerseArtwork =
    slideScreen === Screen.LEARN_LEVEL ||
    isLearnFlowScreen(slideScreen) ||
    slideScreen === Screen.CELEBRATION;
  s.className = "slide" + (navHidden ? " nav-hidden" : "") +
    (hasLearnVerseArtwork ? " learn-verse-artwork" : "");

  s.style.setProperty("--bg", bg);
  s.style.backgroundColor =
    getConcreteAppBackgroundColor(bg);

  /*
    Make the old bottom-nav reserve explicit.
    Hidden-nav screens should not inherit any reserved nav height.
  */
  s.style.paddingBottom = navHidden
    ? "0px"
    : "calc(var(--navH) + var(--safeB))";

  s.dataset.bg = bg;
  s.dataset.navHidden = navHidden ? "true" : "false";
  s.dataset.idx = String(idx);
  s.innerHTML = "";
  s.appendChild(inner);

  return s;
}


/* =========================
   6. Game Framework
   ========================= */


const PROFILE_EDITOR_MODES = Object.freeze({
  FIRST: "first-profile",
  ADD: "add-profile",
  EDIT: "edit-profile"
});

function getProfileApi() {
  return window.BibloZooProfiles || null;
}

function getProfilePictureIndexForVerseId(verseId) {
  const catalog = getProfilePictureCatalogForUi();
  return catalog.indexOf(String(verseId || ""));
}

function setProfilePictureIndexForVerseId(verseId) {
  const index = getProfilePictureIndexForVerseId(verseId);

  return setProfilePictureIndex(
    index >= 0 ? index : 0
  );
}

function profilePictureVisualHtml(
  verseId,
  {
    className = "",
    alt = ""
  } = {}
) {
  const profileApi = getProfileApi();
  const cleanVerseId = String(verseId || "").trim();
  const src = profileApi?.getProfilePictureSrc?.(cleanVerseId) || "";
  const safeClassName = className
    ? ` ${escapeHtml(className)}`
    : "";

  const imageHtml = src
    ? `
      <img
        class="profile-picture-img"
        src="${escapeHtml(src)}"
        alt="${escapeHtml(alt)}"
        draggable="false"
        data-profile-picture-verse-id="${escapeHtml(cleanVerseId)}"
        onload="BibloZooProfiles.handleProfilePictureLoad(this)"
        onerror="BibloZooProfiles.handleProfilePictureError(this)"
      >
    `
    : "";

  return `
    <div class="profile-picture-visual${safeClassName}">
      <span class="profile-picture-fallback" aria-hidden="true">🐾</span>
      ${imageHtml}
    </div>
  `;
}

function getProfileEditorAvatarVerseId() {
  if (
    State.profileEditorMode === PROFILE_EDITOR_MODES.EDIT &&
    !State.profilePictureSelectionChanged
  ) {
    return State.profileEditorOriginalAvatarVerseId || "";
  }

  return (
    getSelectedProfilePictureVerseId() ||
    State.profileEditorOriginalAvatarVerseId ||
    ""
  );
}

let profilePictureRandomBag = [];

function refillProfilePictureRandomBag() {
  const catalog =
    getProfilePictureCatalogForUi();

  if (!catalog.length) {
    profilePictureRandomBag = [];
    return;
  }

  const currentIndex =
    normalizeProfilePictureIndex();

  profilePictureRandomBag =
    catalog
      .map((_, index) => index)
      .filter(
        (index) =>
          index !== currentIndex
      );

  for (
    let i =
      profilePictureRandomBag.length - 1;
    i > 0;
    i -= 1
  ) {
    const j =
      Math.floor(
        Math.random() * (i + 1)
      );

    [
      profilePictureRandomBag[i],
      profilePictureRandomBag[j]
    ] = [
        profilePictureRandomBag[j],
        profilePictureRandomBag[i]
      ];
  }
}

function selectRandomProfilePicture() {
  const catalog =
    getProfilePictureCatalogForUi();

  if (!catalog.length) {
    return "";
  }

  if (catalog.length === 1) {
    setProfilePictureIndex(0);
    State.profilePictureSelectionChanged =
      true;

    return getSelectedProfilePictureVerseId();
  }

  if (!profilePictureRandomBag.length) {
    refillProfilePictureRandomBag();
  }

  const nextIndex =
    profilePictureRandomBag.pop();

  if (!Number.isFinite(nextIndex)) {
    return getSelectedProfilePictureVerseId();
  }

  setProfilePictureIndex(nextIndex);

  State.profilePictureSelectionChanged =
    true;

  return getSelectedProfilePictureVerseId();
}


function selectAdjacentProfilePicture(offset) {
  const catalog = getProfilePictureCatalogForUi();
  if (!catalog.length) return "";

  /*
    Manual arrow browsing starts a fresh Random
    cycle from whichever picture the player
    chooses.
  */
  profilePictureRandomBag = [];

  const numericOffset = Number(offset);
  const safeOffset =
    Number.isFinite(numericOffset) && numericOffset < 0
      ? -1
      : 1;

  if (!State.profilePictureSelectionChanged) {
    const originalIndex = getProfilePictureIndexForVerseId(
      State.profileEditorOriginalAvatarVerseId
    );

    if (originalIndex >= 0) {
      State.profilePictureIndex = originalIndex;
      moveProfilePictureIndex(safeOffset);
    } else {
      setProfilePictureIndex(
        safeOffset < 0
          ? catalog.length - 1
          : 0
      );
    }

    State.profilePictureSelectionChanged = true;
  } else {
    moveProfilePictureIndex(safeOffset);
  }

  return getSelectedProfilePictureVerseId();
}

function resetProfileEditorState() {
  State.profileEditorReturnScreen = Screen.PROFILE_PICKER;
  State.profileEditorMode = PROFILE_EDITOR_MODES.ADD;
  State.editingProfileId = "";
  State.profileEditorName = "";
  State.profileEditorError = "";
  State.profileEditorTouched = false;
  State.profileEditorBusy = false;
  State.profileEditorOriginalAvatarVerseId = "";
  State.profilePictureSelectionChanged = false;
  State.profileEditorMigrationCode = "";
  State.profileEditorMigrationMessage = "";
  State.profileEditorImportedProgress = null;
  State.profileEditorImportedProgressLabel = "";
  State.profilePictureIndex = 0;
  profilePictureRandomBag = [];
}

function getProfileEditorValidation() {
  const profileApi = getProfileApi();

  if (!profileApi?.validateProfileName) {
    return {
      ok: false,
      code: "unavailable",
      name: "",
      message: "Zookeeper profiles are unavailable."
    };
  }

  const excludeProfileId =
    State.profileEditorMode === PROFILE_EDITOR_MODES.EDIT
      ? State.editingProfileId
      : "";

  return profileApi.validateProfileName(
    State.profileEditorName,
    { excludeProfileId }
  );
}

function getProfileEditorMigrationNotice() {
  if (State.profileEditorImportedProgress) {
    const sourceLabel =
      State.profileEditorImportedProgressLabel ||
      "the selected backup";

    return `
      <div class="profile-migration-notice">
        This new Zookeeper will use the progress from ${escapeHtml(sourceLabel)}.
      </div>
    `;
  }

  if (State.profileEditorMode !== PROFILE_EDITOR_MODES.FIRST) {
    return "";
  }

  if (State.profileEditorMigrationCode === "legacy_progress_ready") {
    return `
      <div class="profile-migration-notice">
        We found progress already saved on this device. It will be added to your new Zookeeper profile.
      </div>
    `;
  }

  if (State.profileEditorMigrationCode === "legacy_progress_malformed") {
    return `
      <div class="profile-migration-notice profile-migration-warning">
        We found old progress on this device, but it could not be read. The original data will be preserved.
      </div>
    `;
  }

  return "";
}

function captureBootRouteFromUrl() {
  const params = new URLSearchParams(
    window.location.search
  );

  // Do not replay a game return or unlock for an unpublished verse. The
  // catalog is loaded before this function; preserve normal remembered-verse
  // fallback and never delete saved progress or other URL parameters.
  if (VERSE_LIST.length && [params.get("v"), params.get("petUnlock")]
      .some(id => id && !isVerseAvailableForRestore(id))) {
    for (const key of ["v", "screen", "petUnlock", "tutorialPractice", "mixNext",
      "completedGameId", "mixPetUnlock", "internalReturn", "profileId", "changeVerse"]) {
      params.delete(key);
    }
    const url = new URL(window.location.href);
    url.search = params.toString();
    history.replaceState(history.state, "", url.href);
  }

  return {
    verseId: params.get("v") || "",
    screen: params.get("screen") || "",
    petUnlock: params.get("petUnlock") || "",
    tutorialPractice:
      params.get("tutorialPractice") === "1",
    mixNext: params.get("mixNext") === "1",
    completedGameId:
      params.get("completedGameId") || "",
    mixPetUnlock:
      params.get("mixPetUnlock") === "1",
    internalReturn:
      params.get("internalReturn") === "1",
    profileId: params.get("profileId") || ""
  };
}

function isNormalDailyQuestionBootRoute(
  route
) {
  if (
    !route ||
    typeof route !== "object"
  ) {
    return false;
  }

  return !(
    String(route.verseId || "").trim() ||
    String(route.screen || "").trim() ||
    String(route.petUnlock || "").trim() ||
    route.tutorialPractice ||
    route.mixNext ||
    String(
      route.completedGameId || ""
    ).trim() ||
    route.mixPetUnlock ||
    route.internalReturn ||
    String(route.profileId || "").trim()
  );
}

function clearInternalReturnIdentityParams() {
  try {
    const url = new URL(window.location.href);

    url.searchParams.delete("internalReturn");
    url.searchParams.delete("profileId");

    history.replaceState(null, "", url.href);
  } catch (err) {
    console.warn(
      "Could not clear internal-return identity parameters",
      err
    );
  }
}

// A petUnlock URL is a one-time navigation request.  Leaving its marker in
// the address allows Daily To-Do's game return URL to replay the same unlock.
// Keep the captured route in memory so the real first-time unlock still opens.
function clearConsumedPetUnlockRoute() {
  try {
    const url = new URL(window.location.href);
    if (!url.searchParams.has("petUnlock")) return;

    url.searchParams.delete("petUnlock");
    history.replaceState(history.state, "", url.href);
  } catch (err) {
    console.warn("Could not clear consumed BibloPet unlock route", err);
  }
}

function discardUnsafeInternalReturnCompletion(route) {
  if (!route || !route.internalReturn) return route;

  clearGameMixState();

  return {
    ...route,
    internalReturn: false,
    profileId: "",
    petUnlock: "",
    tutorialPractice: false,
    mixNext: false,
    completedGameId: "",
    mixPetUnlock: false
  };
}

async function resumePendingBootRoute() {
  const route = State.pendingBootRoute || {};
  State.pendingBootRoute = null;

  // Consume the URL marker before any asynchronous verse load or screen change.
  // A Daily To-Do return may contain an obsolete petUnlock alongside its own
  // screen=todo_dev destination; that must not reopen an already-shown pet.
  if (route.petUnlock) clearConsumedPetUnlockRoute();

  const routedVerseId =
    String(route.verseId || "").trim();

  const verseIdToLoad =
    routedVerseId ||
    getRememberedActiveVerseId();

  try {
    if (verseIdToLoad) {
      await loadVerse(verseIdToLoad);
      HAS_VERSE_SELECTION = true;
      State.selectedVerseId = VERSE_ID;
    } else {
      clearLoadedVerseSelection();
    }
  } catch (err) {
    console.error(err);

    showDialog({
      title: "Verse JSON not found",
      body: String(err?.message || err),
      actions: [
        dlgBtn("OK", {
          onClick: closeDialog
        })
      ]
    });

    setScreen(Screen.TITLE);
    applyMute();
    return;
  }

  if (
    route.tutorialPractice &&
    isTutorialActive()
  ) {
    State.tutorialPracticeMode = true;
  }

  if (route.mixNext && HAS_VERSE_SELECTION) {
    const params = new URLSearchParams();

    params.set("mixNext", "1");

    if (route.completedGameId) {
      params.set(
        "completedGameId",
        route.completedGameId
      );
    }

    if (route.mixPetUnlock) {
      params.set("mixPetUnlock", "1");
    }

    const handled = handleGameMixNextFromUrl(params);

    applyMute();

    if (handled) return;
  }

  // Legitimate external-game unlock requests have no competing destination.
  // Daily To-Do returns explicitly request screen=todo_dev and take priority.
  if (route.petUnlock && !route.screen) {
    State.pendingPetUnlockVerseId =
      route.petUnlock;
    State.selectedVerseId =
      route.petUnlock;
    setScreen(Screen.PET_UNLOCK);
  } else if (
    route.screen === "practice_hub" &&
    HAS_VERSE_SELECTION
  ) {
    setScreen(Screen.PRACTICE_HUB);
  } else if (
    route.screen === "practice" &&
    HAS_VERSE_SELECTION
  ) {
    setScreen(Screen.PRACTICE);
  } else if (
    route.screen === "playground" &&
    HAS_VERSE_SELECTION
  ) {
    setScreen(Screen.PLAYGROUND);
  } else if (
    route.screen === "progress" &&
    HAS_VERSE_SELECTION
  ) {
    setScreen(Screen.PROGRESS);
  } else if (route.screen === "todo") {
    setScreen(Screen.TODO);
  } else if (route.screen === "todo_dev") {
    setScreen(Screen.TODO_DEV);
  } else if (
    route.screen === "new_verse_picker"
  ) {
    setScreen(Screen.NEW_VERSE_PICKER);
  } else if (route.screen === "settings") {
    setScreen(Screen.SETTINGS);
  } else {
    setScreen(Screen.TITLE);
  }

  applyMute();
}

function clearProfileWelcomeTimer() {
  if (!State.profileWelcomeTimer) return;

  clearTimeout(State.profileWelcomeTimer);
  State.profileWelcomeTimer = null;
}

function showProfileWelcome(nextStep = "picker") {
  clearProfileWelcomeTimer();

  State.profileWelcomeNext =
    nextStep === "first-profile"
      ? "first-profile"
      : "picker";
  State.profileWelcomeStarted = false;

  setScreen(Screen.PROFILE_WELCOME);
}

function finishProfileWelcome() {
  clearProfileWelcomeTimer();

  if (
    State.profileWelcomeNext === "first-profile"
  ) {
    // The optional native Kids setup appears only before a first
    // Zookeeper, after the existing welcome splash. Skipping it never
    // delays first-profile creation or changes the PWA/Audio Test.
    const setup = window.BibloZooKidsSetup;
    if (setup?.showFirstLaunch?.(() => openFirstProfileEditor())) return;
    openFirstProfileEditor();
    return;
  }

  openProfilePicker();
}

function openProfilePicker() {
  resetProfileEditorState();
  go(Screen.PROFILE_PICKER);
}

function openFirstProfileEditor({
  importedProgress = null,
  importedProgressLabel = ""
} = {}) {
  resetProfileEditorState();

  const profileApi = getProfileApi();
  const migrationState =
    profileApi?.getLegacyMigrationState?.() || {};

  State.profileEditorMode = PROFILE_EDITOR_MODES.FIRST;
  State.profilePictureSelectionChanged = true;
  State.profileEditorMigrationCode =
    String(migrationState.code || "");
  State.profileEditorMigrationMessage =
    String(migrationState.message || "");
  State.profileEditorImportedProgress =
    importedProgress
      ? cloneJsonForSave(importedProgress)
      : null;
  State.profileEditorImportedProgressLabel =
    String(importedProgressLabel || "");

  setProfilePictureIndex(0);
  go(Screen.PROFILE_EDITOR);
}

function openAddProfileEditor(
  returnScreen = Screen.PROFILE_PICKER,
  {
    importedProgress = null,
    importedProgressLabel = ""
  } = {}
) {
  resetProfileEditorState();

  State.profileEditorReturnScreen = returnScreen;
  State.profileEditorMode = PROFILE_EDITOR_MODES.ADD;
  State.profilePictureSelectionChanged = true;
  State.profileEditorImportedProgress =
    importedProgress
      ? cloneJsonForSave(importedProgress)
      : null;
  State.profileEditorImportedProgressLabel =
    String(importedProgressLabel || "");

  setProfilePictureIndex(0);
  go(Screen.PROFILE_EDITOR);
}

function openEditProfileEditor(
  profileId,
  returnScreen = Screen.PROFILE_PICKER
) {
  const profileApi = getProfileApi();
  const profile = profileApi?.getProfileById?.(profileId);

  if (!profile) {
    showDialog({
      title: "Profile Not Found",
      body: "That Zookeeper profile could not be opened.",
      actions: [dlgBtn("OK", { onClick: closeDialog })]
    });
    return;
  }

  resetProfileEditorState();

  State.profileEditorReturnScreen = returnScreen;
  State.profileEditorMode = PROFILE_EDITOR_MODES.EDIT;
  State.editingProfileId = profile.id;
  State.profileEditorName = profile.name;
  State.profileEditorOriginalAvatarVerseId =
    profile.avatarVerseId || "";
  State.profilePictureSelectionChanged = false;

  setProfilePictureIndexForVerseId(profile.avatarVerseId);
  go(Screen.PROFILE_EDITOR);
}

function closeProfileEditor() {
  const returnScreen =
    State.profileEditorReturnScreen || Screen.PROFILE_PICKER;

  resetProfileEditorState();
  go(returnScreen);
}

function stopProfileTransitionAudio() {
  cancelVerseDetailListen();
  stopPetUnlockPackageSound();
  stopZooTodoTutorialPageAudio();
}

function clearTransientStateForProfileActivation() {
  stopProfileTransitionAudio();

  window.BibloZooDailyQuestions
    ?.clearOfferState?.();

  const pendingRoute = State.pendingBootRoute;
  const preserveGameMix = !!(
    pendingRoute?.internalReturn &&
    (
      pendingRoute.mixNext ||
      pendingRoute.mixPetUnlock
    )
  );

  if (!preserveGameMix) {
    try {
      clearGameMixState();
    } catch (err) { }
  }

  State.pendingPetUnlockVerseId = null;
  State.activeTodo = null;
  State.pendingZooTodoGameId = "";
  State.todoTutorialPage = 1;
  State.todoTutorialReviewPage = 0;
  State.todoTutorialReplayPage = 0;
  zooTodoTutorialAutoAttempted.clear();
  zooTodoTutorialNeedsRetry.clear();
  State.dailySnackSession = null;
  State.dailyNewPetMissionContext = null;
  clearDailyHomeOfferPresentation();
  State.todoTutorialJustFinishedLearn = false;
  State.tutorialPracticeMode = false;
  State.todoInfoPage = "";
  State.petAnimationVerseId = null;
  State.petAnimationStatus = "";
  State.petAnimationClass = "";

  clearLoadedVerseSelection();

  titleZooPetVerseId = "";
}

async function continueAfterProfileActivation() {
  clearTransientStateForProfileActivation();
  refreshCurrentProgressState();

  const pendingRoute = State.pendingBootRoute;
  const isAllowedTutorialReturn = !!(
    pendingRoute?.internalReturn &&
    pendingRoute.tutorialPractice
  );

  if (
    isTutorialActive() &&
    !isAllowedTutorialReturn
  ) {
    State.pendingBootRoute = null;
    setScreen(Screen.TODO_DEV);
    applyMute();
    return;
  }

  await resumePendingBootRoute();
}

function activateProfileFromPicker(profileId) {
  const profileApi = getProfileApi();

  try {
    profileApi?.setActiveProfile?.(profileId);
    // Existing Zookeeper selection tap can lead straight to tutorial page 1.
    if (isTutorialActive()) primeZooTodoTutorialNativeAudioFromGesture();

    void continueAfterProfileActivation()
      .catch((err) => {
        showDialog({
          title: "Could Not Open Profile",
          body: String(err?.message || err),
          actions: [
            dlgBtn("OK", {
              onClick: closeDialog
            })
          ]
        });
      });
  } catch (err) {
    showDialog({
      title: "Could Not Open Profile",
      body: String(err?.message || err),
      actions: [dlgBtn("OK", { onClick: closeDialog })]
    });
  }
}

function createVerifiedEmptyProfileProgress(profileId) {
  const profileApi = getProfileApi();
  const profile = profileApi?.getProfileById?.(profileId);

  if (!profile) {
    throw new Error(
      "The new Zookeeper profile could not be verified."
    );
  }

  profileApi.setActiveProfile(profileId);

  const progress = createEmptyProgress();
  saveProgress(progress);

  const progressKey =
    profileApi.getProfileProgressStorageKey(profileId);
  const savedRaw = progressKey
    ? localStorage.getItem(progressKey)
    : null;

  if (!savedRaw) {
    throw new Error(
      "The new Zookeeper progress could not be saved."
    );
  }

  const savedProgress = JSON.parse(savedRaw);

  if (
    !savedProgress ||
    typeof savedProgress !== "object" ||
    Array.isArray(savedProgress) ||
    !savedProgress.verses ||
    typeof savedProgress.verses !== "object" ||
    !savedProgress.tutorial ||
    typeof savedProgress.tutorial !== "object"
  ) {
    throw new Error(
      "The new Zookeeper progress failed verification."
    );
  }

  return savedProgress;
}

function updateProfileEditorValidationUi(rootEl) {
  if (!rootEl) return;

  const validation = getProfileEditorValidation();
  const errorEl = rootEl.querySelector(
    "[data-profile-editor-error]"
  );
  const submitBtn = rootEl.querySelector(
    "[data-profile-editor-submit]"
  );

  const message =
    State.profileEditorError ||
    (
      State.profileEditorTouched && !validation.ok
        ? validation.message
        : ""
    );

  if (errorEl) {
    errorEl.textContent = message;
    errorEl.classList.toggle("show", !!message);
  }

  if (submitBtn) {
    submitBtn.disabled =
      State.profileEditorBusy || !validation.ok;

    submitBtn.textContent = State.profileEditorBusy
      ? "Saving..."
      : (
        State.profileEditorMode === PROFILE_EDITOR_MODES.EDIT
          ? "Save Changes"
          : (
            State.profileEditorMode === PROFILE_EDITOR_MODES.FIRST
              ? "Create"
              : "Create Zookeeper"
          )
      );
  }
}

async function submitProfileEditor() {
  if (State.profileEditorBusy) return;
  // N7l: the Create Zookeeper gesture is the first opportunity to preflight
  // tutorial page 1; validation/storage awaits must not initiate audio later.
  if (State.profileEditorMode !== PROFILE_EDITOR_MODES.EDIT)
    primeZooTodoTutorialNativeAudioFromGesture();

  const profileApi = getProfileApi();

  State.profileEditorTouched = true;
  State.profileEditorError = "";

  try {
    await window.BibloZooNameValidation
      ?.loadNameBlocklist?.();

    const validation = getProfileEditorValidation();

    if (!validation.ok) {
      State.profileEditorError = validation.message;
      render();
      return;
    }

    State.profileEditorBusy = true;
    render();

    const avatarVerseId =
      getProfileEditorAvatarVerseId();

    if (State.profileEditorMode === PROFILE_EDITOR_MODES.EDIT) {
      profileApi.updateProfile(
        State.editingProfileId,
        {
          name: validation.name,
          avatarVerseId
        }
      );

      const returnScreen =
        State.profileEditorReturnScreen || Screen.PROFILE_PICKER;

      State.profileEditorBusy = false;
      State.profileEditorError = "";
      resetProfileEditorState();
      go(returnScreen);
      return;
    }

    let createdProfile = null;

    try {
      if (State.profileEditorImportedProgress) {
        createdProfile =
          createProfileWithImportedProgress({
            name: validation.name,
            avatarVerseId,
            progress:
              State.profileEditorImportedProgress
          });
      } else {
        createdProfile = profileApi.createProfile({
          name: validation.name,
          avatarVerseId,
          makeActive: true
        });

        if (
          State.profileEditorMode === PROFILE_EDITOR_MODES.FIRST &&
          State.profileEditorMigrationCode === "legacy_progress_ready"
        ) {
          migrateLegacyProgressForProfile(
            createdProfile.id
          );
        } else {
          createVerifiedEmptyProfileProgress(
            createdProfile.id
          );

          if (
            State.profileEditorMode === PROFILE_EDITOR_MODES.FIRST &&
            State.profileEditorMigrationCode === "no_legacy_progress"
          ) {
            profileApi.markLegacyMigrationNotNeeded?.();
          }

          if (
            State.profileEditorMode === PROFILE_EDITOR_MODES.FIRST &&
            State.profileEditorMigrationCode === "legacy_progress_malformed"
          ) {
            profileApi.markLegacyMigrationFailed?.(
              createdProfile.id,
              State.profileEditorMigrationMessage ||
                "The old progress data could not be read."
            );
          }
        }
      }
    } catch (err) {
      if (
        createdProfile?.id &&
        !State.profileEditorImportedProgress
      ) {
        try {
          profileApi.deleteProfile(
            createdProfile.id,
            { removeProgress: true }
          );
        } catch (cleanupError) {
          console.warn(
            "Could not clean up incomplete profile",
            cleanupError
          );
        }
      }

      throw err;
    }

    State.profileEditorBusy = false;
    State.profileEditorError = "";

    const shouldWarnAboutLegacyData =
      State.profileEditorMode === PROFILE_EDITOR_MODES.FIRST &&
      State.profileEditorMigrationCode === "legacy_progress_malformed";

    resetProfileEditorState();
    continueAfterProfileActivation();

    if (shouldWarnAboutLegacyData) {
      showDialog({
        title: "Old Progress Preserved",
        body: "Your Zookeeper profile was created, but the old progress could not be read. The original data was not deleted.",
        actions: [
          dlgBtn("OK", { onClick: closeDialog })
        ]
      });
    }
  } catch (err) {
    State.profileEditorBusy = false;
    State.profileEditorError =
      String(err?.message || err);
    render();
  }
}

function screenProfileWelcome(idx) {
  const wrap = document.createElement("div");
  wrap.className =
    "profile-screen profile-welcome-screen";

  wrap.innerHTML = `
    <div class="profile-welcome-splash">
      <img
        class="profile-welcome-splash-animals"
        src="${escapeHtml(TITLE_ANIMALS)}"
        alt=""
        aria-hidden="true"
        draggable="false"
        onerror="this.style.display='none'"
      >

      <div class="profile-welcome-splash-text">
        Welcome to
      </div>

      <img
        class="profile-welcome-splash-logo"
        src="${escapeHtml(TITLE_LOGO)}"
        alt="BibloZoo"
        draggable="false"
        onerror="this.style.display='none'"
      >

    </div>
  `;

  if (!State.profileWelcomeStarted) {
    State.profileWelcomeStarted = true;

    requestAnimationFrame(() => {
      const splash = wrap.querySelector(
        ".profile-welcome-splash"
      );

      if (!splash) return;

      splash.classList.add("is-visible");

      const reduceMotion =
        window.matchMedia?.(
          "(prefers-reduced-motion: reduce)"
        )?.matches;

      // Tweak this if you want to shorten or lengthen the splash display time
      const holdMs = reduceMotion ? 250 : 1600;
      const fadeMs = reduceMotion ? 0 : 420;

      State.profileWelcomeTimer = setTimeout(() => {
        splash.classList.add("is-leaving");

        State.profileWelcomeTimer = setTimeout(
          finishProfileWelcome,
          fadeMs
        );
      }, holdMs);
    });
  }

  return makeSlide({
    idx,
    bg: "var(--purple)",
    navHidden: true,
    inner: wrap
  });
}

function screenProfilePicker(idx) {
  const wrap = document.createElement("div");
  wrap.className =
    "profile-screen profile-picker-screen";

  const profileApi = getProfileApi();
  const profiles = profileApi?.getAllProfiles?.() || [];
  const activeProfileId =
    profileApi?.getActiveProfileId?.() || "";

  const profileCardsHtml = profiles
    .map((profile) => {
      const activeClass =
        profile.id === activeProfileId
          ? " is-active"
          : "";

      return `
        <button
          class="profile-picker-card no-zoom${activeClass}"
          type="button"
          data-profile-picker-id="${escapeHtml(profile.id)}"
          aria-label="Choose ${escapeHtml(profile.name)}"
        >
          ${profilePictureVisualHtml(
            profile.avatarVerseId,
            {
              className: "profile-picker-avatar",
              alt: `${profile.name}'s Zookeeper picture`
            }
          )}
          <span class="profile-picker-name">
            ${escapeHtml(profile.name)}
          </span>
        </button>
      `;
    })
    .join("");

  wrap.innerHTML = `
    <div class="profile-page">
      <div class="profile-shell profile-picker-shell">
        <h1 class="profile-heading">
          Choose your Zookeeper
        </h1>

        <div class="profile-picker-grid">
          ${profileCardsHtml}

          <button
            class="profile-picker-card profile-add-card no-zoom"
            type="button"
            data-profile-add
            aria-label="Add Zookeeper"
          >
            <span class="profile-add-icon" aria-hidden="true">+</span>
          </button>
        </div>
      </div>
    </div>
  `;

  wrap
    .querySelectorAll("[data-profile-picker-id]")
    .forEach((btn) => {
      btn.onclick = () => {
        activateProfileFromPicker(
          btn.dataset.profilePickerId
        );
      };
    });

  const addBtn = wrap.querySelector("[data-profile-add]");
  if (addBtn) {
    addBtn.onclick = () => {
      openAddProfileEditor();
    };
  }

  return makeSlide({
    idx,
    bg: "var(--purple)",
    navHidden: true,
    inner: wrap
  });
}

function screenProfileEditor(idx) {
  const isFirst =
    State.profileEditorMode === PROFILE_EDITOR_MODES.FIRST;
  const isEdit =
    State.profileEditorMode === PROFILE_EDITOR_MODES.EDIT;
  const isAdd =
    State.profileEditorMode === PROFILE_EDITOR_MODES.ADD;

  const wrap = document.createElement("div");
  wrap.className =
    `profile-screen profile-editor-screen${isFirst ? " is-first-profile" : ""}${isAdd ? " is-add-profile" : ""}`;

  const heading = isFirst
    ? "Let’s make your zookeeper profile."
    : (
      isEdit
        ? "Edit your Zookeeper profile."
        : "Add a new Zookeeper."
    );

  const backButtonHtml = isFirst
    ? ""
    : `
      <button
        class="profile-back-btn no-zoom"
        type="button"
        data-profile-editor-back
        aria-label="Back to Zookeeper picker"
      >
        ${SVG_BACK}
      </button>
    `;

  const catalog = getProfilePictureCatalogForUi();
  const arrowsDisabled = catalog.length < 2;
  const avatarVerseId =
    getProfileEditorAvatarVerseId();
  const maxLength =
    getProfileApi()?.PROFILE_NAME_MAX_LENGTH || 16;

  wrap.innerHTML = `
    <div class="profile-page">
      <form
        class="profile-shell profile-editor-shell"
        data-profile-editor-form
        novalidate
      >
        <div class="profile-editor-header${isFirst ? " is-first" : ""}">
          ${backButtonHtml}

          <h1 class="profile-heading">
            ${escapeHtml(heading)}
          </h1>

          ${
            isFirst
              ? ""
              : `
                <span
                  class="profile-editor-header-spacer"
                  aria-hidden="true"
                ></span>
              `
          }
        </div>

        ${getProfileEditorMigrationNotice()}

        <div class="profile-avatar-stage">
          ${profilePictureVisualHtml(
            avatarVerseId,
            {
              className: "profile-editor-avatar",
              alt: "Selected Zookeeper picture"
            }
          )}
        </div>

        <div
          class="profile-avatar-count profile-avatar-count-above"
          aria-live="polite"
        >
          ${
            catalog.length
              ? `${normalizeProfilePictureIndex() + 1} of ${catalog.length}`
              : "Picture unavailable"
          }
        </div>

        <div
          class="profile-avatar-controls"
          aria-label="Choose a profile picture"
        >
          <button
            class="profile-avatar-arrow no-zoom"
            type="button"
            data-profile-picture-prev
            aria-label="Previous profile picture"
            ${arrowsDisabled ? "disabled" : ""}
          >
            ${SVG_BACK}
          </button>

          <button
            class="profile-avatar-random no-zoom"
            type="button"
            data-profile-picture-random
            ${arrowsDisabled ? "disabled" : ""}
          >
            Random
          </button>

          <button
            class="profile-avatar-arrow no-zoom"
            type="button"
            data-profile-picture-next
            aria-label="Next profile picture"
            ${arrowsDisabled ? "disabled" : ""}
          >
            ${SVG_FORWARD}
          </button>
        </div>

        <label
          class="profile-name-label"
          for="profileNameInput"
        >
          What is your name?
        </label>

        <input
          class="profile-name-input"
          id="profileNameInput"
          name="profileName"
          type="text"
          maxlength="${maxLength}"
          autocomplete="name"
          autocapitalize="words"
          spellcheck="false"
          value="${escapeHtml(State.profileEditorName)}"
          data-profile-name-input
        >

        <div
          class="profile-editor-error"
          data-profile-editor-error
          aria-live="polite"
        ></div>

        <div class="profile-editor-actions${isFirst ? " is-first" : ""}">
          ${
            isFirst
              ? `
                <button
                  class="profile-submit-btn profile-import-btn no-zoom"
                  type="button"
                  data-profile-editor-import
                >
                  Import
                </button>
              `
              : ""
          }

          <button
            class="profile-submit-btn no-zoom"
            type="submit"
            data-profile-editor-submit
          >
            ${isEdit ? "Save Changes" : "Create"}
          </button>
        </div>
      </form>
    </div>
  `;

  const form = wrap.querySelector(
    "[data-profile-editor-form]"
  );
  const input = wrap.querySelector(
    "[data-profile-name-input]"
  );
  const backBtn = wrap.querySelector(
    "[data-profile-editor-back]"
  );
  const previousBtn = wrap.querySelector(
    "[data-profile-picture-prev]"
  );
  const randomBtn = wrap.querySelector(
    "[data-profile-picture-random]"
  );
  const nextBtn = wrap.querySelector(
    "[data-profile-picture-next]"
  );
  const importBtn = wrap.querySelector(
    "[data-profile-editor-import]"
  );

  if (backBtn) {
    backBtn.onclick = closeProfileEditor;
  }

  if (input) {
    input.oninput = () => {
      State.profileEditorName = input.value;
      State.profileEditorTouched = true;
      State.profileEditorError = "";
      updateProfileEditorValidationUi(wrap);
    };
  }

  if (previousBtn) {
    previousBtn.onclick = () => {
      if (input) {
        State.profileEditorName = input.value;
      }

      selectAdjacentProfilePicture(-1);
      render();
    };
  }

  if (randomBtn) {
    randomBtn.onclick = () => {
      if (input) {
        State.profileEditorName =
          input.value;
      }

      selectRandomProfilePicture();
      render();
    };
  }


  if (nextBtn) {
    nextBtn.onclick = () => {
      if (input) {
        State.profileEditorName = input.value;
      }

      selectAdjacentProfilePicture(1);
      render();
    };
  }

  if (importBtn) {
    importBtn.onclick = () => {
      openImportSaveDataPicker({
        fromFirstProfile: true
      });
    };
  }

  if (form) {
    form.onsubmit = (event) => {
      event.preventDefault();

      if (input) {
        State.profileEditorName = input.value;
      }

      submitProfileEditor();
    };
  }

  updateProfileEditorValidationUi(wrap);

  return makeSlide({
    idx,
    bg: "var(--purple)",
    navHidden: true,
    inner: wrap
  });
}

function openProfileManagement() {
  const profile =
    getProfileApi()?.getActiveProfile?.();

  if (!profile) {
    openProfilePicker();
    return;
  }

  go(Screen.PROFILE_MANAGE);
}

function screenProfileManage(idx) {
  const wrap = document.createElement("div");
  wrap.className =
    "profile-screen profile-manage-screen";

  const profileApi = getProfileApi();
  const profile = profileApi?.getActiveProfile?.();
  const profileCount =
    (profileApi?.getAllProfiles?.() || []).length;

  if (!profile) {
    wrap.innerHTML = `
      <div class="profile-page">
        <div class="profile-shell profile-manage-shell">
          <h1 class="profile-heading">
            Choose a Zookeeper
          </h1>

          <button
            class="profile-manage-action no-zoom"
            type="button"
            data-profile-manage-action="switch"
          >
            Choose Zookeeper
          </button>
        </div>
      </div>
    `;

    const chooseBtn = wrap.querySelector(
      '[data-profile-manage-action="switch"]'
    );

    if (chooseBtn) {
      chooseBtn.onclick = openProfilePicker;
    }

    return makeSlide({
      idx,
      bg: "var(--purple)",
      navHidden: true,
      inner: wrap
    });
  }

  wrap.innerHTML = `
    <div class="profile-page">
      <div class="profile-shell profile-manage-shell">
        <div class="profile-manage-header">
          <button
            class="profile-back-btn no-zoom"
            type="button"
            data-profile-manage-home
            aria-label="Back to Home"
          >
            ${SVG_BACK}
          </button>

          <h1 class="profile-heading">
            Zookeeper Settings
          </h1>

          <span
            class="profile-editor-header-spacer"
            aria-hidden="true"
          ></span>
        </div>

        <div class="profile-manage-identity">
          ${profilePictureVisualHtml(
    profile.avatarVerseId,
    {
      className: "profile-manage-avatar",
      alt: `${profile.name}'s Zookeeper picture`
    }
  )}

          <div class="profile-manage-name">
            ${escapeHtml(profile.name)}
          </div>

          <div class="profile-manage-count">
            ${profileCount === 1
      ? "1 Zookeeper on this device"
      : `${profileCount} Zookeepers on this device`
    }
          </div>
        </div>

        <div class="profile-manage-actions">
          <button
            class="profile-manage-action no-zoom"
            type="button"
            data-profile-manage-action="switch"
          >
            Switch Zookeeper
          </button>

          <button
            class="profile-manage-action no-zoom"
            type="button"
            data-profile-manage-action="add"
          >
            Add Zookeeper
          </button>

          <button
            class="profile-manage-action no-zoom"
            type="button"
            data-profile-manage-action="edit"
          >
            Edit ${escapeHtml(profile.name)}
          </button>

          <button
            class="profile-manage-action no-zoom"
            type="button"
            data-profile-manage-action="backup"
          >
            Back Up ${escapeHtml(profile.name)}
          </button>
        </div>

        <div class="profile-manage-danger">
          <button
            class="profile-manage-action profile-manage-action-danger no-zoom"
            type="button"
            data-profile-manage-action="reset"
          >
            Reset ${escapeHtml(profile.name)}’s Progress
          </button>

          <button
            class="profile-manage-action profile-manage-action-danger no-zoom"
            type="button"
            data-profile-manage-action="delete"
          >
            Delete ${escapeHtml(profile.name)}’s Profile
          </button>

          <button
            class="profile-manage-action profile-manage-action-family no-zoom"
            type="button"
            data-profile-manage-action="erase-family"
          >
            Erase All Family Data
          </button>
        </div>
      </div>
    </div>
  `;

  const homeBtn = wrap.querySelector(
    "[data-profile-manage-home]"
  );

  if (homeBtn) {
    homeBtn.onclick = () => {
      go(Screen.TITLE);
    };
  }

  wrap
    .querySelectorAll("[data-profile-manage-action]")
    .forEach((btn) => {
      btn.onclick = () => {
        const action = btn.getAttribute(
          "data-profile-manage-action"
        );

        if (action === "switch") {
          openProfilePicker();
          return;
        }

        const liveManageButton = () =>
          State.screen === Screen.PROFILE_MANAGE && btn.isConnected &&
          getProfileApi()?.getActiveProfileId?.() === profile.id;

        if (action === "add") {
          void runParentManagementAction(
            () => openAddProfileEditor(Screen.PROFILE_MANAGE),
            liveManageButton);
          return;
        }

        if (action === "edit") {
          // Names and profile pictures are child-facing personalization.
          // The edit form only updates those two fields, not backup or reset.
          openEditProfileEditor(profile.id, Screen.PROFILE_MANAGE);
          return;
        }

        if (action === "backup") {
          void runParentManagementAction(
            () => exportActiveProfileSaveData(), liveManageButton);
          return;
        }

        if (action === "reset") {
          void runParentManagementAction(
            () => openActiveProfileResetDialog(), liveManageButton);
          return;
        }

        if (action === "delete") {
          void runParentManagementAction(
            () => openDeleteProfileDialog(), liveManageButton);
          return;
        }

        if (action === "erase-family") {
          void runParentManagementAction(
            () => openEraseAllFamilyDataDialog(), liveManageButton);
        }
      };
    });

  return makeSlide({
    idx,
    bg: "var(--purple)",
    navHidden: true,
    inner: wrap
  });
}


function screenIntro(idx) {
  const wrap = document.createElement("div");
  wrap.className = "quiz-intro";
  wrap.innerHTML = `
    <img
      id="introAudioUnlockLogo"
      src="${INTRO_LOGO}"
      alt="Logo"
      draggable="false"
      onerror="this.style.display='none'"
    >
    <div class="presented">Presented by</div>
    <div class="site">eatyourbible.com</div>
    <div class="hint">Tap anywhere to start.</div>
  `;

  let introStarted = false;

  function startIntroFromGesture() {
    if (introStarted) return;
    introStarted = true;

    primeAppAudioFromGesture({ playFeedback: true });

    go(SKIP_TITLE_SEQUENCE ? Screen.TITLE : Screen.TITLE_SEQUENCE);
  }

  wrap.onclick = startIntroFromGesture;

  return makeSlide({ idx, bg: "var(--purple)", navHidden: true, inner: wrap });
}

function screenTitleSequence(idx) {
  const wrap = document.createElement("div");
  wrap.className = "title-sequence-screen";
  wrap.setAttribute("aria-label", "Let's Memorize God's Word!");

  wrap.innerHTML = `
    <div class="title-sequence-content">
      <div class="title-sequence-head-stage" aria-hidden="true">
        <img
          class="title-sequence-face title-sequence-face-back"
          src="${TITLE_FACE_BACK}"
          alt=""
          draggable="false"
          onerror="this.style.display='none'"
        >

        <img
          class="title-sequence-bible"
          src="${TITLE_BIBLE}"
          alt=""
          draggable="false"
          onerror="this.style.display='none'"
        >

        <img
          class="title-sequence-face title-sequence-face-front"
          src="${TITLE_FACE_FRONT}"
          alt=""
          draggable="false"
          onerror="this.style.display='none'"
        >
      </div>

      <div class="title-sequence-message">
        Let’s Memorize God’s Word!
      </div>
    </div>
  `;

  let readyForTap = false;

  function makeReadyForTap() {
    if (readyForTap) return;
    readyForTap = true;
    wrap.classList.add("is-ready");
  }

  wrap.addEventListener("animationend", (e) => {
    if (e.animationName === "titleSequenceTextPop") {
      makeReadyForTap();
    }
  });

  setTimeout(makeReadyForTap, 3800);

  wrap.onclick = () => {
    if (!readyForTap) return;

    primeAppAudioFromGesture({ playFeedback: true });

    go(Screen.TITLE);
  };

  return makeSlide({ idx, bg: "var(--purple)", navHidden: true, inner: wrap });
}

function screenTitle(idx) {
  preloadPracticeHubImages();

  const wrap = document.createElement("div");
  wrap.className = "title-screen home-screen";
  const tutorialActive = isTutorialActive();
  const activeProfile =
    getProfileApi()?.getActiveProfile?.();
  const opt = TITLE_OPTIONS[State.titleOptionIndex];
  const buttonLabel =
    opt.id === "learn" && State.hasLearnedVerse
      ? "Learn Again"
      : opt.label;
  const currentVerseRef =
    HAS_VERSE_SELECTION && VERSE_REF
      ? String(VERSE_REF)
          .replace(/\s*\([^)]*\)\s*$/, "")
          .trim()
      : "Choose a verse";
  const dailyHomePlan =
    activeProfile && !tutorialActive
      ? getDailyHomePlan()
      : null;
  const dailyHomeView =
    getDailyHomePlanView(
      dailyHomePlan
    );
  const dailyHomeIsNewPetMission =
    dailyHomePlan?.kind ===
    (window.BibloZooDailyTodo
      ?.PLAN_KINDS?.NEW_PET ||
      "new_pet");
  const dailyOfferKey =
    getDailyHomeOfferKey(
      dailyHomePlan
    );
  const continueVisibleOffer = !!(
    dailyOfferKey &&
    State.dailyHomeOfferKey ===
      dailyOfferKey
  );
  const showDailyOffer = !!(
    dailyHomePlan &&
    dailyHomeView &&
    !dailyHomeView.educationalComplete &&
    (
      continueVisibleOffer ||
      !isDailyHomeOfferSuppressed(
        dailyHomePlan
      )
    )
  );

  if (showDailyOffer) {
    State.dailyHomeOfferKey =
      dailyOfferKey;
    suppressDailyHomeOffer(
      dailyHomePlan
    );
  } else if (State.dailyHomeOfferKey) {
    clearDailyHomeOfferPresentation();
  }

  const dailyOfferGreeting =
    showDailyOffer
      ? getDailyHomeOfferGreeting(
          dailyOfferKey
        )
      : "";

  const dailyProgressHtml =
    dailyHomeView
      ? `
        <div
          class="title-todo-progress"
          aria-label="${dailyHomeView.completeCount} of ${dailyHomeView.requiredCount} Daily Tasks complete"
        >
          ${dailyHomeView.taskItems
            .map((item) => `
              <span class="title-todo-progress-item">
                <img
                  class="title-todo-progress-check"
                  src="${IMG_DIR}daily_zoo_todo/${item.complete ? "checkbox_complete.png" : "checkbox_empty.png"}"
                  alt=""
                  draggable="false"
                >
                <span>${escapeHtml(item.label)}</span>
              </span>
            `)
            .join("")}
        </div>

        ${dailyHomeView.feedingTime
          ? `
            <div class="title-todo-feeding-time">
              Feeding Time!
            </div>
          `
          : ""}
      `
      : "";
  const dailyPetName = dailyHomePlan
    ? dailyHomeIsNewPetMission
      ? ""
      : getBibloPetDisplayNameForVerseId(
        dailyHomePlan.verseId
      )
    : "";
  const dailyOfferHtml = showDailyOffer
    ? `
      <div
        class="daily-home-offer"
        data-daily-home-offer
        role="dialog"
        aria-modal="true"
        aria-labelledby="dailyHomeOfferTitle"
        aria-describedby="dailyHomeOfferCopy"
      >
        <div class="daily-home-offer-card">
          <img
            class="daily-home-offer-brand"
            src="${IMG_DIR}button_todo.png"
            alt="Zoo To-Do"
            draggable="false"
          >

          ${
            dailyHomeIsNewPetMission
              ? `
                <div
                  class="daily-home-offer-mission-symbol"
                  aria-hidden="true"
                >?</div>
              `
              : profilePictureVisualHtml(
                  dailyHomePlan.verseId,
                  {
                    className:
                      "daily-home-offer-pet-profile",
                    alt: ""
                  }
                )
          }

          <div
            class="daily-home-offer-title"
            id="dailyHomeOfferTitle"
          >
            <span class="daily-home-offer-greeting">
              ${escapeHtml(dailyOfferGreeting)},
            </span>

            <span class="daily-home-offer-name">
              ${escapeHtml(activeProfile.name)}!
            </span>
          </div>

          <div
            class="daily-home-offer-copy"
            id="dailyHomeOfferCopy"
          >
            ${
              dailyHomeIsNewPetMission
                ? "A new BibloPet mission is ready!"
                : `${escapeHtml(dailyPetName)} wants to play!`
            }
          </div>

          <div class="daily-home-offer-actions">
            <button
              class="daily-home-offer-ready no-zoom"
              type="button"
              data-daily-home-ready
            >
              I’m Ready!
            </button>

            <button
              class="daily-home-offer-later no-zoom"
              type="button"
              data-daily-home-later
            >
              Later
            </button>
          </div>
        </div>
      </div>
    `
    : "";

  wrap.innerHTML = `
    <div class="title-content">
      <div id="titleLogoSecretWrap" class="title-logo-secret-wrap">
        <img
          id="titleLogoSecret"
          src="${TITLE_LOGO}"
          alt="Title graphic"
          draggable="false"
          onerror="this.style.display='none'">
      </div>


      <div class="title-picker-tools${activeProfile ? " has-profile" : ""}">
        <button
          class="title-my-verses-btn no-zoom"
          id="titleMyVersesBtn"
          type="button"
          ${tutorialActive ? "disabled" : ""}
          aria-label="Open My Verses"
        >
          <span>My Verses</span>
          <span class="title-my-verses-chevron" aria-hidden="true">&gt;</span>
        </button>

        ${
          activeProfile
            ? `
              <button
                class="title-profile-icon-btn no-zoom"
                id="titleProfileBtn"
                type="button"
                aria-label="Open Zookeeper settings for ${escapeHtml(activeProfile.name)}"
              >
                ${profilePictureVisualHtml(
                  activeProfile.avatarVerseId,
                  {
                    className: "title-toolbar-profile-avatar",
                    alt: ""
                  }
                )}
              </button>
            `
            : ""
        }

        <button
          class="title-settings-btn no-zoom"
          id="titleSettingsBtn"
          type="button"
          aria-label="Open Settings"
        >
          <img
            class="title-settings-icon"
            src="${SETTINGS_GEAR_ICON}"
            alt=""
            draggable="false"
            onerror="this.style.display='none'"
          >
        </button>
      </div>

      <button class="title-current-verse-panel no-zoom" id="titleCurrentVerseBtn"
        type="button" aria-label="Open My Verses, current verse: ${escapeHtml(currentVerseRef)}"
        ${tutorialActive ? "disabled" : ""}>
        <span class="title-current-verse-label">Current Verse</span>
        <span class="title-current-verse-ref">${escapeHtml(currentVerseRef)}</span>
      </button>

      <div class="title-action-row" aria-label="Main actions">
        ${renderTitleActionButton({
    id: "learn",
    label: State.hasLearnedVerse ? "Review" : "Learn",
    image: "button_learn.png",
    color: "#ffc751",
    textColor: "#333333",
    disabled: tutorialActive
  })}

        ${renderTitleActionButton({
    id: "practice",
    label: "Practice",
    image: "button_practice.png",
    color: "#ff5a51",
    textColor: "#ffffff",
    disabled: tutorialActive || (HAS_VERSE_SELECTION && !State.hasLearnedVerse)
  })}

        ${renderTitleActionButton({
    id: "pets",
    label: "Pets",
    image: "button_pets.png",
    color: "#a7cb6f",
    textColor: "#ffffff",
    disabled: tutorialActive
  })}
      </div>

      <button
        class="title-todo-btn no-zoom${tutorialActive ? " is-tutorial-prompt" : ""}"
        id="titleTodoBtn"
        type="button"
        aria-label="Open Zoo To-Do${dailyHomeView ? `, ${dailyHomeView.completeCount} of ${dailyHomeView.requiredCount} Daily Tasks complete` : ""}"
      >
        <img
          class="title-todo-img"
          src="${IMG_DIR}button_todo.png"
          alt="Zoo To-Do"
          draggable="false"
          onerror="this.style.display='none'"
        >

        ${dailyProgressHtml}
      </button>

      <div class="home-zoo-space">${titleZooStripHtml()}</div>

    </div>

    ${dailyOfferHtml}
  `;

  const titleMyVersesBtn = wrap.querySelector("#titleMyVersesBtn");
  if (titleMyVersesBtn) {
    titleMyVersesBtn.onclick = (e) => {
      e.stopPropagation();
      go(Screen.MY_VERSES);
    };
  }

  // The Current Verse card follows the exact same navigation as My Verses.
  wrap.querySelector("#titleCurrentVerseBtn")?.addEventListener("click", (event) => {
    event.stopPropagation();
    if (!tutorialActive) go(Screen.MY_VERSES);
  });

  const titleProfileBtn = wrap.querySelector(
    "#titleProfileBtn"
  );

  if (titleProfileBtn) {
    titleProfileBtn.onclick = (e) => {
      e.stopPropagation();
      openProfileManagement();
    };
  }

  const titleTodoBtn = wrap.querySelector("#titleTodoBtn");
  if (titleTodoBtn) {
    const openDailyTodoPreview = (mode = "") => {
      window.BibloZooDailyTodoUI
        ?.clearTemporaryPreviewState?.();

      const url = new URL(window.location.href);
      const safeMode = String(mode || "").trim();

      if (safeMode) {
        url.searchParams.set("dailyTodoPreview", safeMode);
      } else {
        url.searchParams.delete("dailyTodoPreview");
      }

      window.history.replaceState(
        window.history.state,
        "",
        url.href
      );

      go(Screen.TODO_DEV);
    };

    // Both Zoo To-Do entry points share one per-profile, once-per-day
    // probability decision. The existing Daily plan/navigation is held as
    // a continuation, not replaced or restarted by the minigame.
    let zooSurpriseShowing = false;
    const openZooTodoWithSurprise = (destination) => {
      if (zooSurpriseShowing) return;
      const policy = window.BibloZooZooSurprise;
      const engine = window.BibloZooZooEscape;
      const welcome = window.BibloZooWelcomeBack;
      const id = activeProfile?.id || "";
      if (!id || tutorialActive || document.hidden ||
          !policy?.choose || !engine?.create || !welcome?.markup) {
        destination();
        return;
      }
      const kind = policy.choose(id, "daily");
      if (!kind) { destination(); return; }

      let overlay = null;
      let controller = null;
      let finished = false;
      const complete = () => {
        if (finished) return;
        finished = true;
        zooSurpriseShowing = false;
        try { controller?.destroy(); } catch (_) {}
        overlay?.remove();
        destination();
      };
      try {
        overlay = document.createElement("div");
        overlay.className = "bz-welcome-overlay";
        overlay.hidden = true;
        overlay.tabIndex = -1;
        overlay.setAttribute("role", "dialog");
        overlay.setAttribute("aria-modal", "true");
        overlay.setAttribute("aria-labelledby", "verseGameWelcomeTitle");
        overlay.innerHTML = welcome.markup("game");
        document.body.appendChild(overlay);
        controller = engine.create({
          overlay, profileId: id, name: activeProfile.name,
          petName: dailyPetName || undefined,
          verseId: dailyHomePlan?.verseId || State.selectedVerseId || "",
          // Home is NOT recovering audio. A recreational event must never
          // call this or invent a successful recovery outcome.
          recover: () => false,
          onRecovered: complete,
          onExit: complete
        });
        if (!controller) throw new Error("Zoo surprise unavailable");
        zooSurpriseShowing = true;
        overlay.hidden = false;
        if (!controller.start() || !controller.startSurprise?.(kind))
          throw new Error("Zoo surprise couldn't begin");
        overlay.focus?.({ preventScroll: true });
      } catch (_) {
        // A cosmetic interruption must never strand a Daily task launch.
        complete();
      }
    };

    const previewButton = (label, mode) =>
      dlgBtn(label, {
        onClick: () => {
          closeDialog();
          openDailyTodoPreview(mode);
        }
      });

    const showCarePlanPreviewDialog = () => {
      showDialog({
        title: "Care Plan Preview",
        body:
          "Choose a normal three-task Daily state to inspect.",
        actionsClass:
          "daily-preview-dialog-actions",
        actions: [
          previewButton(
            "Nothing Completed",
            "open"
          ),
          previewButton(
            "First Task Complete",
            "one"
          ),
          previewButton(
            "First Two Complete",
            "two"
          ),
          previewButton(
            "Snack Ready",
            "ready"
          ),
          previewButton(
            "Snack Claimed",
            "claimed"
          ),
          previewButton(
            "Pending Completion",
            "pending"
          ),
          previewButton(
            "Forced Read Day",
            "forced_read"
          ),
          previewButton(
            "Forced Flashcard Day",
            "forced_flashcard"
          ),
          previewButton(
            "Reload with Saved Read Assignment",
            "saved_read"
          ),
          dlgBtn("Back", {
            secondary: true,
            onClick: showDailyPreviewDialog
          })
        ]
      });
    };

    const showSnackCompletionEnding = () => {
      const templatePlan =
        getOrCreateDailyTodoPreviewPlan({
          persist: false
        });
      const profile =
        getProfileApi()?.getActiveProfile?.();
      const verseId = String(
        templatePlan?.verseId || ""
      ).trim();
      const feedGame =
        window.BibloZooDailyFeedGame;

      if (!templatePlan || !verseId || !feedGame?.render) {
        showDialog({
          title: "Snack Preview Unavailable",
          body:
            "Unlock a BibloPet and create today's Daily To-Do before previewing the snack ending.",
          actions: [
            dlgBtn("OK", {
              onClick: closeDialog
            })
          ]
        });
        return;
      }

      closeDialog();
      window.BibloZooDailyTodoUI
        ?.clearTemporaryPreviewState?.();

      State.dailySnackSession = {
        dailyTodoSnack: true,
        dailyTodoPreview: true,
        profileId: String(
          templatePlan.profileId ||
          profile?.id ||
          "preview"
        ),
        planId:
          `daily-snack-preview-${Date.now()}`,
        planDay: String(
          templatePlan.day || "preview"
        ),
        verseId,
        petName:
          getBibloPetDisplayNameForVerseId(
            verseId
          ),
        zookeeperName:
          String(
            profile?.name || "Zookeeper"
          ).trim() || "Zookeeper",
        earnedStarPegCount: 2,
        rewardTiltEnabled: false,
        rewardScore: 12,
        rewardCaught: 7,
        rewardComplete: true,
        rewardClaimed: true
      };

      go(Screen.DAILY_SNACK);
    };

    const showCompletionRewardsPreviewDialog = () => {
      showDialog({
        title: "Completion & Rewards",
        body:
          "Choose a completion or reward state to inspect.",
        actionsClass:
          "daily-preview-dialog-actions",
        actions: [
          previewButton(
            "Task Completion Popup",
            "pending"
          ),
          previewButton(
            "New Medal Toast",
            "toast"
          ),
          previewButton(
            "Already-Owned Medal",
            "owned_medal"
          ),
          previewButton(
            "Snack Unlocked",
            "ready"
          ),
          dlgBtn("Snack Ending", {
            onClick:
              showSnackCompletionEnding
          }),
          dlgBtn("Back", {
            secondary: true,
            onClick: showDailyPreviewDialog
          })
        ]
      });
    };

    const FEEDING_GAME_TEST_MELODIES =
      Object.freeze([
        Object.freeze({
          id: "odeToJoy",
          label: "Ode to Joy"
        }),
        Object.freeze({
          id: "turkeyInTheStraw",
          label: "Turkey in the Straw"
        }),
        Object.freeze({
          id: "furElise",
          label: "Für Elise"
        }),
        Object.freeze({
          id: "theEntertainer",
          label: "The Entertainer"
        }),
        Object.freeze({
          id: "popGoesTheWeasel",
          label: "Pop Goes the Weasel"
        }),
        Object.freeze({
          id: "theAntsGoMarching",
          label: "The Ants Go Marching"
        }),
        Object.freeze({
          id: "itsyBitsySpider",
          label: "The Itsy Bitsy Spider"
        }),
        Object.freeze({
          id: "inTheHallOfTheMountainKing",
          label: "In the Hall of the Mountain King"
        }),
        Object.freeze({
          id: "amazingGrace",
          label: "Amazing Grace"
        })
      ]);

    const FEEDING_GAME_TEST_MODES =
      Object.freeze([
        Object.freeze({
          id: "classic",
          label: "Classic",
          enabled: true
        }),
        Object.freeze({
          id: "labyrinth",
          label: "Labyrinth",
          enabled: true
        }),
        Object.freeze({
          id: "melody",
          label: "Melody",
          enabled: true
        }),
        Object.freeze({
          id: "bounce",
          label: "Bounce",
          enabled: true
        })
      ]);

    const launchFeedingGameTest = async (
      mode,
      earnedStarPegCount,
      melodyTuneId = ""
    ) => {
      const selectedMode =
        FEEDING_GAME_TEST_MODES.find(
          (entry) => entry.id === mode
        );

      if (!selectedMode?.enabled) {
        return false;
      }

      const selectedMelody =
        selectedMode.id === "melody"
          ? FEEDING_GAME_TEST_MELODIES.find(
            (entry) =>
              entry.id === melodyTuneId
          )
          : null;

      if (
        selectedMode.id === "melody" &&
        !selectedMelody
      ) {
        return false;
      }

      const feedGame =
        window.BibloZooDailyFeedGame;
      const templatePlan =
        getOrCreateDailyTodoPreviewPlan({
          persist: false
        });
      const profile =
        getProfileApi()?.getActiveProfile?.();
      const verseId = String(
        templatePlan?.verseId || ""
      ).trim();

      if (
        !templatePlan ||
        !verseId ||
        !feedGame?.render ||
        !feedGame?.start
      ) {
        showDialog({
          title: "Feeding Game Tester Unavailable",
          body:
            "Unlock a BibloPet and create today's Daily To-Do before using the Feeding Game Tester.",
          actions: [
            dlgBtn("OK", {
              onClick: closeDialog
            })
          ]
        });
        return false;
      }

      const selectedStars =
        Math.min(
          2,
          Math.max(
            0,
            Math.floor(
              Number(earnedStarPegCount) || 0
            )
          )
        );

      feedGame.stop?.();
      State.dailySnackSession = null;
      feedGame.prepareAudio?.();

      const rewardTiltEnabled =
        typeof window.DeviceOrientationEvent !== "undefined";

      window.BibloZooDailyTodoUI
        ?.clearTemporaryPreviewState?.();

      State.dailySnackSession = {
        dailyTodoSnack: true,
        dailyTodoPreview: true,
        profileId: String(
          templatePlan.profileId ||
          profile?.id ||
          "preview"
        ),
        planId:
          `daily-feed-preview-${Date.now()}`,
        planDay: String(
          templatePlan.day || "preview"
        ),
        verseId,
        petName:
          getBibloPetDisplayNameForVerseId(
            verseId
          ),
        zookeeperName:
          String(
            profile?.name || "Zookeeper"
          ).trim() || "Zookeeper",
        feedMode: selectedMode.id,
        feedMelodyId:
          selectedMelody?.id || "",
        earnedStarPegCount:
          selectedStars,
        rewardTiltEnabled,
        rewardScore: 0,
        rewardCaught: 0,
        rewardComplete: false,
        rewardClaimed: false
      };

      closeDialog();
      go(Screen.DAILY_SNACK);
      return true;
    };

    const showFeedingGameStarDialog = (
      mode
    ) => {
      const selectedMode =
        FEEDING_GAME_TEST_MODES.find(
          (entry) => entry.id === mode
        );

      if (!selectedMode?.enabled) {
        return;
      }

      showDialog({
        title: "Choose Question Stars",
        body:
          selectedMode.id === "classic" || selectedMode.id === "bounce"
            ? "Question stars add extra star pegs in Classic or multiball star bricks in Bounce."
            : "Question stars do not affect Labyrinth. Choose a test count.",
        actionsClass:
          "daily-preview-dialog-actions",
        actions: [
          ...[0, 1, 2].map(
            (starCount) =>
              dlgBtn(
                `${starCount} ★`,
                {
                  onClick: () =>
                    launchFeedingGameTest(
                      selectedMode.id,
                      starCount
                    )
                }
              )
          ),
          dlgBtn("Back", {
            secondary: true,
            onClick:
              showFeedingGameTesterDialog
          })
        ]
      });
    };

    const showFeedingGameTuneDialog = () => {
      showDialog({
        title: "Choose Melody Tune",
        body:
          "Choose the tune to use for this Melody preview.",
        actionsClass:
          "melody-preview-tune-actions",
        actions: [
          ...FEEDING_GAME_TEST_MELODIES.map(
            (tune) =>
              dlgBtn(
                tune.label,
                {
                  onClick: () =>
                    launchFeedingGameTest(
                      "melody",
                      0,
                      tune.id
                    )
                }
              )
          ),
          dlgBtn("Back", {
            secondary: true,
            onClick:
              showFeedingGameTesterDialog
          })
        ]
      });
    };

    const showFeedingGameTesterDialog = () => {
      const modeButtons =
        FEEDING_GAME_TEST_MODES.map(
          (mode) => {
            const button =
              dlgBtn(
                mode.label,
                {
                  onClick: () =>
                    mode.id === "melody"
                      ? showFeedingGameTuneDialog()
                      : showFeedingGameStarDialog(
                        mode.id
                      )
                }
              );

            if (!mode.enabled) {
              button.disabled = true;
              button.title =
                "This feeding mode will be enabled after its gameplay patch is complete.";
            }

            return button;
          }
        );

      showDialog({
        title: "Feeding Game Tester",
        body:
          "Choose a feeding mode. Classic, Labyrinth, Melody, and Bounce are playable in Preview.",
        actionsClass:
          "daily-preview-dialog-actions",
        actions: [
          ...modeButtons,
          dlgBtn("Back", {
            secondary: true,
            onClick: showDailyPreviewDialog
          })
        ]
      });
    };

    const showDailyPreviewDialog = () => {
      showDialog({
        title: "Daily To-Do Preview",
        body:
          "Choose an area to preview or test.",
        actionsClass:
          "daily-preview-dialog-actions",
        actions: [
          ...getDailyTodoPreviewMenuEntries()
            .map((entry) =>
              dlgBtn(entry.label, {
                onClick: entry.onSelect
              })
            ),
          dlgBtn("Cancel", {
            secondary: true,
            onClick: closeDialog
          })
        ]
      });
    };

    const launchDailyGameTest = async (
      gameId,
      mode
    ) => {
      closeDialog();

      const templatePlan =
        getOrCreateDailyTodoPreviewPlan({
          persist: false
        });
      const launched = templatePlan
        ? await window.BibloZooDailyTodoParent
            ?.launchGameTest?.({
              templatePlan,
              gameId,
              mode
            })
        : false;

      if (!launched) {
        showDialog({
          title: "Game Tester Unavailable",
          body:
            "Unlock a BibloPet and create today's Daily To-Do before using the Game Tester.",
          actions: [
            dlgBtn("OK", {
              onClick: closeDialog
            })
          ]
        });
      }
    };

    const showDailyGameModeDialog = (
      game
    ) => {
      const manifest = game?.manifest;
      if (!manifest?.id) return;

      showDialog({
        title: manifest.title || "Choose Difficulty",
        body: "Choose the assigned Daily difficulty.",
        actionsClass:
          "daily-preview-dialog-actions",
        actions: [
          ...["easy", "medium", "hard"]
            .map((mode) =>
              dlgBtn(
                mode.charAt(0).toUpperCase() +
                  mode.slice(1),
                {
                  onClick: () =>
                    launchDailyGameTest(
                      manifest.id,
                      mode
                    )
                }
              )
            ),
          dlgBtn("Back", {
            secondary: true,
            onClick:
              showDailyGameTesterDialog
          })
        ]
      });
    };

    function showDailyGameTesterDialog() {
      const games = (
        window.EXTERNAL_VERSE_GAMES || []
      ).filter((entry) => {
        const manifest = entry?.manifest;

        return entry?.enabled !== false &&
          manifest?.progressType === "standard" &&
          ["easy", "medium", "hard"].every(
            (mode) =>
              manifest.modes?.includes?.(mode)
          );
      });

      showDialog({
        title: "Daily Game Tester",
        body: "Choose one of the 12 standard Games.",
        actionsClass:
          "daily-preview-dialog-actions",
        actions: [
          ...games.map((game) =>
            dlgBtn(
              game.manifest.title,
              {
                onClick: () =>
                  showDailyGameModeDialog(
                    game
                  )
              }
            )
          ),
          dlgBtn("Back", {
            secondary: true,
            onClick:
              showDailyPreviewDialog
          })
        ]
      });
    }

    const launchDailyPlaygroundTest = async (
      activityId,
      mode = ""
    ) => {
      closeDialog();

      const templatePlan =
        getOrCreateDailyTodoPreviewPlan({
          persist: false
        });
      const launched = templatePlan
        ? await window.BibloZooDailyTodoParent
            ?.launchPlaygroundTest?.({
              templatePlan,
              activityId,
              mode
            })
        : false;

      if (!launched) {
        showDialog({
          title: "Playground Tester Unavailable",
          body:
            "Unlock a BibloPet and create today's Daily To-Do before using the Playground Tester.",
          actions: [
            dlgBtn("OK", {
              onClick: closeDialog
            })
          ]
        });
      }
    };

    const showDailyPlaygroundModeDialog = (
      activity
    ) => {
      const manifest = activity?.manifest;
      const modes = Array.isArray(manifest?.modes)
        ? manifest.modes
        : [];

      if (!manifest?.id || !modes.length) return;

      showDialog({
        title: manifest.title || "Choose Mode",
        body: "Choose the assigned Daily mode.",
        actionsClass:
          "daily-preview-dialog-actions",
        actions: [
          ...modes.map((mode) =>
            dlgBtn(
              mode.charAt(0).toUpperCase() +
                mode.slice(1),
              {
                onClick: () =>
                  launchDailyPlaygroundTest(
                    manifest.id,
                    mode
                  )
              }
            )
          ),
          dlgBtn("Back", {
            secondary: true,
            onClick:
              showDailyPlaygroundTesterDialog
          })
        ]
      });
    };

    function showDailyPlaygroundTesterDialog() {
      const activities = (
        window.EXTERNAL_VERSE_PLAYGROUND || []
      ).filter((entry) =>
        entry?.enabled !== false &&
        entry?.manifest?.id &&
        entry?.manifest?.launchUrl
      );

      showDialog({
        title: "Daily Playground Tester",
        body: "Choose one of the five Playground activities.",
        actionsClass:
          "daily-preview-dialog-actions",
        actions: [
          ...activities.map((activity) =>
            dlgBtn(
              activity.manifest.title,
              {
                onClick: () => {
                  const modes = activity
                    .manifest.modes;

                  if (
                    Array.isArray(modes) &&
                    modes.length
                  ) {
                    showDailyPlaygroundModeDialog(
                      activity
                    );
                    return;
                  }

                  launchDailyPlaygroundTest(
                    activity.manifest.id
                  );
                }
              }
            )
          ),
          dlgBtn("Back", {
            secondary: true,
            onClick:
              showDailyPreviewDialog
          })
        ]
      });
    }

    const createDailyReadTestState = (
      verseId,
      {
        pending = false,
        activityId = "typewriter"
      } = {}
    ) => {
      const engine =
        window.BibloZooDailyTodo;
      const ui =
        window.BibloZooDailyTodoUI;
      const templatePlan =
        getOrCreateDailyTodoPreviewPlan({
          persist: false
        });
      const profileId =
        getProfileApi()
          ?.getActiveProfileId?.() || "";
      const safeVerseId = String(
        verseId || ""
      ).trim();
      const safeActivityId = String(
        activityId || ""
      ).trim();

      if (
        !engine ||
        !ui?.saveReadTestState ||
        !templatePlan ||
        !profileId ||
        !window.BibloZooReadMyVerse
          ?.READ_ACTIVITY_MANIFEST?.[
            safeActivityId
          ]?.enabled ||
        !VERSE_LIST.some(
          (verse) =>
            verse?.id === safeVerseId
        )
      ) {
        return null;
      }

      const plan = JSON.parse(
        JSON.stringify(templatePlan)
      );
      const taskId =
        engine.TASK_IDS?.REVIEW ||
        "review";

      plan.id =
        `daily-read-test-${Date.now().toString(36)}`;
      plan.profileId = profileId;
      plan.day = engine.localDayKey(
        new Date()
      );
      plan.verseId = safeVerseId;
      plan.reviewAssignment = {
        kind:
          engine.REVIEW_KINDS?.READ ||
          "read",
        activityId: safeActivityId
      };
      plan.requiredTaskIds = [
        taskId,
        engine.TASK_IDS?.QUESTIONS ||
          "questions",
        engine.TASK_IDS?.ACTIVITY ||
          "activity"
      ];
      plan.tasks = {};
      plan.requiredTaskIds.forEach(
        (requiredTaskId) => {
          plan.tasks[requiredTaskId] = {
            status:
              engine.TASK_STATUSES?.OPEN ||
              "open",
            startedAt: 0,
            pendingAt: 0,
            completedAt: 0,
            launchToken: "",
            pendingData: null
          };
        }
      );
      plan.educationalCompletedAt = 0;
      plan.earnedStarPegCount = 0;
      plan.snack = {
        unlocked: false,
        claimed: false,
        claimedAt: 0
      };
      plan.rolloverHold = null;

      let state = engine.normalizeState({
        ...engine.normalizeState(
          loadProgress()?.dailyZooTodo
        ),
        activePlan: plan
      });

      if (pending) {
        const started = engine.beginTask(
          state,
          {
            planId: plan.id,
            taskId,
            now: new Date(),
            random: () => 0.271828
          }
        );

        if (!started.launchToken) {
          return null;
        }

        const pendingResult =
          engine.setPendingCompletion(
            started.state,
            {
              planId: plan.id,
              taskId,
              launchToken:
                started.launchToken,
              pendingData:
                ui.createPendingCompletionData?.({
                  planId: plan.id,
                  taskId,
                  source: "read",
                  thankYouKey: "read",
                  extra: {
                    verseId: safeVerseId,
                    readActivityId:
                      safeActivityId
                  }
                }),
              now: new Date()
            }
          );

        if (!pendingResult.changed) {
          return null;
        }

        state = pendingResult.state;
      }

      return ui.saveReadTestState(state)
        ? state
        : null;
    };

    const getReadTesterVerseId = () =>
      String(
        document.querySelector(
          "#dailyReadVerseSelect"
        )?.value || ""
      ).trim();

    const getReadTesterActivityId = () =>
      String(
        document.querySelector(
          "#dailyReadActivitySelect"
        )?.value || "typewriter"
      ).trim();

    const getReadTesterMode = () =>
      String(
        document.querySelector(
          "#dailyReadModeSelect"
        )?.value || "normal"
      ).trim();

    const getManyChunkReadTesterVerseId =
      () => {
        const sorted = [...VERSE_LIST]
          .filter((verse) => verse?.id)
          .sort(
            (left, right) =>
              (right.echoParts?.length || 0) -
              (left.echoParts?.length || 0)
          );

        return sorted[0]?.id ||
          getReadTesterVerseId();
      };

    const getChunkSequenceTesterVerseId =
      (requestedCount) => {
        const count = Number(
          requestedCount
        );
        const exact = VERSE_LIST.find(
          (verse) =>
            verse?.id &&
            verse.echoParts?.length === count
        );
        const fallback = VERSE_LIST.find(
          (verse) =>
            verse?.id &&
            verse.echoParts?.length >= count
        );

        return exact?.id ||
          fallback?.id ||
          getReadTesterVerseId();
      };

    const showReadDiagnostics = (
      verseId
    ) => {
      const verse = VERSE_LIST.find(
        (item) => item?.id === verseId
      );
      const readModule =
        window.BibloZooReadMyVerse;
      const chunks =
        readModule?.buildDisplayChunks?.(
          verse?.verseText || "",
          verse?.echoParts || []
        ) || [];

      showDialog({
        title: "Read Audio & Chunks",
        bodyHtml: `
          <div class="daily-read-diagnostics">
            <strong>${escapeHtml(verse?.ref || verseId)}</strong>
            <div>${chunks.length} verse ${chunks.length === 1 ? "chunk" : "chunks"}</div>
            <ol>
              ${chunks.map((chunk, index) => `
                <li>
                  <code>${escapeHtml(readModule?.getChunkAudioPath?.(verseId, index, chunks.length) || "")}</code>
                  <div>${escapeHtml(chunk)}</div>
                </li>
              `).join("")}
            </ol>
          </div>
        `,
        actionsClass:
          "daily-preview-dialog-actions",
        actions: [
          dlgBtn("Back", {
            secondary: true,
            onClick:
              showDailyReadTesterDialog
          })
        ]
      });
    };

    function showDailyReadTesterDialog() {
      const templatePlan =
        getOrCreateDailyTodoPreviewPlan({
          persist: false
        });
      const preferredVerseId =
        VERSE_LIST.some(
          (verse) =>
            verse?.id === VERSE_ID
        )
          ? VERSE_ID
          : templatePlan?.verseId ||
            VERSE_LIST[0]?.id || "";
      const readManifest =
        window.BibloZooReadMyVerse
          ?.READ_ACTIVITY_MANIFEST || {};
      const activityIds = [
        "typewriter",
        "star_wars",
        "balloons",
        "fish",
        "keyboard",
        "unscramble",
        "tap_words_order",
        "chunk_sequence"
      ].filter(
        (activityId) =>
          readManifest[activityId]
            ?.enabled
      );

      showDialog({
        title: "Read Activity Tester",
        bodyHtml: `
          <label class="daily-read-tester-label" for="dailyReadActivitySelect">
            Activity
          </label>
          <select class="daily-read-tester-select" id="dailyReadActivitySelect">
            ${activityIds.map((activityId) => `
              <option value="${escapeHtml(activityId)}">
                ${escapeHtml(readManifest[activityId]?.title || activityId)}
              </option>
            `).join("")}
          </select>
          <label class="daily-read-tester-label" for="dailyReadVerseSelect">
            Verse
          </label>
          <select class="daily-read-tester-select" id="dailyReadVerseSelect">
            ${VERSE_LIST.map((verse) => `
              <option value="${escapeHtml(verse.id)}"${verse.id === preferredVerseId ? " selected" : ""}>
                ${escapeHtml(verse.ref || verse.id)}
              </option>
            `).join("")}
          </select>
          <label class="daily-read-tester-label" for="dailyReadModeSelect">
            Test
          </label>
          <select class="daily-read-tester-select" id="dailyReadModeSelect">
            <option value="normal">Normal completion</option>
            <option value="one_chunk">One-chunk example</option>
            <option value="many_chunk">Many-chunk example</option>
            <option value="forced_short">Forced short chunk</option>
            <option value="forced_long">Forced long chunk</option>
            <option value="forced_hint">Forced Tap Words hint</option>
            <option value="sequence_two">Chunk Matching: two buttons</option>
            <option value="sequence_five">Chunk Matching: five buttons</option>
            <option value="sequence_eight">Chunk Matching: eight buttons</option>
            <option value="sequence_explore">Chunk Matching: Explore incomplete</option>
            <option value="sequence_ready">Chunk Matching: I’m Ready available</option>
            <option value="sequence_challenge">Chunk Matching: challenge in progress</option>
            <option value="sequence_easy_wrong">Chunk Matching: Easy wrong answer</option>
            <option value="sequence_easy_help">Chunk Matching: Easy Help available</option>
            <option value="sequence_hard_reset">Chunk Matching: Hard reset</option>
            <option value="sequence_hard_help">Chunk Matching: Hard Help available</option>
            <option value="sequence_help_active">Chunk Matching: Help active</option>
            <option value="sequence_final">Chunk Matching: final answer</option>
            <option value="reduced_motion">Reduced-motion check</option>
            <option value="early_exit">Early-exit check</option>
          </select>
        `,
        actionsClass:
          "daily-preview-dialog-actions",
        actions: [
          dlgBtn("Start Activity", {
            onClick: () => {
              const readTestMode =
                getReadTesterMode();
              const verseId =
                readTestMode ===
                "many_chunk"
                  ? getManyChunkReadTesterVerseId()
                  : readTestMode ===
                      "sequence_two"
                    ? getChunkSequenceTesterVerseId(2)
                    : readTestMode ===
                        "sequence_five"
                      ? getChunkSequenceTesterVerseId(5)
                      : readTestMode ===
                          "sequence_eight"
                        ? getChunkSequenceTesterVerseId(8)
                  : getReadTesterVerseId();
              const activityId =
                getReadTesterActivityId();
              const verse = VERSE_LIST.find(
                (item) =>
                  item?.id === verseId
              );
              const readModule =
                window.BibloZooReadMyVerse;

              if (
                typeof readModule
                  ?.isActivityEligibleForVerse !==
                    "function" ||
                !readModule
                  .isActivityEligibleForVerse(
                    activityId,
                    verse,
                    readTestMode
                  )
              ) {
                showDialog({
                  title:
                    "Activity Not Available",
                  body:
                    "That verse does not have enough usable words in every required chunk for this activity. Choose another verse or test mode.",
                  actions: [
                    dlgBtn("OK", {
                      onClick:
                        showDailyReadTesterDialog
                    })
                  ]
                });
                return;
              }

              const state =
                createDailyReadTestState(
                  verseId,
                  { activityId }
                );
              const launched = state
                ? startDailyTodoRead(
                    state.activePlan,
                    {
                      previewScope:
                        "read_test",
                      readTestMode
                    }
                  )
                : false;

              if (launched) {
                closeDialog();
                return;
              }

              showDialog({
                title:
                  "Read Tester Unavailable",
                body:
                  "Unlock a BibloPet and create today's Daily To-Do before using the Read Tester.",
                actions: [
                  dlgBtn("OK", {
                    onClick: closeDialog
                  })
                ]
              });
            }
          }),
          dlgBtn("Restore Pending", {
            onClick: () => {
              const state =
                createDailyReadTestState(
                  getReadTesterVerseId(),
                  {
                    pending: true,
                    activityId:
                      getReadTesterActivityId()
                  }
                );

              if (!state) return;

              closeDialog();
              setDailyTodoPreviewMode(
                "read_test"
              );
              transitionToAppScreen(
                Screen.TODO_DEV
              );
            }
          }),
          dlgBtn("Audio & Chunks", {
            onClick: () =>
              showReadDiagnostics(
                getReadTesterVerseId()
              )
          }),
          dlgBtn("Back", {
            secondary: true,
            onClick: showDailyPreviewDialog
          })
        ]
      });
    }

    const renderGeneratedQuestionChoice = (
      choice,
      isCorrect
    ) => {
      let visual = escapeHtml(choice?.label || "");

      if (choice?.kind === "emoji") {
        visual = `
          <span class="daily-question-tester-emoji" aria-hidden="true">
            ${escapeHtml(choice.emoji)}
          </span>
          <span>${escapeHtml(choice.label)}</span>
        `;
      } else if (choice?.kind === "image") {
        visual = `
          <img
            class="daily-question-tester-image"
            src="${escapeHtml(choice.src)}"
            alt=""
          >
          <span>${escapeHtml(choice.label)}</span>
        `;
      }

      return `
        <div class="daily-question-tester-choice${isCorrect ? " is-correct" : ""}">
          ${visual}
          ${isCorrect ? '<span class="daily-question-tester-answer">Correct</span>' : ""}
        </div>
      `;
    };

    const renderGeneratedQuestionPreview = (
      result,
      verse
    ) => {
      const definitions =
        window.BibloZooDailyQuestionGenerators
          ?.GENERATOR_DEFINITIONS || {};

      if (!result?.eligible) {
        return `
          <div class="daily-question-tester-status is-ineligible">
            <strong>Not eligible</strong>
            <span>${escapeHtml(result?.reason || "This type is not available for this verse.")}</span>
          </div>
        `;
      }

      const question = result.question;
      const contextHtml = question.context
        ? `
          <div class="daily-question-tester-context">
            ${(question.context.segments || []).map((segment) => `
              <span class="${segment.accent ? "is-accent" : ""}">${escapeHtml(segment.text)}</span>
            `).join("")}
          </div>
        `
        : "";
      const referenceHtml = question.showReferencePill
        ? `<div class="daily-question-tester-reference">${escapeHtml(verse?.ref || "")}</div>`
        : "";
      const audioHtml = question.media?.kind === "audio"
        ? `
          <button
            class="daily-question-tester-audio no-zoom"
            id="dailyQuestionTesterAudio"
            type="button"
            data-src="${escapeHtml(question.media.src)}"
          >
            Play verse sound
          </button>
        `
        : "";

      return `
        <div class="daily-question-tester-status is-eligible">
          <strong>Eligible</strong>
          <span>${escapeHtml(definitions[result.type]?.title || result.type)}</span>
        </div>
        <div class="daily-question-tester-card">
          ${referenceHtml}
          <div class="daily-question-tester-prompt">${escapeHtml(question.prompt)}</div>
          ${contextHtml}
          ${audioHtml}
          <div class="daily-question-tester-choices">
            ${question.choices.map((choice, index) =>
              renderGeneratedQuestionChoice(
                choice,
                index === question.answer
              )
            ).join("")}
          </div>
        </div>
      `;
    };

    const bindGeneratedQuestionAudio = () => {
      const button = document.querySelector(
        "#dailyQuestionTesterAudio"
      );
      if (!button) return;

      button.onclick = () => {
        stopDailyQuestionPreviewAudio();
        const source = String(
          button.dataset.src || ""
        ).trim();
        if (!source) return;

        const audio = new Audio(source);
        dailyQuestionPreviewAudio = audio;
        button.disabled = true;
        button.textContent = "Playing…";

        const finish = () => {
          if (dailyQuestionPreviewAudio === audio) {
            dailyQuestionPreviewAudio = null;
          }
          if (button.isConnected) {
            button.disabled = false;
            button.textContent = "Play verse sound";
          }
        };

        audio.addEventListener("ended", finish, { once: true });
        audio.addEventListener("error", finish, { once: true });
        audio.play().catch(finish);
      };
    };

    const getQuestionSessionTestOptions = (
      scenario,
      generatorType,
      seed
    ) => {
      const options = {
        confirmedSessions: 0,
        seed,
        forcedGeneratedTypes: [],
        initialStarPegCount: 0
      };

      if (scenario === "second") {
        options.confirmedSessions = 1;
      } else if (scenario !== "first") {
        options.confirmedSessions = 2;
      }

      const forcedByScenario = {
        two_choice: "does_this_belong",
        three_choice: "missing_word",
        picture: "picture",
        sounds_like: "sounds_like"
      };
      const forcedType =
        scenario === "force_type"
          ? generatorType
          : forcedByScenario[scenario];

      if (forcedType && forcedType !== "random") {
        options.forcedGeneratedTypes = [forcedType];
      }

      if (scenario === "two_stars") {
        options.initialStarPegCount = 2;
      }

      return options;
    };

    const createDailyQuestionsTestState = (
      verseId,
      sessionOptions,
      { pending = false } = {}
    ) => {
      const engine =
        window.BibloZooDailyTodo;
      const ui =
        window.BibloZooDailyTodoUI;
      const planner =
        window.BibloZooDailyQuestionSessions;
      const templatePlan =
        getOrCreateDailyTodoPreviewPlan({
          persist: false
        });
      const profileId =
        getProfileApi()
          ?.getActiveProfileId?.() || "";
      const verse = VERSE_LIST.find(
        (entry) => entry?.id === verseId
      );

      if (
        !engine ||
        !ui?.saveQuestionsTestState ||
        !planner?.createSessionPlan ||
        !templatePlan ||
        !profileId ||
        !verse
      ) {
        return null;
      }

      const plan = JSON.parse(
        JSON.stringify(templatePlan)
      );
      const taskId =
        engine.TASK_IDS?.QUESTIONS ||
        "questions";

      plan.id =
        `daily-questions-test-${Date.now().toString(36)}`;
      plan.profileId = profileId;
      plan.day = engine.localDayKey(
        new Date()
      );
      plan.verseId = verseId;
      plan.questionSession = null;
      plan.requiredTaskIds = [
        engine.TASK_IDS?.REVIEW || "review",
        taskId,
        engine.TASK_IDS?.ACTIVITY || "activity"
      ];
      plan.tasks = {};
      plan.requiredTaskIds.forEach(
        (requiredTaskId) => {
          plan.tasks[requiredTaskId] = {
            status:
              engine.TASK_STATUSES?.OPEN ||
              "open",
            startedAt: 0,
            pendingAt: 0,
            completedAt: 0,
            launchToken: "",
            pendingData: null
          };
        }
      );
      plan.educationalCompletedAt = 0;
      plan.earnedStarPegCount = 0;
      plan.snack = {
        unlocked: false,
        claimed: false,
        claimedAt: 0
      };
      plan.rolloverHold = null;

      let state = engine.normalizeState({
        ...engine.normalizeState(
          loadProgress()?.dailyZooTodo
        ),
        activePlan: plan
      });
      state.byVerse[verseId] = {
        ...engine.getVerseHistory(
          state,
          verseId
        ),
        questionsCompleted:
          sessionOptions.confirmedSessions,
        recentGeneratedQuestionTypes: [
          "reference",
          "last_word"
        ]
      };

      if (pending) {
        const questionSession =
          planner.createSessionPlan({
            verse,
            verses: VERSE_LIST,
            recentTypes:
              state.byVerse[verseId]
                .recentGeneratedQuestionTypes,
            ...sessionOptions
          });
        if (!questionSession) return null;

        state.activePlan.questionSession =
          questionSession;
        const started = engine.beginTask(
          state,
          {
            planId: plan.id,
            taskId,
            now: new Date(),
            random: () => 0.271828
          }
        );
        const pendingResult =
          engine.setPendingCompletion(
            started.state,
            {
              planId: plan.id,
              taskId,
              launchToken:
                started.launchToken,
              pendingData:
                ui.createPendingCompletionData({
                  planId: plan.id,
                  taskId,
                  source: "questions",
                  thankYouKey: "questions",
                  extra: {
                    verseId,
                    earnedStarPegCount: 2,
                    generatedQuestionTypes:
                      questionSession
                        .generatedTypeIds
                  }
                }),
              now: new Date()
            }
          );

        if (!pendingResult.changed) return null;
        state = pendingResult.state;
      }

      return ui.saveQuestionsTestState(state)
        ? state
        : null;
    };

    function showDailyQuestionsTesterDialog({
      verseId = "",
      type = "random",
      seed = "questions-preview",
      scenario = "first"
    } = {}) {
      stopDailyQuestionPreviewAudio();
      const generators =
        window.BibloZooDailyQuestionGenerators;
      const preferredVerseId = String(
        verseId || VERSE_ID || VERSE_LIST[0]?.id || ""
      ).trim();
      const verse = VERSE_LIST.find(
        (entry) => entry?.id === preferredVerseId
      ) || VERSE_LIST[0];
      const safeType = type === "random" ||
        generators?.GENERATOR_TYPES?.includes(type)
          ? type
          : "random";
      const safeSeed = String(seed || "questions-preview");
      const safeScenario = [
        "first",
        "second",
        "third",
        "force_type",
        "two_choice",
        "three_choice",
        "picture",
        "sounds_like",
        "two_stars",
        "reload",
        "pending"
      ].includes(scenario)
        ? scenario
        : "first";
      const result = !generators || !verse
        ? {
            eligible: false,
            type: safeType,
            reason: "The generated-question module or verse data is unavailable."
          }
        : safeType === "random"
          ? generators.selectGeneratedQuestion({
              verse,
              verses: VERSE_LIST,
              seed: safeSeed
            })
          : generators.generateQuestion(safeType, {
              verse,
              verses: VERSE_LIST,
              seed: safeSeed
            });
      const eligibility = generators && verse
        ? generators.listEligibility({
            verse,
            verses: VERSE_LIST,
            seed: safeSeed
          })
        : [];

      showDialog({
        title: "Questions Tester",
        bodyHtml: `
          <div class="daily-question-tester-controls">
            <label for="dailyQuestionTesterVerse">Verse</label>
            <select id="dailyQuestionTesterVerse">
              ${VERSE_LIST.map((entry) => `
                <option value="${escapeHtml(entry.id)}"${entry.id === verse?.id ? " selected" : ""}>
                  ${escapeHtml(entry.ref || entry.id)}
                </option>
              `).join("")}
            </select>
            <label for="dailyQuestionTesterType">Generator</label>
            <select id="dailyQuestionTesterType">
              <option value="random"${safeType === "random" ? " selected" : ""}>Random eligible type</option>
              ${(generators?.GENERATOR_TYPES || []).map((generatorType) => `
                <option value="${escapeHtml(generatorType)}"${safeType === generatorType ? " selected" : ""}>
                  ${escapeHtml(generators.GENERATOR_DEFINITIONS?.[generatorType]?.title || generatorType)}
                </option>
              `).join("")}
            </select>
            <label for="dailyQuestionTesterScenario">Session</label>
            <select id="dailyQuestionTesterScenario">
              <option value="first"${safeScenario === "first" ? " selected" : ""}>First Questions session</option>
              <option value="second"${safeScenario === "second" ? " selected" : ""}>Second Questions session</option>
              <option value="third"${safeScenario === "third" ? " selected" : ""}>Third-or-later session</option>
              <option value="force_type"${safeScenario === "force_type" ? " selected" : ""}>Force selected generated type</option>
              <option value="two_choice"${safeScenario === "two_choice" ? " selected" : ""}>Two-choice rendering</option>
              <option value="three_choice"${safeScenario === "three_choice" ? " selected" : ""}>Three-choice rendering</option>
              <option value="picture"${safeScenario === "picture" ? " selected" : ""}>Picture answers</option>
              <option value="sounds_like"${safeScenario === "sounds_like" ? " selected" : ""}>Sounds Like audio</option>
              <option value="two_stars"${safeScenario === "two_stars" ? " selected" : ""}>Two stars already earned</option>
              <option value="reload"${safeScenario === "reload" ? " selected" : ""}>Reload persisted question set</option>
              <option value="pending"${safeScenario === "pending" ? " selected" : ""}>Pending completion</option>
            </select>
            <label for="dailyQuestionTesterSeed">Seed</label>
            <input
              id="dailyQuestionTesterSeed"
              type="text"
              value="${escapeHtml(safeSeed)}"
              autocapitalize="off"
              autocomplete="off"
              spellcheck="false"
            >
          </div>
          ${renderGeneratedQuestionPreview(result, verse)}
          <details class="daily-question-tester-details">
            <summary>Eligibility for this verse</summary>
            <ul>
              ${eligibility.map((entry) => `
                <li class="${entry.eligible ? "is-eligible" : "is-ineligible"}">
                  <strong>${escapeHtml(generators?.GENERATOR_DEFINITIONS?.[entry.type]?.title || entry.type)}:</strong>
                  ${escapeHtml(entry.reason)}
                </li>
              `).join("")}
            </ul>
          </details>
          <details class="daily-question-tester-details">
            <summary>Structured data</summary>
            <pre>${escapeHtml(JSON.stringify(result, null, 2))}</pre>
          </details>
        `,
        actionsClass: "daily-preview-dialog-actions",
        actions: [
          dlgBtn("Start Session", {
            onClick: () => {
              const selectedVerseId =
                document.querySelector(
                  "#dailyQuestionTesterVerse"
                )?.value || "";
              const selectedType =
                document.querySelector(
                  "#dailyQuestionTesterType"
                )?.value || "random";
              const selectedScenario =
                document.querySelector(
                  "#dailyQuestionTesterScenario"
                )?.value || "first";
              const selectedSeed =
                document.querySelector(
                  "#dailyQuestionTesterSeed"
                )?.value || "questions-preview";

              if (
                selectedScenario ===
                  "force_type" &&
                selectedType === "random"
              ) {
                showDialog({
                  title: "Choose a Generator",
                  body:
                    "Select one generated type before using Force selected generated type.",
                  actions: [
                    dlgBtn("Back", {
                      onClick: () =>
                        showDailyQuestionsTesterDialog({
                          verseId: selectedVerseId,
                          type: selectedType,
                          seed: selectedSeed,
                          scenario: selectedScenario
                        })
                    })
                  ]
                });
                return;
              }

              const sessionTestOptions =
                getQuestionSessionTestOptions(
                  selectedScenario,
                  selectedType,
                  selectedSeed
                );
              const state =
                createDailyQuestionsTestState(
                  selectedVerseId,
                  sessionTestOptions,
                  {
                    pending:
                      selectedScenario ===
                      "pending"
                  }
                );

              if (!state) {
                showDialog({
                  title: "Session Unavailable",
                  body:
                    "That verse and forced question combination is not eligible. Choose another verse or generator.",
                  actions: [
                    dlgBtn("Back", {
                      onClick: () =>
                        showDailyQuestionsTesterDialog({
                          verseId: selectedVerseId,
                          type: selectedType,
                          seed: selectedSeed,
                          scenario: selectedScenario
                        })
                    })
                  ]
                });
                return;
              }

              closeDialog();

              if (selectedScenario === "pending") {
                setDailyTodoPreviewMode(
                  "questions_test"
                );
                transitionToAppScreen(
                  Screen.TODO_DEV
                );
                return;
              }

              const launched =
                startDailyTodoQuestions(
                state.activePlan,
                {
                  previewScope:
                    "questions_test",
                  sessionOptions:
                    sessionTestOptions
                }
              );

              if (!launched) {
                showDialog({
                  title: "Session Unavailable",
                  body:
                    "That verse and forced question combination is not eligible. Choose another verse or generator.",
                  actions: [
                    dlgBtn("Back", {
                      onClick: () =>
                        showDailyQuestionsTesterDialog({
                          verseId: selectedVerseId,
                          type: selectedType,
                          seed: selectedSeed,
                          scenario: selectedScenario
                        })
                    })
                  ]
                });
              }
            }
          }),
          dlgBtn("Regenerate", {
            onClick: () =>
              showDailyQuestionsTesterDialog({
                verseId: document.querySelector("#dailyQuestionTesterVerse")?.value,
                type: document.querySelector("#dailyQuestionTesterType")?.value,
                seed: document.querySelector("#dailyQuestionTesterSeed")?.value,
                scenario: document.querySelector("#dailyQuestionTesterScenario")?.value
              })
          }),
          dlgBtn("New Seed", {
            onClick: () =>
              showDailyQuestionsTesterDialog({
                verseId: document.querySelector("#dailyQuestionTesterVerse")?.value,
                type: document.querySelector("#dailyQuestionTesterType")?.value,
                seed: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
                scenario: document.querySelector("#dailyQuestionTesterScenario")?.value
              })
          }),
          dlgBtn("Back", {
            secondary: true,
            onClick: () => {
              stopDailyQuestionPreviewAudio();
              showDailyPreviewDialog();
            }
          })
        ]
      });

      bindGeneratedQuestionAudio();
    }

    const getNewPetMissionPreviewVerseId = ({
      learned = false
    } = {}) => {
      const progress = loadProgress();
      const matches = VERSE_LIST.filter(
        (verse) => {
          const completed =
            progress?.verses?.[verse?.id]
              ?.learnCompleted === true;

          return learned
            ? completed
            : !completed;
        }
      );

      return String(
        matches[0]?.id || ""
      ).trim();
    };

    const createNewPetMissionTestState = (
      scenario
    ) => {
      const engine =
        window.BibloZooDailyTodo;
      const ui =
        window.BibloZooDailyTodoUI;
      const profileId =
        getProfileApi()
          ?.getActiveProfileId?.() || "";
      const useLearnedVerse =
        scenario === "finished";
      const verseId =
        scenario === "eligible"
          ? ""
          : getNewPetMissionPreviewVerseId({
              learned: useLearnedVerse
            });

      if (
        !engine?.createNewPetMissionPlan ||
        !ui?.saveNewPetTestState ||
        !profileId ||
        (scenario !== "eligible" &&
          !verseId)
      ) {
        return null;
      }

      const now = new Date();
      const plan =
        engine.createNewPetMissionPlan({
          profileId,
          day:
            scenario === "midnight"
              ? engine.shiftLocalDayKey(
                  engine.localDayKey(now),
                  -1
                )
              : engine.localDayKey(now),
          gameRegistry:
            window.EXTERNAL_VERSE_GAMES || [],
          now,
          random: () => 0,
          idFactory: () =>
            `new-pet-preview-${Date.now().toString(36)}`
        });

      if (!plan) return null;

      let state = engine.normalizeState({
        ...engine.normalizeState(
          loadProgress()?.dailyZooTodo
        ),
        activePlan: plan
      });

      if (verseId) {
        const selected =
          engine.selectNewPetMissionVerse(
            state,
            {
              planId: plan.id,
              verseId
            }
          );

        if (!selected.changed) return null;
        state = selected.state;
      }

      const learnTaskId =
        engine.TASK_IDS?.LEARN ||
        "learn";
      const gameScenarios = [
        "game_ready",
        "game_launched",
        "game_quit",
        "game_success",
        "game_owned_medal",
        "game_valid_unlock",
        "game_invalid_unlock",
        "game_pending",
        "game_complete",
        "callback_checks"
      ];

      if (
        [
          "learning",
          "finished",
          "pending",
          "confirmed",
          ...gameScenarios
        ].includes(scenario)
      ) {
        const started = engine.beginTask(
          state,
          {
            planId: plan.id,
            taskId: learnTaskId,
            preserveAcrossDay: true,
            now,
            random: () => 0.314159
          }
        );

        if (!started.launchToken) return null;
        state = started.state;

        if (
          scenario === "pending" ||
          scenario === "confirmed" ||
          gameScenarios.includes(scenario)
        ) {
          const pending =
            engine.setPendingCompletion(
              state,
              {
                planId: plan.id,
                taskId: learnTaskId,
                launchToken:
                  started.launchToken,
                pendingData:
                  ui.createPendingCompletionData({
                    planId: plan.id,
                    taskId: learnTaskId,
                    source:
                      "new_pet_learn",
                    thankYouKey: "learn",
                    extra: { verseId }
                  }),
                now
              }
            );

          if (!pending.changed) return null;
          state = pending.state;

          if (
            scenario === "confirmed" ||
            gameScenarios.includes(scenario)
          ) {
            const confirmed =
              engine.confirmPendingCompletion(
                state,
                {
                  planId: plan.id,
                  taskId: learnTaskId,
                  now
                }
              );

            if (!confirmed.taskCompleted) {
              return null;
            }
            state = confirmed.state;
          }
        }
      }

      if (gameScenarios.includes(scenario)) {
        const activityTaskId =
          engine.TASK_IDS?.ACTIVITY || "activity";

        if (scenario !== "game_ready" && scenario !== "game_quit") {
          const started = engine.beginTask(state, {
            planId: plan.id,
            taskId: activityTaskId,
            preserveAcrossDay: true,
            now,
            random: () => 0.271828
          });
          if (!started.launchToken) return null;
          state = started.state;

          if (!["game_launched", "game_invalid_unlock", "callback_checks"].includes(scenario)) {
            const pending = engine.setPendingCompletion(state, {
              planId: plan.id,
              taskId: activityTaskId,
              launchToken: started.launchToken,
              pendingData: ui.createPendingCompletionData({
                planId: plan.id,
                taskId: activityTaskId,
                source: "daily_todo_external",
                thankYouKey: plan.activity.id,
                extra: {
                  activityId: plan.activity.id,
                  activityKind: "game",
                  petUnlockTriggered: true,
                  petUnlockVerseId: verseId,
                  newMedal:
                    scenario === "game_owned_medal"
                      ? null
                      : {
                          isNew: true,
                          tier: "bronze",
                          gameName: "Assigned Game"
                        }
                }
              }),
              now
            });
            if (!pending.changed) return null;
            state = pending.state;

            if (scenario === "game_complete") {
              state = engine.confirmPendingCompletion(state, {
                planId: plan.id,
                taskId: activityTaskId,
                now
              }).state;
            }
          }
        }
      }

      return ui.saveNewPetTestState(state)
        ? state
        : null;
    };

    const openNewPetMissionPreview = async (
      scenario
    ) => {
      const state =
        createNewPetMissionTestState(
          scenario
        );

      if (!state) {
        showDialog({
          title: "Mission Preview Unavailable",
          body:
            scenario === "finished"
              ? "Learn at least one published verse before testing the finished-Learn action."
              : "This scenario needs an unlearned published verse and at least one enabled standard Game.",
          actions: [
            dlgBtn("Back", {
              onClick:
                showNewPetMissionPreviewDialog
            })
          ]
        });
        return;
      }

      closeDialog();

      if (
        scenario === "learning" ||
        scenario === "finished"
      ) {
        const launched =
          await startDailyNewPetLearn(
            state.activePlan,
            {
              previewScope:
                "new_pet_test",
              openAtFinalAction:
                scenario === "finished"
            }
          );

        if (!launched) {
          showDialog({
            title: "Mission Learn Unavailable",
            body:
              "The isolated mission could not open its Learn flow.",
            actions: [
              dlgBtn("OK", {
                onClick: closeDialog
              })
            ]
          });
        }
        return;
      }

      setDailyTodoPreviewMode(
        "new_pet_test"
      );
      transitionToAppScreen(
        Screen.TODO_DEV
      );
    };

    const showNewPetMissionReadiness = () => {
      const engine =
        window.BibloZooDailyTodo;
      const readiness =
        engine?.getNewPetMissionReadiness?.({
          progress: loadProgress(),
          verseList: VERSE_LIST,
          gameRegistry:
            window.EXTERNAL_VERSE_GAMES || [],
          playgroundRegistry:
            window.EXTERNAL_VERSE_PLAYGROUND || [],
          isPetUnlocked:
            isBibloPetUnlocked,
          tutorialActive:
            isTutorialActive(),
          now: new Date()
        });
      const reasonLabels = {
        ready: "Eligible",
        no_published_verses:
          "No published verses are available",
        no_unlearned_verses:
          "No unlearned published verses remain",
        tutorial_active:
          "The first-pet tutorial is active",
        mission_active:
          "Another New BibloPet mission is active",
        first_pet_pending:
          "A learned verse still needs its first BibloPet",
        no_learned_verse:
          "No verse has been learned yet",
        missing_learned_date:
          "The latest learned verse has no usable date",
        too_new:
          "The latest learned verse is not three local days old",
        more_accomplishments_needed:
          "More distinct accomplishments are needed"
      };

      showDialog({
        title: readiness?.eligible
          ? "Mission Is Eligible"
          : "Mission Not Eligible",
        bodyHtml: `
          <div class="daily-preview-summary">
            <p>${escapeHtml(
              reasonLabels[readiness?.reason] ||
              "Readiness could not be calculated"
            )}</p>
            <p>
              Age: ${escapeHtml(
                readiness?.ageDays ?? "—"
              )} local days<br>
              Accomplishments: ${escapeHtml(
                readiness?.accomplishmentCount ?? 0
              )} of ${escapeHtml(
                readiness?.requiredAccomplishments ?? 5
              )}<br>
              Memorized: ${
                readiness?.memorized
                  ? "Yes"
                  : "No"
              }
            </p>
            <p>
              Automatic mission creation is enabled for eligible profiles.
            </p>
          </div>
        `,
        actions: [
          dlgBtn("Back", {
            onClick:
              showNewPetMissionPreviewDialog
          })
        ]
      });
    };

    function showNewPetMissionPreviewDialog() {
      showDialog({
        title: "New BibloPet Mission",
        body:
          "Choose a readiness or two-task mission state to test.",
        actionsClass:
          "daily-preview-dialog-actions",
        actions: [
          dlgBtn("Not Eligible / Readiness", {
            onClick:
              showNewPetMissionReadiness
          }),
          dlgBtn("Eligible — No Verse", {
            onClick: () =>
              openNewPetMissionPreview(
                "eligible"
              )
          }),
          dlgBtn("Verse Selected", {
            onClick: () =>
              openNewPetMissionPreview(
                "selected"
              )
          }),
          dlgBtn("Learning in Progress", {
            onClick: () =>
              openNewPetMissionPreview(
                "learning"
              )
          }),
          dlgBtn("Learn Successfully Finished", {
            onClick: () =>
              openNewPetMissionPreview(
                "finished"
              )
          }),
          dlgBtn("Learn Pending Confirmation", {
            onClick: () =>
              openNewPetMissionPreview(
                "pending"
              )
          }),
          dlgBtn("Learn Confirmed — Game Ready", {
            onClick: () =>
              openNewPetMissionPreview(
                "confirmed"
              )
          }),
          dlgBtn("Assigned Easy Game", {
            onClick: () => openNewPetMissionPreview("game_ready")
          }),
          dlgBtn("Game Launched", {
            onClick: () => openNewPetMissionPreview("game_launched")
          }),
          dlgBtn("Game Quit", {
            onClick: () => openNewPetMissionPreview("game_quit")
          }),
          dlgBtn("Game Success / New Bronze", {
            onClick: () => openNewPetMissionPreview("game_success")
          }),
          dlgBtn("Already-Owned Medal", {
            onClick: () => openNewPetMissionPreview("game_owned_medal")
          }),
          dlgBtn("Valid Pet Unlock", {
            onClick: () => openNewPetMissionPreview("game_valid_unlock")
          }),
          dlgBtn("Invalid / Missing Unlock", {
            onClick: () => openNewPetMissionPreview("game_invalid_unlock")
          }),
          dlgBtn("Game Pending Confirmation", {
            onClick: () => openNewPetMissionPreview("game_pending")
          }),
          dlgBtn("Fully Completed Mission", {
            onClick: () => openNewPetMissionPreview("game_complete")
          }),
          dlgBtn("Duplicate / Stale Callback", {
            onClick: () => openNewPetMissionPreview("callback_checks")
          }),
          dlgBtn("Carried Across Midnight", {
            onClick: () =>
              openNewPetMissionPreview(
                "midnight"
              )
          }),
          dlgBtn("Back", {
            secondary: true,
            onClick: showDailyPreviewDialog
          })
        ]
      });
    }

    registerDailyTodoPreviewMenuEntry({
      id: "actual",
      label: "Actual Today",
      order: 10,
      onSelect: () => {
        closeDialog();
        openDailyTodoPreview("actual");
      }
    });
    registerDailyTodoPreviewMenuEntry({
      id: "care",
      label: "Care Plan Preview",
      order: 20,
      onSelect: showCarePlanPreviewDialog
    });
    registerDailyTodoPreviewMenuEntry({
      id: "rewards",
      label: "Completion & Rewards",
      order: 30,
      onSelect:
        showCompletionRewardsPreviewDialog
    });
    registerDailyTodoPreviewMenuEntry({
      id: "read",
      label: "Read Activity Tester",
      order: 40,
      onSelect:
        showDailyReadTesterDialog
    });
    registerDailyTodoPreviewMenuEntry({
      id: "games",
      label: "Game Tester",
      order: 70,
      onSelect: showDailyGameTesterDialog
    });
    registerDailyTodoPreviewMenuEntry({
      id: "questions",
      label: "Questions Tester",
      order: 50,
      onSelect:
        showDailyQuestionsTesterDialog
    });
    registerDailyTodoPreviewMenuEntry({
      id: "playground",
      label: "Playground Tester",
      order: 80,
      onSelect:
        showDailyPlaygroundTesterDialog
    });
    registerDailyTodoPreviewMenuEntry({
      id: "new_pet",
      label: "New BibloPet Mission Preview",
      order: 60,
      onSelect:
        showNewPetMissionPreviewDialog
    });

    registerDailyTodoPreviewMenuEntry({
      id: "feeding",
      label: "Feeding Game Tester",
      order: 90,
      onSelect:
        showFeedingGameTesterDialog
    });
    registerDailyTodoPreviewMenuEntry({
      id: "game_mix_finished",
      label: "Game Mix Finished Screen",
      order: 75,
      onSelect: () => {
        closeDialog();
        gameMixFinishedPreview = true;
        go(Screen.GAME_MIX_FINISHED);
      }
    });

    titleTodoBtn.onclick = (e) => {
      e.stopPropagation();
      const plan =
        getDailyHomePlan();

      openZooTodoWithSurprise(() => openDailyTodoPreview(
        shouldShowFocusedDailyTodo(plan)
          ? "actual"
          : ""
      ));
    };

    if (allowDevShortcuts()) bindLongPress(titleTodoBtn, {
      delay: 1200,
      shouldStart: () => !isTutorialActive(),
      onLongPress:
        showDailyPreviewDialog
    });

    const dailyHomeReady = wrap.querySelector(
      "[data-daily-home-ready]"
    );
    const dailyHomeLater = wrap.querySelector(
      "[data-daily-home-later]"
    );
    const dailyHomeOffer = wrap.querySelector(
      "[data-daily-home-offer]"
    );

    if (dailyHomeReady) {
      dailyHomeReady.onclick = (e) => {
        e.stopPropagation();
        suppressDailyHomeOffer(
          dailyHomePlan
        );
        clearDailyHomeOfferPresentation();
        dailyHomeOffer?.remove();
        openZooTodoWithSurprise(() => openDailyTodoPreview("actual"));
      };
    }

    if (dailyHomeLater) {
      dailyHomeLater.onclick = (e) => {
        e.stopPropagation();
        suppressDailyHomeOffer(
          dailyHomePlan
        );
        clearDailyHomeOfferPresentation();
        dailyHomeOffer?.remove();
      };
    }
  }

  const titleSettingsBtn = wrap.querySelector("#titleSettingsBtn");
  if (titleSettingsBtn) {
    titleSettingsBtn.onclick = (e) => {
      e.stopPropagation();
      go(Screen.SETTINGS);
    };
  }


  // wire title action buttons
  wrap.querySelectorAll("[data-title-action]").forEach((btn) => {
    btn.onclick = (e) => {
      e.stopPropagation();

      const action = btn.dataset.titleAction;

      if (action === "pets") {
        go(Screen.PROGRESS);
        return;
      }

      if (!HAS_VERSE_SELECTION) {
        showDialog({
          title: "Pick a verse first 🙂",
          body: "Choose a verse from My Verses before you start.",
          actions: [dlgBtn("OK", { onClick: closeDialog })]
        });
        return;
      }

      if (action === "learn") {
        if (State.hasLearnedVerse) {
          go(Screen.LEARN_HUB);
          return;
        }
        State.learnLevel = "not_at_all";
        State.learnStartScreen = Screen.LISTEN;

        resetLearn(false);
        startLearnInstruction("listen");
        return;
      }

      if (action === "practice") {
        if (State.hasLearnedVerse) go(Screen.PRACTICE_HUB);
        else go(Screen.PRACTICE_GATE);
        return;
      }
    };
  });

  const titleZooStrip = wrap.querySelector("#titleZooStrip");
  if (titleZooStrip) {
    titleZooStrip.onclick = (e) => {
      e.stopPropagation();

      const verseId =
        String(
          titleZooStrip.getAttribute("data-verse-id") ||
          ""
        ).trim();

      if (!verseId) return;

      State.selectedVerseId = verseId;
      go(Screen.VERSE_DETAIL);
    };

    if (allowDevShortcuts()) bindLongPress(titleZooStrip, {
      delay:
        HIDDEN_DAILY_TODO_RESET_LONG_PRESS_MS,

      shouldStart: () =>
        !!dailyHomePlan &&
        !tutorialActive,

      onLongPress: () => {
        showDialog({
          title: "Reset Today’s Zoo To-Do?",
          body:
            "This resets today’s task checkboxes and snack so you can test the same plan again. Verse, pet, and normal activity progress will stay intact.",
          actions: [
            dlgBtn("Cancel", {
              secondary: true,
              onClick: closeDialog
            }),
            dlgBtn("Reset Today", {
              onClick: () => {
                const reset =
                  resetTodayDailyTodoForTesting(
                    dailyHomePlan
                  );

                closeDialog();

                if (reset) {
                  render();
                  return;
                }

                showDialog({
                  title: "Reset Unavailable",
                  body:
                    "Today’s Zoo To-Do could not be reset. Return Home and try again.",
                  actions: [
                    dlgBtn("OK", {
                      onClick: closeDialog
                    })
                  ]
                });
              }
            })
          ]
        });
      }
    });
  }

  bindTitleZooPetRotation(wrap);

  const titleLogoSecretWrap = wrap.querySelector("#titleLogoSecretWrap");
  const titleLogoSecret = wrap.querySelector("#titleLogoSecret");

  if (titleLogoSecret) {
    titleLogoSecret.setAttribute("draggable", "false");
    titleLogoSecret.style.webkitUserDrag = "none";
    titleLogoSecret.style.webkitTouchCallout = "none";
    titleLogoSecret.style.userSelect = "none";
    titleLogoSecret.style.webkitUserSelect = "none";
    titleLogoSecret.addEventListener("contextmenu", (e) => {
      e.preventDefault();
    });
  }

  if (allowDevShortcuts()) bindLongPress(titleLogoSecretWrap, {
    delay: HIDDEN_LEARN_COMPLETE_LONG_PRESS_MS,
    shouldStart: () => HAS_VERSE_SELECTION && !!VERSE_ID,
    onLongPress: () => {
      if (!VERSE_ID) return;

      markLearnCompleted(VERSE_ID);
      State.hasLearnedVerse = true;
      render();

      showDialog({
        title: "Debug Learn Complete",
        body: `${VERSE_REF} was marked as Learn completed.`,
        actions: [dlgBtn("OK", { onClick: closeDialog })]
      });
    }
  });

  return makeSlide({ idx, bg: "var(--purple)", navHidden: true, inner: wrap });
}







function screenSettings(idx) {
  const wrap = document.createElement("div");
  wrap.className = "settings-screen";
  const activeProfile =
    getProfileApi()?.getActiveProfile?.();

  wrap.innerHTML = `
    <div class="settings-page">
      <div class="settings-shell">
        <div class="settings-header">
          ${homePillHtml("Back to Home")}
          <h1 class="settings-heading">Settings</h1>
          <div class="settings-header-spacer" aria-hidden="true"></div>
        </div>

        <section class="settings-card">
          <div class="settings-card-title">Zookeeper</div>
          <div class="settings-action-list">
            <button
              class="settings-action no-zoom"
              type="button"
              data-settings-action="manage-profile"
            >
              ${
                activeProfile
                  ? `Manage ${escapeHtml(activeProfile.name)}`
                  : "Choose Zookeeper"
              }
            </button>
          </div>
        </section>

        ${window.BibloZooKidsSetup ? `
        <section class="settings-card">
          <div class="settings-card-title">Grown-up Setup</div>
          <div class="settings-action-list">
            <button class="settings-action no-zoom" type="button" data-settings-action="grown-up-setup">
              Microphone &amp; Photos
            </button>
          </div>
        </section>
        ` : ""}

        <section class="settings-card">
          <div class="settings-card-title">Backup &amp; Restore</div>
          <div class="settings-action-list">
            <button class="settings-action no-zoom" type="button" data-settings-action="export">
              Export Family Backup
            </button>

            <button class="settings-action no-zoom" type="button" data-settings-action="import">
              Import Backup
            </button>
          </div>
        </section>

        <section class="settings-card">
          <div class="settings-card-title">Privacy &amp; Info</div>

          <div class="settings-action-list">
            <button class="settings-action no-zoom" type="button" data-settings-action="privacy">
              Privacy Policy
            </button>

            <button class="settings-action no-zoom" type="button" data-settings-action="credits">
              Credits
            </button>
            ${aboutMeAvailable() ? `<button class="settings-action no-zoom" type="button" data-settings-action="about-me">About Me</button>` : ""}
          </div>
        </section>

        <section class="settings-card">
          <div class="settings-card-title">Support</div>

          <div class="settings-action-list">
            <button class="settings-action no-zoom" type="button" data-settings-action="contact">
              Contact Support
            </button>
          </div>

          <div class="settings-version">
            Version ${escapeHtml(APP_VERSION)}
          </div>
        </section>

        <section class="settings-card settings-card-danger">
          <div class="settings-card-title">Reset</div>
          <div class="settings-action-list">
            <button class="settings-action settings-action-danger no-zoom" type="button" data-settings-action="reset">
              ${
                activeProfile
                  ? `Reset ${escapeHtml(activeProfile.name)}’s Progress`
                  : "Reset Current Zookeeper’s Progress"
              }
            </button>

            <button class="settings-action settings-action-danger no-zoom" type="button" data-settings-action="erase-family">
              Erase All Family Data
            </button>
          </div>
        </section>
      </div>
    </div>
  `;

  bindHomePill(wrap);

  const settingsHeading =
    wrap.querySelector(".settings-heading");

  if (allowDevShortcuts()) bindLongPress(settingsHeading, {
    delay: HIDDEN_UTILITIES_LONG_PRESS_MS,
    onLongPress: () => {
      const returnTo =
        getReturnToScreenUrl("settings");

      try {
        sessionStorage.setItem(
          "biblozooUtilitiesReturnTo",
          returnTo
        );
      } catch (err) {
        console.warn(
          "Could not save Utilities return target",
          err
        );
      }

      const utilitiesUrl =
        new URL(
          "utilities/index.html",
          window.location.href
        );

      navigateToExternalPage(
        utilitiesUrl.href
      );
    }
  });

  wrap.querySelectorAll("[data-settings-action]").forEach((btn) => {
    btn.onclick = (e) => {
      e.stopPropagation();

      const action = btn.getAttribute("data-settings-action");

      const liveSettingsButton = () =>
        State.screen === Screen.SETTINGS && btn.isConnected;

      if (action === "manage-profile") {
        // Child-accessible navigation: only sensitive controls inside the
        // Manage screen require parental approval.
        openProfileManagement();
        return;
      }

      if (action === "grown-up-setup") {
        // Settings reentry uses a fresh Grown-up Check and never reuses
        // an earlier Settings/backup approval.
        void window.BibloZooKidsSetup?.showFromSettings?.(liveSettingsButton);
        return;
      }

      if (action === "export") {
        void runParentManagementAction(
          () => exportSaveData(), liveSettingsButton);
        return;
      }

      if (action === "import") {
        void runParentManagementAction(
          () => openImportSaveDataPicker(), liveSettingsButton);
        return;
      }

      if (action === "privacy") {
        openPrivacyPolicy();
        return;
      }

      if (action === "about-me") {
        if (aboutMeAvailable() && liveSettingsButton()) go(Screen.ABOUT_ME);
        return;
      }

      if (action === "credits") {
        showCreditsDialog();
        return;
      }

      if (action === "contact") {
        showContactSupportDialog();
        return;
      }

      if (action === "erase-family") {
        void runParentManagementAction(
          () => openEraseAllFamilyDataDialog(), liveSettingsButton);
        return;
      }

      if (action === "reset") {
        void runParentManagementAction(
          () => openActiveProfileResetDialog(), liveSettingsButton);
      }
    };
  });

  return makeSlide({ idx, bg: "var(--purple)", navHidden: true, inner: wrap });
}

// About Me is an informational production-iOS screen. The local avatar
// stays muted; optional music uses the existing fixed native Read output bank.
let aboutMeAudio = null;
function aboutMeAvailable() {
  return isNativeParentGateContext() &&
    window.BibloZooNativeOnlyOutput?.enabled === true &&
    window.BibloZooNativeOnlyOutput?.devToolsAllowed === false &&
    window.Capacitor?.getPlatform?.() === "ios";
}
function syncAboutMeMusicButton() {
  const button = document.querySelector("[data-about-music]");
  if (!button) return;
  const playing = aboutMeAudio !== null;
  button.setAttribute("aria-pressed", String(playing));
  button.setAttribute("aria-label", playing ? "Stop BibloZoo jingle" : "Play BibloZoo jingle");
  const hint = button.querySelector(".about-me-music-hint");
  if (hint) hint.textContent = playing ? "♫ Tap to stop music!" : "♫ Tap for music!";
}
function stopAboutMeMusic(expected = aboutMeAudio) {
  if (!expected || aboutMeAudio !== expected) return;
  // Retire this owner before calling pause; stale events cannot stop a new tap.
  aboutMeAudio = null;
  void Promise.resolve(expected.pause()).catch(() => {});
  syncAboutMeMusicButton();
}
function toggleAboutMeMusic() {
  if (State.screen !== Screen.ABOUT_ME || document.hidden || State.isSliding) return;
  if (aboutMeAudio) { stopAboutMeMusic(); return; }
  if (muted || !aboutMeAvailable()) return;
  const output = window.BibloZooNativeReadOutputController;
  if (!output?.enabled || typeof output.NativeAudio !== "function") return;
  const audio = new output.NativeAudio("./verse_audio/biblozoo_jingle.mp3");
  aboutMeAudio = audio;
  audio.addEventListener("ended", () => stopAboutMeMusic(audio));
  audio.addEventListener("error", () => stopAboutMeMusic(audio));
  syncAboutMeMusicButton();
  try {
    // Native activation is invoked within the actual video tap. No autoplay,
    // The fixed About Me jingle gets its own native foreground playback
    // lease only when playClip starts; no Crawl/voice lease or WebKit fallback.
    const ready = output.activateFromGesture();
    void Promise.resolve(ready).then(activated => {
      if (aboutMeAudio !== audio) return;
      if (!activated || muted || document.hidden || State.screen !== Screen.ABOUT_ME) {
        stopAboutMeMusic(audio); return;
      }
      return audio.play();
    }).catch(() => stopAboutMeMusic(audio));
  } catch (_) { stopAboutMeMusic(audio); }
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stopAboutMeMusic();
});
window.addEventListener("pagehide", () => stopAboutMeMusic());
window.BibloZooNativeReadOutputController?.onAppInactive?.(() => stopAboutMeMusic());

function screenAboutMe(idx) {
  const wrap = document.createElement("div");
  wrap.className = "settings-screen about-me-screen";
  const active = State.screen === Screen.ABOUT_ME;
  wrap.innerHTML = `
    <div class="settings-page about-me-page">
      <div class="settings-shell about-me-shell">
        <div class="settings-header">
          <button class="screen-title-pill no-zoom" type="button" data-about-back aria-label="Back to Settings">
            ${SVG_BACK}
          </button>
          <h1 class="settings-heading">About Me</h1>
          <div class="settings-header-spacer" aria-hidden="true"></div>
        </div>
        <section class="settings-card about-me-card">
          <button class="about-me-video-button no-zoom" type="button" data-about-music
            aria-label="${aboutMeAudio ? "Stop BibloZoo jingle" : "Play BibloZoo jingle"}"
            aria-pressed="${aboutMeAudio !== null}">
            <span class="about-me-video-crop">
              <video class="about-me-video" ${active ? 'src="verse_images/andy_dancing.mp4" autoplay' : ""} muted loop playsinline disablepictureinpicture disableremoteplayback aria-hidden="true"></video>
            </span>
            <span class="about-me-music-hint">${aboutMeAudio ? "♫ Tap to stop music!" : "♫ Tap for music!"}</span>
          </button>
          <p>BibloZoo was created by Andy Doane, a family discipleship pastor in West Michigan. Andy is passionate about equipping moms and dads to disciple their children. You can find many free family Bible resources at the link below, including daily devotionals and weekly Bible talks.</p>
          <button class="settings-action no-zoom" type="button" data-about-website>eatyourbible.com</button>
        </section>
      </div>
    </div>`;
  const back = wrap.querySelector("[data-about-back]");
  back.onclick = () => { if (State.screen === Screen.ABOUT_ME) go(Screen.SETTINGS); };
  const music = wrap.querySelector("[data-about-music]");
  music.onclick = () => { if (music.isConnected) toggleAboutMeMusic(); };
  const video = wrap.querySelector("video");
  if (active) {
    video.muted = true;
    video.defaultMuted = true;
  }
  const website = wrap.querySelector("[data-about-website]");
  website.onclick = () => {
    if (!aboutMeAvailable() || State.screen !== Screen.ABOUT_ME ||
        State.isSliding || !website.isConnected) return;
    stopAboutMeMusic();
    void runParentOutgoingAction(
      () => window.open("https://eatyourbible.com", "_blank", "noopener,noreferrer"),
      () => State.screen === Screen.ABOUT_ME && !State.isSliding && website.isConnected
    );
  };
  return makeSlide({ idx, bg: "var(--purple)", navHidden: true, inner: wrap });
}

function screenPrivacyPolicy(idx) {
  const wrap = document.createElement("div");
  wrap.className = "settings-screen privacy-policy-screen";

  wrap.innerHTML = `
    <div class="settings-page privacy-policy-page">
      <div class="settings-shell privacy-policy-shell">
        <div class="settings-header">
          <button
            class="screen-title-pill no-zoom"
            type="button"
            data-privacy-back
            aria-label="Back to Settings"
          >
            ${SVG_BACK}
          </button>

          <h1 class="settings-heading">Privacy Policy</h1>

          <div
            class="settings-header-spacer"
            aria-hidden="true"
          ></div>
        </div>

        <section class="settings-card privacy-policy-card">
          <p class="privacy-policy-updated">
            Last updated: November 22, 2026
          </p>

          <p>
            BibloZoo is designed to keep your information private.
            The app does not require an account, does not show ads,
            and does not use analytics or tracking software in this
            version.
          </p>

          <h2>Information Stored on Your Device</h2>

          <p>
            BibloZoo stores information locally so it can remember
            your family’s progress. This may include:
          </p>

          <ul>
            <li>Zookeeper profile names and profile pictures</li>
            <li>Learned verses and memorization progress</li>
            <li>Game progress and medals</li>
            <li>BibloPet unlocks, names, and backgrounds</li>
            <li>Recent practice activity</li>
          </ul>

          <p>
            This locally stored app data is not automatically sent
            to us.
          </p>

          <h2>Optional Voice Recording</h2>

          <p>
            Flashcards can use the microphone with your permission
            so you can record and play back your voice. You can
            practice without recording. Audio is held only in
            memory for the current attempt and discarded when you
            continue, re-record or leave Flashcards. Recordings
            are not saved to files, profile data or backups,
            and are never uploaded.
          </p>

          <h2>Photos and Files in Ghost Writer</h2>

          <p>
            Ghost Writer can let you choose one picture from Photos
            or Files to use as a background. The selected picture
            is processed on your device for the current activity.
            BibloZoo does not automatically upload it or add it
            to your saved Zookeeper profile.
          </p>

          <p>
            If you choose Save or Share, BibloZoo may prepare a
            temporary picture or silent video file on your device.
            You choose whether to save it to Photos or share it
            using the device's sharing options. Temporary export
            files are cleaned up when the action finishes.
            A service you choose to share with may handle your
            file under its own privacy practices.
          </p>

          <h2>Internet Use</h2>

          <p>
            The packaged app is designed to use content included
            with the app. If you use BibloZoo as a website or
            installed web app, your browser connects to the website
            host to download BibloZoo and its updates.
          </p>

          <p>
            The web hosting provider may process standard technical
            information associated with web requests according to
            its own privacy practices. BibloZoo itself does not use
            advertising, analytics, or tracking services in this
            version.
          </p>

          <h2>Backups</h2>

          <p>
            BibloZoo can export and import a family backup when you
            choose to use those features. Backup files can include
            Zookeeper names and memorization progress. Files are
            created or opened only at your direction. BibloZoo does
            not automatically upload your backups to a server.
            If you choose to share a backup, the destination you
            select handles the file under its own privacy practices.
          </p>

          <h2>Deleting Your Data</h2>

          <p>
            You can reset a Zookeeper’s progress or erase all
            locally stored family data from Settings.
          </p>

          <h2>Contact</h2>

          <p>
            If you have questions about this Privacy Policy, contact:
          </p>

          <p>
            <a href="mailto:${escapeHtml(SUPPORT_EMAIL)}">
              ${escapeHtml(SUPPORT_EMAIL)}
            </a>
          </p>
        </section>
      </div>
    </div>
  `;

  const backBtn =
    wrap.querySelector("[data-privacy-back]");

  if (backBtn) {
    backBtn.onclick = (e) => {
      e.stopPropagation();
      go(Screen.SETTINGS);
    };
  }

  // Keep every word of the policy visible without approval; only opening
  // the mail app through the contact anchor needs the Grown-up Check.
  const mailLink = wrap.querySelector('a[href^="mailto:"]');
  mailLink?.addEventListener("click", event => {
    if (!isNativeParentGateContext()) return;
    event.preventDefault();
    const href = mailLink.href;
    void runParentOutgoingAction(
      () => { window.location.href = href; },
      () => State.screen === Screen.PRIVACY && mailLink.isConnected
    );
  });

  return makeSlide({
    idx,
    bg: "var(--purple)",
    navHidden: true,
    inner: wrap
  });
}

const TODO_ROW_ICON_COLORS = [
  "#40b9c5",
  "#a7cb6f",
  "#ff5a51",
  "#ffc751"
];

function getTodoRowIconColor(index = 0) {
  const safeIndex = Math.max(0, Number(index) || 0);
  return TODO_ROW_ICON_COLORS[safeIndex % TODO_ROW_ICON_COLORS.length];
}

function getZooTodoVerseRef(verseId) {
  const item = getVerseListItemById(verseId);

  if (item?.ref) {
    return String(item.ref).trim();
  }

  if (cfg?.verseId === verseId && VERSE_REF) {
    return String(VERSE_REF)
      .replace(/\s*\([^)]*\)\s*$/, "")
      .trim();
  }

  return verseId ? verseIdToRef(verseId, "") : "";
}

function todoDevRowHtml(todo = {}, index = 0) {
  const {
    type = "",
    image = "",
    emoji = "",
    text = "",
    subtext = "",
    verseId = "",
    gameId = "",
    petEmoji = "",
    rowColor = "",
    rowTextColor = "",
    iconColor = "",
    disabled = false
  } = todo;

  const hasSubtext = !!String(subtext || "").trim();
  const hasRowColor = !!String(rowColor || "").trim();

  let iconHtml = "";

  if (type === "feed_pet" || type === "wake_pet") {
    iconHtml = bibloPetVisualHtml(verseId, petEmoji || "🐾");
  } else if (image) {
    iconHtml = `
      <img
        class="todo-dev-row-img"
        src="${escapeHtml(image)}"
        alt=""
        draggable="false"
        onerror="this.style.display='none'"
      >
    `;
  } else {
    iconHtml = `<span class="todo-dev-row-emoji" aria-hidden="true">${escapeHtml(emoji || "✅")}</span>`;
  }

  const finalIconColor = iconColor || getTodoRowIconColor(index);
  const finalRowTextColor = rowTextColor || "#ffffff";
  const rowStyle = hasRowColor
    ? ` style="--todo-row-bg:${escapeHtml(rowColor)}; --todo-row-text:${escapeHtml(finalRowTextColor)};"`
    : "";

  const ariaLabel = hasSubtext
    ? `${text}, ${subtext}`
    : text;

  return `
    <button
      class="todo-dev-row no-zoom${disabled ? " is-disabled" : ""}${hasSubtext ? " has-subtext" : ""}${hasRowColor ? " has-row-color" : ""}"
      type="button"
      data-todo-type="${escapeHtml(type)}"
      data-verse-id="${escapeHtml(verseId)}"
      data-game-id="${escapeHtml(gameId)}"
      aria-label="${escapeHtml(ariaLabel)}"
      ${rowStyle}
      ${disabled ? "disabled" : ""}
    >
      <span
        class="todo-dev-row-icon"
        style="--todo-row-icon-bg:${escapeHtml(finalIconColor)};"
      >
        ${iconHtml}
      </span>

      <span class="todo-dev-row-text">
        <span class="todo-dev-row-title">
          ${escapeHtml(text)}
        </span>

        ${hasSubtext
      ? `
            <span class="todo-dev-row-subtext">
              ${escapeHtml(subtext)}
            </span>
          `
      : ""
    }
      </span>
    </button>
  `;
}

function renderZooTodoCareInfoHtml() {
  return `
    <div class="todo-tutorial-note" data-todo-info-page="care">
      <div class="todo-tutorial-heading">
        Caring for BibloPets
      </div>

      <div class="todo-tutorial-body">
        <p>
          BibloPets love practice!
        </p>

        <p>
          If a pet is hungry, practice its verse to feed it.
        </p>

        <p>
          If a pet is sleeping, practice its verse to wake it up.
        </p>

        <p>
          Keep practicing to keep your zoo healthy and happy.
        </p>
      </div>

      <div class="todo-tutorial-actions">
        <button
          class="todo-tutorial-next-btn no-zoom"
          type="button"
          data-todo-care-back
        >
          Back to Zoo To-Do
        </button>
      </div>
    </div>
  `;
}

// A navigation button, not a Daily Task: always available in either mode.
function zookeeperStatsPillHtml() {
  return `
    <button
      class="daily-zoo-todo-stats-pill no-zoom"
      type="button"
      data-zookeeper-stats-link
      data-ui-sound
      aria-label="Zookeeper Stats"
    >
      <img
        class="daily-zoo-todo-stats-trophy"
        src="${IMG_DIR}zookeeper_stats_trophy.png"
        alt=""
        draggable="false"
        onerror="this.hidden=true"
      >
      <span>Zookeeper Stats</span>
    </button>
  `;
}

function renderNormalZooTodoListHtml() {
  if (State.todoInfoPage === "care") {
    return renderZooTodoCareInfoHtml();
  }

  const rows = [
    {
      type: "daily_complete",
      image:
        `${IMG_DIR}daily_zoo_todo/completion_checkmark.png`,
      text: "Daily To-Do Complete",
      iconColor: "#a7cb6f",
      disabled: true
    },
    {
      type: "care_info",
      emoji: "🐾",
      text: "Caring for BibloPets"
    },
    ...generateZooTodos()
  ];

  const rowsHtml = rows
    .map((row, index) =>
      todoDevRowHtml(row) +
      (index === 0 ? zookeeperStatsPillHtml() : "")
    )
    .join("");

  return `
    <div class="todo-dev-list">
      ${rowsHtml}
    </div>
  `;
}

function getZooTodoTutorialPageNumber() {
  const tutorial = getTutorialProgress();

  if (tutorial.completed) return 0;

  if (tutorial.step === TUTORIAL_STEPS.LEARN_DONE) {
    return 4;
  }

  // Back navigation is transient UI, not a rollback of saved learning.
  if (State.todoTutorialReviewPage === 1 || State.todoTutorialReviewPage === 2) {
    return State.todoTutorialReviewPage;
  }

  if (
    tutorial.step === TUTORIAL_STEPS.CHOOSE_VERSE ||
    tutorial.step === TUTORIAL_STEPS.LEARN_IN_PROGRESS
  ) {
    return 3;
  }

  return State.todoTutorialPage === 2 ? 2 : 1;
}

function renderZooTodoTutorialMissionRow({
  action = "",
  image = "",
  emoji = "",
  text = "",
  iconColor = "#40b9c5"
} = {}) {
  const iconHtml = image
    ? `
      <img
        class="todo-dev-row-img"
        src="${escapeHtml(image)}"
        alt=""
        draggable="false"
        onerror="this.style.display='none'"
      >
    `
    : `<span class="todo-dev-row-emoji" aria-hidden="true">${escapeHtml(emoji || "✅")}</span>`;

  return `
    <button
      class="todo-dev-row todo-tutorial-mission-row no-zoom"
      type="button"
      data-tutorial-action="${escapeHtml(action)}"
    >
      <span
        class="todo-dev-row-icon"
        style="--todo-row-icon-bg:${escapeHtml(iconColor)};"
      >
        ${iconHtml}
      </span>

      <span class="todo-dev-row-text">
        ${escapeHtml(text)}
      </span>
    </button>
  `;
}

// The tutorial shares audioEl with learning and verse playback. Never mark a
// page heard until its narration ENDS, and never auto-replay after interruption.
let zooTodoTutorialAudioGeneration = 0;
let zooTodoTutorialAudioAttempt = null;
const zooTodoTutorialAutoAttempted = new Set();
const zooTodoTutorialNeedsRetry = new Set();

function primeZooTodoTutorialNativeAudioFromGesture() {
  // Explicit Create/Choose Zookeeper/Next/Back/Replay/Practice-time taps
  // may prime AVAudioSession. Never reclaim it on a passive foreground return.
  if (window.BibloZooNativeOnlyOutput?.enabled === true &&
      isNativeLearnTracksMode() && !muted && !document.hidden) {
    window.BibloZooNativeLearnTracks.primeFromGesture();
  }
}

function renderZooTodoTutorialReplay(pageNumber) {
  return `<button type="button" class="todo-tutorial-next-btn todo-tutorial-replay-btn no-zoom"
    data-tutorial-replay="${pageNumber}" aria-label="Replay instructions">
    <img src="${IMG_DIR}tutorial_replay_speaker.png" alt="" draggable="false">
  </button>`;
}

function renderZooTodoTutorialAudioRetry(pageNumber) {
  // N7l native iOS: the broken visible retry control has no part in the
  // original four-page flow; retain the Web/PWA version and markup there.
  if (window.BibloZooNativeOnlyOutput?.enabled === true) return "";
  if (!zooTodoTutorialNeedsRetry.has(pageNumber) ||
      hasPlayedZooTodoTutorialPageAudio(pageNumber)) return "";
  return `<div class="todo-tutorial-actions" style="margin-top:10px">
    <button type="button" class="todo-tutorial-next-btn no-zoom"
      style="min-width:0;font-size:18px;padding:10px 20px"
      data-tutorial-audio-retry="${pageNumber}">🔊 Hear Instructions</button>
  </div>`;
}

function stopZooTodoTutorialPageAudio({ offerRetry = false } = {}) {
  const attempt = zooTodoTutorialAudioAttempt;
  if (!attempt) return;
  zooTodoTutorialAudioAttempt = null;
  zooTodoTutorialAudioGeneration += 1;
  clearTimeout(attempt.startupTimer);
  if (attempt.native === true) {
    // The tutorial owns exactly one native narrator; don't release Learn,
    // Read or another screen when no tutorial narration is active.
    window.BibloZooNativeLearnTracks?.stop?.();
    if (offerRetry && !hasPlayedZooTodoTutorialPageAudio(attempt.pageNumber))
      zooTodoTutorialNeedsRetry.add(attempt.pageNumber);
    return;
  }
  audioEl.removeEventListener("ended", attempt.onEnd);
  audioEl.removeEventListener("error", attempt.onError);
  audioEl.removeEventListener("pause", attempt.onPause);
  if (offerRetry && !hasPlayedZooTodoTutorialPageAudio(attempt.pageNumber)) {
    zooTodoTutorialNeedsRetry.add(attempt.pageNumber);
  }
  try {
    audioEl.pause();
    audioEl.currentTime = 0;
  } catch (err) { }
}

function renderZooTodoTutorialHtml(pageOverride = null, options = {}) {
  const pageNumber = pageOverride === null || pageOverride === undefined
    ? getZooTodoTutorialPageNumber()
    : Number(pageOverride);

  const tutorial = getTutorialProgress();

  if (pageNumber === 1) {
    return `
      <div class="todo-tutorial-note" data-tutorial-page="1">
        <div class="todo-tutorial-body">
          <p>
            Welcome, new Biblo Zookeeper! 
          </p>
          <p>
            Your job at the BibloZoo is to find new BibloPets for our zoo,
            then keep them healthy and happy.
          </p>
        </div>

        <div class="todo-tutorial-actions">
          <button
            class="todo-tutorial-next-btn no-zoom"
            type="button"
            data-tutorial-next="2"
          >
            Next
          </button>
        </div>
        <div class="todo-tutorial-actions todo-tutorial-replay-standalone">
          ${renderZooTodoTutorialReplay(1)}
        </div>
      </div>
    `;
  }

  if (pageNumber === 2) {
    return `
      <div class="todo-tutorial-note" data-tutorial-page="2">
        <div class="todo-tutorial-body">
          <p>
            There are three simple steps to find and care for a BibloPet.
          </p>

          <ol>
            <li>Learn a new verse.</li>
            <li>Play a practice game to unlock a new pet.</li>
            <li>Keep practicing that verse to keep your new pet healthy and happy.</li>
          </ol>
        </div>

        <div class="todo-tutorial-actions">
          <button
            class="todo-tutorial-next-btn no-zoom"
            type="button"
            data-tutorial-next="3"
          >
            Next
          </button>
        </div>
        <div class="todo-tutorial-actions todo-tutorial-replay-standalone">
          ${renderZooTodoTutorialReplay(2)}
        </div>
      </div>
    `;
  }

  if (pageNumber === 3) {
    const isReturning = typeof options.forceReturning === "boolean"
      ? options.forceReturning
      : tutorial.step === TUTORIAL_STEPS.LEARN_IN_PROGRESS;

    return `
      <div class="todo-tutorial-note" data-tutorial-page="3">
        <div class="todo-tutorial-heading">
          ${isReturning ? "Welcome back, Biblo-Zookeeper!" : "Let's get started!"}
        </div>

        <div class="todo-tutorial-body">
          <p>
            ${isReturning
        ? "Finish learning your verse to keep looking for your first BibloPet."
        : "First step: pick a verse to learn."
      }
          </p>
        </div>

        <div class="todo-tutorial-mission-list">
          ${renderZooTodoTutorialMissionRow({
        action: "learn-new-verse",
        image: `${IMG_DIR}clipboard_bible.png`,
        text: isReturning ? "Continue Learning" : "Learn a New Verse",
        iconColor: "#40b9c5"
      })}

          ${isReturning
        ? renderZooTodoTutorialMissionRow({
          action: "pick-different-verse",
          image: `${IMG_DIR}clipboard_bible.png`,
          text: "Pick a Different Verse",
          iconColor: "#a7cb6f"
        })
        : ""
      }
        </div>
        <div class="todo-tutorial-actions todo-tutorial-replay-standalone">
          ${renderZooTodoTutorialReplay(3)}
        </div>
      </div>
    `;
  }

  if (pageNumber === 4) {
    const isReturning = !State.todoTutorialJustFinishedLearn;

    return `
      <div class="todo-tutorial-note" data-tutorial-page="4">
        <div class="todo-tutorial-heading">
          ${isReturning ? "Welcome back, Biblo-Zookeeper!" : "Great job, Biblo-Zookeeper!"}
        </div>

        <div class="todo-tutorial-body">
          ${
            isReturning
              ? `
                <p>
                  You already learned your verse.
                </p>

                <p>
                  Now practice it to find your first BibloPet!
                </p>
              `
              : `
                <p>
                  You learned your first verse!
                </p>

                <p>
                  Now, practice this verse to find your first BibloPet!
                </p>
              `
          }
        </div>

        ${renderZooTodoTutorialAudioRetry(4)}
        <div class="todo-tutorial-mission-list">
          ${renderZooTodoTutorialMissionRow({
      action: "practice-verse",
      image: `${IMG_DIR}app_icon_controller.png`,
      text: "Practice the Verse",
      iconColor: "#40b9c5"
    })}
        </div>
      </div>
    `;
  }

  return renderNormalZooTodoListHtml();
}

function playZooTodoTutorialPageAudio(pageNumber, { explicit = false } = {}) {
  const src = TUTORIAL_PAGE_AUDIO[pageNumber];
  if (!src || State.screen !== Screen.TODO_DEV ||
      getZooTodoTutorialPageNumber() !== pageNumber ||
      (!explicit && hasPlayedZooTodoTutorialPageAudio(pageNumber))) return;

  if (!explicit && zooTodoTutorialAudioAttempt?.pageNumber === pageNumber) return;
  if (!explicit && zooTodoTutorialAutoAttempted.has(pageNumber)) return;
  zooTodoTutorialAutoAttempted.add(pageNumber);

  if (muted || document.hidden) {
    zooTodoTutorialNeedsRetry.add(pageNumber);
    return;
  }

  stopZooTodoTutorialPageAudio();
  const generation = ++zooTodoTutorialAudioGeneration;
  const attempt = {
    pageNumber,
    generation,
    startupTimer: null,
    onEnd: null,
    onError: null,
    onPause: null
  };
  zooTodoTutorialAudioAttempt = attempt;
  const isCurrent = () => zooTodoTutorialAudioAttempt === attempt &&
    zooTodoTutorialAudioGeneration === generation;
  if (window.BibloZooNativeOnlyOutput?.enabled === true) {
    // Same four original tutorial_page_*.mp3 files as ios-prep, decoded by
    // Swift AVAudioPlayer under fixed tutorial-page-1..4 IDs. No WebKit
    // Audio construction, HTML play(), synthesized tones or auto-resume.
    attempt.native = true;
    if (!isNativeLearnTracksMode()) {
      stopZooTodoTutorialPageAudio({ offerRetry: true });
      return;
    }
    try {
      void Promise.resolve(window.BibloZooNativeLearnTracks.play(
        "tutorial-page-" + pageNumber
      )).then(result => {
        if (!isCurrent()) return;
        const ended = result?.ended === true;
        stopZooTodoTutorialPageAudio({ offerRetry: !ended });
        if (!ended || document.hidden || muted ||
            State.screen !== Screen.TODO_DEV ||
            getZooTodoTutorialPageNumber() !== pageNumber) return;
        // Only an actual native AVAudioPlayer 'ended' event marks heard.
        markZooTodoTutorialPageAudioPlayed(pageNumber);
        zooTodoTutorialNeedsRetry.delete(pageNumber);
      }).catch(() => {
        if (isCurrent()) stopZooTodoTutorialPageAudio({ offerRetry: true });
      });
    } catch (_) { stopZooTodoTutorialPageAudio({ offerRetry: true }); }
    return;
  }
  const fail = (err) => {
    if (!isCurrent()) return;
    if (err) console.warn("Could not play Zoo To-Do tutorial audio", err);
    stopZooTodoTutorialPageAudio({ offerRetry: true });
    if (!document.hidden && State.screen === Screen.TODO_DEV &&
        getZooTodoTutorialPageNumber() === pageNumber) render();
  };
  attempt.onEnd = () => {
    if (!isCurrent()) return;
    stopZooTodoTutorialPageAudio();
    if (State.screen !== Screen.TODO_DEV || document.hidden || muted ||
        getZooTodoTutorialPageNumber() !== pageNumber) return;
    markZooTodoTutorialPageAudioPlayed(pageNumber);
    zooTodoTutorialNeedsRetry.delete(pageNumber);
    if (explicit && pageNumber === 4) render();
  };
  attempt.onError = () => fail();
  // An earlier pause event can arrive after the next play() starts. Ignore it
  // unless this audio element is actually paused right now.
  attempt.onPause = () => {
    if (audioEl.paused && !audioEl.ended) fail();
  };

  try {
    audioEl.pause();
    audioEl.currentTime = 0;
    setAudioSrc(src);
    audioEl.currentTime = 0;
    applyMute();
    audioEl.addEventListener("ended", attempt.onEnd);
    audioEl.addEventListener("error", attempt.onError);
    audioEl.addEventListener("pause", attempt.onPause);
    // play() can remain unresolved on iOS after audio-session changes.
    attempt.startupTimer = setTimeout(() => fail(new Error("Tutorial audio did not start")), 6500);
    Promise.resolve(audioEl.play()).then(() => {
      if (!isCurrent()) return;
      clearTimeout(attempt.startupTimer);
      if (document.hidden || muted || State.screen !== Screen.TODO_DEV ||
          getZooTodoTutorialPageNumber() !== pageNumber) fail();
    }, fail);
  } catch (err) {
    fail(err);
  }
}

// Do not restart narration automatically after a lock or app switch.
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stopZooTodoTutorialPageAudio({ offerRetry: true });
  else if (State.screen === Screen.TODO_DEV && isTutorialActive() &&
           zooTodoTutorialNeedsRetry.has(getZooTodoTutorialPageNumber())) render();
});
window.addEventListener("pagehide", () => {
  stopZooTodoTutorialPageAudio({ offerRetry: true });
  stopPetUnlockPackageSound();
});
window.addEventListener("pageshow", () => {
  if (State.screen === Screen.TODO_DEV && isTutorialActive() &&
      !document.hidden && zooTodoTutorialNeedsRetry.has(getZooTodoTutorialPageNumber())) render();
});

function refreshZooTodoTutorialPage(rootEl, { replay = false } = {}) {
  const paperBody =
    rootEl?.querySelector?.("[data-todo-paper-body]");

  if (!paperBody) {
    render();
    return;
  }

  const pageNumber =
    getZooTodoTutorialPageNumber();

  paperBody.innerHTML =
    renderZooTodoTutorialHtml();

  // The page header is outside the refreshed clipboard body.
  const oldPill = rootEl.querySelector("[data-tutorial-back], [data-home-pill]");
  if (oldPill) {
    oldPill.outerHTML = pageNumber === 2 || pageNumber === 3
      ? tutorialBackPillHtml("Previous onboarding page")
      : homePillHtml("Home");
  }
  bindHomePill(rootEl);
  bindZooTodoTutorial(rootEl);

  if (State.screen === Screen.TODO_DEV) {
    playZooTodoTutorialPageAudio(
      pageNumber, { explicit: replay }
    );
  }
}


function bindZooTodoTutorial(rootEl) {
  const back = rootEl.querySelector("[data-tutorial-back]");
  if (back) back.onclick = (event) => {
    event.stopPropagation();
    if (State.screen !== Screen.TODO_DEV || State.isSliding || document.hidden) return;
    const page = getZooTodoTutorialPageNumber();
    if (page !== 2 && page !== 3) return;
    stopZooTodoTutorialPageAudio();
    primeZooTodoTutorialNativeAudioFromGesture();
    State.todoTutorialReviewPage = page - 1;
    State.todoTutorialPage = page - 1;
    refreshZooTodoTutorialPage(rootEl, { replay: true });
  };
  rootEl.querySelectorAll("[data-tutorial-replay]").forEach(btn => {
    btn.onclick = event => {
      event.preventDefault();
      event.stopPropagation();
      const page = Number(btn.dataset.tutorialReplay);
      if (State.screen !== Screen.TODO_DEV || State.isSliding || document.hidden ||
          getZooTodoTutorialPageNumber() !== page || muted) return;
      stopZooTodoTutorialPageAudio();
      primeZooTodoTutorialNativeAudioFromGesture();
      playZooTodoTutorialPageAudio(page, { explicit: true });
    };
  });
  rootEl.querySelectorAll("[data-tutorial-audio-retry]").forEach((btn) => {
    btn.onclick = (event) => {
      event.preventDefault();
      event.stopPropagation();
      const pageNumber = Number(btn.dataset.tutorialAudioRetry);
      if (State.screen !== Screen.TODO_DEV ||
          getZooTodoTutorialPageNumber() !== pageNumber || muted) return;
      btn.disabled = true;
      btn.textContent = "Playing…";
      playZooTodoTutorialPageAudio(pageNumber, { explicit: true });
    };
  });
  rootEl.querySelectorAll("[data-tutorial-next]").forEach((btn) => {
    btn.onclick = (e) => {
      e.stopPropagation();

      if (State.screen !== Screen.TODO_DEV || State.isSliding || document.hidden) return;
      const nextPage = Number(btn.getAttribute("data-tutorial-next") || 1);
      if (nextPage !== getZooTodoTutorialPageNumber() + 1) return;
      stopZooTodoTutorialPageAudio();
      primeZooTodoTutorialNativeAudioFromGesture();

      if (nextPage === 2) {
        State.todoTutorialPage = 2;
        if (State.todoTutorialReviewPage) State.todoTutorialReviewPage = 2;
        refreshZooTodoTutorialPage(rootEl, { replay: true });
        return;
      }

      if (nextPage === 3) {
        State.todoTutorialPage = 3;
        State.todoTutorialReviewPage = 0;
        // Do not reset an already selected, partially learned verse.
        if (getTutorialProgress().step === TUTORIAL_STEPS.INTRO) {
          markTutorialStep(TUTORIAL_STEPS.CHOOSE_VERSE);
        }
        refreshZooTodoTutorialPage(rootEl, { replay: true });
      }
    };
  });

  rootEl.querySelectorAll("[data-tutorial-action]").forEach((btn) => {
    btn.onclick = async (e) => {
      e.stopPropagation();

      const action = btn.getAttribute("data-tutorial-action") || "";

      stopZooTodoTutorialPageAudio({ offerRetry: true });

      if (action === "learn-new-verse") {
        const selectedVerseId = getTutorialSelectedVerseId();

        if (selectedVerseId) {
          await startLearningNewVerse(selectedVerseId);
          return;
        }

        markTutorialStep(TUTORIAL_STEPS.CHOOSE_VERSE);
        go(Screen.NEW_VERSE_PICKER);
        return;
      }

      if (action === "pick-different-verse") {
        markTutorialStep(TUTORIAL_STEPS.CHOOSE_VERSE);
        go(Screen.NEW_VERSE_PICKER);
        return;
      }

      if (action === "practice-verse") {
        await startTutorialPracticeMode();
        return;
      }
    };
  });
}

function getKnownZooTodoVerseIds(progress) {
  if (!Array.isArray(VERSE_LIST)) return [];

  return VERSE_LIST
    .map((item) => item?.id || "")
    .filter(Boolean);
}

function getMostRecentLearnedAt(progress) {
  if (!progress?.verses || typeof progress.verses !== "object") return 0;

  let mostRecent = 0;

  for (const verseProgress of Object.values(progress.verses)) {
    if (!verseProgress?.learnCompleted) continue;

    // learnedAt is the new accurate field.
    // lastPracticedAt is a fallback for verses learned before learnedAt existed.
    const learnedAt = Number(verseProgress.learnedAt || verseProgress.lastPracticedAt || 0);

    if (learnedAt > mostRecent) {
      mostRecent = learnedAt;
    }
  }

  return mostRecent;
}

function hasAnyLearnedVerse(progress) {
  if (!progress?.verses || typeof progress.verses !== "object") return false;

  return Object.values(progress.verses).some((verseProgress) => {
    return !!verseProgress?.learnCompleted;
  });
}

const MAX_ZOO_TODOS = 6;
const MAX_SLEEPING_ZOO_TODOS = 3;
const MAX_HUNGRY_ZOO_TODOS = 3;

function getZooTodoLastPracticedAt(todo = {}) {
  const value = Number(todo.lastPracticedAt || 0);
  return Number.isFinite(value) ? value : 0;
}

function sortZooTodosOldestFirst(a, b) {
  return getZooTodoLastPracticedAt(a) - getZooTodoLastPracticedAt(b);
}

function isOfficialVerseId(verseId) {
  return !!verseId && !!getVerseListItemById(verseId);
}

function getVerseLearnedAtForTodo(verseProgress = {}) {
  const value = Number(verseProgress.learnedAt || verseProgress.lastPracticedAt || 0);
  return Number.isFinite(value) ? value : 0;
}

function getMostRecentLearnedOfficialVerseId(progress) {
  if (!progress?.verses || typeof progress.verses !== "object") return "";

  let bestVerseId = "";
  let bestLearnedAt = 0;

  for (const verseId of getKnownZooTodoVerseIds(progress)) {
    const verseProgress = progress.verses?.[verseId];
    if (!verseProgress?.learnCompleted) continue;

    const learnedAt = getVerseLearnedAtForTodo(verseProgress);

    if (learnedAt > bestLearnedAt) {
      bestLearnedAt = learnedAt;
      bestVerseId = verseId;
    }
  }

  return bestVerseId;
}

function getZooTodoMedalVerseId(progress) {
  if (
    VERSE_ID &&
    isOfficialVerseId(VERSE_ID) &&
    progress?.verses?.[VERSE_ID]?.learnCompleted
  ) {
    return VERSE_ID;
  }

  return getMostRecentLearnedOfficialVerseId(progress);
}

function getMedalTodoGameStars(game, verseProgress) {
  const gameProgress = verseProgress?.games?.[game?.id];
  return getGameStars(game?.id, gameProgress);
}

function getMedalTodoTimesPlayed(game, verseProgress) {
  const gameProgress = verseProgress?.games?.[game?.id];
  const value = Number(gameProgress?.timesPlayed || 0);

  return Number.isFinite(value) ? value : 0;
}

function getZooTodoGameTitle(game = {}) {
  return String(game.title || game.id || "Game").trim();
}

function getMedalSuggestionTodos(progress, verseId) {
  if (!verseId) return [];

  const verseProgress = progress?.verses?.[verseId];
  if (!verseProgress?.learnCompleted) return [];

  const verseRef = getZooTodoVerseRef(verseId);

  return getPracticeGames()
    .filter((game) => game && game.id && game.source === "external" && game.manifest)
    .map((game) => {
      const stars = getMedalTodoGameStars(game, verseProgress);
      const timesPlayed = getMedalTodoTimesPlayed(game, verseProgress);

      return {
        type: "earn_medal",
        verseId,
        gameId: game.id,
        image: game.iconImage || "",
        emoji: game.icon || "🏅",
        text: `Earn a medal in ${getZooTodoGameTitle(game)}`,
        subtext: verseRef,
        rowColor: game.cardColor || "#7f66c6",
        rowTextColor: game.cardTextColor || "#ffffff",
        medalStars: stars,
        timesPlayed,
        gameTitle: getZooTodoGameTitle(game)
      };
    })
    .filter((todo) => todo.medalStars < 3)
    .sort((a, b) => {
      if (a.medalStars !== b.medalStars) return a.medalStars - b.medalStars;
      if (a.timesPlayed !== b.timesPlayed) return a.timesPlayed - b.timesPlayed;
      return a.gameTitle.localeCompare(b.gameTitle);
    });
}

function generateZooTodos() {
  const progress = loadProgress();
  const todos = [];
  const sleepingTodos = [];
  const hungryTodos = [];

  const verseIds = getKnownZooTodoVerseIds(progress);

  for (const verseId of verseIds) {
    const verseProgress = progress?.verses?.[verseId] || {
      learnCompleted: false,
      games: {}
    };

    const status = getBibloPetStatus(verseProgress);

    if (status !== "hungry" && status !== "sleeping") continue;

    const petName = getBibloPetDisplayNameForVerseId(verseId);
    const petEmoji = getBibloPetEmojiForVerseId(verseId);
    const verseRef = getZooTodoVerseRef(verseId);

    const todo = {
      type: status === "sleeping" ? "wake_pet" : "feed_pet",
      verseId,
      petEmoji,
      lastPracticedAt: Number(verseProgress?.lastPracticedAt || 0),
      subtext: verseRef,
      text: status === "sleeping"
        ? `Wake up ${petName}`
        : `Feed ${petName}`
    };

    if (status === "sleeping") {
      sleepingTodos.push(todo);
    } else {
      hungryTodos.push(todo);
    }
  }

  sleepingTodos.sort(sortZooTodosOldestFirst);
  hungryTodos.sort(sortZooTodosOldestFirst);

  todos.push(...sleepingTodos.slice(0, MAX_SLEEPING_ZOO_TODOS));
  todos.push(...hungryTodos.slice(0, MAX_HUNGRY_ZOO_TODOS));

  if (todos.length < MAX_ZOO_TODOS) {
    const medalVerseId = getZooTodoMedalVerseId(progress);
    const medalTodos = getMedalSuggestionTodos(progress, medalVerseId);

    todos.push(...medalTodos.slice(0, MAX_ZOO_TODOS - todos.length));
  }

  if (todos.length > MAX_ZOO_TODOS) {
    todos.length = MAX_ZOO_TODOS;
  }

  if (!todos.length) {
    todos.push({
      type: "all_done",
      emoji: "✅",
      text: "All Done!",
      disabled: true
    });
  }

  return todos;
}

function getZooTodoActionText(type, petName) {
  if (type === "wake_pet") return `Wake up ${petName}`;
  if (type === "feed_pet") return `Feed ${petName}`;
  return "";
}

async function startZooMedalTodo(verseId, gameId) {
  if (!verseId || !gameId) return;

  const game = getPracticeGames().find((item) => item.id === gameId);
  if (!game || game.source !== "external" || !game.manifest) return;

  State.activeTodo = { type: "earn_medal", verseId, gameId };
  State.selectedVerseId = verseId;

  try {
    const url = new URL(window.location.href);
    url.searchParams.set("v", verseId);
    history.replaceState(null, "", url.toString());

    await loadVerse(verseId);
    HAS_VERSE_SELECTION = true;

    State.practiceIndex = Math.max(0, getPracticeGames().findIndex((item) => item.id === gameId));

    launchExternalGame(game.manifest);
  } catch (err) {
    console.error(err);
    State.activeTodo = null;

    showDialog({
      title: "Verse JSON not found",
      body: `Could not load ${DATA_DIR}${verseId}.json`,
      actions: [dlgBtn("OK", { onClick: closeDialog })]
    });
  }
}

async function startZooTodo(todoType, verseId) {
  if (todoType === "zookeeper_stats") {
    go(Screen.ZOOKEEPER_STATS);
    return;
  }

  if (todoType === "care_info") {
    State.todoInfoPage = "care";
    render();
    return;
  }

  if (todoType === "earn_medal") {
    const gameId = State.pendingZooTodoGameId || "";
    State.pendingZooTodoGameId = "";
    await startZooMedalTodo(verseId, gameId);
    return;
  }

  if (todoType !== "feed_pet" && todoType !== "wake_pet") return;
  if (!verseId) return;

  const petName = getBibloPetDisplayNameForVerseId(verseId);
  const petEmoji = getBibloPetEmojiForVerseId(verseId);

  State.activeTodo = {
    type: todoType,
    verseId,
    petName,
    petEmoji,
    text: getZooTodoActionText(todoType, petName)
  };

  State.selectedVerseId = verseId;

  try {
    const url = new URL(window.location.href);
    url.searchParams.set("v", verseId);
    history.replaceState(null, "", url.toString());

    await loadVerse(verseId);
    HAS_VERSE_SELECTION = true;

    go(Screen.PRACTICE_HUB);
  } catch (err) {
    console.error(err);

    State.activeTodo = null;

    showDialog({
      title: "Verse JSON not found",
      body: `Could not load ${DATA_DIR}${verseId}.json`,
      actions: [dlgBtn("OK", { onClick: closeDialog })]
    });
  }
}

function bindZooTodoCareInfo(rootEl) {
  const btn = rootEl?.querySelector?.("[data-todo-care-back]");
  if (!btn) return;

  btn.onclick = (e) => {
    e.stopPropagation();

    State.todoInfoPage = "";
    render();
  };
}

function bindZooTodoRows(rootEl) {
  rootEl.querySelectorAll("[data-todo-type]").forEach((btn) => {
    btn.onclick = async (e) => {
      e.stopPropagation();

      if (btn.disabled) return;

      const todoType = btn.getAttribute("data-todo-type") || "";
      const verseId = btn.getAttribute("data-verse-id") || "";
      const gameId = btn.getAttribute("data-game-id") || "";

      State.pendingZooTodoGameId = gameId;

      await startZooTodo(todoType, verseId);
    };
  });
}

function practiceHubHeaderHtml() {
  if (State.tutorialPracticeMode && isTutorialActive()) {
    return `<h2 id="practiceHubTitle">Practice Your Verse</h2>`;
  }

  const activeTodo = State.activeTodo;

  if (
    activeTodo &&
    activeTodo.verseId &&
    activeTodo.verseId === VERSE_ID &&
    (activeTodo.type === "feed_pet" || activeTodo.type === "wake_pet")
  ) {
    return `
      <div class="practice-todo-header">
        <div class="practice-todo-pet" aria-hidden="true">
          ${bibloPetVisualHtml(activeTodo.verseId, activeTodo.petEmoji || "🐾")}
        </div>

        <h2 id="practiceHubTitle">
          ${escapeHtml(activeTodo.text || getZooTodoActionText(activeTodo.type, activeTodo.petName || "BibloPet"))}
        </h2>
      </div>
    `;
  }

  return `<h2 id="practiceHubTitle">Practice</h2>`;
}

function getUnlearnedVerseListItems() {
  if (!Array.isArray(VERSE_LIST)) return [];

  return VERSE_LIST.filter((item) => {
    const verseId = item?.id || "";
    if (!verseId) return false;

    const verseProgress = getVerseProgress(verseId);
    return !verseProgress?.learnCompleted;
  });
}

const PICKER_REFERENCE_ABBREVIATIONS = Object.freeze([
  ["Leviticus", "Lev."],
  ["Deuteronomy", "Deut."],
  ["1 Samuel", "1 Sam."],
  ["2 Samuel", "2 Sam."],
  ["1 Chronicles", "1 Chron."],
  ["2 Chronicles", "2 Chron."],
  ["Ecclesiastes", "Ecc."],
  ["Lamentations", "Lam."],
  ["Zephaniah", "Zeph."],
  ["Zechariah", "Zech."],
  ["1 Corinthians", "1 Cor."],
  ["2 Corinthians", "2 Cor."],
  ["Galatians", "Gal."],
  ["Ephesians", "Eph."],
  ["Philippians", "Phil."],
  ["Colossians", "Col."],
  ["1 Thessalonians", "1 Thes."],
  ["2 Thessalonians", "2 Thes."],
  ["1 Timothy", "1 Tim."],
  ["2 Timothy", "2 Tim."],
  ["Revelation", "Rev."]
]);

function getPickerDisplayReference(
  reference,
  { abbreviated = false } = {}
) {
  const fullReference =
    String(reference || "").trim();

  if (!abbreviated || !fullReference) {
    return fullReference;
  }

  for (const [bookName, shortName] of PICKER_REFERENCE_ABBREVIATIONS) {
    if (fullReference.startsWith(`${bookName} `)) {
      return `${shortName}${fullReference.slice(bookName.length)}`;
    }
  }

  return fullReference;
}

function fitPickerReferenceElement(element) {
  if (!element) return;

  const fullReference =
    String(
      element.getAttribute("data-picker-reference") ||
      ""
    ).trim();

  if (!fullReference) return;

  const abbreviatedReference =
    getPickerDisplayReference(
      fullReference,
      { abbreviated: true }
    );

  element.textContent = fullReference;
  element.classList.remove("is-abbreviated");
  element.classList.add("is-single-line");

  if (element.scrollWidth <= element.clientWidth + 1) {
    return;
  }

  if (abbreviatedReference !== fullReference) {
    element.textContent = abbreviatedReference;
    element.classList.add("is-abbreviated");

    if (element.scrollWidth <= element.clientWidth + 1) {
      return;
    }
  }

  element.classList.remove("is-single-line");
}

function fitPickerReferences(rootEl) {
  rootEl
    ?.querySelectorAll?.("[data-picker-reference]")
    .forEach(fitPickerReferenceElement);
}

function schedulePickerReferenceFitting(rootEl) {
  const fit = () => {
    if (!rootEl?.isConnected) return;
    fitPickerReferences(rootEl);
  };

  requestAnimationFrame(fit);

  const fontsReady = document.fonts?.ready;
  if (fontsReady?.then) {
    fontsReady.then(fit).catch(() => {});
  }
}

window.addEventListener("resize", () => {
  requestAnimationFrame(() => {
    fitPickerReferences(document);
  });
});

/* Shared New Verse audio preview. The picker never changes the selected verse. */
// One transient picker modal; var is deliberately initialized before any early
// generic dialog can invoke its hoisted cleanup function.
var newVersePickerInfo = null;
let newVersePickerChoosing = false;
let newVersePreviewAudio = null;
let newVersePreviewVerseId = "";
let newVersePreviewToken = 0;

function setNewVersePickerPreviewNotice(message) {
  if (!newVersePickerInfo) return;
  newVersePickerInfo.notice = message;
  const status = newVersePickerInfo.content?.querySelector?.("[data-picker-audio-status]");
  if (status) status.textContent = message;
  if (newVersePickerInfo.view === "read") scheduleNewVerseReadingFit(newVersePickerInfo);
}

function updateNewVersePickerAudioButtons(root = document) {
  root.querySelectorAll("[data-new-verse-preview-id]").forEach((button) => {
    const playing = !!newVersePreviewAudio &&
      newVersePreviewVerseId === button.dataset.newVersePreviewId;
    const reference = button.dataset.versePreviewRef || "this verse";
    button.classList.toggle("is-playing", playing);
    button.setAttribute("aria-pressed", String(playing));
    const label = button.querySelector?.("[data-picker-audio-label]");
    if (label) label.textContent = playing ? "Stop" : "Listen to the Verse";
    button.setAttribute(
      "aria-label",
      `${playing ? "Stop listening to" : "Listen to"} ${reference}`
    );
  });
}

function stopNewVersePickerPreviewAudio() {
  ++newVersePreviewToken;
  const audio = newVersePreviewAudio;
  newVersePreviewAudio = null;
  newVersePreviewVerseId = "";
  if (audio?.native === true) {
    // The picker owns this one native narration only. Never cancel another
    // Learn/Detail/Flashcards request when no picker preview is active.
    window.BibloZooNativeLearnListen?.stop?.();
  } else if (audio) {
    try {
      audio.pause();
      audio.currentTime = 0;
    } catch (err) { }
  }
  updateNewVersePickerAudioButtons();
}

// Other informational previews do not warrant a Welcome Back modal.
// Cancel them quietly so stale narration cannot follow the child home.
document.addEventListener("visibilitychange", () => {
  if (!document.hidden) return;
  stopDailyQuestionPreviewAudio();
  if (State.screen === Screen.NEW_VERSE_PICKER) stopNewVersePickerPreviewAudio();
  if (State.screen === Screen.PET_UNLOCK) stopPetUnlockPackageSound();
});
window.addEventListener("pagehide", () => {
  stopDailyQuestionPreviewAudio();
  if (State.screen === Screen.NEW_VERSE_PICKER) stopNewVersePickerPreviewAudio();
});

function toggleNewVersePickerPreviewAudio(verseId) {
  if (!verseId || State.screen !== Screen.NEW_VERSE_PICKER ||
      document.hidden || newVersePickerInfo?.item.id !== verseId) return;
  const session = newVersePickerInfo;

  const wasPlaying = !!newVersePreviewAudio &&
    newVersePreviewVerseId === verseId;
  stopNewVersePickerPreviewAudio();
  setNewVersePickerPreviewNotice("");
  if (wasPlaying) return;

  if (muted) {
    setNewVersePickerPreviewNotice("Sound is off. Turn on sound to hear this verse.");
    return;
  }

  // N7i: "Choose a New Verse" is a FULL-VERSE preview (no reference
  // prelude). The Audio Test iOS bundle forbids HTML/Web Audio, so reuse
  // the already accepted N5b.2 AVAudioPlayer/Swift narration bridge.
  // Start must be invoked synchronously inside this actual speaker tap.
  // A missing/denied native bridge FAILS CLOSED, never via new Audio().
  if (window.BibloZooNativeOnlyOutput?.enabled === true) {
    const listen = window.BibloZooNativeLearnListen;
    if (!listen?.isAvailable?.()) {
      setNewVersePickerPreviewNotice("This verse couldn't play right now. You can still choose it.");
      return;
    }
    const preview = { native: true };
    const token = ++newVersePreviewToken;
    newVersePreviewAudio = preview;
    newVersePreviewVerseId = verseId;
    const isCurrent = () =>
      token === newVersePreviewToken &&
      newVersePreviewAudio === preview &&
      newVersePreviewVerseId === verseId &&
      newVersePickerInfo === session &&
      State.screen === Screen.NEW_VERSE_PICKER &&
      !muted && !document.hidden;
    const finish = () => {
      if (isCurrent()) stopNewVersePickerPreviewAudio();
    };
    const failed = () => {
      if (!isCurrent()) return;
      stopNewVersePickerPreviewAudio();
      setNewVersePickerPreviewNotice("This verse couldn't play right now. You can still choose it.");
    };
    updateNewVersePickerAudioButtons();
    try {
      const request = listen.startFromGesture({
        verseId,
        stage: "verse",
        onEvent: (event) => {
          if (!isCurrent()) return;
          if (event.kind === "completed" && event.stage === "verse") finish();
          else if (event.kind === "interrupted") finish();
          else if (event.kind === "failed") failed();
        }
      });
      Promise.resolve(request).then(result => {
        if (isCurrent() && result?.ready !== true && result?.reason !== "stale")
          failed();
      }).catch(failed);
    } catch (_) {
      failed();
    }
    return;
  }

  // Original browser/PWA/Android picker preview, unchanged below.
  const audio = new Audio(`${AUDIO_DIR}${encodeURIComponent(verseId)}.mp3`);
  const token = ++newVersePreviewToken;
  audio.preload = "auto";
  audio.muted = muted;
  newVersePreviewAudio = audio;
  newVersePreviewVerseId = verseId;

  const isCurrent = () =>
    token === newVersePreviewToken && newVersePreviewAudio === audio &&
    newVersePickerInfo === session && State.screen === Screen.NEW_VERSE_PICKER &&
    !muted && !document.hidden;
  const finish = () => {
    if (isCurrent()) stopNewVersePickerPreviewAudio();
  };
  const failed = () => {
    if (!isCurrent()) return;
    stopNewVersePickerPreviewAudio();
    setNewVersePickerPreviewNotice("This verse couldn't play right now. You can still choose it.");
  };

  audio.addEventListener("ended", finish, { once: true });
  audio.addEventListener("error", failed, { once: true });
  updateNewVersePickerAudioButtons();

  try {
    Promise.resolve(audio.play()).catch(failed);
  } catch (err) {
    failed();
  }
}

// A single pair of listeners serves every picker visit (no per-tile leaks).
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stopNewVersePickerPreviewAudio();
});
window.addEventListener("pagehide", stopNewVersePickerPreviewAudio);

function newVersePickerCardHtml(
  item,
  {
    changeVerseMode = false
  } = {}
) {
  const verseId = item?.id || "";
  const ref = item?.ref || verseId;
  const petEmoji = getBibloPetEmojiForVerseId(verseId);
  const learned =
    !!getVerseProgress(verseId)?.learnCompleted;
  const length = window.BibloZooVersePickerMetadata?.getVerseLength(item?.verseText);

  return `
    <div class="new-verse-card-shell">
      <button
        class="new-verse-card no-zoom"
        type="button"
        data-new-verse-id="${escapeHtml(verseId)}"
        aria-haspopup="dialog"
        aria-label="About ${escapeHtml(ref)}${learned ? ", learned" : ""}${length?.tier ? ", " + length.wordCount + " words, length " + length.tier + " of 3" : ""}"
      >
      ${
        changeVerseMode && learned
          ? `
            <div
              class="new-verse-card-learned"
              aria-hidden="true"
            >
              ✅
            </div>
          `
          : ""
      }

      <div class="new-verse-card-pet" aria-hidden="true">
        ${bibloPetVisualHtml(verseId, petEmoji)}
      </div>

      <div
        class="new-verse-card-ref"
        data-picker-reference="${escapeHtml(ref)}"
      >
        ${escapeHtml(ref)}
      </div>
      ${length?.tier ? `<span class="new-verse-info-icon" aria-hidden="true" style="background:${escapeHtml(length.color)}"></span>` : ""}
      </button>
    </div>
  `;
}

// VP03: the same shared overlay switches between Info and Reading.
// No selection or progress mutation until the explicit Choose action.
function isFirstLearnPickerRoundTrip(from, to) {
  return State.learnInstructionKey === "listen" &&
    ((from === Screen.NEW_VERSE_PICKER && to === Screen.LEARN_INSTRUCTION &&
      State.learnInstructionReturnScreen === Screen.NEW_VERSE_PICKER) ||
     (from === Screen.LEARN_INSTRUCTION && to === Screen.NEW_VERSE_PICKER));
}

function newVersePickerRouteSnapshot() {
  const changeVerseMode = new URLSearchParams(window.location.search).get("changeVerse") === "1";
  const mission = getDailyNewPetMissionContext();
  const missionPicker = mission?.source === "daily_new_pet" && mission.awaitingVerse === true;
  const profileId = getProfileApi()?.getActiveProfileId?.() || "";
  const tutorial = !!isTutorialActive();
  const onboardingPicker = tutorial && !changeVerseMode && !missionPicker;
  const starterPicker = onboardingPicker &&
    Array.isArray(window.BibloZooVersePickerMetadata?.STARTER_VERSE_IDS) &&
    State.tutorialPickerLibraryProfileId !== profileId;
  const missionKey = missionPicker ? JSON.stringify([
    mission.profileId, mission.planId, mission.planDay, mission.taskId, mission.previewScope
  ]) : "";
  const discoveryKey = !changeVerseMode && !onboardingPicker
    ? JSON.stringify([profileId, missionKey]) : null;
  const discoveryLibrary = discoveryKey !== null &&
    State.suggestedPickerLibraryKey === discoveryKey;
  const topicView = discoveryKey !== null && State.versePickerTopicView?.key === discoveryKey
    ? State.versePickerTopicView : null;
  const topicPage = topicView?.page === "topics";
  const topicId = topicView?.page === "results" ? topicView.id : "";
  const suggestedPicker = discoveryKey !== null && !discoveryLibrary && !topicPage && !topicId;
  return {
    changeVerseMode, missionPicker, profileId, tutorial, onboardingPicker, starterPicker,
    missionKey, discoveryKey, discoveryLibrary, suggestedPicker, topicPage, topicId
  };
}

// The catalog is already filtered by loadVerseList's explicit published flag.
// VP05: Fisher-Yates bag, consumed without replacement; no persisted state.
function shuffledSuggestedVerseIds(ids, random = Math.random) {
  const bag = ids.slice();
  for (let i = bag.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [bag[i], bag[j]] = [bag[j], bag[i]];
  }
  return bag;
}

function drawSuggestedVerseBatch(session, random = Math.random) {
  const batch = [];
  const count = Math.min(4, session.ids.length);
  while (batch.length < count) {
    if (!session.bag.length) session.bag = shuffledSuggestedVerseIds(session.ids, random);
    // At rollover, defer IDs already in this group, rather than dropping them.
    const index = session.bag.findIndex(id => !batch.includes(id));
    if (index < 0) break; // defensive; unique pool guarantees a candidate
    batch.push(session.bag.splice(index, 1)[0]);
  }
  session.batch = batch;
  return batch;
}

function getSuggestedVerseSession(route, eligible, random = Math.random) {
  const ids = [...new Set(eligible.map(item => item.id).filter(Boolean))];
  const poolKey = JSON.stringify(ids);
  let session = State.suggestedPickerSession;
  if (!session || session.routeKey !== route.discoveryKey || session.poolKey !== poolKey) {
    session = {routeKey:route.discoveryKey, poolKey, ids, bag:[], batch:[]};
    drawSuggestedVerseBatch(session, random);
    State.suggestedPickerSession = session;
  }
  return session;
}

function getNewVersePickerItems(route) {
  const eligible = route.changeVerseMode
    ? (Array.isArray(VERSE_LIST) ? VERSE_LIST : [])
    : getUnlearnedVerseListItems();
  if (route.topicPage) return [];
  if (route.topicId) return eligible.filter(item => item.topics?.includes(route.topicId));
  if (route.suggestedPicker) {
    const session = getSuggestedVerseSession(route, eligible);
    const byId = new Map(eligible.map(item => [item.id, item]));
    return session.batch.map(id => byId.get(id)).filter(Boolean);
  }
  if (!route.starterPicker) return eligible;
  const byId = new Map(eligible.map(item => [item.id, item]));
  return [...new Set(window.BibloZooVersePickerMetadata.STARTER_VERSE_IDS)]
    .map(id => byId.get(id)).filter(Boolean);
}

function switchTutorialVersePickerView(showLibrary, rootEl, route) {
  if (!rootEl?.isConnected || !route?.onboardingPicker ||
      State.screen !== Screen.NEW_VERSE_PICKER || State.isSliding || document.hidden ||
      newVersePickerInfo || newVersePickerChoosing ||
      JSON.stringify(newVersePickerRouteSnapshot()) !== JSON.stringify(route) ||
      showLibrary !== route.starterPicker) return false;
  State.tutorialPickerLibraryProfileId = showLibrary ? route.profileId : null;
  render();
  // Unlike Info/Reading, this is a new list. Start at its top, not the old
  // list's scroll offset, and restore keyboard/assistive focus to its Back.
  const scroll = app.querySelector(".new-verse-picker-screen .practice-scroll-wrap");
  if (scroll) scroll.scrollTop = 0;
  app.querySelector(".new-verse-picker-screen [data-home-pill]")?.focus({ preventScroll: true });
  return true;
}

function switchSuggestedVersePickerView(showLibrary, rootEl, route) {
  if (!rootEl?.isConnected || route?.discoveryKey == null ||
      State.screen !== Screen.NEW_VERSE_PICKER || State.isSliding || document.hidden ||
      newVersePickerInfo || newVersePickerChoosing ||
      JSON.stringify(newVersePickerRouteSnapshot()) !== JSON.stringify(route) ||
      showLibrary !== route.suggestedPicker) return false;
  State.suggestedPickerLibraryKey = showLibrary ? route.discoveryKey : null;
  State.versePickerTopicView = null;
  State.suggestedPickerSession = null; // departure resets the bag
  render();
  const scroll = app.querySelector(".new-verse-picker-screen .practice-scroll-wrap");
  if (scroll) scroll.scrollTop = 0;
  app.querySelector(".new-verse-picker-screen [data-home-pill]")?.focus({preventScroll:true});
  return true;
}

function showFourMoreSuggestedVerses(rootEl, route) {
  if (!rootEl?.isConnected || !route?.suggestedPicker ||
      State.screen !== Screen.NEW_VERSE_PICKER || State.isSliding || document.hidden ||
      newVersePickerInfo || newVersePickerChoosing ||
      JSON.stringify(newVersePickerRouteSnapshot()) !== JSON.stringify(route)) return false;
  const session = getSuggestedVerseSession(route, getUnlearnedVerseListItems());
  if (session.ids.length <= 4) return false;
  drawSuggestedVerseBatch(session);
  render();
  // Keep keyboard/VoiceOver focus on the replacement refresh control.
  app.querySelector(".new-verse-picker-screen [data-picker-show-more]")?.focus({preventScroll:true});
  return true;
}

// Display-only names: retain the approved stable taxonomy IDs and tags.
function versePickerTopics() {
  const names = {forgiveness_salvation:"Salvation", wise_choices:"Wisdom",
    gods_word_promises:"God's Promises"};
  const symbols = {who_god_is:"👑", gods_creation:"🌍", jesus:"✝️",
    forgiveness_salvation:"❤️", faith_trust:"⚓", courage_comfort:"🛡️",
    love_kindness:"🤝", wise_choices:"💡", prayer_praise:"🙏",
    gods_word_promises:"📖", holy_spirit:"🕊️", gods_kingdom:"🏰"};
  return (window.BibloZooVersePickerMetadata?.TOPICS || []).map(topic => ({
    id:topic.id, label:names[topic.id] || topic.label, symbol:symbols[topic.id] || "📖",
    image:IMG_DIR + "verse_picker_topics/" + topic.id + ".png"
  }));
}

function versePickerLengthLegendHtml() {
  const colors = window.BibloZooVersePickerMetadata?.TIER_COLORS;
  if (!colors) return "";
  return '<div class="vp06-length-key" role="group" aria-label="Verse length">' +
    ["Short","Medium","Long"].map((label,i) =>
      '<span><i aria-hidden="true" style="background:' + escapeHtml(colors[i+1]) + '"></i>' +
      label + '</span>').join("") + '</div>';
}

function versePickerTopicCardsHtml() {
  const eligible = getUnlearnedVerseListItems();
  return '<div class="new-verse-grid vp06-topic-grid">' + versePickerTopics().map(topic => {
    const available = eligible.some(item => item.topics?.includes(topic.id));
    return '<button type="button" class="new-verse-card vp06-topic-card no-zoom" data-picker-topic="' +
      escapeHtml(topic.id) + '" ' + (available ? "" : 'disabled aria-label="' +
      escapeHtml(topic.label + ", no unlearned verses") + '"') + '>' +
      '<span class="vp06-topic-art" aria-hidden="true"><img src="' + escapeHtml(topic.image) +
      '" alt="" onerror="this.hidden=true"><span>' + escapeHtml(topic.symbol) + '</span></span>' +
      '<span class="vp06-topic-label">' + escapeHtml(topic.label) + '</span></button>';
  }).join("") + '</div>';
}

function switchVersePickerTopicView(destination, rootEl, route) {
  if (!rootEl?.isConnected || route?.discoveryKey == null ||
      State.screen !== Screen.NEW_VERSE_PICKER || State.isSliding || document.hidden ||
      newVersePickerInfo || newVersePickerChoosing ||
      JSON.stringify(newVersePickerRouteSnapshot()) !== JSON.stringify(route)) return false;
  if (destination === null) {
    if (!route.topicPage) return false;
    State.versePickerTopicView = null;
  } else if (destination === "topics") {
    if (route.topicPage) return false;
    State.versePickerTopicView = {key:route.discoveryKey,page:"topics"};
  } else {
    if (!route.topicPage || !versePickerTopics().some(topic => topic.id === destination) ||
        !getUnlearnedVerseListItems().some(item => item.topics?.includes(destination))) return false;
    State.versePickerTopicView = {key:route.discoveryKey,page:"results",id:destination};
  }
  State.suggestedPickerSession = null;
  render();
  const scroll = app.querySelector(".new-verse-picker-screen .practice-scroll-wrap");
  if (scroll) scroll.scrollTop = 0;
  app.querySelector(".new-verse-picker-screen [data-home-pill]")?.focus({preventScroll:true});
  return true;
}

function newVersePickerInfoIsCurrent(session) {
  if (!session || newVersePickerInfo !== session ||
      State.screen !== Screen.NEW_VERSE_PICKER || State.isSliding || document.hidden ||
      !session.trigger?.isConnected ||
      JSON.stringify(newVersePickerRouteSnapshot()) !== JSON.stringify(session.route)) return false;
  const eligible = getNewVersePickerItems(session.route);
  if (session.route.suggestedPicker && session.suggestionSession !== State.suggestedPickerSession) return false;
  return Array.isArray(eligible) && eligible.some(item => item.id === session.item.id);
}

function releaseNewVersePickerInfo() {
  const session = newVersePickerInfo;
  if (!session) return;
  newVersePickerInfo = null;
  stopNewVersePickerPreviewAudio();
  session.content.remove();
  session.dialog.style.removeProperty("--vp03-reading-height");
  overlay.classList.remove("vp03-picker-overlay", "vp03-reading");
  app.inert = session.appWasInert;
  navBar.inert = session.navWasInert;
  if (!session.committing && session.trigger?.isConnected) {
    session.trigger.focus({ preventScroll: true });
  }
}

function fitNewVerseReadingText() {
  const session = newVersePickerInfo;
  if (!session || session.view !== "read") return;
  const area = session.content.querySelector(".vp03-reading-area");
  const text = session.content.querySelector(".vp03-reading-text");
  if (!area || !text) return;
  const dialog = session.dialog;
  // Start at the measured Info height on every fit, including after fonts,
  // notice changes or viewport resize. CSS caps it to the safe viewport.
  if (session.infoHeight > 0) dialog.style.setProperty("--vp03-reading-height", session.infoHeight + "px");
  if (area.clientHeight <= 0 || area.clientWidth <= 0) return;
  // Use the existing Baloo font and measured DOM height. Respect user root
  // font enlargement; never shrink below the preferred readable minimum.
  const rem = parseFloat(window.getComputedStyle(document.documentElement).fontSize) || 16;
  let low = Math.ceil(rem * 1.25), high = Math.max(low, Math.floor(rem * 2.25));
  // Only expand if the full verse cannot fit at the readable minimum.
  // Grow by the actual shortfall rather than automatically filling the screen.
  text.style.fontSize = low + "px";
  const shortfall = Math.max(0, text.scrollHeight - area.clientHeight);
  if (shortfall > 0 && dialog.offsetHeight > 0) {
    dialog.style.setProperty("--vp03-reading-height", Math.ceil(dialog.offsetHeight + shortfall) + "px");
  }
  let best = low;
  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    text.style.fontSize = mid + "px";
    if (text.scrollHeight <= area.clientHeight && text.scrollWidth <= area.clientWidth) {
      best = mid;
      low = mid + 1;
    } else high = mid - 1;
  }
  text.style.fontSize = best + "px";
  // The area scrolls only when even the minimum cannot fit. Auto margins
  // center short text and collapse to zero when the full verse is taller.
}

function scheduleNewVerseReadingFit(session) {
  const fit = () => {
    if (newVersePickerInfo === session && session.view === "read") fitNewVerseReadingText();
  };
  requestAnimationFrame(fit);
  document.fonts?.ready?.then(fit).catch(() => {});
}

function newVersePickerLengthHtml(item) {
  const length = window.BibloZooVersePickerMetadata?.getVerseLength(item.verseText);
  if (!length?.tier) return "";
  const inactive = window.BibloZooVersePickerMetadata.INACTIVE_BAR_COLOR;
  const bars = [1, 2, 3].map(n => '<span style="background:' +
    (n <= length.tier ? length.color : inactive) + '"></span>').join("");
  return '<div class="vp03-length" role="img" aria-label="' + length.wordCount +
    ' words, length ' + length.tier + ' of 3"><span class="vp03-bars" aria-hidden="true">' +
    bars + '</span><span aria-hidden="true">' + length.wordCount + ' words</span></div>';
}

function renderNewVersePickerInfo(session, focusTarget = "back") {
  if (newVersePickerInfo !== session) return;
  const item = session.item;
  const reading = session.view === "read";
  overlay.classList.toggle("vp03-reading", reading);
  if (!reading) session.dialog.style.removeProperty("--vp03-reading-height");
  else if (session.infoHeight > 0) session.dialog.style.setProperty("--vp03-reading-height", session.infoHeight + "px");
  // All actions reserve the same intrinsic width, including while playing.
  // The sizer is invisible and excluded from accessibility and focus.
  const actionSizer = '<span class="vp03-action-sizer" aria-hidden="true">Listen to the Verse</span>';
  const listen = '<button type="button" class="dlg-btn vp03-listen no-zoom" data-new-verse-preview-id="' +
    escapeHtml(item.id) + '" data-verse-preview-ref="' + escapeHtml(item.ref) +
    '" aria-pressed="false"><span class="vp03-action-label" data-picker-audio-label>Listen to the Verse</span>' + actionSizer + '</button>' +
    '<div class="vp03-audio-status" role="status" data-picker-audio-status>' +
    escapeHtml(session.notice) + '</div>';
  const back = '<button class="vp03-corner vp03-back no-zoom" type="button" data-picker-back aria-label="' +
    (reading ? "Back to verse info" : "Back to verse picker") + '">◀</button>';
  session.content.innerHTML = back + (reading
    ? '<div class="vp03-reading-main">' +
      '<div class="vp03-reading-area" tabindex="0" aria-label="Scripture"><div class="vp03-reading-text">' +
      escapeHtml(item.verseText) + '</div></div>' +
      listen + '</div>'
    : '<div class="vp03-info-main"><div class="vp03-pet new-verse-card-pet" aria-hidden="true">' +
      bibloPetVisualHtml(item.id, getBibloPetEmojiForVerseId(item.id)) + '</div>' +
      listen + '<div class="vp03-summary"><h4>What’s this verse about?</h4><div>' +
      escapeHtml(item.summary || "Read or listen to learn about this verse.") + '</div></div>' +
      newVersePickerLengthHtml(item) +
      '<button type="button" class="dlg-btn secondary vp03-read no-zoom" data-picker-read><span class="vp03-action-label">View Full Verse</span>' + actionSizer + '</button></div>' +
      '<button type="button" class="dlg-btn vp03-choose no-zoom" data-picker-choose><span class="vp03-action-label">Choose This Verse</span>' + actionSizer + '</button>');
  const bind = (selector, action) => {
    const button = session.content.querySelector(selector);
    if (button) button.onclick = event => {
      event.stopPropagation();
      if (newVersePickerInfo !== session) return;
      action();
    };
  };
  bind("[data-picker-back]", () => {
    if (session.view !== "read") {
      closeDialog();
      return;
    }
    session.view = "info";
    renderNewVersePickerInfo(session, "read");
  });
  bind("[data-picker-read]", () => {
    // Measure before replacing Info content; offsetHeight is in CSS pixels.
    session.infoHeight = session.dialog.offsetHeight;
    session.view = "read";
    renderNewVersePickerInfo(session, "back");
  });
  bind("[data-new-verse-preview-id]", () => {
    if (newVersePickerInfoIsCurrent(session)) toggleNewVersePickerPreviewAudio(item.id);
    else closeDialog();
  });
  bind("[data-picker-choose]", () => { void chooseNewVersePickerInfo(session); });
  updateNewVersePickerAudioButtons(session.content);
  session.content.querySelector("[data-picker-" + focusTarget + "]")?.focus({ preventScroll: true });
  if (reading) scheduleNewVerseReadingFit(session);
}

function openNewVersePickerInfo(item, trigger) {
  if (newVersePickerInfo || newVersePickerChoosing || State.screen !== Screen.NEW_VERSE_PICKER ||
      State.isSliding || document.hidden || !item?.id || !trigger?.isConnected) return;
  const route = newVersePickerRouteSnapshot();
  const eligible = getNewVersePickerItems(route);
  if (!Array.isArray(eligible) || !eligible.some(verse => verse.id === item.id)) return;
  showDialog({ title: item.ref || item.id });
  const content = document.createElement("div");
  content.className = "vp03-picker-content";
  const dialog = overlay.querySelector(".dialog");
  dialog.appendChild(content);
  const session = { item, trigger, route, content, dialog, infoHeight: 0, view: "info", notice: "", committing: false,
    suggestionSession: route.suggestedPicker ? State.suggestedPickerSession : null,
    appWasInert: app.inert, navWasInert: navBar.inert };
  newVersePickerInfo = session;
  overlay.classList.add("vp03-picker-overlay");
  app.inert = true;
  navBar.inert = true;
  renderNewVersePickerInfo(session);
}

async function chooseNewVersePickerInfo(session) {
  if (newVersePickerChoosing || session?.view !== "info") return;
  if (!newVersePickerInfoIsCurrent(session)) {
    if (newVersePickerInfo === session) closeDialog();
    return;
  }
  newVersePickerChoosing = true;
  session.committing = true;
  const verseId = session.item.id;
  closeDialog(); // releases only the picker preview before Learn/mission owns audio
  try {
    if (session.route.changeVerseMode) {
      await selectVerseAndReturnHome(verseId);
    } else if (session.route.missionPicker) {
      const started = await selectDailyNewPetMissionVerse(verseId);
      if (!started) showDialog({
        title: "Verse Unavailable",
        body: "That verse could not be saved to this mission. Return to the mission and try again.",
        actions: [dlgBtn("OK", { onClick: closeDialog })]
      });
    } else {
      await startLearningNewVerse(verseId);
    }
  } finally {
    newVersePickerChoosing = false;
    if (State.screen === Screen.NEW_VERSE_PICKER && session.trigger?.isConnected &&
        !overlay.classList.contains("show")) session.trigger.focus({ preventScroll: true });
  }
}

document.addEventListener("keydown", event => {
  const session = newVersePickerInfo;
  if (!session) return;
  if (event.key === "Escape") {
    event.preventDefault();
    event.stopPropagation();
    if (session.view === "read") {
      session.view = "info";
      renderNewVersePickerInfo(session, "read");
    } else closeDialog();
  } else if (event.key === "Tab") {
    const focusable = Array.from(session.content.querySelectorAll("button, [tabindex='0']"));
    if (!focusable.length) return;
    const index = focusable.indexOf(document.activeElement);
    if (index < 0 || (event.shiftKey && index === 0) ||
        (!event.shiftKey && index === focusable.length - 1)) {
      event.preventDefault();
      focusable[event.shiftKey ? focusable.length - 1 : 0].focus();
    }
  }
});
window.addEventListener("resize", () => {
  if (newVersePickerInfo?.view === "read") scheduleNewVerseReadingFit(newVersePickerInfo);
});
window.visualViewport?.addEventListener("resize", () => {
  if (newVersePickerInfo?.view === "read") scheduleNewVerseReadingFit(newVersePickerInfo);
});

async function selectVerseAndReturnHome(verseId) {
  if (!verseId) return;

  State.activeTodo = null;
  State.selectedVerseId = verseId;

  try {
    const url = new URL(window.location.href);
    url.searchParams.set("v", verseId);
    url.searchParams.delete("changeVerse");
    url.searchParams.delete("screen");
    history.replaceState(null, "", url.toString());

    await loadVerse(verseId);
    HAS_VERSE_SELECTION = true;
    State.titleOptionIndex = 0;

    resetLearn(false);
    go(Screen.TITLE);
  } catch (err) {
    console.error(err);

    showDialog({
      title: "Verse JSON not found",
      body: `Could not load ${DATA_DIR}${verseId}.json`,
      actions: [dlgBtn("OK", { onClick: closeDialog })]
    });
  }
}

async function startLearningNewVerse(
  verseId,
  {
    resumeAtFinalAction = false
  } = {}
) {
  if (!verseId) return false;

  if (isTutorialActive()) {
    State.todoTutorialPage = 3;
    State.todoTutorialJustFinishedLearn = false;
    markTutorialVerseSelected(verseId);
  }

  // Preserve only an explicitly selected Zoo To-Do learning task.
  // Other learning flows must not inherit extra-task credit.
  const fromZooTodo = State.activeTodo?.type === "learn_new_verse" &&
    !isTutorialActive();
  State.activeTodo = fromZooTodo
    ? { type: "learn_new_verse", verseId }
    : null;
  State.selectedVerseId = verseId;
  State.learnLevel = "not_at_all";
  State.learnStartScreen = Screen.LISTEN;

  try {
    const url = new URL(window.location.href);
    url.searchParams.set("v", verseId);
    history.replaceState(null, "", url.toString());

    await loadVerse(verseId);
    HAS_VERSE_SELECTION = true;

    resetLearn(false);
    if (resumeAtFinalAction) {
      State.hasLearnedVerse = true;
      State.finalRecallDone = true;
      State.finalRecallRevealed = true;
      go(Screen.FINAL_RECALL);
    } else {
      startLearnInstruction("listen");
    }
    return true;
  } catch (err) {
    console.error(err);

    showDialog({
      title: "Verse JSON not found",
      body: `Could not load ${DATA_DIR}${verseId}.json`,
      actions: [dlgBtn("OK", { onClick: closeDialog })]
    });
    return false;
  }
}

function screenMyVerses(idx) {
  const wrap = document.createElement("div");
  wrap.className = "title-screen practice-screen my-verses-screen";

  const currentVerseId = String(VERSE_ID || "").trim();
  const currentVerseRef =
    HAS_VERSE_SELECTION && VERSE_REF
      ? VERSE_REF
      : "Choose a verse";
  const currentVerseProgress =
    currentVerseId
      ? getVerseProgress(currentVerseId)
      : null;
  const currentPetUnlocked =
    currentVerseId
      ? isBibloPetUnlocked(currentVerseProgress)
      : false;
  const currentPetStatus =
    currentVerseId
      ? getBibloPetStatus(currentVerseProgress)
      : "locked";
  const currentPetEmoji =
    currentVerseId
      ? getBibloPetEmojiForVerseId(currentVerseId)
      : "🐾";
  const currentPetAnimationClass =
    currentPetUnlocked
      ? getBibloPetAnimationClass(
          currentVerseId,
          currentVerseProgress
        )
      : "";

  const learnedItems =
    Array.isArray(VERSE_LIST)
      ? VERSE_LIST.filter((item) => {
          const verseId = item?.id || "";
          return (
            verseId &&
            !!getVerseProgress(verseId)?.learnCompleted
          );
        })
      : [];

  function learnedCardHtml(item) {
    const verseId = item?.id || "";
    const ref = item?.ref || verseId;
    const verseProgress =
      getVerseProgress(verseId);
    const unlocked =
      isBibloPetUnlocked(verseProgress);
    const status =
      getBibloPetStatus(verseProgress);
    const isCurrent =
      verseId === currentVerseId;
    const petEmoji =
      getBibloPetEmojiForVerseId(verseId);
    const feetFromBottom =
      getBibloPetFeetFromBottomForVerseId(
        verseId
      );

    const memoryBadge = getMemoryBadge(verseProgress.flashcards?.bestMemoryLevel);

    const statusLabel =
      !unlocked
        ? "Play to Unlock"
        : status === "sleeping"
          ? "Sleeping"
          : status === "hungry"
            ? "Hungry"
            : "Happy";

    const statusVisual =
      unlocked
        ? bibloPetStatusImageHtml(
            status,
            "pet-status-img my-verses-status-icon"
          )
        : lockIconHtml(
            "my-verses-status-icon my-verses-status-lock-icon"
          );

    return `
      <button
        class="new-verse-card my-verses-learned-card no-zoom${isCurrent ? " is-current" : ""}${unlocked ? "" : " is-pending-unlock"}${memoryBadge ? " has-memory-badge" : ""}"
        type="button"
        data-my-verse-id="${escapeHtml(verseId)}"
        ${isCurrent ? 'aria-current="true"' : ""}
        aria-label="Select ${escapeHtml(ref)}, ${escapeHtml(statusLabel)}${memoryBadge ? `, Best Memory Badge: ${memoryBadge.label}` : ""}"
      >
        ${memoryBadge ? `<img class="my-verses-memory-badge" src="${memoryBadge.smallImage}"
          alt="" title="Best Memory Badge: ${memoryBadge.label}" draggable="false">` : ""}
        <div
          class="my-verses-card-pet"
          style="--my-verses-pet-feet-from-bottom: ${escapeHtml(feetFromBottom)};"
          aria-hidden="true"
        >
          <div class="my-verses-card-shadow"></div>

          <div class="my-verses-card-visual">
            ${bibloPetVisualHtml(verseId, petEmoji)}
          </div>

        </div>

        <div
          class="new-verse-card-ref"
          data-picker-reference="${escapeHtml(ref)}"
        >
          ${escapeHtml(ref)}
        </div>

        <div class="my-verses-status-pill status-${escapeHtml(unlocked ? status : "locked")}">
          ${statusVisual}
          <span>${escapeHtml(statusLabel)}</span>
        </div>
      </button>
    `;
  }

  const learnedCardsHtml =
    learnedItems.length
      ? `
          <div class="new-verse-grid my-verses-learned-grid">
            ${learnedItems.map(learnedCardHtml).join("")}
          </div>
        `
      : `
          <div class="practice-empty-card">
            <div class="practice-empty-title">No Learned Verses Yet</div>
            <div class="practice-empty-text">
              Learn a verse to add its BibloPet here.
            </div>
          </div>
        `;

  wrap.innerHTML = `
    <div class="title-content practice-content">
      <div class="practice-title-row">
        ${homePillHtml("Back to Home")}
        <h2>My Verses</h2>
        <div class="practice-title-spacer" aria-hidden="true"></div>
      </div>

      <div class="practice-scroll-wrap">
        <div class="practice-card-list my-verses-content">
          <section class="my-verses-hero" aria-label="Current BibloPet">
            <div class="pet-stage my-verses-hero-stage">
              ${
                currentPetUnlocked
                  ? `
                    ${
                      currentPetStatus === "sleeping"
                        ? `
                          <div class="pet-sleep-zs" aria-hidden="true">
                            <span>Z</span>
                            <span>Z</span>
                            <span>Z</span>
                          </div>
                        `
                        : ""
                    }

                    ${
                      currentPetStatus === "hungry"
                        ? `
                          <div class="pet-hungry-food-targets" aria-hidden="true">
                            <span class="pet-hungry-food-target left">🍎</span>
                            <span class="pet-hungry-food-target right">🍞</span>
                          </div>
                        `
                        : ""
                    }

                    <div class="pet-emoji pet-emoji-unlocked ${escapeHtml(currentPetAnimationClass)}">
                      ${bibloPetVisualHtml(currentVerseId, currentPetEmoji)}
                    </div>
                  `
                  : `
                    <div class="pet-emoji pet-emoji-locked">
                      ${lockIconHtml("lock-icon-pet")}
                    </div>
                    <div class="pet-locked-text">
                      ${
                        currentVerseId
                          ? "Practice more to unlock your BibloPet."
                          : "Choose a verse to meet its BibloPet."
                      }
                    </div>
                  `
              }
            </div>

            <div class="my-verses-current-copy">
              <div class="my-verses-current-label">
                Current Verse
              </div>
              <div class="my-verses-current-ref">
                ${escapeHtml(currentVerseRef)}
              </div>
            </div>
          </section>

          <section class="my-verses-learned-section">
            <div class="my-verses-section-title">
              Learned Verses
            </div>

            ${learnedCardsHtml}
          </section>

          <button
            class="carousel-main my-verses-learn-new-btn no-zoom"
            id="myVersesLearnNewBtn"
            type="button"
          >
            Learn a New Verse
          </button>
        </div>
      </div>
    </div>

    <div class="practice-scroll-vignette" aria-hidden="true"></div>
  `;

  bindHomePill(wrap);
  schedulePickerReferenceFitting(wrap);

  wrap.querySelectorAll("[data-my-verse-id]").forEach((btn) => {
    btn.onclick = async (e) => {
      e.stopPropagation();

      const verseId =
        btn.getAttribute("data-my-verse-id") || "";

      await selectVerseAndReturnHome(verseId);
    };
  });

  const learnNewBtn =
    wrap.querySelector("#myVersesLearnNewBtn");

  if (learnNewBtn) {
    learnNewBtn.onclick = (e) => {
      e.stopPropagation();

      State.activeTodo = null;

      const url = new URL(window.location.href);
      url.searchParams.delete("changeVerse");
      url.searchParams.delete("screen");
      history.replaceState(
        null,
        "",
        url.toString()
      );

      go(Screen.NEW_VERSE_PICKER);
    };
  }

  requestAnimationFrame(() => {
    // The outgoing My Verses slide is also rendered during navigation.
    // Its deferred setup must not restart timers on the incoming picker.
    if (!wrap.isConnected || State.screen !== Screen.MY_VERSES) return;
    applyPetMotionVars(wrap);
    startHungryFoodCycle(
      wrap,
      currentPetStatus
    );

    if (currentVerseId) {
      startPetAnimationCycle(
        currentVerseId,
        currentVerseProgress
      );
    }
  });

  return makeSlide({ idx, bg: "var(--purple)", navHidden: true, inner: wrap });
}

function screenNewVersePicker(idx) {
  const wrap = document.createElement("div");
  wrap.className = "title-screen practice-screen new-verse-picker-screen";

  const route = newVersePickerRouteSnapshot();
  const { changeVerseMode, missionPicker, onboardingPicker, starterPicker,
    suggestedPicker, discoveryLibrary, topicPage, topicId } = route;
  const topic = topicId ? versePickerTopics().find(item => item.id === topicId) : null;
  const canBrowseTopics = !topicPage && !topicId && route.discoveryKey !== null &&
    versePickerTopics().length > 0;
  const verseItems = getNewVersePickerItems(route);
  const canShowMore = suggestedPicker && (State.suggestedPickerSession?.ids.length || 0) > 4;
  const exploringLibrary = onboardingPicker && !starterPicker &&
    State.tutorialPickerLibraryProfileId === route.profileId;

  const cardsHtml = topicPage ? versePickerTopicCardsHtml() : verseItems.length
    ? `
      <div class="practice-pick-heading${topic ? " vp06-topic-heading" : ""}">
        ${
          topic ? escapeHtml(topic.label) : suggestedPicker
            ? "Suggested Verses"
            : changeVerseMode
              ? "Choose a Verse"
              : missionPicker
              ? "Choose an Unlearned Verse"
              : "Choose a New Verse"
        }
      </div>
      ${versePickerLengthLegendHtml()}

      <div class="new-verse-grid">
        ${verseItems.map((item) =>
          newVersePickerCardHtml(
            item,
            { changeVerseMode }
          )
        ).join("")}
      </div>
    `
    : `
      ${topic ? '<div class="practice-pick-heading vp06-topic-heading">' + escapeHtml(topic.label) + '</div>' : ""}
      ${versePickerLengthLegendHtml()}
      <div class="practice-empty-card">
        <div class="practice-empty-title">${topicId ? "No Unlearned Verses" : starterPicker ? "Explore More Verses" : "All Verses Learned!"}</div>
        <div class="practice-empty-text">${topicId ? "Go Back to choose another topic." : starterPicker ? "Find a verse in the full library." : "Your BibloPets are doing great."}</div>
      </div>
    `;

  wrap.innerHTML = `
    <div class="title-content practice-content">
      <div class="practice-title-row">
        ${onboardingPicker
          ? tutorialBackPillHtml(exploringLibrary ? "Back to starter verses" : "Back to Learn a New Verse", true)
          : topicId ? tutorialBackPillHtml("Back to topics", true)
          : topicPage ? tutorialBackPillHtml(discoveryLibrary ? "Back to full library" : "Back to suggested verses", true)
          : discoveryLibrary ? tutorialBackPillHtml("Back to suggested verses", true) : homePillHtml()}
        <h2 id="newVersePickerTitle">
          ${
            topicPage ? "Browse by Topic" : topicId ? "Choose a Verse" :
            changeVerseMode
              ? "Change Verse"
              : missionPicker
                ? "Choose Your Mission Verse"
                : "New Verse"
          }
        </h2>
        <div class="practice-title-spacer" aria-hidden="true"></div>
      </div>

      <div class="practice-scroll-wrap">
        <div class="practice-card-list">
          ${canBrowseTopics ? '<button type="button" class="carousel-main vp04-explore-all no-zoom" data-picker-browse-topics>Browse by Topic</button>' : ""}
          ${cardsHtml}
          ${starterPicker ? '<button type="button" class="carousel-main vp04-explore-all no-zoom" data-picker-explore-all>Explore All Verses</button>' : ""}
          ${suggestedPicker && verseItems.length ? `
            <div class="vp05-picker-actions">
              ${canShowMore ? '<button type="button" class="carousel-main vp04-explore-all no-zoom" data-picker-show-more>Show Four More</button>' : ""}
              <button type="button" class="carousel-main vp04-explore-all no-zoom" data-picker-explore-all>Explore All Verses</button>
            </div>` : ""}
        </div>
      </div>
    </div>

    <div class="practice-scroll-vignette" aria-hidden="true"></div>
  `;

  bindNewVersePickerHomePill(wrap, route);
  const browse = wrap.querySelector("[data-picker-browse-topics]");
  if (browse) browse.onclick = event => {
    event.stopPropagation();
    switchVersePickerTopicView("topics", wrap, route);
  };
  wrap.querySelectorAll("[data-picker-topic]").forEach(button => {
    button.onclick = event => {
      event.stopPropagation();
      switchVersePickerTopicView(button.dataset.pickerTopic, wrap, route);
    };
  });
  const explore = wrap.querySelector("[data-picker-explore-all]");
  if (explore) explore.onclick = event => {
    event.stopPropagation();
    if (starterPicker) switchTutorialVersePickerView(true, wrap, route);
    else switchSuggestedVersePickerView(true, wrap, route);
  };
  const more = wrap.querySelector("[data-picker-show-more]");
  if (more) more.onclick = event => {
    event.stopPropagation();
    showFourMoreSuggestedVerses(wrap, route);
  };
  schedulePickerReferenceFitting(wrap);
  wrap.querySelectorAll("[data-new-verse-id]").forEach((btn) => {
    btn.onclick = (event) => {
      event.stopPropagation();
      const item = verseItems.find(verse => verse.id === btn.dataset.newVerseId);
      if (item) openNewVersePickerInfo(item, btn);
    };
  });

  return makeSlide({ idx, bg: "var(--purple)", navHidden: true, inner: wrap });
}

function screenTodo(idx) {
  const wrap = document.createElement("div");
  wrap.className = "todo-screen";

  wrap.innerHTML = `
    ${homePillHtml("Home")}

    <div class="todo-coming-soon-card" id="todoComingSoonCard">
      <img
        class="todo-coming-soon-img"
        src="${IMG_DIR}button_todo.png"
        alt="Zoo To-Do"
        draggable="false"
        onerror="this.style.display='none'"
      >

      <div class="todo-coming-soon-title">Coming Soon!</div>
      <div class="todo-coming-soon-text">
        Your zookeeper checklist will live here.
      </div>
    </div>
  `;

  bindHomePill(wrap);

  if (allowDevShortcuts()) bindLongPress(wrap.querySelector("#todoComingSoonCard"), {
    delay: 1000,
    onLongPress: () => {
      go(Screen.TODO_DEV);
    }
  });

  return makeSlide({ idx, bg: "var(--purple)", navHidden: true, inner: wrap });
}

function screenDailySnack(idx) {
  const wrap = document.createElement("div");
  wrap.className =
    "daily-question-session is-feed-game";

  const session =
    State.dailySnackSession;
  const feedGame =
    window.BibloZooDailyFeedGame;

  if (!session || !feedGame?.render) {
    wrap.innerHTML = `
      <div class="daily-question-session-empty">
        <div class="daily-question-session-empty-title">
          No Daily snack is ready.
        </div>

        <button
          class="daily-question-session-back no-zoom"
          type="button"
          data-daily-snack-home
        >
          Back Home
        </button>
      </div>
    `;

    wrap.querySelector(
      "[data-daily-snack-home]"
    )?.addEventListener("click", () => {
      State.dailySnackSession = null;
      go(Screen.TITLE);
    });
  } else {
    const zookeeper =
      getProfileApi()?.getActiveProfile?.();

    wrap.innerHTML = feedGame.render({
      session,
      profilePictureHtml:
        profilePictureVisualHtml(
          session.verseId,
          {
            className:
              "daily-feed-pet-avatar",
            alt: ""
          }
        ),
      // Bounce's between-ball tile uses the player's saved Zookeeper
      // profile picture, not today's BibloPet or a control-method icon.
      zookeeperPictureHtml:
        profilePictureVisualHtml(
          zookeeper?.avatarVerseId || "",
          {
            className:
              "daily-feed-next-serve-profile",
            alt: ""
          }
        )
    });

    requestAnimationFrame(() => {
      if (
        !wrap.isConnected ||
        State.screen !== Screen.DAILY_SNACK ||
        State.dailySnackSession !== session
      ) {
        return;
      }

      feedGame.start(
        wrap,
        {
          session,
          onComplete: (result = {}) => {
            if (
              claimDailyTodoSnack(
                session,
                result
              )
            ) {
              return;
            }

            showDialog({
              title: "Snack Could Not Be Saved",
              body:
                "Your snack is still available. Return Home and try it again.",
              actions: [
                dlgBtn("OK", {
                  onClick: closeDialog
                })
              ]
            });
          },
          onBackToZoo: () => {
            // Quitting a feeding game is always allowed. Reward progress
            // is claimed only by onComplete; an unfinished snack remains
            // available to play again from Daily To-Do. Start the fade
            // BEFORE clearing the session so a blocked/rapid tap can retry.
            if (document.hidden || !transitionToAppScreen(Screen.TITLE)) {
              return false;
            }
            State.dailySnackSession = null;
            return true;
          }
        }
      );
    });
  }

  return makeSlide({
    idx,
    bg: "#000000",
    navHidden: true,
    inner: wrap
  });
}

function dailyTodoApiDayKey() {
  return window.BibloZooDailyTodo?.localDayKey?.() || "";
}

// Only a still-current, selected and unfinished New BibloPet mission
// may accept an old-date tap. Never trust a stale rendered mission alone.
function canContinueCarriedDailyNewPetMission(renderedPlan) {
  const runtime = loadDailyTodoRuntime();
  const plan = runtime?.plan;
  const profileId = getProfileApi()?.getActiveProfileId?.() || "";
  const newPetKind = runtime?.engine?.PLAN_KINDS?.NEW_PET || "new_pet";
  return !!profileId && !!plan && !!renderedPlan &&
    plan.kind === newPetKind && renderedPlan.kind === newPetKind &&
    plan.profileId === profileId && renderedPlan.profileId === profileId &&
    plan.id === renderedPlan.id && plan.day === renderedPlan.day &&
    !!plan.verseId && plan.verseId === renderedPlan.verseId &&
    plan.educationalCompletedAt <= 0;
}

function screenTodoDev(idx) {
  const wrap = document.createElement("div");
  wrap.className = "todo-dev-screen";

  const tutorialActive = isTutorialActive();
  // Only the first-time clipboard uses the tutorial background treatment.
  if (tutorialActive) {
    wrap.classList.add("is-tutorial-mode");
  }
  const dailyTodoUi = window.BibloZooDailyTodoUI;
  let dailyPreviewMode = !tutorialActive
    ? dailyTodoUi?.getPreviewMode?.(
        window.location.search
      ) || ""
    : "";
  const tutorialPageNumber = tutorialActive ? getZooTodoTutorialPageNumber() : 0;

  let dailyPreviewPlan = null;

  if (!tutorialActive) {
    const dailyTodoApi =
      window.BibloZooDailyTodo;

    if (dailyPreviewMode) {
      dailyPreviewPlan =
        [
          "game_test",
          "playground_test",
          "read_test",
          "questions_test",
          "new_pet_test"
        ]
          .includes(dailyPreviewMode)
          ? (
              dailyPreviewMode === "read_test"
                ? dailyTodoUi
                    ?.getReadTestPlan?.(
                      dailyTodoApi
                    ) || null
                : dailyPreviewMode === "questions_test"
                  ? dailyTodoUi
                      ?.getQuestionsTestPlan?.(
                        dailyTodoApi
                      ) || null
                  : dailyPreviewMode === "new_pet_test"
                    ? dailyTodoUi
                        ?.getNewPetTestPlan?.(
                          dailyTodoApi
                        ) || null
                  : dailyPreviewMode === "playground_test"
                    ? dailyTodoUi
                        ?.getPlaygroundTestPlan?.(
                          dailyTodoApi
                        ) || null
                    : dailyTodoUi
                        ?.getGameTestPlan?.(
                          dailyTodoApi
                        ) || null
            )
          : getOrCreateDailyTodoPreviewPlan({
              persist:
                dailyPreviewMode === "actual"
            });
    } else {
      const currentPlan =
        getOrCreateDailyTodoPreviewPlan();

      if (
        shouldShowFocusedDailyTodo(
          currentPlan
        )
      ) {
        dailyPreviewMode = "actual";
        dailyPreviewPlan = currentPlan;
      }
    }

    if (dailyPreviewMode) {
      wrap.classList.add("is-daily-mode");
    }
  }

  const dailyPreviewActive =
    !!dailyPreviewMode;

  const dailyVerseId =
    dailyPreviewPlan?.verseId || "";

  const paperBodyHtml = tutorialActive
    ? renderZooTodoTutorialHtml()
    : dailyPreviewActive
      ? dailyTodoUi?.renderPreview?.({
          mode: dailyPreviewMode,
          plan: dailyPreviewPlan,
          engine:
            window.BibloZooDailyTodo,
          petName: dailyVerseId
            ? getBibloPetDisplayNameForVerseId(
                dailyVerseId
              )
            : "",
          verseRef: dailyVerseId
            ? getZooTodoVerseRef(
                dailyVerseId
              )
            : "",
          petVisualHtml: dailyVerseId
            ? profilePictureVisualHtml(
                dailyVerseId,
                {
                  className:
                    "daily-zoo-todo-profile-picture",
                  alt: ""
                }
              )
            : "",
          statsPillHtml: zookeeperStatsPillHtml(),
          gameRegistry:
            window.EXTERNAL_VERSE_GAMES || [],
          playgroundRegistry:
            window.EXTERNAL_VERSE_PLAYGROUND || []
        }) || ""
      : renderNormalZooTodoListHtml();

  wrap.innerHTML = `
    ${tutorialPageNumber === 2 || tutorialPageNumber === 3
      ? tutorialBackPillHtml("Previous onboarding page")
      : homePillHtml("Home")}

    <main class="todo-dev-page">
      <section class="todo-dev-clipboard" aria-label="Zoo To-Do">
        <img
          class="todo-dev-clip"
          src="${IMG_DIR}clipboard_clip.png"
          alt=""
          draggable="false"
          onerror="this.style.display='none'"
        >

        <div class="todo-dev-paper">
          <img
            class="todo-dev-title-img"
            src="${IMG_DIR}clipboard_title.png"
            alt="Zoo To-Do"
            draggable="false"
            onerror="this.style.display='none'"
          >

          <div data-todo-paper-body>
            ${paperBodyHtml}
          </div>
        </div>
      </section>
    </main>
  `;

  dailyTodoUi?.promoteMedalToasts?.(
    wrap
  );

  // Ordinary care checklists expire at midnight, even if iOS delayed
  // its timer. Selected, unfinished New BibloPet missions carry over.
  if (dailyPreviewMode === "actual" && dailyPreviewPlan) {
    wrap.addEventListener("click", (event) => {
      if (
        !event.target?.closest?.(
          "[data-daily-todo-preview-task], [data-daily-complete-task]"
        )
      ) {
        return;
      }

      const today = dailyTodoApiDayKey();
      if (!today || dailyPreviewPlan.day === today) return;
      if (canContinueCarriedDailyNewPetMission(dailyPreviewPlan)) return;

      event.preventDefault();
      event.stopImmediatePropagation();
      getOrCreateDailyTodoPreviewPlan();
      render();
      showNewDailyTodoDayMessage();
    }, true);
  }

  bindHomePill(wrap);

  // Statistics are navigation, never a completion-gated Daily Task.
  wrap.addEventListener("click", (event) => {
    // Delegation also handles refreshed developer previews.
    if (!event.target?.closest?.("[data-zookeeper-stats-link]")) return;
    event.preventDefault();
    event.stopPropagation();
    go(Screen.ZOOKEEPER_STATS);
  });

  if (dailyPreviewActive) {
    const previewHomeButton =
      wrap.querySelector(
        "[data-home-pill]"
      );

    if (previewHomeButton) {
      previewHomeButton.onclick = (event) => {
        event.stopPropagation();

        dailyTodoUi
          ?.clearTemporaryPreviewState?.();

        try {
          const url = new URL(
            window.location.href
          );
          url.searchParams.delete(
            "dailyTodoPreview"
          );

          if (
            url.searchParams.get("screen") ===
            "todo_dev"
          ) {
            url.searchParams.delete("screen");
          }

          window.history.replaceState(
            window.history.state,
            "",
            url.href
          );
        } catch (err) { }

        State.pendingPetUnlockVerseId = null;
        State.activeTodo = null;
        State.todoInfoPage = "";
        go(Screen.TITLE);
      };
    }
  }

  if (
    [
      "actual",
      "read_test",
      "questions_test",
      "new_pet_test"
    ].includes(
      dailyPreviewMode
    ) &&
    dailyPreviewPlan
  ) {
    const engine =
      window.BibloZooDailyTodo;
    const taskId =
      engine?.TASK_IDS?.REVIEW ||
      "review";
    const task =
      dailyPreviewPlan.tasks?.[taskId];
    const launchableStatuses = [
      engine?.TASK_STATUSES?.OPEN ||
        "open",
      engine?.TASK_STATUSES?.RUNNING ||
        "running"
    ];
    const flashcardRow =
      wrap.querySelector(
        `.daily-zoo-todo-row[data-daily-todo-preview-task="${taskId}"]`
      );

    if (
      dailyPreviewMode !==
        "new_pet_test" &&
      dailyPreviewMode !==
        "questions_test" &&
      flashcardRow &&
      launchableStatuses.includes(
        task?.status
      )
    ) {
      flashcardRow.onclick = (event) => {
        event.preventDefault();
        event.stopPropagation();

        const isRead =
          dailyPreviewPlan
            .reviewAssignment?.kind ===
          (engine.REVIEW_KINDS?.READ ||
            "read");

        if (isRead) {
          startDailyTodoRead(
            dailyPreviewPlan,
            {
              previewScope:
                dailyPreviewMode ===
                "read_test"
                  ? "read_test"
                  : ""
            }
          );
          return;
        }

        startDailyTodoFlashcard(
          dailyPreviewPlan
        );
      };
    }

    const questionsTaskId =
      engine?.TASK_IDS?.QUESTIONS ||
      "questions";
    const questionsTask =
      dailyPreviewPlan.tasks
        ?.[questionsTaskId];
    const questionsRow =
      wrap.querySelector(
        `.daily-zoo-todo-row[data-daily-todo-preview-task="${questionsTaskId}"]`
      );

    if (
      dailyPreviewMode !== "read_test" &&
      dailyPreviewMode !== "new_pet_test" &&
      questionsRow &&
      launchableStatuses.includes(
        questionsTask?.status
      )
    ) {
      questionsRow.onclick = (event) => {
        event.preventDefault();
        event.stopPropagation();

        startDailyTodoQuestions(
          dailyPreviewPlan,
          {
            previewScope:
              dailyPreviewMode ===
                "questions_test"
                ? "questions_test"
                : ""
          }
        );
      };
    }

    const learnTaskId =
      engine?.TASK_IDS?.LEARN ||
      "learn";
    const learnTask =
      dailyPreviewPlan.tasks
        ?.[learnTaskId];
    const learnRow =
      wrap.querySelector(
        `.daily-zoo-todo-row[data-daily-todo-preview-task="${learnTaskId}"]`
      );

    if (
      learnRow &&
      launchableStatuses.includes(
        learnTask?.status
      )
    ) {
      learnRow.onclick = async (event) => {
        event.preventDefault();
        event.stopPropagation();

        const launched =
          await startDailyNewPetLearn(
            dailyPreviewPlan,
            {
              previewScope:
                dailyPreviewMode ===
                  "new_pet_test"
                  ? "new_pet_test"
                  : ""
            }
          );

        if (!launched) {
          showDialog({
            title: "Learn Task Unavailable",
            body:
              "This mission could not start or resume its Learn task.",
            actions: [
              dlgBtn("OK", {
                onClick: closeDialog
              })
            ]
          });
        }
      };
    }

    const activityTaskId =
      engine?.TASK_IDS?.ACTIVITY ||
      "activity";
    const activityTask =
      dailyPreviewPlan.tasks
        ?.[activityTaskId];
    const activityRow =
      wrap.querySelector(
        `.daily-zoo-todo-row[data-daily-todo-preview-task="${activityTaskId}"]`
      );

    if (
      dailyPreviewPlan.kind ===
        (engine?.PLAN_KINDS?.NEW_PET ||
          "new_pet") &&
      activityRow &&
      launchableStatuses.includes(
        activityTask?.status
      )
    ) {
      activityRow.onclick = (event) => {
        event.preventDefault();
        event.stopPropagation();

        const latestRuntime =
          loadDailyNewPetMissionRuntime(
            dailyPreviewMode ===
              "new_pet_test"
              ? "new_pet_test"
              : ""
          );
        const latestLearnStatus =
          latestRuntime?.state
            ?.activePlan?.tasks
            ?.[learnTaskId]?.status;

        if (
          latestLearnStatus !==
          (engine?.TASK_STATUSES
            ?.COMPLETE || "complete")
        ) {
          return;
        }

        window.BibloZooDailyTodoParent
          ?.launchAssignedActivity?.({
            expectedKind: "game"
          });
      };
    }

    const packageTaskId = engine?.TASK_IDS?.PACKAGE || "package";
    const packageTask = dailyPreviewPlan.tasks?.[packageTaskId];
    const packageRow = wrap.querySelector(
      `.daily-zoo-todo-row[data-daily-todo-preview-task="${packageTaskId}"]`
    );
    if (
      dailyPreviewPlan.kind === (engine?.PLAN_KINDS?.NEW_PET || "new_pet") &&
      packageRow &&
      packageTask?.status === (engine?.TASK_STATUSES?.OPEN || "open")
    ) {
      packageRow.onclick = (event) => {
        event.preventDefault();
        event.stopPropagation();
        if (!openDailyNewPetPackage(
          dailyPreviewPlan,
          dailyPreviewMode === "new_pet_test" ? "new_pet_test" : ""
        )) {
          showDialog({
            title: "Package Not Ready",
            body: "Finish learning and your game before opening your package.",
            actions: [dlgBtn("OK", { onClick: closeDialog })]
          });
        }
      };
    }

    const snackRow =
      wrap.querySelector(
        '.daily-zoo-todo-row[data-daily-todo-preview-task="snack"]'
      );

    if (
      snackRow &&
      dailyPreviewPlan.snack?.claimed !== true
    ) {
      snackRow.onclick = async (event) => {
        event.preventDefault();
        event.stopPropagation();
        snackRow.disabled = true;

        const launched =
          await startDailyTodoSnack(
            dailyPreviewPlan
          );

        if (launched) return;

        snackRow.disabled = false;
        if (
          dailyPreviewMode === "actual" &&
          dailyPreviewPlan.day !== dailyTodoApiDayKey()
        ) {
          getOrCreateDailyTodoPreviewPlan();
          render();
          showNewDailyTodoDayMessage();
          return;
        }

        showDialog({
          title: "Snack Unavailable",
          body:
            "Confirm all three Daily Tasks before feeding today's BibloPet.",
          actions: [
            dlgBtn("OK", {
              onClick: closeDialog
            })
          ]
        });
      };
    }
  }

  if (tutorialActive) {
    bindZooTodoTutorial(wrap);

    if (State.screen === Screen.TODO_DEV) {
      const replay = State.todoTutorialReplayPage === tutorialPageNumber;
      State.todoTutorialReplayPage = 0;
      playZooTodoTutorialPageAudio(tutorialPageNumber, { explicit: replay });
    }
  } else if (!dailyPreviewActive) {
    bindZooTodoRows(wrap);
    bindZooTodoCareInfo(wrap);
  }

  if (
    tutorialActive &&
    tutorialPageNumber === 4 &&
    State.screen === Screen.TODO_DEV
  ) {
    State.todoTutorialJustFinishedLearn = false;
  }

  return makeSlide({
    idx,
    bg: dailyPreviewActive
      ? "#1f2d26"
      : "#a7cb6f",
    navHidden: true,
    inner: wrap
  });
}


function screenProgress(idx) {
  const wrap = document.createElement("div");
  wrap.className = "progress-screen";

  const hasVerses = Array.isArray(VERSE_LIST) && VERSE_LIST.length > 0;

  if (!hasVerses) {
    wrap.innerHTML = `
      <div class="progress-shell">
        <div class="biblopet-title-row">
          ${titleHomePillHtml()}
          <div class="progress-heading">BibloPet Zoo</div>
          <div class="biblopet-title-spacer"></div>
        </div>

        <div class="progress-subheading">Practice each verse to unlock its BibloPet.</div>
        <div class="progress-empty-card">
          No verses found yet.
        </div>
      </div>
    `;

    bindHomePill(wrap);

    return makeSlide({ idx, bg: "var(--purple)", navHidden: true, inner: wrap });
  }

  const rowsHtml = VERSE_LIST.map(item => {
    const verseProgress = getVerseProgress(item.id);
    const unlocked = isBibloPetUnlocked(verseProgress);
    const petEmoji = unlocked ? getBibloPetEmojiForListItem(item) : "";
    const petVisual = unlocked
      ? bibloPetVisualHtml(item.id, petEmoji)
      : lockIconHtml("lock-icon-progress");
    const statusVisual = unlocked
      ? bibloPetStatusImageHtml(
          verseProgress,
          "pet-status-img pet-status-img-list"
        )
      : "";

    return `
      <div class="progress-row" data-verse-id="${item.id}">
        <div class="progress-row-pet">${petVisual}</div>
        <div class="progress-row-main">
          <div class="progress-row-ref">${item.ref}</div>
        </div>
        <div class="progress-row-status">${statusVisual}</div>
      </div>
    `;
  }).join("");

  wrap.innerHTML = `
    <div class="progress-shell">
      <div class="biblopet-title-row">
        ${titleHomePillHtml()}
        <div class="progress-heading">BibloPet Zoo</div>
        <div class="biblopet-title-spacer"></div>
      </div>

      <div class="progress-subheading">Practice each verse to unlock its BibloPet.</div>

      <div class="progress-toolbar">
        <button class="progress-stats-btn no-zoom" id="btnBibloPetStats" type="button">
          BibloPet Stats
        </button>
      </div>

      <div class="progress-list">
        ${rowsHtml}
      </div>
    </div>
  `;

  const btnStats = wrap.querySelector("#btnBibloPetStats");
  if (btnStats) {
    btnStats.onclick = () => {
      go(Screen.PET_STATS);
    };
  }

  wrap.querySelectorAll(".progress-row").forEach(row => {
    row.onclick = () => {
      const verseId = row.getAttribute("data-verse-id");
      State.selectedVerseId = verseId;
      go(Screen.VERSE_DETAIL);
    };
  });

  bindHomePill(wrap);

  return makeSlide({ idx, bg: "var(--purple)", navHidden: true, inner: wrap });

}

function openPetNameDialog(verseId) {
  loadPetNameBlocklist();
  loadPetRandomNames();

  dlgActions.classList.add("pet-name-dialog-actions");

  const currentDisplayName = getBibloPetDisplayNameForVerseId(verseId);
  const hasCustomName = hasCustomPetNameForVerseId(verseId);

  showDialog({
    title: hasCustomName ? "Rename your BibloPet" : "Name your BibloPet",
    bodyHtml: `
      <div class="pet-name-dialog">
        <input
          class="pet-name-input"
          id="petNameInput"
          type="text"
          maxlength="${PET_NAME_MAX_LENGTH}"
          value="${escapeHtml(currentDisplayName)}"
          autocomplete="off"
          autocapitalize="words"
          spellcheck="false"
          aria-label="BibloPet name"
        >

        <div class="pet-name-hint">
          Leave blank to use the default name.
        </div>

        <div class="pet-name-error" id="petNameError" aria-live="polite"></div>
      </div>
    `,
    actions: [
      dlgBtn("Surprise Name", {
        secondary: true,
        onClick: async () => {
          const input = document.getElementById("petNameInput");
          const error = document.getElementById("petNameError");

          if (error) {
            error.textContent = "";
          }

          await loadPetNameBlocklist();
          await loadPetRandomNames();

          if (input) {
            input.value = getRandomPetName();
            input.focus();
            input.select();
          }
        }
      }),

      dlgBtn("Save Name", {
        onClick: async () => {
          const input = document.getElementById("petNameInput");
          const error = document.getElementById("petNameError");
          const rawName = input ? input.value : "";

          if (error) {
            error.textContent = "";
          }

          await loadPetNameBlocklist();

          const result = savePetNameForVerseId(verseId, rawName);

          if (!result.ok) {
            if (error) {
              error.textContent = result.message || "Please choose a different name.";
            }
            return;
          }

          closeDialog();
          render();
        }
      }),

      dlgBtn("Cancel", {
        secondary: true,
        onClick: closeDialog
      })
    ]
  });

  requestAnimationFrame(() => {
    const input = document.getElementById("petNameInput");
    if (input) {
      input.focus();
      input.select();
    }
  });
}

function screenVerseDetail(idx) {
  const verseId = State.selectedVerseId;
  const verseItem = getVerseListItemById(verseId);
  const verseProgress = getVerseProgress(verseId);

  const unlocked = isBibloPetUnlocked(verseProgress);
  const mastered = isVerseMastered(verseProgress);
  const petEmoji = unlocked ? getBibloPetEmojiForVerseId(verseId) : "";
  const petDisplayName = unlocked ? getBibloPetDisplayNameForVerseId(verseId) : "";
  const petNameButtonText = hasCustomPetNameForVerseId(verseId) ? "Rename Pet" : "Name Pet";
  const statusVisual = unlocked
    ? bibloPetStatusImageHtml(
        verseProgress,
        "pet-status-img pet-status-img-detail"
      )
    : lockIconHtml("lock-icon-status");
  const statusText = getBibloPetStatusText(verseProgress);
  const memoryBadge = getMemoryBadge(verseProgress.flashcards?.bestMemoryLevel);
  const petStatus = getBibloPetStatus(verseProgress);
  const petAnimationClass = unlocked ? getBibloPetAnimationClass(verseId, verseProgress) : "";
  const petBackgroundClass = unlocked ? getVerseBackgroundClass(verseId, verseProgress) : "";
  const petBackgroundImageUrl = unlocked
    ? getVerseBackgroundImageUrl(verseId, verseProgress)
    : "";
  const learnStatus = verseProgress.learnCompleted ? "✔" : "";

  const medalProgressEarned =
    getVerseCompletedMedalCount(
      verseProgress
    );

  const medalProgressPossible =
    getTrackedGameIds().length * 3;

  const medalProgressPercent =
    medalProgressPossible > 0
      ? Math.min(
          100,
          Math.max(
            0,
            (
              medalProgressEarned /
              medalProgressPossible
            ) * 100
          )
        )
      : 0;

  const playgroundActivities =
    getPlaygroundActivities();

  const playgroundProgressEarned =
    playgroundActivities.reduce(
      (total, activity) =>
        total + (
          verseProgress.playground?.[activity.id]
            ? 1
            : 0
        ),
      0
    );

  const playgroundProgressPossible =
    playgroundActivities.length;

  const playgroundProgressPercent =
    playgroundProgressPossible > 0
      ? Math.min(
          100,
          Math.max(
            0,
            (
              playgroundProgressEarned /
              playgroundProgressPossible
            ) * 100
          )
        )
      : 0;

  function gameRow(label, gameId) {
    const progressDisplay = getVerseDetailProgressDisplay(gameId, verseProgress.games[gameId]);

    return `
      <div class="detail-row">
        <div class="detail-label">${label}</div>
        <div class="detail-stars detail-medals">${progressDisplay}</div>
      </div>
    `;
  }

  function playgroundRow(activity) {
    const completed =
      !!verseProgress.playground?.[activity.id];

    return `
      <div class="detail-row">
        <div class="detail-label">${activity.title}</div>

        <div class="detail-stars detail-medals">
          <span
            class="detail-medal-slot ${completed ? "earned" : "unearned"}"
            aria-label="${activity.title} ${completed ? "completed" : "not completed"}"
            title="${activity.title} ${completed ? "completed" : "not completed"}"
          >
            ${
              completed
                ? `
                  <img
                    class="detail-medal-img"
                    src="${CHECKMARK_ICON}"
                    alt=""
                    aria-hidden="true"
                    draggable="false"
                    onerror="this.style.display='none'"
                  >
                `
                : lockIconHtml("lock-icon-medal-lock")
            }
          </span>
        </div>
      </div>
    `;
  }

  const wrap = document.createElement("div");
  wrap.className = "detail-screen";

  wrap.innerHTML = `
    <div class="detail-shell">
      <div class="biblopet-title-row">
        ${zooBackPillHtml()}
        <div class="detail-heading">${verseItem ? verseItem.ref : ""}</div>
        <div class="biblopet-title-spacer"></div>
      </div>

      <div class="detail-scroll">
        <div class="pet-card">
          ${unlocked
      ? `
                <div class="pet-stage ${petBackgroundClass}">
                  ${petStatus === "sleeping"
        ? `
                        <div class="pet-sleep-zs" aria-hidden="true">
                          <span>Z</span>
                          <span>Z</span>
                          <span>Z</span>
                        </div>
                      `
        : ""
      }
                  ${petStatus === "hungry"
        ? `
                        <div class="pet-hungry-food-targets" aria-hidden="true">
                          <span class="pet-hungry-food-target left">🍎</span>
                          <span class="pet-hungry-food-target right">🍞</span>
                        </div>
                      `
        : ""
      }
                  <div class="pet-emoji pet-emoji-unlocked ${petAnimationClass}">
  ${bibloPetVisualHtml(verseId, petEmoji)}
</div>
                </div>

                <button class="pet-bg-btn no-zoom" id="btnChangePetBg" type="button">
                  Change Background
                </button>
              `
      : `
                <div class="pet-stage">
                  <div class="pet-emoji pet-emoji-locked">
                    ${lockIconHtml("lock-icon-pet")}
                  </div>
                  <div class="pet-locked-text">Practice more to unlock your BibloPet.</div>
                </div>
              `
    }
        </div>

        ${unlocked
      ? `
              <div class="pet-name-card">
                <div class="pet-name-label">BibloPet Name</div>
                <div class="pet-name-value">${petDisplayName}</div>
                <button class="pet-name-btn no-zoom" id="btnRenamePet" type="button">
                  ${petNameButtonText}
                </button>
              </div>
            `
      : ""
    }

        <div class="pet-status-card">
          <div class="pet-status-label">BibloPet Status:</div>
          <div class="pet-status-visual">${statusVisual}</div>
        </div>

        <div class="pet-status-card">
          <div class="pet-status-label">Memory Badge:</div>
          <div class="pet-status-visual" role="img"
            aria-label="${memoryBadge ? escapeHtml(memoryBadge.label) : "No Memory Badge earned yet"}">
            ${memoryBadge ? `<img class="pet-status-img pet-status-img-detail"
              src="${escapeHtml(memoryBadge.smallImage)}" alt="" draggable="false">`
              : lockIconHtml("lock-icon-status")}
          </div>
        </div>

        <div class="pet-helper-text">${statusText}</div>

        <button class="detail-listen-btn no-zoom" id="btnDetailListen" type="button">
          Listen to the Verse
        </button>

        ${verseProgress.learnCompleted
      ? `
              <button class="detail-listen-btn no-zoom" id="btnDetailPractice" type="button">
                Practice this verse
              </button>
            `
      : ""
    }

        <div class="detail-medal-progress">
          <img
            class="detail-medal-progress-icon"
            src="${BLANK_MEDAL_ICON}"
            alt=""
            aria-hidden="true"
            draggable="false"
            onerror="this.style.display='none'"
          >

          <div class="detail-medal-progress-label">
            ${medalProgressEarned} out of ${medalProgressPossible}
          </div>

          <div
            class="detail-medal-progress-track"
            role="progressbar"
            aria-label="Medal progress"
            aria-valuemin="0"
            aria-valuemax="${medalProgressPossible}"
            aria-valuenow="${medalProgressEarned}"
          >
            <div
              class="detail-medal-progress-fill"
              style="width:${medalProgressPercent}%"
            ></div>
          </div>
        </div>


        <div class="detail-section">
          ${getVerseDetailGames().map(game => gameRow(game.label, game.id)).join("")}
        </div>

        <div class="detail-medal-progress">
          <img
            class="detail-medal-progress-icon"
            src="${IMG_DIR}app_icon_slide.png"
            alt=""
            aria-hidden="true"
            draggable="false"
            onerror="this.style.display='none'"
          >

          <div class="detail-medal-progress-label">
            ${playgroundProgressEarned} out of ${playgroundProgressPossible}
          </div>

          <div
            class="detail-medal-progress-track"
            role="progressbar"
            aria-label="Playground progress"
            aria-valuemin="0"
            aria-valuemax="${playgroundProgressPossible}"
            aria-valuenow="${playgroundProgressEarned}"
          >
            <div
              class="detail-medal-progress-fill"
              style="width:${playgroundProgressPercent}%"
            ></div>
          </div>
        </div>

        <div class="detail-section">
          ${playgroundActivities.map(activity => playgroundRow(activity)).join("")}
        </div>
      </div>
    </div>
  `;

  const petStage =
    wrap.querySelector(".pet-stage");

  if (
    petStage &&
    petBackgroundImageUrl
  ) {
    petStage.style.setProperty(
      "--pet-background-image",
      `url("${petBackgroundImageUrl}")`
    );
  }

  const btnChangePetBg = wrap.querySelector("#btnChangePetBg");
  if (btnChangePetBg) {
    btnChangePetBg.onclick = () => {
      const medalCount = getVerseCompletedMedalCount(verseProgress);

      if (!canUseCustomPetBackgrounds(verseProgress)) {
        showDialog({
          title: "Locked",
          body: `Earn 5 total game medals for this verse to unlock custom backgrounds for this BibloPet. You currently have ${medalCount}/5.`,
          actions: [dlgBtn("OK", { onClick: closeDialog })]
        });
        return;
      }

      cycleVerseBackground(verseId);
      render();
    };
  }

  const btnRenamePet = wrap.querySelector("#btnRenamePet");
  if (btnRenamePet) {
    btnRenamePet.onclick = () => {
      openPetNameDialog(verseId);
    };
  }

  const btnDetailListen = wrap.querySelector("#btnDetailListen");
  if (btnDetailListen) {
    btnDetailListen.onclick = () => {
      if (isNativeLearnListenMode() && verseDetailListenActive) {
        cancelVerseDetailListen(); // explicit Stop, no accidental restart
        return;
      }
      try {
        audioEl.pause();
        audioEl.currentTime = 0;
      } catch (e) { }

      void playVerseDetailListen(verseId);
    };
  }

  const btnDetailPractice = wrap.querySelector("#btnDetailPractice");
  if (btnDetailPractice) {
    btnDetailPractice.onclick = () => {
      const url = new URL(
        getReturnToScreenUrl("practice_hub")
      );

      url.searchParams.set("v", verseId);
      window.location.href = url.href;
    };
  }

  bindZooBackPill(wrap);

  requestAnimationFrame(() => {
    applyPetMotionVars(wrap);
    startHungryFoodCycle(wrap, petStatus);
  });

  return makeSlide({ idx, bg: "var(--purple)", navHidden: true, inner: wrap });
}

const BIBLOPET_UNLOCK_POOF_CLOUD_SVG = `
<svg viewBox="0 0 26.458333 26.458333" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <path fill="currentColor" d="M 12.949771,1.5464282 A 6.0017493,5.3230522 7.1160496 0 0 6.9820601,6.4190471 5.3405872,4.7400094 7.154063 0 0 6.8563886,6.4134999 5.3405872,4.7400094 7.154063 0 0 1.5243277,11.020646 5.3405872,4.7400094 7.154063 0 0 2.4259083,13.677302 4.0181559,3.5662928 7.1540647 0 0 0.66145837,16.583588 4.0181559,3.5662928 7.1540647 0 0 4.6728467,20.261811 4.0181559,3.5662928 7.1540647 0 0 5.1732885,20.243 a 5.3405872,4.7400094 7.154063 0 0 5.2883005,4.342428 5.3405872,4.7400094 7.154063 0 0 3.656255,-1.210431 4.0181559,3.5662928 7.1540647 0 0 3.300558,1.639798 4.0181559,3.5662928 7.1540647 0 0 4.011389,-3.466536 4.0181559,3.5662928 7.1540647 0 0 -0.416848,-1.594767 5.3405872,4.7400094 7.154063 0 0 4.783932,-4.586787 5.3405872,4.7400094 7.154063 0 0 -1.9322,-3.706541 4.0181559,3.5662928 7.1540647 0 0 0.764128,-2.0624453 4.0181559,3.5662928 7.1540647 0 0 -4.011389,-3.6776624 4.0181559,3.5662928 7.1540647 0 0 -1.744813,0.3148283 6.0017493,5.3230522 7.1160496 0 0 -5.92283,-4.6884523 z"/>
</svg>`;

function spawnBibloPetUnlockPoofAtElement(targetEl, opts = {}) {
  const layer = document.getElementById("petUnlockPoofLayer");
  if (!targetEl || !layer) return;

  const rect = targetEl.getBoundingClientRect();
  const layerRect = layer.getBoundingClientRect();

  const x = rect.left + rect.width / 2 - layerRect.left;
  const y = rect.top + rect.height / 2 - layerRect.top;

  const count = opts.count ?? 9;
  const distance = opts.distance ?? Math.max(56, Math.round(Math.min(rect.width, rect.height) * 0.34));
  const jitter = opts.jitter ?? 8;
  const duration = opts.duration ?? 680;
  const cloudSize = opts.cloudSize ?? Math.max(96, Math.round(Math.min(rect.width, rect.height) * 0.58));
  const colors = opts.colors ?? ["#ffffff"];
  const sizePool = opts.sizePool ?? [8, 10, 12, 15, 18];

  const rand = (min, max) => min + Math.random() * (max - min);
  const pick = (items) => items[Math.floor(Math.random() * items.length)] || items[0];

  const burst = document.createElement("div");
  burst.className = "bp-unlock-poof";
  burst.style.left = `${x}px`;
  burst.style.top = `${y}px`;

  const burstBoxSize = Math.max(160, Math.ceil((distance + cloudSize) * 2.05));
  burst.style.width = `${burstBoxSize}px`;
  burst.style.height = `${burstBoxSize}px`;

  const cloud = document.createElement("div");
  cloud.className = "bp-unlock-poof-cloud";
  cloud.style.setProperty("--bp-unlock-poof-cloud-size", `${cloudSize}px`);
  cloud.style.setProperty("--bp-unlock-poof-cloud-dur", `${Math.max(500, duration - 90)}ms`);
  cloud.innerHTML = BIBLOPET_UNLOCK_POOF_CLOUD_SVG;
  burst.appendChild(cloud);

  const baseAngle = Math.random() * Math.PI * 2;
  const step = (Math.PI * 2) / count;

  for (let i = 0; i < count; i += 1) {
    const angle = baseAngle + step * i + rand(-0.12, 0.12);
    const dist = distance + rand(-jitter, jitter);
    const tx = Math.cos(angle) * dist;
    const ty = Math.sin(angle) * dist;
    const size = pick(sizePool) + rand(-0.5, 0.5);

    const particle = document.createElement("div");
    particle.className = "bp-unlock-poof-particle";
    particle.style.setProperty("--bp-unlock-poof-size", `${size.toFixed(1)}px`);
    particle.style.setProperty("--bp-unlock-poof-dur", `${duration}ms`);
    particle.style.setProperty("--bp-unlock-poof-start-scale", `${rand(0.68, 0.82).toFixed(2)}`);
    particle.style.setProperty("--bp-unlock-poof-end-scale", `${rand(1.10, 1.24).toFixed(2)}`);
    particle.style.setProperty("--bp-unlock-poof-tx", `${tx.toFixed(1)}px`);
    particle.style.setProperty("--bp-unlock-poof-ty", `${ty.toFixed(1)}px`);
    particle.style.setProperty("--bp-unlock-poof-delay", `${Math.round(rand(0, 18))}ms`);
    particle.style.background = colors[i % colors.length];
    burst.appendChild(particle);
  }

  layer.appendChild(burst);

  requestAnimationFrame(() => {
    cloud.classList.add("is-live");
    burst.querySelectorAll(".bp-unlock-poof-particle").forEach((particle) => {
      const delay = Number.parseInt(particle.style.getPropertyValue("--bp-unlock-poof-delay"), 10) || 0;
      window.setTimeout(() => particle.classList.add("is-live"), delay);
    });
  });

  window.setTimeout(() => burst.remove(), duration + 160);
}

function screenPetUnlock(idx) {
  const verseId = State.pendingPetUnlockVerseId;
  const verseItem = getVerseListItemById(verseId);
  const verseRef = verseItem ? verseItem.ref : "";
  const petEmoji = getBibloPetEmojiForVerseId(verseId);
  const petName = getBibloPetDisplayNameForVerseId(verseId);
  const isMixUnlock = isGameMixPetUnlockRequest();
  const isDailyMissionUnlock =
    State.dailyNewPetUnlockContext?.verseId === verseId;
  const keepPlayingText = isMixUnlock ? "Continue Mix" : "Keep Practicing";
  const careText = verseRef
    ? `Practice ${verseRef} to keep ${petName} happy.`
    : `Practice this verse to keep ${petName} happy.`;

  if (verseId) {
    preloadBibloPetImageForVerseId(verseId);
  }

  preloadPetUnlockSoundBuffer();

  const wrap = document.createElement("div");
  wrap.className = "pet-unlock-screen";

  wrap.innerHTML = `
    ${homePillHtml()}

    <div class="pet-unlock-shell">
      <div class="pet-unlock-poof-layer" id="petUnlockPoofLayer" aria-hidden="true"></div>

      <div class="pet-unlock-box-phase">
        <div class="pet-unlock-box-stage">
          <div class="pet-unlock-dust" aria-hidden="true">
            <span style="--dust-x:-88px; --dust-y:12px; --dust-size:16px; --dust-delay:0ms;"></span>
            <span style="--dust-x:-58px; --dust-y:20px; --dust-size:11px; --dust-delay:30ms;"></span>
            <span style="--dust-x:-28px; --dust-y:25px; --dust-size:14px; --dust-delay:50ms;"></span>
            <span style="--dust-x:0px; --dust-y:27px; --dust-size:10px; --dust-delay:20ms;"></span>
            <span style="--dust-x:32px; --dust-y:23px; --dust-size:13px; --dust-delay:45ms;"></span>
            <span style="--dust-x:62px; --dust-y:17px; --dust-size:12px; --dust-delay:25ms;"></span>
            <span style="--dust-x:90px; --dust-y:10px; --dust-size:17px; --dust-delay:0ms;"></span>
          </div>

          <button
            class="pet-unlock-box-button no-zoom"
            id="petUnlockBoxBtn"
            type="button"
            aria-label="Open your BibloPet box"
            data-no-ui-sound
          >
            <img
              class="pet-unlock-box-img"
              src="${IMG_DIR}biblopet_box.png"
              alt=""
              draggable="false"
              onerror="this.hidden=true; this.nextElementSibling.hidden=false;"
            >
            <span class="pet-unlock-box-fallback" hidden>📦</span>
          </button>
        </div>

        <div class="pet-unlock-arrival-text">Your pet has arrived!</div>
      </div>

      <div class="pet-unlock-reveal-phase" aria-live="polite">
        <div class="pet-unlock-card">
          <div class="pet-unlock-reveal-pet pet-emoji-unlocked">
            ${bibloPetVisualHtml(verseId, petEmoji)}
          </div>
        </div>

        <div class="pet-unlock-title">Meet ${escapeHtml(petName)}!</div>

        <div class="celebration-actions pet-unlock-reveal-actions">
          ${isDailyMissionUnlock ? `
            <button class="carousel-main no-zoom" id="btnPetUnlockHome" type="button">
              Back to Mission
            </button>
          ` : `
            <button class="carousel-main no-zoom" id="btnPetUnlockVisit" type="button">
              Visit ${escapeHtml(petName)}
            </button>
            <button class="carousel-main no-zoom" id="btnPetUnlockPractice" type="button">
              ${escapeHtml(keepPlayingText)}
            </button>
          `}
        </div>

        <div class="pet-unlock-care-text">${escapeHtml(careText)}</div>
      </div>
    </div>
  `;

  const boxBtn = wrap.querySelector("#petUnlockBoxBtn");
  let packageOpened = false;

  const openPackage = (event) => {
    if (event?.button !== undefined && event.button !== 0) return;
    if (packageOpened) return;
    if (isDailyMissionUnlock && !completeDailyNewPetPackage()) {
      showDialog({
        title: "Package Could Not Be Opened",
        body: "Your package is still waiting. Return to your Daily To-Do and try again.",
        actions: [dlgBtn("OK", { onClick: closeDialog })]
      });
      return;
    }
    packageOpened = true;

    // Use the click user gesture for the package MP3.
    // Do not prime Web Audio here; the package sound uses HTMLAudioElement.
    playPetUnlockPackageSound({ allowFallback: true });

    wrap.classList.add("is-opening");
    if (boxBtn) boxBtn.disabled = true;

    spawnBibloPetUnlockPoofAtElement(boxBtn, {
      count: 11,
      distance: 145,
      jitter: 16,
      duration: 720,
      cloudSize: 142,
      colors: ["#ffffff"],
      sizePool: [8, 10, 12, 15, 18]
    });

    window.setTimeout(() => {
      wrap.classList.remove("is-opening");
      wrap.classList.add("is-revealed");

      const visitBtn = wrap.querySelector("#btnPetUnlockVisit");
      if (visitBtn) {
        try {
          visitBtn.focus({ preventScroll: true });
        } catch (err) { }
      }
    }, 560);
  };

  if (boxBtn) {
    boxBtn.onclick = openPackage;
  }

  window.setTimeout(() => {
    wrap.classList.add("is-box-ready");
  }, 920);

  const btnPractice = wrap.querySelector("#btnPetUnlockPractice");
  if (btnPractice) {
    btnPractice.onclick = () => {
      const unlockedVerseId = State.pendingPetUnlockVerseId;
      State.pendingPetUnlockVerseId = null;
      if (unlockedVerseId) State.selectedVerseId = unlockedVerseId;

      if (isGameMixPetUnlockRequest()) {
        const completedGameId = getGameMixCompletedGameIdFromUrl() || getGameMixState()?.currentGameId || "";
        continueGameMixAfterCompletion(completedGameId);
        return;
      }

      go(Screen.PRACTICE_HUB);
    };
  }

  const btnHome = wrap.querySelector("#btnPetUnlockHome");
  if (btnHome) {
    btnHome.onclick = () => {
      const missionScope =
        State.dailyNewPetUnlockContext?.previewScope === "new_pet_test"
          ? "new_pet_test"
          : "actual";
      State.pendingPetUnlockVerseId = null;
      State.dailyNewPetUnlockContext = null;
      setDailyTodoPreviewMode(missionScope);
      go(Screen.TODO_DEV);
    };
  }

  const btnVisit = wrap.querySelector("#btnPetUnlockVisit");
  if (btnVisit) {
    btnVisit.onclick = () => {
      const unlockedVerseId = State.pendingPetUnlockVerseId;
      State.pendingPetUnlockVerseId = null;
      if (unlockedVerseId) State.selectedVerseId = unlockedVerseId;

      if (isGameMixPetUnlockRequest()) {
        clearGameMixState();
        cleanGameMixUrlParams();
        go(Screen.PROGRESS);
        return;
      }

      go(Screen.VERSE_DETAIL);
    };
  }

  bindHomePill(wrap);

  if (isDailyMissionUnlock) {
    const homeBtn = wrap.querySelector("[data-home-pill]");
    if (homeBtn) {
      homeBtn.onclick = (event) => {
        event.stopPropagation();
        State.pendingPetUnlockVerseId = null;
        State.dailyNewPetUnlockContext = null;
        go(Screen.TITLE);
      };
    }
  }

  if (isGameMixPetUnlockRequest()) {
    const homeBtn = wrap.querySelector("[data-home-pill]");
    if (homeBtn) {
      homeBtn.onclick = (e) => {
        e.stopPropagation();

        try {
          audioEl.pause();
          audioEl.currentTime = 0;
        } catch (e) { }

        State.pendingPetUnlockVerseId = null;
        clearGameMixState();
        cleanGameMixUrlParams();
        go(Screen.TITLE);
      };
    }
  }

  return makeSlide({ idx, bg: "#1f2d26", navHidden: true, inner: wrap });
}

function screenPetStats(idx) {
  const stats = getBibloPetStats();

  const wrap = document.createElement("div");
  wrap.className = "pet-stats-screen";

  wrap.innerHTML = `
    <div class="pet-stats-shell">
      <div class="biblopet-title-row">
        ${zooBackPillHtml()}
        <div class="pet-stats-heading">BibloPet Stats</div>
        <div class="biblopet-title-spacer"></div>
      </div>

      <div class="pet-stats-subheading">Here’s how your BibloPets are doing.</div>

      <div class="pet-stats-grid">
        <div class="pet-stats-card">
          <div class="pet-stats-emoji">🐾</div>
          <div class="pet-stats-value">${stats.unlocked}/${stats.totalPets}</div>
          <div class="pet-stats-label">Unlocked pets</div>
        </div>

        <div class="pet-stats-card">
          <div class="pet-stats-emoji">🏅</div>
          <div class="pet-stats-value">${stats.medalsEarned}</div>
          <div class="pet-stats-label">Medals earned</div>
        </div>

        <div class="pet-stats-card">
          ${bibloPetStatusImageHtml(
            "happy",
            "pet-stats-status-img"
          )}
          <div class="pet-stats-value">${stats.happy}</div>
          <div class="pet-stats-label">Happy</div>
        </div>

        <div class="pet-stats-card">
          ${bibloPetStatusImageHtml(
            "hungry",
            "pet-stats-status-img"
          )}
          <div class="pet-stats-value">${stats.hungry}</div>
          <div class="pet-stats-label">Hungry</div>
        </div>

        <div class="pet-stats-card">
          ${bibloPetStatusImageHtml(
            "sleeping",
            "pet-stats-status-img"
          )}
          <div class="pet-stats-value">${stats.sleeping}</div>
          <div class="pet-stats-label">Asleep</div>
        </div>
      </div>
    </div>
  `;

  bindZooBackPill(wrap);

  return makeSlide({ idx, bg: "var(--purple)", navHidden: true, inner: wrap });
}

function zookeeperBadgeGroupHtml(
  title,
  badges
) {
  if (!Array.isArray(badges) || !badges.length) {
    return "";
  }

  return `
    <section class="zookeeper-badge-group">
      <h3>${escapeHtml(title)}</h3>

      <div class="zookeeper-badge-grid">
        ${badges.map((badge) => `
          <div class="zookeeper-badge-card">
            <img
              class="zookeeper-badge-img"
              src="${IMG_DIR}daily_zoo_todo/${escapeHtml(badge.asset)}"
              alt="${escapeHtml(badge.label)}"
              draggable="false"
              onerror="this.style.display='none'"
            >
            <div class="zookeeper-badge-label">
              ${escapeHtml(badge.label)}
            </div>
          </div>
        `).join("")}
      </div>
    </section>
  `;
}

function screenZookeeperStats(idx) {
  const profile =
    getProfileApi()
      ?.getActiveProfile?.();
  const zooEscapeStats = window.BibloZooZooStats?.get?.(profile?.id) ||
    { petsRescued: 0, zooBreaksStopped: 0 };
  const loaded = loadDailyTodoRuntime();
  const engine = loaded?.engine;
  const stats = engine?.getStatsForDay?.(
    loaded?.state
  ) || {
    currentStreak: 0,
    bestStreak: 0,
    totalTasks: 0
  };
  const earnedBadges =
    engine?.getEarnedBadgeDefinitions?.(
      stats
    ) || {
      streak: [],
      tasks: [],
      snacks: []
    };
  const hasBadges =
    earnedBadges.streak.length > 0 ||
    earnedBadges.tasks.length > 0 ||
    (earnedBadges.snacks?.length || 0) > 0;
  const profileName =
    String(profile?.name || "Zookeeper")
      .trim() || "Zookeeper";
  const avatarVerseId =
    String(
      profile?.avatarVerseId || ""
    ).trim();
  const wrap = document.createElement("div");
  wrap.className =
    "zookeeper-stats-screen";

  wrap.innerHTML = `
    <div class="zookeeper-stats-shell">
      <div class="biblopet-title-row">
        <button
          class="screen-title-pill no-zoom"
          type="button"
          data-zookeeper-stats-back
          aria-label="Back to Zoo To-Do"
        >
          ${SVG_BACK}
        </button>

        <div class="zookeeper-stats-heading">
          Zookeeper Stats
        </div>

        <div class="biblopet-title-spacer"></div>
      </div>

      <div class="zookeeper-stats-scroll">
        <section class="zookeeper-profile-card">
          ${profilePictureVisualHtml(
            avatarVerseId,
            {
              className:
                "zookeeper-stats-avatar",
              alt:
                `${profileName}’s Zookeeper picture`
            }
          )}

          <div class="zookeeper-profile-name">
            ${escapeHtml(profileName)}
          </div>
        </section>

        <section
          class="zookeeper-stat-list"
          aria-label="Daily To-Do statistics"
        >
          <div class="detail-row zookeeper-stat-row">
            <div class="detail-label">Current Streak</div>
            <div class="zookeeper-stat-value">
              ${stats.currentStreak}
            </div>
          </div>

          <div class="detail-row zookeeper-stat-row">
            <div class="detail-label">Best Streak</div>
            <div class="zookeeper-stat-value">
              ${stats.bestStreak}
            </div>
          </div>

          <div class="detail-row zookeeper-stat-row">
            <div class="detail-label">Total Tasks</div>
            <div class="zookeeper-stat-value">
              ${stats.totalTasks}
            </div>
          </div>
          <div class="detail-row zookeeper-stat-row">
            <div class="detail-label">Snacks Eaten</div>
            <div class="zookeeper-stat-value">
              ${stats.totalSnacksEaten || 0}
            </div>
          </div>
          <div class="detail-row zookeeper-stat-row">
            <div class="detail-label">BibloPets Rescued</div>
            <div class="zookeeper-stat-value">
              ${zooEscapeStats.petsRescued}
            </div>
          </div>
          <div class="detail-row zookeeper-stat-row">
            <div class="detail-label">Zoo Breaks Stopped</div>
            <div class="zookeeper-stat-value">
              ${zooEscapeStats.zooBreaksStopped}
            </div>
          </div>
        </section>

        <section class="zookeeper-badges-section">
          <h2>Badges</h2>

          ${hasBadges
            ? `
              ${zookeeperBadgeGroupHtml(
                "Streak Badges",
                earnedBadges.streak
              )}
              ${zookeeperBadgeGroupHtml(
                "Task Badges",
                earnedBadges.tasks
              )}
              ${zookeeperBadgeGroupHtml(
                "Snack Badges",
                earnedBadges.snacks || []
              )}
            `
            : `
              <div class="zookeeper-badges-empty">
                Complete Daily To-Dos to earn badges!
              </div>
            `}
        </section>
      </div>
    </div>
  `;

  wrap.querySelector(
    "[data-zookeeper-stats-back]"
  )?.addEventListener("click", (event) => {
    event.stopPropagation();
    State.todoInfoPage = "";
    go(Screen.TODO_DEV);
  });

  return makeSlide({
    idx,
    bg: "var(--purple)",
    navHidden: true,
    inner: wrap
  });
}

function screenLearnLevel(idx) {
  const wrap = document.createElement("div");
  wrap.className = "title-screen learn-level-screen";

  wrap.innerHTML = `
    ${homePillHtml()}
    <div class="title-content learn-level-content">
      <h2>How well do you know this verse?</h2>

      <div class="learn-level-stack">
        ${LEARN_LEVEL_OPTIONS.map((opt, i) => `
          <button
            class="learn-level-btn no-zoom"
            data-index="${i}"
            style="background:${opt.color}; color:${opt.textColor};"
          >
            <span class="learn-level-btn-title">${opt.emoji} ${opt.label}</span>
          </button>
        `).join("")}
      </div>
    </div>
  `;

  wrap.querySelectorAll(".learn-level-btn").forEach((btn) => {
    btn.onclick = (e) => {
      e.stopPropagation();
      State.learnLevelIndex = Number(btn.dataset.index);
      learnLevelRun();
    };
  });

  bindHomePill(wrap);

  return makeSlide({ idx, bg: "var(--purple)", navHidden: true, inner: wrap });
}

// The tutorial and New Pet Mission finish at Final Test rather than Practice.
// Show the steps that actually occur, without exposing navigation controls.
function learnInstructionProgressHtml(instructionKey, title) {
  const finishesAtFinal = isTutorialActive() ||
    getDailyNewPetMissionContext()?.source === "daily_new_pet";
  const steps = finishesAtFinal
    ? LEARN_INSTRUCTION_KEYS.slice(0, -1)
    : LEARN_INSTRUCTION_KEYS;
  const activeStep = steps.indexOf(instructionKey);
  if (activeStep < 0) return "";

  return `
    <div
      class="learn-instruction-progress"
      role="img"
      aria-label="Step ${activeStep + 1} of ${steps.length}: ${escapeHtml(title)}"
    >
      ${steps.map((_, index) => `
        <span
          class="learn-instruction-progress-dot${index === activeStep ? " is-current" : ""}"
          aria-hidden="true"
        ></span>
      `).join("")}
    </div>
  `;
}

function screenLearnInstruction(idx) {
  const cfg = getLearnInstructionConfig(State.learnInstructionKey);

  const image = cfg?.image || "verse_listen.png";
  const title = cfg?.title || "";
  const subtext = cfg?.subtext || "";
  const button = cfg?.button || "Continue";
  const instructionButtonEnabled = State.learnInstructionReady;
  const isGamesInstruction = State.learnInstructionKey === "games";
  const showListenBack = State.learnInstructionKey === "listen" &&
    !!State.learnInstructionReturnScreen;
  const actionsClassName =
    `learn-instruction-actions${isGamesInstruction ? " is-split" : ""}`;

  const homeButtonHtml = isGamesInstruction
    ? `
          <button
            class="carousel-main no-zoom learn-instruction-btn learn-instruction-secondary-btn ${State.learnInstructionReady ? "is-ready" : "is-waiting"}"
            id="btnLearnInstructionHome"
            type="button"
            ${State.learnInstructionReady ? "" : "disabled"}
            aria-disabled="${State.learnInstructionReady ? "false" : "true"}"
          >
            Home
          </button>
      `
    : "";

  const inner = document.createElement("div");
  inner.style.display = "flex";
  inner.style.flexDirection = "column";
  inner.style.height = "100%";

  inner.innerHTML = `
    <div class="learn-layout learn-layout-instruction${showListenBack ? " has-listen-back" : ""}">
      ${showListenBack ? `<button class="screen-home-pill no-zoom learn-instruction-back"
        id="btnLearnInstructionBack" type="button" aria-label="Back">${SVG_BACK}</button>` : ""}

      <div class="learn-instruction-card">
        <img
          class="learn-instruction-image"
          src="${IMG_DIR}${image}"
          alt=""
          loading="eager"
          decoding="sync"
          draggable="false"
          onerror="this.style.display='none'">

        <div class="learn-instruction-title">${title}</div>
        <div class="learn-instruction-subtext">${subtext}</div>
        ${learnInstructionProgressHtml(State.learnInstructionKey, title)}

        <div class="${actionsClassName}">
          ${homeButtonHtml}

          <button
            class="carousel-main no-zoom learn-instruction-btn ${instructionButtonEnabled ? "is-ready" : "is-waiting"}"
            id="btnLearnInstructionContinue"
            type="button"
            ${instructionButtonEnabled ? "" : "disabled"}
            aria-disabled="${instructionButtonEnabled ? "false" : "true"}"
          >
            ${button}
          </button>
        </div>
      </div>
    </div>
  `;

  const backBtn = inner.querySelector("#btnLearnInstructionBack");
  if (backBtn) backBtn.onclick = event => {
    event.stopPropagation();
    backFromFirstLearnInstruction();
  };

  const homeBtn = inner.querySelector("#btnLearnInstructionHome");
  if (homeBtn) {
    homeBtn.onclick = () => {
      if (!State.learnInstructionReady) return;

      try {
        audioEl.pause();
        audioEl.currentTime = 0;
      } catch (err) { }

      State.learnInstructionReady = false;
      State.learnInstructionAudioStarted = false;
      State.instructionPlaying = false;
      State.instructionKey = "";

      go(Screen.TITLE);
    };
  }

  const btn = inner.querySelector("#btnLearnInstructionContinue");
  if (btn) {
    btn.onclick = () => {
      if (!State.learnInstructionReady) return;
      continueLearnInstruction();
    };
  }

  runAfterSlide(() => {
    if (State.screen === Screen.LEARN_INSTRUCTION) {
      playLearnInstructionAudio();
    }
  });

  return makeSlide({ idx, bg: "var(--purple)", navHidden: true, inner });
}

function screenListen(idx) {
  const inner = document.createElement("div");
  inner.style.display = "flex";
  inner.style.flexDirection = "column";
  inner.style.height = "100%";

  const isListenSlideExiting = State.screen !== Screen.LISTEN;

  const hasHeardVerse =
    State.listenAutoStarting ||
    State.listenPlaying ||
    State.listenDone ||
    isLearnAudioOverlayRecovery(learnAudioInterrupted) ||
    !!learnAudioResumeAttempt?.recovery &&
      learnAudioResumeAttempt.recovery.screen === Screen.LISTEN ||
    isListenSlideExiting ||
    (State.instructionPlaying && State.instructionKey === "meaning");

  const listenDisplayText =
    hasHeardVerse ? VERSE_TEXT : "";

  const listenDisplayFitClass =
    hasHeardVerse
      ? getVerseFitClass(VERSE_TEXT)
      : "verse-fit-short";

  inner.innerHTML = `
    <div class="learn-layout learn-screen learn-screen-listen learn-layout-coach-centered">
      <div class="learn-ref learn-instruction-line">
        ${learnInstructionLineHtml("Listen as the verse is read.")}
      </div>

      <div class="learn-verse learn-stage learn-stage-card learn-stage-smart ${listenDisplayFitClass}">
        ${smartLearnTextHtml({
      title: hasHeardVerse ? verseIdToRef(VERSE_ID, "") : "",
      body: listenDisplayText,
      extraClass: hasHeardVerse ? "smart-learn-text-verse" : "smart-learn-text-placeholder"
    })}
      </div>

      <div class="learn-coach learn-bottom-zone">
        <div>
          ${
            hasHeardVerse && getLearnTranslationName()
              ? `
                <div class="coach-text">
                  ${escapeHtml(getLearnTranslationName())}
                </div>
              `
              : ``
          }

          ${isNativeLearnListenMode() && nativeListenError &&
               !State.listenPlaying ? `
            <p role="status" class="coach-text">${escapeHtml(nativeListenError)}</p>
          ` : ""}
          <div class="coach-actions">
            ${(
        isListenSlideExiting ||
        State.listenPlaying ||
        State.instructionPlaying ||
        isLearnAudioOverlayRecovery(learnAudioInterrupted) ||
        !!learnAudioResumeAttempt?.recovery &&
          learnAudioResumeAttempt.recovery.screen === Screen.LISTEN ||
        (State.listenAutoStarting && !State.listenAutoFallbackReady)
      )
        ? ``
        : `
                  <button class="carousel-main no-zoom" id="btnListenPlay" style="max-width:520px;">
                    ${State.listenDone
          ? "What It Means"
          : State.listenAutoFallbackReady
              ? "Tap to Play Verse"
              : "🔊 Read it to me"
        }
                  </button>
                `
      }
          </div>
        </div>
      </div>
    </div>
  `;

  const btn = inner.querySelector("#btnListenPlay");
  if (btn) {
    btn.onclick = async () => {
      if (State.listenDone) {
        startLearnInstruction("meaning");
        return;
      }

      listenPlay();
    };
  }

  scheduleSmartLearnTextFit(inner);

  return makeSlide({ idx, bg: "var(--purple)", navHidden: true, inner });
}

function screenMeaning(idx) {
  const inner = document.createElement("div");
  inner.style.display = "flex";
  inner.style.flexDirection = "column";
  inner.style.height = "100%";

  inner.innerHTML = `
    <div class="learn-layout learn-screen learn-screen-meaning learn-layout-meaning">
      <div class="learn-ref learn-instruction-line">
        ${learnInstructionLineHtml("Listen to what this verse means.")}
      </div>

      <div class="learn-verse learn-stage learn-stage-card learn-stage-smart learn-verse-meaning">
        ${smartLearnTextHtml({
      title: "What It Means...",
      body: VERSE_MEANING,
      extraClass: "smart-learn-text-meaning"
    })}
      </div>

      ${State.meaningError ? `
        <div class="learn-meaning-retry">
          <p role="status" aria-live="polite">Sound isn't ready yet.</p>
          <button type="button" id="btnMeaningRetry"
            class="carousel-main no-zoom learn-bottom-action-btn">Try Again</button>
        </div>` : ""}
    </div>
  `;

  const retry = inner.querySelector("#btnMeaningRetry");
  if (retry) retry.onclick = () => startMeaningFromGesture(State.meaningRetryPositionMs);

  scheduleSmartLearnTextFit(inner);

  return makeSlide({ idx, bg: "var(--purple)", navHidden: true, inner });
}

function learnSequenceHeaderHtml(mode, instruction) {
  const screen = mode === "chunk" ? Screen.CHUNKS : Screen.ECHO;
  const paused = State.learnManualPause?.mode === mode;
  const running = mode === "chunk" ? State.chunkRunning : State.echoRunning;
  const verifying = learnAudioResumeAttempt?.recovery?.mode === mode;
  if (State.screen !== screen || (!paused && !running && !verifying) ||
      (learnAudioInterrupted && !verifying)) return learnInstructionLineHtml(instruction);
  const resume = paused || (verifying && learnAudioResumeAttempt.manualPause);
  return `<button type="button" class="carousel-main learn-sequence-control no-zoom${resume && !verifying ? " learn-sequence-resume" : ""}"
    data-learn-sequence-toggle aria-label="${resume ? "Resume" : "Pause"}"${verifying ? " disabled" : ""}>
    <span class="learn-sequence-symbol ${resume ? "is-resume" : "is-pause"}" aria-hidden="true"></span>
    <span>${resume ? "Resume" : "Pause"}</span>
  </button>`;
}

function bindLearnSequenceControl(root) {
  const button = root.querySelector("[data-learn-sequence-toggle]");
  if (button) button.onclick = event => {
    event.stopPropagation();
    if (State.learnManualPause) resumeLearnSequenceManually();
    else pauseLearnSequenceManually();
  };
}

function screenChunks(idx) {
  const inner = document.createElement("div");
  inner.style.display = "flex";
  inner.style.flexDirection = "column";
  inner.style.height = "100%";

  const learnParts = getLearnAudioParts();
  const isChunkSlideExiting = State.screen !== Screen.CHUNKS;

  let buttonLabel = "▶ Start";
  if (State.chunkPassCount === 1) {
    buttonLabel = "One More Time";
  } else if (State.chunkPassCount >= 2) {
    buttonLabel = "Echo the Verse";
  }

  const showChunkAction = !(
    isChunkSlideExiting ||
    State.learnManualPause?.mode === "chunk" ||
    State.chunkRunning ||
    isLearnAudioOverlayRecovery(learnAudioInterrupted) ||
    !!learnAudioResumeAttempt?.recovery &&
      learnAudioResumeAttempt.recovery.screen === Screen.CHUNKS ||
    State.instructionPlaying ||
    (State.chunkAutoStarting && !State.chunkAutoFallbackReady)
  );

  const chunkBottomHtml = showChunkAction
    ? `
      <div class="learn-coach learn-bottom-zone">
        ${isNativeLearnTracksMode() && nativeLearnTrackError
          ? `<p class="coach-text" role="status">${escapeHtml(nativeLearnTrackError)}</p>`
          : ""}
        <div class="coach-actions">
          <button class="carousel-main no-zoom" id="btnChunks" style="max-width:520px;">
            ${buttonLabel}
          </button>
        </div>
      </div>
    `
    : `
      <div class="learn-stage-bottom-spacer" aria-hidden="true"></div>
    `;

  inner.innerHTML = `
    <div class="learn-layout learn-screen learn-screen-chunks learn-layout-coach-centered${showChunkAction ? "" : " learn-screen-stage-expanded"}">
      <div class="learn-ref learn-instruction-line">
        ${learnSequenceHeaderHtml("chunk", "Listen for each chunk.")}
      </div>

      <div class="learn-verse learn-stage learn-stage-card learn-chunk-stage-card ${getVerseFitClass(VERSE_TEXT)}">
        ${learnChunkStageHtml(learnParts, getChunkVisibleCount(learnParts))}
      </div>

      ${chunkBottomHtml}
    </div>
  `;

  bindLearnSequenceControl(inner);
  const btn = inner.querySelector("#btnChunks");
  if (btn) {
    btn.onclick = async () => {
      if (State.chunkPassCount >= 2) {
        goToEchoAndStart();
        return;
      }

      primeNativeLearnTracks(); // explicit Start retry tap
      await startChunkFlow();
    };
  }

  scheduleSmartLearnTextFit(inner);

  return makeSlide({ idx, bg: "var(--purple)", navHidden: true, inner });
}

function screenEcho(idx) {
  const inner = document.createElement("div");
  inner.style.display = "flex";
  inner.style.flexDirection = "column";
  inner.style.height = "100%";

  const learnParts = getLearnAudioParts();
  const isEchoSlideExiting = State.screen !== Screen.ECHO;

  const showEchoAction = !(
    isEchoSlideExiting ||
    State.learnManualPause?.mode === "echo" ||
    State.echoRunning ||
    isLearnAudioOverlayRecovery(learnAudioInterrupted) ||
    !!learnAudioResumeAttempt?.recovery &&
      learnAudioResumeAttempt.recovery.screen === Screen.ECHO ||
    State.instructionPlaying ||
    (State.echoAutoStarting && !State.echoAutoFallbackReady)
  );

  const echoBottomHtml = showEchoAction
    ? `
      <div class="learn-coach learn-bottom-zone">
        ${isNativeLearnTracksMode() && nativeLearnTrackError
          ? `<p class="coach-text" role="status">${escapeHtml(nativeLearnTrackError)}</p>`
          : ""}
        <div class="coach-actions">
          <button class="carousel-main no-zoom" id="btnEcho" style="max-width:520px;">
            ${State.echoDone ? (hideWordsPerRound() === 2 ? "Remove Words" : "Remove a Word") : "▶ Start Echo"}
          </button>
        </div>
      </div>
    `
    : `
      <div class="learn-stage-bottom-spacer" aria-hidden="true"></div>
    `;

  inner.innerHTML = `
    <div class="learn-layout learn-screen learn-screen-echo learn-layout-coach-centered${showEchoAction ? "" : " learn-screen-stage-expanded"}">
      <div class="learn-ref learn-instruction-line">
        ${learnSequenceHeaderHtml("echo", "Echo each chunk after it turns yellow.")}
      </div>

      <div class="learn-verse learn-stage learn-stage-card learn-echo-stage-card ${getVerseFitClass(VERSE_TEXT)}">
        ${learnEchoStageHtml(learnParts)}
      </div>

      ${echoBottomHtml}
    </div>
  `;

  bindLearnSequenceControl(inner);
  const btn = inner.querySelector("#btnEcho");
  if (btn) {
    btn.onclick = async () => {
      if (State.echoDone) {
        goToHideAndStartRound();
        return;
      }

      primeNativeLearnTracks();
      await startEchoFlow();
    };
  }

  scheduleSmartLearnTextFit(inner);

  return makeSlide({ idx, bg: "var(--purple)", navHidden: true, inner });
}


function screenHide(idx) {
  const inner = document.createElement("div");
  inner.style.display = "flex";
  inner.style.flexDirection = "column";
  inner.style.height = "100%";

  const hiddenNow = Math.min(State.hideCount, planMixed.length);
  const done = hiddenNow >= planMixed.length;

  const removeLabel = hideWordsPerRound() === 2 ? "Remove Words" : "Remove a Word";
  const removeAnotherLabel = hideWordsPerRound() === 2 ? "Remove More Words" : "Remove Another";
  let buttonLabel = removeLabel;

  if (done) {
    buttonLabel = "Test Your Progress";
  } else if (hiddenNow > 0) {
    buttonLabel = removeAnotherLabel;
  }

  const hideTransitionClass = State.hideTransitionPhase
    ? ` is-transitioning-${State.hideTransitionPhase}`
    : "";

  const hideBottomHtml = State.sayVerseActive
    ? `
      <div class="learn-progress-action-slot">
        <div
          class="learn-say-verse-prompt${State.hideTransitionPhase === "in" ? " is-waiting-for-verse" : ""}"
          role="status"
          aria-live="polite"
        >
          <div class="learn-say-verse-prompt-text">
            Say the Verse Out Loud
          </div>
        </div>
      </div>
    `
    : (
      State.instructionPlaying ||
      (State.hideAutoStarting && !State.hideAutoFallbackReady)
    )
      ? `
        <div class="learn-progress-action-slot" aria-hidden="true"></div>
      `
      : `
        <div class="learn-progress-action-slot">
          <button
            class="carousel-main no-zoom learn-bottom-action-btn learn-remove-action-btn"
            id="btnRemoveWord"
          >
            ${buttonLabel}
          </button>
        </div>
      `;

  inner.innerHTML = `
    <div class="learn-layout learn-screen learn-screen-remove learn-layout-coach-centered">
      <div class="learn-ref learn-instruction-line">
        ${learnInstructionLineHtml("Say the verse before more words disappear.")}
      </div>

      <div class="learn-verse learn-stage learn-stage-card learn-stage-smart missing-words-theme learn-hide-transition-card${hideTransitionClass} ${getVerseFitClass(VERSE_TEXT)}">
        <div
          class="smart-learn-text smart-learn-text-remove"
          data-smart-learn-text
          data-smart-fit-text="${escapeHtml(VERSE_TEXT)}"
        >
          <div class="smart-learn-title">${escapeHtml(verseIdToRef(VERSE_ID, ""))}</div>
          <div class="smart-learn-body" id="verseStage"></div>
        </div>


      </div>

      <div class="learn-coach learn-bottom-zone learn-progress-bottom-zone">
        ${hideBottomHtml}
      </div>
    </div>
  `;

  inner.querySelector("#verseStage").appendChild(verseNode());

  scheduleSmartLearnTextFit(inner);

  const btnRemove = inner.querySelector("#btnRemoveWord");
  if (btnRemove) {
    btnRemove.onclick = async () => {
      if (done) {
        startLearnInstruction("final");
        return;
      }

      await startHideRoundWithTransition();
    };
  }

  return makeSlide({ idx, bg: "var(--purple)", navHidden: true, inner });
}

function screenFinalRecall(idx) {
  const inner = document.createElement("div");
  inner.style.display = "flex";
  inner.style.flexDirection = "column";
  inner.style.height = "100%";

  let finalBottomHtml = State.finalRecallAutoFallbackReady
    ? `
      <div class="learn-progress-action-slot">
        <button
          class="carousel-main no-zoom learn-bottom-action-btn"
          id="btnFinalStart"
        >
          Begin Test
        </button>
      </div>
    `
    : `<div class="learn-progress-action-slot" aria-hidden="true"></div>`;

  if (State.finalRecallActive) {
    finalBottomHtml = `
      <div class="learn-progress-action-slot">
        <div class="learn-bottom-progress" aria-label="Time remaining">
          <div
            class="learn-bottom-progress-bar"
            id="finalRecallBar"
            style="width:${getFinalRecallPct() * 100}%"
          ></div>
        </div>
      </div>
    `;
  } else if (State.finalRecallDone && !State.finalRecallRevealed) {
    finalBottomHtml = `
      <div class="learn-progress-action-slot">
        <button
          class="carousel-main no-zoom learn-bottom-action-btn"
          id="btnFinalReveal"
        >
          Reveal Verse
        </button>
      </div>
    `;
  } else if (State.finalRecallRevealed) {
    finalBottomHtml = `
      <div class="learn-progress-action-slot">
        <button
          class="carousel-main no-zoom learn-bottom-action-btn"
          id="btnFinalGames"
        >
          Practice time
        </button>
      </div>
    `;
  }

  inner.innerHTML = `
    <div class="learn-layout learn-screen learn-screen-final learn-layout-coach-centered final-recall-layout">
      <div class="learn-ref learn-instruction-line">
        ${learnInstructionLineHtml("Try the verse with only hints.")}
      </div>

      <div class="learn-verse learn-stage learn-stage-card learn-stage-smart missing-words-theme ${getVerseFitClass(VERSE_TEXT)}">
        <div
          class="smart-learn-text smart-learn-text-final"
          data-smart-learn-text
          data-smart-fit-text="${escapeHtml(VERSE_TEXT)}"
        >
          <div class="smart-learn-title">${escapeHtml(verseIdToRef(VERSE_ID, ""))}</div>
          <div class="smart-learn-body" id="finalRecallStage"></div>
        </div>
      </div>

      <div class="learn-coach learn-bottom-zone learn-progress-bottom-zone">
        ${finalBottomHtml}
      </div>
    </div>
  `;

  inner
    .querySelector("#finalRecallStage")
    .appendChild(finalRecallNode(State.finalRecallRevealed));

  scheduleSmartLearnTextFit(inner);

  const btnFinalStart = inner.querySelector("#btnFinalStart");
  if (btnFinalStart) {
    btnFinalStart.onclick = () => {
      startFinalRecallFlow();
    };
  }

  const btnFinalReveal = inner.querySelector("#btnFinalReveal");
  if (btnFinalReveal) {
    btnFinalReveal.onclick = () => {
      State.finalRecallRevealed = true;
      render();
    };
  }

  const btnFinalGames = inner.querySelector("#btnFinalGames");
  if (btnFinalGames) {
    btnFinalGames.onclick = () => {
      if (
        getDailyNewPetMissionContext()
          ?.source === "daily_new_pet"
      ) {
        if (completeDailyNewPetLearn()) {
          return;
        }

        showDialog({
          title: "Mission Could Not Finish",
          body:
            "Your verse progress is safe. Return to the mission and try Continue Learning again.",
          actions: [
            dlgBtn("Return to Mission", {
              onClick: () => {
                closeDialog();
                returnFromDailyNewPetLearn();
              }
            })
          ]
        });
        return;
      }

      if (isTutorialActive()) {
        returnFromTutorialFinalTest();
        return;
      }

      startLearnInstruction("games");
    };
  }

  if (State.finalRecallActive) {
    const animate = () => {
      const pct = getFinalRecallPct();
      const currentBar = document.getElementById("finalRecallBar");

      if (currentBar) {
        currentBar.style.width = (pct * 100) + "%";
      }

      if (pct > 0 && State.finalRecallActive) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  }

  return makeSlide({ idx, bg: "var(--purple)", navHidden: true, inner });
}

function screenCelebration(idx) {

  const wrap = document.createElement("div");
  wrap.className = "celebration-screen";

  wrap.innerHTML = `
    <canvas id="fireworksCanvas"></canvas>

    <h2>Great job learning the verse!</h2>
    <div class="celebration-prompt">Practice the verse to unlock a new BibloPet! 🐾</div>

    <div class="celebration-actions">
      <button class="carousel-main no-zoom" id="btnCelebrateTitle">Title Screen</button>
      <button class="carousel-main no-zoom" id="btnCelebrateGames">Practice</button>
    </div>
  `;

  const canvas = wrap.querySelector("#fireworksCanvas");
  setTimeout(() => {
    if (State.screen === Screen.CELEBRATION) {
      startFireworks(canvas);
    }
  }, 0);

  wrap.querySelector("#btnCelebrateTitle").onclick = () => {
    stopFireworks();
    go(Screen.TITLE);
  };

  wrap.querySelector("#btnCelebrateGames").onclick = () => {
    stopFireworks();
    go(Screen.PRACTICE_HUB);
  };

  return makeSlide({ idx, bg: "var(--purple)", navHidden: true, inner: wrap });
}

function screenPracticeGate(idx) {
  const wrap = document.createElement("div");
  wrap.className = "title-screen learn-level-screen";

  wrap.innerHTML = `
    ${homePillHtml()}
    <div class="title-content learn-level-content practice-gate-content">
      <div class="practice-gate-stack">
        <img
          class="practice-gate-image"
          src="${IMG_DIR}verse_wait_hand.png"
          alt="Yellow hand"
        />

        <div class="practice-gate-title">WAIT!</div>

        <div class="practice-gate-text">
          You need to know the verse a bit to play these games.
        </div>

        <button class="carousel-main no-zoom" id="btnPracticeGate" style="max-width:520px;">
          Next
        </button>
      </div>
    </div>
  `;

  const btn = wrap.querySelector("#btnPracticeGate");
  if (btn) {
    btn.onclick = () => {
      resetLearn(false);
      go(Screen.LEARN_LEVEL);
    };
  }

  bindHomePill(wrap);

  return makeSlide({ idx, bg: "var(--purple)", navHidden: true, inner: wrap });
}

// Child-facing Read My Verse picker (not DEV tooling or Daily task credit).
// Keep internal Read activity IDs unchanged to preserve assigned Daily reviews.
const LISTEN_ACTIVITY_CARDS = Object.freeze([
  { id: "balloons", title: "Balloons", iconImage: IMG_DIR + "game_icons/app_icon_balloons.png", cardColor: "#ffc751", cardTextColor: "#333333" },
  { id: "fish", title: "Fish", iconImage: IMG_DIR + "game_icons/app_icon_fish.png", cardColor: "#40b9c5", cardTextColor: "#0d454b" },
  { id: "typewriter", title: "Typewriter", iconImage: IMG_DIR + "game_icons/app_icon_typewriter.png", cardColor: "#7f66c6", cardTextColor: "#ffffff" },
  { id: "keyboard", title: "Keyboard", iconImage: IMG_DIR + "game_icons/app_icon_keyboard.png", cardColor: "#444444", cardTextColor: "#ffffff" },
  { id: "unscramble", title: "Unscramble", iconImage: IMG_DIR + "game_icons/app_icon_unscramble.png", cardColor: "#a7cb6f", cardTextColor: "#333333" },
  { id: "star_wars", title: "Space", iconImage: IMG_DIR + "game_icons/app_icon_verse_crawl.png", cardColor: "#f2f2f2", cardTextColor: "#333333" },
  { id: "tap_words_order", title: "Tap in Order", iconImage: IMG_DIR + "game_icons/app_icon_tap_words_in_order.png", cardColor: "#7f66c6", cardTextColor: "#ffffff" },
  { id: "chunk_sequence", title: "Sound Sequence", iconImage: IMG_DIR + "game_icons/app_icon_chunk_audio_matching.png", cardColor: "#ff5a51", cardTextColor: "#ffffff" }
].map((item) => Object.freeze(item)));

function screenLearnHub(idx) {
  [
    IMG_DIR + "game_icons/app_icon_review_verse.png",
    IMG_DIR + "game_icons/app_icon_listen_to_verse.png",
    ...LISTEN_ACTIVITY_CARDS.map((item) => item.iconImage)
  ].forEach(preloadPracticeMenuImage);

  const wrap = document.createElement("div");
  wrap.className = "title-screen practice-screen";
  wrap.innerHTML = `
    <div class="title-content practice-content">
      <div class="practice-title-row">
        ${homePillHtml()}
        <h2 id="learnHubTitle">Learn</h2>
        <div class="practice-title-spacer" aria-hidden="true"></div>
      </div>
      <div class="practice-scroll-wrap">
        <div class="practice-card-list">
          ${renderPracticeHubCard({
            id: "learn-again", title: "Learn Again", icon: "📖",
            iconImage: IMG_DIR + "game_icons/app_icon_review_verse.png",
            iconAlt: "Learn Again", cardColor: "#ffc751", cardTextColor: "#333333"
          })}
          ${renderPracticeHubCard({
            id: "listen-activities", title: "Listen", icon: "🔊",
            iconImage: IMG_DIR + "game_icons/app_icon_listen_to_verse.png",
            iconAlt: "Listen", cardColor: "#7f66c6", cardTextColor: "#ffffff"
          })}
        </div>
      </div>
    </div>
    <div class="practice-scroll-vignette" aria-hidden="true"></div>
  `;
  bindHomePill(wrap);
  wrap.querySelectorAll("[data-practice-hub-choice]").forEach((btn) => {
    btn.onclick = (event) => {
      event.stopPropagation();
      if (btn.dataset.practiceHubChoice === "learn-again") {
        State.learnLevel = "not_at_all";
        State.learnStartScreen = Screen.LISTEN;
        resetLearn(false);
        startLearnInstruction("listen");
      } else if (btn.dataset.practiceHubChoice === "listen-activities") {
        go(Screen.LISTEN_ACTIVITIES);
      }
    };
  });
  return makeSlide({ idx, bg: "var(--purple)", navHidden: true, inner: wrap });
}

function screenListenActivities(idx) {
  const wrap = document.createElement("div");
  wrap.className = "title-screen practice-screen";
  wrap.innerHTML = `
    <div class="title-content practice-content">
      <div class="practice-title-row">
        ${practiceBackPillHtml("Back to Learn")}
        <h2 id="listenActivitiesTitle">Listen Activities</h2>
        <div class="practice-title-spacer" aria-hidden="true"></div>
      </div>
      <div class="practice-scroll-wrap">
        <div class="practice-card-list">
          ${LISTEN_ACTIVITY_CARDS.map((item) => renderPracticeHubCard({
            id: item.id, title: item.title, icon: "🔊", iconImage: item.iconImage,
            iconAlt: item.title, cardColor: item.cardColor,
            cardTextColor: item.cardTextColor
          })).join("")}
        </div>
      </div>
    </div>
    <div class="practice-scroll-vignette" aria-hidden="true"></div>
  `;
  const back = wrap.querySelector("[data-practice-back-pill]");
  if (back) back.onclick = (event) => {
    event.stopPropagation();
    go(Screen.LEARN_HUB);
  };
  wrap.querySelectorAll("[data-practice-hub-choice]").forEach((btn) => {
    btn.onclick = (event) => {
      event.stopPropagation();
      const activityId = btn.dataset.practiceHubChoice;
      const module = window.BibloZooReadMyVerse;
      const verse = VERSE_LIST.find((item) => item?.id === VERSE_ID);
      const profileId = getProfileApi()?.getActiveProfileId?.() || "";
      if (!State.hasLearnedVerse || !verse || !profileId ||
          !module?.isActivityEligibleForVerse?.(activityId, verse)) {
        showDialog({
          title: "Choose another verse",
          body: "This activity needs verse audio chunks that aren't available for this verse.",
          actions: [dlgBtn("OK", { onClick: closeDialog })]
        });
        return;
      }
      const context = {
        source: "learn_listen_activities",
        profileId, verseId: VERSE_ID, readActivityId: activityId,
        readTestMode: "normal"
      };
      if (!module.startForVerse(VERSE_ID, activityId, context)) {
        showDialog({
          title: "Activity isn't ready",
          body: "Try another verse or choose a different Listen Activity.",
          actions: [dlgBtn("OK", { onClick: closeDialog })]
        });
        return;
      }
      // Start native sound synchronously inside the genuine card tap.
      // Returning from the activity never creates a synthetic Daily task.
      if (!transitionToAppScreen(Screen.READ_MY_VERSE)) module.stopSession?.();
    };
  });
  return makeSlide({ idx, bg: "var(--purple)", navHidden: true, inner: wrap });
}

function screenPracticeHub(idx) {
  preloadPracticeHubImages();
  preloadPracticeListImages();

  const wrap = document.createElement("div");
  wrap.className = "title-screen practice-screen";

  const tutorialPracticeMode = State.tutorialPracticeMode && isTutorialActive();

  const cardsHtml = tutorialPracticeMode
    ? `
      ${renderPracticeHubCard({
      id: "games",
      title: "Games",
      icon: "🎮",
      iconImage: IMG_DIR + "app_icon_controller.png",
      iconAlt: "Games",
      cardColor: "#ffc751",
      cardTextColor: "#333333"
    })}
    `
    : `
      ${renderPracticeHubCard({
      id: "games",
      title: "Games",
      icon: "🎮",
      iconImage: IMG_DIR + "app_icon_controller.png",
      iconAlt: "Games",
      cardColor: "#ffc751",
      cardTextColor: "#333333"
    })}

      ${renderPracticeHubCard({
      id: "flashcards",
      title: "Flashcards",
      icon: "🧠",
      iconImage: "flashcards/flashcards_mascot.png",
      iconAlt: "Flashcards",
      cardColor: "#7f66c6",
      cardTextColor: "#ffffff"
    })}

      ${renderPracticeHubCard({
      id: "playground",
      title: "Playground",
      icon: "🛝",
      iconImage: IMG_DIR + "app_icon_slide.png",
      iconAlt: "Playground",
      cardColor: "#a7cb6f",
      cardTextColor: "#ffffff"
    })}
    `;

  const headerHtml = practiceHubHeaderHtml();

  wrap.innerHTML = `
    <div class="title-content practice-content">
      <div class="practice-title-row">
        ${homePillHtml()}
        ${headerHtml}
        <div class="practice-title-spacer" aria-hidden="true"></div>
      </div>

      <div class="practice-scroll-wrap">
        <div class="practice-card-list">
          ${cardsHtml}
        </div>
      </div>
    </div>

    <div class="practice-scroll-vignette" aria-hidden="true"></div>
  `;

  if (tutorialPracticeMode) {
    bindTutorialPracticeHomePill(wrap);
  } else {
    bindHomePill(wrap);
  }

  wrap.querySelectorAll("[data-practice-hub-choice]").forEach((btn) => {
    btn.onclick = (e) => {
      e.stopPropagation();

      const choice = btn.dataset.practiceHubChoice;

      if (choice === "games") {
        go(Screen.PRACTICE);
        return;
      }

      if (choice === "flashcards") {
        const flashcards = window.BibloZooFlashcards;
        const todo = State.activeTodo;
        const careTask = todo && todo.verseId === VERSE_ID &&
          (todo.type === "feed_pet" || todo.type === "wake_pet");
        const profileId = getProfileApi()?.getActiveProfileId?.() || "";

        // Flashcards are internal; unlike external games, they need the
        // Zoo To-Do launch context explicitly passed into their session.
        if (careTask && profileId) {
          if (!flashcards?.startForVerse?.(VERSE_ID, {
            source: "zoo_todo",
            type: todo.type,
            verseId: VERSE_ID,
            petName: todo.petName,
            petEmoji: todo.petEmoji,
            profileId
          })) return;
        } else {
          flashcards?.start?.();
        }

        go(Screen.FLASHCARDS);
        return;
      }

      if (choice === "playground") {
        go(Screen.PLAYGROUND);
      }
    };
  });

  return makeSlide({ idx, bg: "var(--purple)", navHidden: true, inner: wrap });
}

function screenPractice(idx) {
  const wrap = document.createElement("div");
  wrap.className = "title-screen practice-screen";

  const practiceGames = getPracticeGames();
  const verseProgress = getVerseProgress(VERSE_ID);
  const tutorialPracticeMode = State.tutorialPracticeMode && isTutorialActive();
  const gameMixHtml = tutorialPracticeMode ? "" : renderGameMixCard();

  const cardsHtml = practiceGames.length
    ? `
      ${gameMixHtml}

      <div class="practice-pick-heading">
        Pick a Game
      </div>

      ${practiceGames.map(game => renderPracticeGameCard(game, verseProgress)).join("")}
    `
    : `
      <div class="practice-empty-card">
        <div class="practice-empty-title">No Practice Games</div>
        <div class="practice-empty-text">No games are available right now.</div>
      </div>
    `;

  wrap.innerHTML = `
    <div class="title-content practice-content">
      <div class="practice-title-row">
        ${practiceBackPillHtml()}
        <h2 id="practiceTitle">${tutorialPracticeMode ? "Practice Your Verse" : "Practice Games"}</h2>
        <div class="practice-title-spacer" aria-hidden="true"></div>
      </div>

      <div class="practice-scroll-wrap">
        <div class="practice-card-list">
          ${cardsHtml}
        </div>
      </div>
    </div>

    <div class="practice-scroll-vignette" aria-hidden="true"></div>
  `;

  bindPracticeBackPill(wrap);

  const gameMixBtn = wrap.querySelector("[data-practice-game-mix]");
  if (gameMixBtn) {
    gameMixBtn.onclick = (e) => {
      e.stopPropagation();
      startGameMix();
    };
  }

  wrap.querySelectorAll("[data-practice-game-id]").forEach((btn) => {
    btn.onclick = (e) => {
      e.stopPropagation();

      const gameId = btn.dataset.practiceGameId;
      const game = practiceGames.find(g => g.id === gameId);

      if (!game) return;

      State.practiceIndex = Math.max(0, practiceGames.findIndex(g => g.id === gameId));

      if (game.source === "external") {
        launchExternalGame(game.manifest);
        return;
      }

      console.warn("Practice game is not external and cannot be launched:", game);
    };
  });

  const practiceTitle = wrap.querySelector("#practiceTitle");
  if (practiceTitle) {
    if (allowDevShortcuts()) bindLongPress(practiceTitle, {
      delay: HIDDEN_PRACTICE_LONG_PRESS_MS,
      onLongPress: () => launchHiddenPracticeGame()
    });
  }

  return makeSlide({ idx, bg: "var(--purple)", navHidden: true, inner: wrap });
}

function screenPlayground(idx) {
  const wrap = document.createElement("div");
  wrap.className = "title-screen practice-screen";

  const activities = getPlaygroundActivities();

  const cardsHtml = activities.length
    ? `
      <div class="practice-pick-heading">
        Pick an Activity
      </div>

      ${activities.map(activity => renderPlaygroundActivityCard(activity)).join("")}
    `
    : `
      <div class="practice-empty-card">
        <div class="practice-empty-title">No Playground Activities</div>
        <div class="practice-empty-text">No activities are available right now.</div>
      </div>
    `;

  wrap.innerHTML = `
    <div class="title-content practice-content">
      <div class="practice-title-row">
        ${practiceBackPillHtml()}
        <h2 id="playgroundTitle">Playground</h2>
        <div class="practice-title-spacer" aria-hidden="true"></div>
      </div>

      <div class="practice-scroll-wrap">
        <div class="practice-card-list">
          ${cardsHtml}
        </div>
      </div>
    </div>

    <div class="practice-scroll-vignette" aria-hidden="true"></div>
  `;

  bindPracticeBackPill(wrap);

  wrap.querySelectorAll("[data-playground-activity-id]").forEach((btn) => {
    btn.onclick = (e) => {
      e.stopPropagation();

      const activityId = btn.dataset.playgroundActivityId;
      const activity = activities.find(item => item.id === activityId);

      if (!activity) return;

      if (activity.source === "external") {
        launchExternalPlaygroundActivity(activity.manifest);
        return;
      }

      console.warn("Playground activity is not external and cannot be launched:", activity);
    };
  });

  return makeSlide({ idx, bg: "var(--purple)", navHidden: true, inner: wrap });
}

function screenGameMixFinished(idx) {
  const wrap = document.createElement("div");
  wrap.className = "title-screen game-mix-finished-screen";

  wrap.innerHTML = `
    <div class="game-mix-finished-card">
      <img
        class="game-mix-finished-image"
        src="${IMG_DIR}icon_game_mix_ending.png"
        alt=""
        aria-hidden="true"
        draggable="false"
      >
      <div class="game-mix-finished-title">Mix Finished!</div>
      <div class="game-mix-finished-text">You completed every game.</div>

      <div class="game-mix-finished-actions">
        <button class="carousel-main no-zoom" id="btnPlayAnotherMix" type="button">
          Play Another Mix
        </button>

        <button class="carousel-main no-zoom" id="btnEndMix" type="button">
          End Mix
        </button>
      </div>
    </div>
  `;

  const playAnotherBtn = wrap.querySelector("#btnPlayAnotherMix");
  if (playAnotherBtn) {
    playAnotherBtn.onclick = () => {
      if (gameMixFinishedPreview) {
        gameMixFinishedPreview = false;
        go(Screen.TITLE);
        return;
      }
      startGameMix();
    };
  }

  const endBtn = wrap.querySelector("#btnEndMix");
  if (endBtn) {
    endBtn.onclick = () => {
      if (gameMixFinishedPreview) {
        gameMixFinishedPreview = false;
        go(Screen.TITLE);
        return;
      }
      clearGameMixState();
      go(Screen.TITLE);
    };
  }

  return makeSlide({ idx, bg: "var(--purple)", navHidden: true, inner: wrap });
}

/* =========================
   7. Main Render
   ========================= */
function render() {
  // The picker DOM is about to be replaced; do not retain its modal or focus.
  if (typeof newVersePickerInfo !== "undefined" && newVersePickerInfo) closeDialog();
  let savedDetailScrollTop = 0;
  let savedMyVersesScrollTop = 0;
  const pickerScrollSelector =
    ".new-verse-picker-screen .practice-scroll-wrap";
  // Also preserve the outgoing picker while another screen slides in.
  const savedPickerScrollTop =
    app.querySelector(pickerScrollSelector)?.scrollTop;

  if (State.screen === Screen.VERSE_DETAIL) {
    const existingDetailScroll = document.querySelector(".detail-scroll");
    if (existingDetailScroll) {
      savedDetailScrollTop = existingDetailScroll.scrollTop;
    }
  }

  if (State.screen === Screen.MY_VERSES) {
    const existingMyVersesScroll =
      document.querySelector(
        ".my-verses-screen .practice-scroll-wrap"
      );

    if (existingMyVersesScroll) {
      savedMyVersesScrollTop =
        existingMyVersesScroll.scrollTop;
    }
  }

  // Keep the *actual* revealed unlock slide during its exit transition.
  // Rebuilding it would lose "is-revealed", restart the box-drop animation,
  // and lose the pet's identity after pendingPetUnlockVerseId is cleared.
  const petUnlockIdx = screenToIndex(Screen.PET_UNLOCK);
  const departingPetUnlockSlide =
    State.isSliding && State.transitionFromIdx === petUnlockIdx
      ? Array.from(app.children).find((child) =>
          child.classList.contains("slide") &&
          Number(child.dataset.idx) === petUnlockIdx
        )
      : null;

  app.innerHTML = "";

  const currentIdx = screenToIndex(State.screen);

  let indicesToRender;
  if (State.isSliding) {
    indicesToRender = [State.transitionFromIdx, State.transitionToIdx];
  } else {
    indicesToRender = [currentIdx];
  }

  const uniq = Array.from(new Set(indicesToRender.filter(i => i !== null && i >= 0)));
  for (const idx of uniq) {
    const screen =
      SCREEN_ORDER[idx];
    let slide = idx === petUnlockIdx ? departingPetUnlockSlide : null;
    if (screen === Screen.INTRO) slide = screenIntro(idx);
    if (screen === Screen.TITLE_SEQUENCE) slide = screenTitleSequence(idx);
    if (screen === Screen.PROFILE_WELCOME) slide = screenProfileWelcome(idx);
    if (screen === Screen.PROFILE_PICKER) slide = screenProfilePicker(idx);
    if (screen === Screen.PROFILE_EDITOR) slide = screenProfileEditor(idx);
    if (screen === Screen.PROFILE_MANAGE) slide = screenProfileManage(idx);
    if (screen === Screen.TITLE) slide = screenTitle(idx);
    if (screen === Screen.MY_VERSES) slide = screenMyVerses(idx);
    if (screen === Screen.DAILY_SESSION) {
      slide =
        window.BibloZooDailyQuestions
          ?.renderScreen?.(idx) ||
        null;
    }
    if (screen === Screen.DAILY_SNACK) {
      slide = screenDailySnack(idx);
    }
    if (screen === Screen.SETTINGS) slide = screenSettings(idx);
    if (screen === Screen.PRIVACY) slide = screenPrivacyPolicy(idx);
    if (screen === Screen.ABOUT_ME) slide = screenAboutMe(idx);
    if (screen === Screen.TODO) slide = screenTodo(idx);
    if (screen === Screen.TODO_DEV) slide = screenTodoDev(idx);
    if (screen === Screen.NEW_VERSE_PICKER) slide = screenNewVersePicker(idx);
    if (screen === Screen.PROGRESS) slide = screenProgress(idx);
    if (screen === Screen.PET_STATS) slide = screenPetStats(idx);
    if (screen === Screen.ZOOKEEPER_STATS) {
      slide = screenZookeeperStats(idx);
    }
    if (screen === Screen.VERSE_DETAIL) slide = screenVerseDetail(idx);
    if (screen === Screen.LEARN_HUB) slide = screenLearnHub(idx);
    if (screen === Screen.LISTEN_ACTIVITIES) slide = screenListenActivities(idx);
    if (screen === Screen.LEARN_LEVEL) slide = screenLearnLevel(idx);
    if (screen === Screen.PRACTICE_GATE) slide = screenPracticeGate(idx);
    if (screen === Screen.LEARN_INSTRUCTION) slide = screenLearnInstruction(idx);
    if (screen === Screen.LISTEN) slide = screenListen(idx);
    if (screen === Screen.MEANING) slide = screenMeaning(idx);
    if (screen === Screen.CHUNKS) slide = screenChunks(idx);
    if (screen === Screen.ECHO) slide = screenEcho(idx);
    if (screen === Screen.HIDE) slide = screenHide(idx);
    if (screen === Screen.FINAL_RECALL) slide = screenFinalRecall(idx);
    if (screen === Screen.CELEBRATION) slide = screenCelebration(idx);
    if (screen === Screen.PET_UNLOCK && !slide) slide = screenPetUnlock(idx);
    if (screen === Screen.PRACTICE_HUB) slide = screenPracticeHub(idx);
    if (screen === Screen.PRACTICE) slide = screenPractice(idx);
    if (screen === Screen.PLAYGROUND) slide = screenPlayground(idx);
    if (screen === Screen.FLASHCARDS) {
      slide =
        window.BibloZooFlashcards
          ?.renderScreen?.(idx) ||
        null;
    }
    if (screen === Screen.READ_MY_VERSE) {
      slide =
        window.BibloZooReadMyVerse
          ?.renderScreen?.(idx) ||
        null;
    }
    if (screen === Screen.GAME_MIX_FINISHED) slide = screenGameMixFinished(idx);

    if (slide) {
      app.appendChild(slide);

      if (idx === currentIdx) {
        syncAppBackground(
          slide.dataset.bg || "var(--purple)"
        );
      }
    }
  }

  // Restore before paint, so no delayed callback can undo a new gesture.
  if (savedPickerScrollTop !== undefined) {
    const pickerScroll = app.querySelector(pickerScrollSelector);
    if (pickerScroll) pickerScroll.scrollTop = savedPickerScrollTop;
  }

  if (!State.isSliding) {
    State.slideX = currentIdx;
  }
  updateSlideTransforms();

  renderNav();

  if (State.screen === Screen.VERSE_DETAIL && savedDetailScrollTop > 0) {
    requestAnimationFrame(() => {
      const newDetailScroll = document.querySelector(".detail-scroll");
      if (newDetailScroll) {
        newDetailScroll.scrollTop = savedDetailScrollTop;
      }
    });
  }

  if (State.screen === Screen.MY_VERSES && savedMyVersesScrollTop > 0) {
    requestAnimationFrame(() => {
      const newMyVersesScroll =
        document.querySelector(
          ".my-verses-screen .practice-scroll-wrap"
        );

      if (newMyVersesScroll) {
        newMyVersesScroll.scrollTop =
          savedMyVersesScrollTop;
      }
    });
  }
  syncLearnAudioResumeOverlay();
}

/* =========================
   App-wide UI tap sounds
   ========================= */

const UI_TAP_SOUND_SELECTOR = [
  "button",
  "a[href]",
  "[role='button']",
  "[data-ui-sound]",
  ".title-action-btn",
  ".title-zoo-strip",
  ".title-picker-select",
  ".practice-game-card",
  ".new-verse-card",
  ".progress-row",
  ".pet-card",
  ".todo-dev-row"
].join(",");

let appUiTapSoundsBound = false;

function isNativeUiAudioMode() {
  return window.BibloZooNativeUiAudio?.isAvailable?.() === true;
}

function getUiTapSoundTarget(eventTarget) {
  if (!eventTarget || typeof eventTarget.closest !== "function") return null;

  if (eventTarget.closest("[data-no-ui-sound]")) return null;

  const tapTarget = eventTarget.closest(UI_TAP_SOUND_SELECTOR);
  if (!tapTarget) return null;

  if (tapTarget.disabled) return null;
  if (tapTarget.getAttribute("aria-disabled") === "true") return null;

  return tapTarget;
}

// Card-list scrolling must not pop the same button the finger is gliding
// across. Keep the existing immediate audio gestures for all other UI.
function isScrollAwareCard(tapTarget) {
  return !!tapTarget?.matches?.(
    ".practice-scroll-wrap .practice-game-card, " +
    ".practice-scroll-wrap .new-verse-card, " +
    ".new-verse-picker-screen .new-verse-card"
  );
}

function setupAppUiTapSounds() {
  if (appUiTapSoundsBound) return;
  appUiTapSoundsBound = true;

  // Browser/PWA/Android retain decoded Web Audio. Native-only iOS must
  // defer Swift activation and prewarm to the first actual UI gesture.
  if (!isNativeUiAudioMode()) void preloadUiTapSoundBuffers();

  let pendingCardTouch = null;

  function trackCardTouchStart(event, tapTarget) {
    const point = event.changedTouches?.[0] || event;
    const scrollHost = tapTarget.closest(".practice-scroll-wrap") ||
      tapTarget.closest(".new-verse-picker-screen");
    pendingCardTouch = {
      target: tapTarget,
      pointerId: event.pointerId,
      touchId: point.identifier,
      startX: point.clientX,
      startY: point.clientY,
      scrollHost,
      scrollTop: scrollHost?.scrollTop ?? 0,
      scrollLeft: scrollHost?.scrollLeft ?? 0,
      moved: false,
      gestureScreen: State.screen
    };
  }

  function trackCardTouchMove(event) {
    const pending = pendingCardTouch;
    if (!pending) return;
    if (event.type === "pointermove" && pending.pointerId !== event.pointerId) return;
    const point = event.changedTouches?.[0] || event;
    if (event.type === "touchmove" && pending.touchId !== undefined &&
        point.identifier !== pending.touchId) return;
    if (Math.hypot(point.clientX - pending.startX,
      point.clientY - pending.startY) > 10) pending.moved = true;
  }

  function finishCardTouch(event) {
    const pending = pendingCardTouch;
    if (!pending) return;
    if (event.type === "pointerup" && pending.pointerId !== event.pointerId) return;
    const point = event.changedTouches?.[0] || event;
    if (event.type === "touchend" && pending.touchId !== undefined &&
        point.identifier !== pending.touchId) return;
    trackCardTouchMove(event);
    pendingCardTouch = null;
    const hostScrolled = pending.scrollHost && (
      Math.abs(pending.scrollHost.scrollTop - pending.scrollTop) > 2 ||
      Math.abs(pending.scrollHost.scrollLeft - pending.scrollLeft) > 2
    );
    if (pending.moved || hostScrolled ||
        State.screen !== pending.gestureScreen ||
        !pending.target.isConnected ||
        getUiTapSoundTarget(event.target) !== pending.target) return;
    // Visual feedback happens only on a completed stationary tap.
    pending.target.classList.add("is-confirmed-tap");
    setTimeout(() => pending.target.classList.remove("is-confirmed-tap"), 180);
    // This runs synchronously on a trusted pointerup/touchend user gesture,
    // including native iOS. No click/navigation handler is intercepted.
    handleUiTapGesture(event);
  }

  function handleUiTapGesture(event) {
    if (event.button !== undefined && event.button !== 0) return;
    const initialTarget = getUiTapSoundTarget(event.target);
    if (isScrollAwareCard(initialTarget)) {
      if (event.type === "touchstart") {
        if (!window.PointerEvent) trackCardTouchStart(event, initialTarget);
        return; // Pointer Events handle modern iOS; never pop on touchstart.
      }
      if (event.type === "pointerdown" && event.pointerType === "touch") {
        trackCardTouchStart(event, initialTarget);
        return;
      }
    }

    const now = performance.now();

    // iOS may fire touchstart and pointerdown for the same tap.
    if (now - lastUiTapGestureAt < 90) return;
    lastUiTapGestureAt = now;

    const tapTarget = getUiTapSoundTarget(event.target);
    if (!tapTarget || feedingResumeOwnsAudioGesture()) return;
    const gestureScreen = State.screen;
    if (isNativeUiAudioMode()) {
      window.BibloZooNativeUiAudio.tapFromGesture({
        volume: UI_TAP_VOLUME,
        isCurrent: () => !muted && !document.hidden &&
          State.screen === gestureScreen && tapTarget.isConnected
      });
      return;
    }

    // Start/resume from the touch gesture. A newly unlocked context may
    // settle just after this handler, so provide one short-lived tap response.
    const unlockPromise = unlockAppAudio();
    preloadUiTapSoundBuffers();
    if (appAudioUnlocked && !appAudioRecoveryPending && uiTapBuffers.length) {
      playUiTapSound({ force: true });
    } else if (appAudioUnlocked && !appAudioRecoveryPending) {
      playUiTapFallbackNow();
    } else {
      void unlockPromise.then(ready => {
        if (ready && !document.hidden && !muted &&
            State.screen === gestureScreen && tapTarget.isConnected &&
            performance.now() - now < 300) {
          if (uiTapBuffers.length) playUiTapSound({ force: true });
          else playUiTapFallbackNow();
        }
      });
    }
  }

  document.addEventListener("touchstart", handleUiTapGesture, { capture: true, passive: true });
  document.addEventListener("pointerdown", handleUiTapGesture, { capture: true, passive: true });
  // Observe only: don't preventDefault, capture pointers, or block scrolling.
  document.addEventListener("pointermove", trackCardTouchMove, { capture: true, passive: true });
  document.addEventListener("touchmove", trackCardTouchMove, { capture: true, passive: true });
  document.addEventListener("pointerup", finishCardTouch, { capture: true, passive: true });
  document.addEventListener("touchend", finishCardTouch, { capture: true, passive: true });
  document.addEventListener("pointercancel", () => { pendingCardTouch = null; }, { capture: true, passive: true });
  document.addEventListener("touchcancel", () => { pendingCardTouch = null; }, { capture: true, passive: true });

  document.addEventListener("keydown", (event) => {
    if (event.repeat) return;
    if (event.key !== "Enter" && event.key !== " ") return;

    const tapTarget = getUiTapSoundTarget(event.target);
    if (!tapTarget || feedingResumeOwnsAudioGesture()) return;
    const gestureScreen = State.screen;

    if (isNativeUiAudioMode()) {
      window.BibloZooNativeUiAudio.tapFromGesture({
        volume: UI_TAP_VOLUME,
        isCurrent: () => !muted && !document.hidden &&
          State.screen === gestureScreen && tapTarget.isConnected
      });
      return;
    }

    const started = performance.now();
    const unlockPromise = unlockAppAudio();
    preloadUiTapSoundBuffers();

    void unlockPromise.then((unlocked) => {
      if (!unlocked || muted || document.hidden ||
          State.screen !== gestureScreen || !tapTarget.isConnected ||
          performance.now() - started >= 300) return;
      if (uiTapBuffers.length) playUiTapSound({ force: true });
      else playUiTapFallbackNow();
    });
  }, true);
}

/* =========================
   Standalone PWA Install Gate
   ========================= */

function isRunningStandalonePwa() {
  const standaloneDisplayMode =
    typeof window.matchMedia === "function" &&
    window.matchMedia(
      "(display-mode: standalone)"
    ).matches;

  const fullscreenDisplayMode =
    typeof window.matchMedia === "function" &&
    window.matchMedia(
      "(display-mode: fullscreen)"
    ).matches;

  const iosStandalone =
    window.navigator.standalone === true;

  return (
    standaloneDisplayMode ||
    fullscreenDisplayMode ||
    iosStandalone
  );
}

function detectInstallPlatform() {
  const ua =
    navigator.userAgent || "";

  const platform =
    navigator.userAgentData?.platform ||
    navigator.platform ||
    "";

  const maxTouchPoints =
    navigator.maxTouchPoints || 0;

  /*
    Modern iPadOS may identify itself as a Mac.
    Touch support lets us distinguish an iPad from
    an actual Mac before checking macOS below.
  */
  const isIPadOS =
    /^Mac/i.test(platform) &&
    maxTouchPoints > 1;

  if (
    /iPhone|iPad|iPod/i.test(ua) ||
    isIPadOS
  ) {
    return "ios";
  }

  if (/Android/i.test(ua)) {
    return "android";
  }

  if (
    /Windows/i.test(ua) ||
    /^Win/i.test(platform) ||
    /Windows/i.test(platform)
  ) {
    return "windows";
  }

  if (
    /Macintosh|Mac OS X/i.test(ua) ||
    /^Mac/i.test(platform) ||
    /macOS/i.test(platform)
  ) {
    return "macos";
  }

  return "unknown";
}

function getInstallPlatformData(platform) {
  const platformData = {
    ios: {
      icon:
        `${IMG_DIR}icon_apple.png`,
      buttonLabel:
        "Install on iPhone / iPad",
      title:
        "Install on iPhone / iPad",
      alreadyInstalled:
        "Open BibloZoo from your Home Screen.",
      steps: [
        "Open BibloZoo in Safari.",
        "Tap the Share button — the square with an arrow pointing up. If you don’t see it, try tapping the button with the three dots at the bottom of the screen.",
        "Choose Add to Home Screen. You may need to tap More or scroll through the Share menu to find it.",
        "Turn on Open as Web App, then tap Add.",
        "Return to your Home Screen. You should see an icon forBibloZoo."
      ]
    },

    android: {
      icon:
        `${IMG_DIR}icon_android.png`,
      buttonLabel:
        "Install on Android",
      title:
        "Install on Android",
      alreadyInstalled:
        "Open BibloZoo from your Home Screen.",
      steps: [
        "Open BibloZoo in Google Chrome.",
        "Tap the three-dot menu next to the address bar.",
        "Choose the option to install BibloZoo. It may be called Install and create shortcut, Install app, or Add to Home screen.",
        "Tap Install and follow the prompts.",
        "Return to your Home Screen and open BibloZoo."
      ]
    },

    windows: {
      icon:
        `${IMG_DIR}icon_windows.png`,
      buttonLabel:
        "Install on Windows",
      title:
        "Install on Windows",
      alreadyInstalled:
        "Open BibloZoo from the Start menu or taskbar.",
      steps: [
        "Open BibloZoo in Microsoft Edge.",
        "Look for the Install App button (usually at the right end of the address bar) and click it.",
        "If you don’t see it, open the three-dot menu and choose More tools → Apps → Install this site as an app.",
        "Click Install.",
        "Open BibloZoo from the Start menu or taskbar."
      ]
    },

    macos: {
      icon:
        `${IMG_DIR}icon_apple.png`,
      buttonLabel:
        "Install on Mac",
      title:
        "Install on Mac",
      alreadyInstalled:
        "Open BibloZoo from the Dock or Spotlight.",
      steps: [
        "Open BibloZoo in Safari.",
        "Click the Share button in the Safari toolbar.",
        "Choose Add to Dock.",
        "Click Add.",
        "Open BibloZoo from your Dock or Spotlight."
      ]
    }
  };

  return platformData[platform] || null;
}

function prepareInstallGateShell() {
  const themeColor =
    document.querySelector(
      'meta[name="theme-color"]'
    );

  if (themeColor) {
    themeColor.setAttribute(
      "content",
      "#7f66c6"
    );
  }

  document.documentElement.classList.add(
    "install-gate-mode"
  );

  document.body.classList.add(
    "install-gate-mode"
  );

  app.classList.add(
    "install-gate-mode"
  );

  navBar.style.display = "none";
  navBar.innerHTML = "";
}

function installGatePlatformCardHtml(
  platform
) {
  const data =
    getInstallPlatformData(platform);

  if (!data) return "";

  return `
    <button
      class="install-gate-card no-zoom"
      type="button"
      data-install-platform="${platform}"
      aria-label="${data.buttonLabel}"
    >
      <img
        class="install-gate-card-icon"
        src="${data.icon}"
        alt=""
        draggable="false"
      >

      <span class="install-gate-card-copy">
        <span>${data.buttonLabel}</span>
      </span>
    </button>
  `;
}

function renderInstallGate() {
  prepareInstallGateShell();

  const detectedPlatform =
    detectInstallPlatform();

  /*
    Normally only the detected platform is shown.

    If detection genuinely fails, show all choices
    rather than preventing the user from installing.
  */
  const platformKeys =
    detectedPlatform === "unknown"
      ? [
        "ios",
        "android",
        "windows",
        "macos"
      ]
      : [detectedPlatform];

  const detectedData =
    getInstallPlatformData(
      detectedPlatform
    );

  const alreadyInstalledText =
    detectedData?.alreadyInstalled ||
    "Open BibloZoo from the app icon you installed on your device.";

  app.innerHTML = `
    <div class="install-gate-root">
      <main class="install-gate-page">

        <img
          class="install-gate-logo"
          src="${TITLE_LOGO}"
          alt="BibloZoo"
          draggable="false"
        >

        <section class="install-gate-intro-card">
          <p>
            BibloZoo works best when installed on your device.
          </p>

          <p>
            Install BibloZoo to get the full app experience.
          </p>
        </section>

        ${detectedPlatform === "unknown"
      ? `
              <div class="install-gate-unknown-note">
                Choose your device:
              </div>
            `
      : ""
    }

        <div class="install-gate-actions">
          ${platformKeys
      .map(
        installGatePlatformCardHtml
      )
      .join("")
    }

          <button
            class="install-gate-card no-zoom"
            id="installGateBrowserButton"
            type="button"
          >
            <img
              class="install-gate-card-icon"
              src="${IMG_DIR}icon_browser.png"
              alt=""
              draggable="false"
            >

            <span class="install-gate-card-copy">
              <span>
                Use Browser Version
              </span>

              <small>
                Fewer features
              </small>
            </span>
          </button>
        </div>

        <section class="install-gate-already-card">
          <div class="install-gate-already-title">
            Already installed?
          </div>

          <div>
            ${alreadyInstalledText}
          </div>
        </section>

      </main>
    </div>
  `;

  app
    .querySelectorAll(
      "[data-install-platform]"
    )
    .forEach((button) => {
      button.onclick = () => {
        renderInstallInstructions(
          button.dataset.installPlatform
        );
      };
    });

  const browserButton =
    document.getElementById(
      "installGateBrowserButton"
    );

  if (browserButton) {
    browserButton.onclick = () => {
      window.location.assign(
        BROWSER_VERSION_URL
      );
    };
  }
}

async function copyBibloZooInstallUrl(button) {
  let copied = false;

  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(
        BIBLOZOO_INSTALL_URL
      );

      copied = true;
    }
  } catch (err) {
    console.warn(
      "Could not use Clipboard API for BibloZoo URL",
      err
    );
  }

  /*
    Fallback for browsers/WebKit versions where the
    modern Clipboard API is unavailable or blocked.
  */
  if (!copied) {
    const textarea =
      document.createElement("textarea");

    textarea.value =
      BIBLOZOO_INSTALL_URL;

    textarea.setAttribute(
      "readonly",
      ""
    );

    textarea.style.position = "fixed";
    textarea.style.left = "-9999px";
    textarea.style.top = "0";
    textarea.style.fontSize = "16px";

    document.body.appendChild(
      textarea
    );

    textarea.focus();
    textarea.select();

    textarea.setSelectionRange(
      0,
      textarea.value.length
    );

    try {
      copied =
        document.execCommand("copy");
    } catch (err) {
      console.warn(
        "Could not copy BibloZoo URL",
        err
      );
    }

    textarea.remove();
  }

  if (!button) return;

  const originalLabel =
    "Copy BibloZoo URL";

  button.textContent =
    copied
      ? "Copied!"
      : "Copy failed";

  window.setTimeout(() => {
    if (button.isConnected) {
      button.textContent =
        originalLabel;
    }
  }, 1600);
}


function renderInstallInstructions(
  platform
) {
  const data =
    getInstallPlatformData(platform);

  if (!data) {
    renderInstallGate();
    return;
  }

  prepareInstallGateShell();

  app.innerHTML = `
    <div class="install-gate-root">
      <main
        class="install-gate-page install-gate-detail-page"
      >

        <button
          class="install-gate-back install-gate-back-top no-zoom"
          type="button"
          data-install-back
          aria-label="Back"
          title="Back"
        >
          ${SVG_BACK}
        </button>

        <img
          class="install-gate-detail-icon"
          src="${data.icon}"
          alt=""
          draggable="false"
        >

        <div class="install-gate-detail-title">
          ${data.title}
        </div>

        <div class="install-gate-steps">
          ${data.steps
      .map(
        (step, index) => `
                  <div class="install-gate-step">
                    <div class="install-gate-step-number">
                      ${index + 1}.
                    </div>

                    <div class="install-gate-step-content">
                      <div class="install-gate-step-text">
                        ${step}
                      </div>

                      ${
                        /^Open BibloZoo in /i.test(step)
                          ? `
                              <button
                                class="install-gate-copy-url no-zoom"
                                type="button"
                                data-copy-biblozoo-url
                              >
                                Copy BibloZoo URL
                              </button>
                            `
                          : ""
                      }
                    </div>
                  </div>
                `
      )
      .join("")
    }
        </div>

        <button
          class="install-gate-back install-gate-back-bottom no-zoom"
          type="button"
          data-install-back
        >
          Back
        </button>

      </main>
    </div>
  `;

  app
    .querySelectorAll(
      "[data-copy-biblozoo-url]"
    )
    .forEach((button) => {
      button.onclick = () => {
        copyBibloZooInstallUrl(
          button
        );
      };
    });


  app
    .querySelectorAll(
      "[data-install-back]"
    )
    .forEach((button) => {
      button.onclick = () => {
        renderInstallGate();
      };
    });
}

/* =========================
   8. App Bootstrap
   ========================= */

let lastObservedDailyDayKey =
  window.BibloZooDailyTodo
    ?.localDayKey?.() || "";

function refreshDailySurfacesForNewDay() {
  if (
    document.visibilityState === "hidden"
  ) {
    return;
  }

  const day =
    window.BibloZooDailyTodo
      ?.localDayKey?.() || "";

  if (!day) return;

  const dayChanged = !!(
    lastObservedDailyDayKey &&
    lastObservedDailyDayKey !== day
  );

  lastObservedDailyDayKey = day;

  if (
    !dayChanged ||
    ![
      Screen.TITLE,
      Screen.TODO_DEV
    ].includes(State.screen)
  ) {
    return;
  }

  render();
}

// Schedule the exact next local midnight (including DST boundaries).
// iOS may suspend this timer, so foreground/pageshow/focus recheck too.
let dailyDayBoundaryRefreshTimer = null;

function scheduleDailyDayBoundaryRefresh() {
  if (dailyDayBoundaryRefreshTimer !== null) {
    clearTimeout(dailyDayBoundaryRefreshTimer);
  }
  const now = new Date();
  const tomorrow = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 1
  );
  const delay = Math.max(
    50,
    tomorrow.getTime() - now.getTime() + 50
  );

  dailyDayBoundaryRefreshTimer = setTimeout(() => {
    dailyDayBoundaryRefreshTimer = null;
    refreshDailySurfacesForNewDay();
    scheduleDailyDayBoundaryRefresh();
  }, delay);
}

function checkDailyDayBoundaryOnReturn() {
  refreshDailySurfacesForNewDay();
  scheduleDailyDayBoundaryRefresh();
}

document.addEventListener(
  "visibilitychange",
  checkDailyDayBoundaryOnReturn
);

window.addEventListener(
  "pageshow",
  checkDailyDayBoundaryOnReturn
);

window.addEventListener(
  "focus",
  checkDailyDayBoundaryOnReturn
);

scheduleDailyDayBoundaryRefresh();

(async function init() {
  if (
    REQUIRE_STANDALONE_PWA &&
    !IS_NATIVE_CAPACITOR &&
    !isRunningStandalonePwa()
  ) {
    renderInstallGate();
    return;
  }

  preloadLearnInstructionImages();
  preloadZooTodoChromeImages();
  loadPetNameBlocklist();
  setupAppUiTapSounds();
  attachAppActivityReturn();

  await loadVerseList();

  await loadPetBackgroundCatalog();

  try {
    await window.BibloZooProfiles
      ?.loadProfilePictureCatalog?.(VERSE_LIST);

    State.profilePictureIndex = 0;
  } catch (err) {
    console.warn(
      "Could not initialize profile-picture catalog",
      err
    );
  }

  const profileApi = getProfileApi();
  const profiles =
    profileApi?.getAllProfiles?.() || [];

  State.pendingBootRoute =
    captureBootRouteFromUrl();

  const requestedRoute =
    State.pendingBootRoute;

  if (requestedRoute?.internalReturn) {
    const returnProfile =
      profileApi?.getProfileById?.(
        requestedRoute.profileId
      );

    if (returnProfile) {
      try {
        profileApi.setActiveProfile(
          returnProfile.id
        );

        clearInternalReturnIdentityParams();
        await continueAfterProfileActivation();
        return;
      } catch (err) {
        console.warn(
          "Could not restore the returning Zookeeper profile",
          err
        );
      }
    }

    State.pendingBootRoute =
      discardUnsafeInternalReturnCompletion(
        requestedRoute
      );

    clearInternalReturnIdentityParams();
  }

  if (profiles.length) {
    try {
      profileApi?.clearActiveProfile?.();
    } catch (err) {
      console.warn(
        "Could not clear the previous active profile",
        err
      );
    }

    showProfileWelcome("picker");
    applyMute();
    return;
  }

  showProfileWelcome("first-profile");
  applyMute();
})();

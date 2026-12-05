/* =========================================================
   BibloZoo PWA service worker
   App scope: /biblozoo/
   ========================================================= */

const CACHE_VERSION = "2026_Dec_05_vp06c_compact_length_pill";
const SHELL_CACHE =
  `biblozoo-shell-${CACHE_VERSION}`;
const RUNTIME_CACHE =
  `biblozoo-runtime-${CACHE_VERSION}`;
const CACHE_PREFIX = "biblozoo-";

const APP_ROOT =
  new URL("./", self.location.href);

const APP_INDEX_URL =
  new URL("./index.html", APP_ROOT).href;

const PROFILE_FALLBACK_URL =
  new URL(
    "./profile_pictures/profile_picture_fallback.png",
    APP_ROOT
  ).href;

// Patch 72: The main app navigates to these as standalone HTML pages.
// Without a first online visit, their HTML/JS/CSS were never cached; an
// offline navigation fell back to the main index instead of launching a game.
// Keep this list aligned with the enabled entries in both activity registries.
// Only the launch shells are mandatory here: large game media continues to
// use the existing lazy runtime cache instead of blocking SW installation.
const ACTIVITY_SHELL_DIRECTORIES = [
  "verse_games/bible_bugs",
  "verse_games/dino_dash",
  "verse_games/foodslice",
  "verse_games/tower_bible",
  "verse_games/traffic_tap",
  "verse_games/verse_invaders",
  "verse_games/verse_launch",
  "verse_games/verse_munch",
  "verse_games/verse_scramble_neo",
  "verse_games/verse_snake",
  "verse_games/verse_splat",
  "verse_games/versey_bird",
  "verse_playground/ghost_writer",
  "verse_playground/scripture_scrub",
  "verse_playground/verse_jam",
  "verse_playground/verse_typer",
  "verse_playground/wheel_of_bible"
];
const ACTIVITY_SHELL_PATHS = ACTIVITY_SHELL_DIRECTORIES.flatMap(
  (directory) => ["index.html", "game.js", "game.css"]
    .map((file) => `./${directory}/${file}`)
);

const CORE_PATHS = [
  "./",
  "./index.html",
  "./styles.css",
  "./profiles.css",
  "./daily_questions.css",
  "./daily_questions_feed_game.css",
  "./flashcards/flashcards.css",
  "./read_my_verse.css",
  "./daily_zoo_todo.css",
  "./profiles.js",
  "./daily_questions_feed_game.js",
  "./safe_word_scramble.js",
  "./daily_question_generators.js",
  "./daily_question_sessions.js",
  "./daily_questions.js",
  "./flashcards/audio-effects.js",
  "./flashcards/recording.js",
  "./flashcards/flashcards.js",
  "./read_my_verse.js",
  "./daily_zoo_todo.js",
  "./daily_zoo_todo_ui.js",
  "./verse_games/shared/game-shell.js",
  // Small spoken How to Play clips for offline PWA use after installation.
  "./verse_audio/instructions_verse_scramble.mp3",
  "./verse_audio/instructions_traffic_tap.mp3",
  "./verse_audio/instructions_verse_launch.mp3",
  "./verse_audio/instructions_food_slice.mp3",
  "./verse_audio/instructions_tower_of_bible.mp3",
  "./verse_audio/instructions_scripture_snake.mp3",
  "./verse_audio/instructions_versey_bird.mp3",
  "./verse_audio/instructions_dino_dash.mp3",
  "./verse_audio/instructions_verse_munch.mp3",
  "./verse_audio/instructions_verse_invaders.mp3",
  "./verse_audio/instructions_bible_bugs.mp3",
  "./verse_audio/instructions_verse_splat.mp3",
  "./verse_audio/instructions_verse_jam.mp3",
  "./verse_audio/instructions_scripture_scrub.mp3",
  "./verse_audio/instructions_ghost_writer.mp3",
  "./verse_audio/instructions_verse_typer.mp3",
  "./verse_audio/instructions_wheel_of_bible.mp3",
  "./verse_games/shared/shell.css",
  "./verse_games/shared/daily-todo-shell.js",
  "./verse_games/shared/daily-todo-parent.js",
  "./verse_games/shared/bridge.js",
  "./verse_games/shared/audio-diagnostics.js",
  "./verse_games/shared/native-audio-recovery.js",
  "./verse_games/shared/audio-recovery-coordinator.js",
  "./verse_games/shared/welcome-back.css",
  "./verse_games/shared/welcome-back.js",
  "./verse_games/shared/welcome-back-zoo-escape.js",
  "./verse_games/shared/welcome-back-return.js",
  "./verse_games/shared/welcome-back-clock.js",
  "./flashcards/vendor/soundtouchjs-2.1.1/constants.js",
  "./flashcards/vendor/soundtouchjs-2.1.1/SoundTouchNode.js",
  "./flashcards/vendor/soundtouchjs-2.1.1/soundtouch-processor.js",
  "./verse_games/shared/verse-picker-metadata.js",
  "./app.js",
  "./verse_images/tutorial_replay_speaker.png",

  "./flashcards/flashcards_mascot.png",
  "./flashcards/flashcards_play.png",
  "./flashcards/flashcards_play_black.png",
  "./flashcards/flashcards_stop.png",
  "./flashcards/flashcards_stop_black.png",
  "./flashcards/flashcards_record.png",
  "./flashcards/flashcards_record_black.png",
  "./flashcards/flashcards_wacky_replay.png",
  "./flashcards/flashcards_wacky_replay_black.png",

  "./flashcards/flashcards_bg_phone_red.jpg",
  "./flashcards/flashcards_bg_phone_orange.jpg",
  "./flashcards/flashcards_bg_phone_yellow.jpg",
  "./flashcards/flashcards_bg_phone_green.jpg",
  "./flashcards/flashcards_bg_phone_blue.jpg",
  "./flashcards/flashcards_bg_phone_purple.jpg",

  "./flashcards/flashcards_bg_ipad_red.jpg",
  "./flashcards/flashcards_bg_ipad_orange.jpg",
  "./flashcards/flashcards_bg_ipad_yellow.jpg",
  "./flashcards/flashcards_bg_ipad_green.jpg",
  "./flashcards/flashcards_bg_ipad_blue.jpg",
  "./flashcards/flashcards_bg_ipad_purple.jpg",

  "./verse_games/registry.js",
  "./verse_playground/registry.js",

  "./site.webmanifest",
  "./privacy_policy.html",
  "./utilities/index.html",
  "./utilities/sound-tester.html",

  "./verse_fonts/Baloo2.ttf",
  "./verse_fonts/TitanOne.ttf",
  "./verse_fonts/SpecialElite-Regular.ttf",
  "./verse_fonts/VT323-Regular.ttf",
  "./verse_fonts/NewsCycle-Bold.ttf",

  // Home Review → Learn/Listen cards and eight child-facing Read activity icons.
  // Keep available after the PWA shell has been installed online.
  "./verse_images/game_icons/app_icon_review_verse.png",
  "./verse_images/game_icons/app_icon_listen_to_verse.png",
  "./verse_images/game_icons/app_icon_balloons.png",
  "./verse_images/game_icons/app_icon_fish.png",
  "./verse_images/game_icons/app_icon_typewriter.png",
  "./verse_images/game_icons/app_icon_keyboard.png",
  "./verse_images/game_icons/app_icon_unscramble.png",
  "./verse_images/game_icons/app_icon_verse_crawl.png",
  "./verse_images/game_icons/app_icon_tap_words_in_order.png",
  "./verse_images/game_icons/app_icon_chunk_audio_matching.png",

  "./verse_images/zoobreak_gate.png",
  "./verse_images/zoobreak_lock.png",
  "./verse_images/bg_learn_the_verse_phone.png",
  "./verse_images/bg_learn_the_verse_ipad.png",
  "./verse_images/read_my_verse/paper_phone.png",
  "./verse_images/read_my_verse/paper_ipad.png",
  "./verse_images/read_my_verse/typewriter_1.mp3",
  "./verse_images/read_my_verse/typewriter_2.mp3",
  "./verse_images/read_my_verse/typewriter_3.mp3",
  "./verse_images/read_my_verse/typewriter_alert.mp3",
  "./verse_images/read_my_verse/keyboard_1.mp3",
  "./verse_images/read_my_verse/keyboard_2.mp3",
  "./verse_images/read_my_verse/keyboard_3.mp3",
  "./verse_images/read_my_verse/keyboard_4.mp3",
  "./verse_images/read_my_verse/keyboard_5.mp3",
  "./verse_images/read_my_verse/keyboard_6.mp3",
  "./verse_images/read_my_verse/keyboard_7.mp3",
  "./verse_images/read_my_verse/keyboard_alert.mp3",
  "./verse_images/daily_questions/dq_incorrect.mp3",
  "./verse_images/read_my_verse/verse_crawl_theme.mp3",
  "./verse_images/read_my_verse/verse_crawl_theme_ducked.mp3",
  "./verse_images/read_my_verse/verse_crawl_theme_ending.mp3",
  "./verse_images/read_my_verse/starfield_phone.png",
  "./verse_images/read_my_verse/starfield_ipad.png",
  "./verse_images/read_my_verse/cloud_phone.jpg",
  "./verse_images/read_my_verse/cloud_ipad.jpg",
  "./verse_images/read_my_verse/red_balloon.png",
  "./verse_images/read_my_verse/blue_balloon.png",
  "./verse_images/read_my_verse/underwater_phone.png",
  "./verse_images/read_my_verse/underwater_ipad.png",
  "./verse_images/read_my_verse/fish_small.png",
  "./verse_images/read_my_verse/fish_medium.png",
  "./verse_images/read_my_verse/fish_long.png",
  "./verse_images/read_my_verse/fish_hook.png",
  "./verse_images/read_my_verse/simon_says_phone.png",
  "./verse_images/read_my_verse/simon_says_ipad.png",

  "./biblopet_name_blocklist.json",
  "./pet_random_names.json",

  "./verse_images/pet_backgrounds/pet_backgrounds.json",

  "./profile_pictures/profile_pictures.json",
  "./profile_pictures/profile_picture_fallback.png",
  "./profile_pictures/profile_picture_ephesians_2_8_9.png",
  "./profile_pictures/profile_picture_galatians_2_20.png",
  "./profile_pictures/profile_picture_philippians_4_6.png",
  "./profile_pictures/profile_picture_romans_12_2.png",
  "./profile_pictures/profile_picture_2_corinthians_5_17.png",
  "./profile_pictures/profile_picture_psalm_119_105.png",
  "./profile_pictures/profile_picture_joshua_1_9.png",
  "./profile_pictures/profile_picture_romans_5_8.png",
  "./profile_pictures/profile_picture_isaiah_26_3.png",
  "./profile_pictures/profile_picture_psalm_121_1_2.png",
  "./profile_pictures/profile_picture_psalm_46_1.png",
  "./profile_pictures/profile_picture_matthew_11_28.png",

  "./verse_data/verse_list.json",

  "./verse_images/eyb_logo_1.png",
  "./verse_images/title_biblozoo.png",
  "./verse_images/title_biblozoo_animals.png",
  "./verse_images/settings_gear.png",
  "./verse_images/biblopet_box.png",

  "./verse_images/daily_zoo_todo/zoo_to_do_background_phone.jpg",
  "./verse_images/daily_zoo_todo/zoo_to_do_background_ipad.jpg",

  "./verse_images/icon_apple.png",
  "./verse_images/icon_android.png",
  "./verse_images/icon_windows.png",
  "./verse_images/icon_browser.png",


  "./android-chrome-192x192.png",
  "./android-chrome-512x512.png",
  "./apple-touch-icon.png",
  "./favicon-32x32.png",
  "./favicon-16x16.png",
  "./favicon.ico"
];

// Feed art is deliberately cached separately from the essential app shell.
// A temporarily missing decorative asset must not block SW installation.
const FEED_BACKGROUND_SCENES = [
  "beach", "canyon", "clouds", "glacier", "hills", "mesa",
  "moon", "mountain", "swamp", "volcano", "waterfall"
];
const FEED_ASSET_PATHS = [
  ...FEED_BACKGROUND_SCENES.flatMap((scene) =>
    ["phone", "tablet"].map((format) =>
      `./verse_images/daily_questions/dq_feed_bg_${scene}_${format}.jpg`
    )
  ),
  ...["red", "yellow", "orange", "green", "blue", "purple", "rainbow"]
    .map((color) => `./verse_images/daily_questions/dq_feed_ball_${color}.png`),
  "./verse_images/daily_questions/dq_feed_music_note.png",
  // Optional art: badge assets are not part of the required shell, and the
  // user-supplied animated 1000 milestone has a real double .gif suffix.
  ...[10, 25, 50, 100, 200, 300, 400, 500, 600, 700, 800, 900]
    .map((n) => `./verse_images/daily_zoo_todo/snacks_${n}.png`),
  "./verse_images/daily_zoo_todo/snacks_1000.gif.gif",
  "./verse_images/daily_questions/dq_feed_star_peg.png",
  "./verse_images/daily_questions/dq_feed_shadow.png",
  "./verse_images/daily_questions/dq_feed_control_tilt.png",
  "./verse_images/daily_questions/dq_feed_control_drag.png",
  "./verse_images/daily_questions/dq_feed_star.mp3",
  "./verse_images/daily_questions/dq_feed_chomp.mp3"
];

// Owner-supplied square art is optional until it arrives. Missing art must
// never fail the shell install; the topic tile has a local fallback.
const TOPIC_ART_PATHS = [
  "who_god_is","gods_creation","jesus","forgiveness_salvation","faith_trust",
  "courage_comfort","love_kindness","wise_choices","prayer_praise",
  "gods_word_promises","holy_spirit","gods_kingdom"
].map(id => "./verse_images/verse_picker_topics/" + id + ".png");

async function precacheVersePickerTopicArt(cache) {
  await Promise.allSettled(TOPIC_ART_PATHS.map(path => cache.add(new URL(path, APP_ROOT).href)));
}

const CORE_URLS = CORE_PATHS.map(
  (path) => new URL(path, APP_ROOT).href
);

// These extra launch pages should be available offline immediately after a
// successful online install, but a temporarily unavailable game must not
// prevent BibloZoo itself from updating. Match the Feeding-art policy.
async function precacheActivityShells(cache) {
  const results = await Promise.allSettled(
    ACTIVITY_SHELL_PATHS.map((path) =>
      // One-item addAll keeps these optional requests independent while
      // preserving the Feeding game's existing cache.add() contract.
      cache.addAll([new URL(path, APP_ROOT).href])
    )
  );
  const failed = ACTIVITY_SHELL_PATHS.filter(
    (_, index) => results[index].status === "rejected"
  );
  if (failed.length) {
    console.warn("Some activity launch files could not be precached", failed);
  }
}

async function precacheDailyFeedAssets(cache) {
  const results = await Promise.allSettled(
    FEED_ASSET_PATHS.map((path) =>
      cache.add(new URL(path, APP_ROOT).href)
    )
  );
  const failed = FEED_ASSET_PATHS.filter(
    (_, index) => results[index].status === "rejected"
  );
  if (failed.length) {
    console.warn("Some Daily feeding assets could not be precached", failed);
  }
}

function isCacheableResponse(response) {
  return !!(
    response &&
    response.ok &&
    response.status !== 206 &&
    response.type !== "opaque"
  );
}

async function storeResponse(
  cacheName,
  key,
  response
) {
  if (!isCacheableResponse(response)) {
    return;
  }

  const cache = await caches.open(cacheName);

  await cache.put(
    key,
    response.clone()
  );
}

async function cacheAllVerseData(cache) {
  const listUrl =
    new URL(
      "./verse_data/verse_list.json",
      APP_ROOT
    ).href;

  try {
    const listResponse = await fetch(
      listUrl,
      {
        cache: "no-store"
      }
    );

    if (!listResponse.ok) {
      throw new Error(
        `HTTP ${listResponse.status}`
      );
    }

    await cache.put(
      listUrl,
      listResponse.clone()
    );

    const verseList =
      await listResponse.json();

    const verseUrls =
      Array.isArray(verseList)
        ? verseList
          .map((verseId) =>
            String(verseId || "").trim()
          )
          .filter(Boolean)
          .map((verseId) =>
            new URL(
              `./verse_data/${verseId}.json`,
              APP_ROOT
            ).href
          )
        : [];

    await Promise.allSettled(
      verseUrls.map(async (verseUrl) => {
        const response = await fetch(
          verseUrl,
          {
            cache: "no-store"
          }
        );

        if (response.ok) {
          const verse = await response.clone().json();
          await cache.put(
            verseUrl,
            response
          );
          // Cache exact published Meaning files independently of shell install.
          const verseId = verse?.verseId;
          if (verse?.published === true && /^[a-z0-9_]+$/.test(verseId || "") &&
              verseUrl === new URL("./verse_data/" + verseId + ".json", APP_ROOT).href) {
            try {
              await cache.add(new URL("./verse_audio/" + verseId + "_meaning.mp3", APP_ROOT).href);
            } catch (_) {
              console.warn("Meaning narration not precached:", verseId);
            }
          }
        }
      })
    );
  } catch (err) {
    console.warn(
      "Could not precache all BibloZoo verse data",
      err
    );
  }
}

self.addEventListener(
  "install",
  (event) => {
    event.waitUntil((async () => {
      const cache =
        await caches.open(SHELL_CACHE);

      await cache.addAll(CORE_URLS);
      await precacheActivityShells(cache);
      await precacheDailyFeedAssets(cache);
      await precacheVersePickerTopicArt(cache);
      await cacheAllVerseData(cache);
    })());
  }
);

self.addEventListener(
  "activate",
  (event) => {
    event.waitUntil((async () => {
      const validCaches = new Set([
        SHELL_CACHE,
        RUNTIME_CACHE
      ]);

      const cacheNames =
        await caches.keys();

      await Promise.all(
        cacheNames
          .filter((cacheName) =>
            cacheName.startsWith(
              CACHE_PREFIX
            ) &&
            !validCaches.has(cacheName)
          )
          .map((cacheName) =>
            caches.delete(cacheName)
          )
      );

      await self.clients.claim();
    })());
  }
);

async function networkFirst(
  request,
  fallbackUrl = ""
) {
  try {
    const response =
      await fetch(request);

    await storeResponse(
      RUNTIME_CACHE,
      request.url,
      response
    );

    return response;
  } catch (err) {
    const cached =
      await caches.match(request.url);

    if (cached) {
      return cached;
    }

    if (fallbackUrl) {
      const fallback =
        await caches.match(fallbackUrl);

      if (fallback) {
        return fallback;
      }
    }

    throw err;
  }
}

async function cacheFirst(
  request,
  fallbackUrl = ""
) {
  const cached =
    await caches.match(request.url);

  if (cached) {
    return cached;
  }

  try {
    const response =
      await fetch(request);

    await storeResponse(
      RUNTIME_CACHE,
      request.url,
      response
    );

    return response;
  } catch (err) {
    if (fallbackUrl) {
      const fallback =
        await caches.match(fallbackUrl);

      if (fallback) {
        return fallback;
      }
    }

    throw err;
  }
}

// Meaning-only range handling. A full cached 200 body can satisfy a
// single byte range, including Safari's initial small MP3 probes.
async function meaningRangeResponse(request) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("range") || "");
  if (!match || (!match[1] && !match[2])) return fetch(request);
  let full = await caches.match(request.url);
  if (!full || full.status !== 200) {
    try {
      full = await fetch(request.url);
      if (!isCacheableResponse(full) || full.status !== 200) return fetch(request);
      await storeResponse(RUNTIME_CACHE, request.url, full);
    } catch (_) { return fetch(request); }
  }
  const bytes = await full.arrayBuffer();
  const size = bytes.byteLength;
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(size - 1, Number(match[2])) : size - 1;
  if (!Number.isSafeInteger(start) || !Number.isSafeInteger(end) ||
      start >= size || end < start || start < 0) {
    return new Response(null, { status: 416, headers: { "Content-Range": "bytes */" + size } });
  }
  return new Response(bytes.slice(start, end + 1), {
    status: 206,
    headers: {
      "Content-Type": full.headers.get("content-type") || "audio/mpeg",
      "Content-Length": String(end - start + 1),
      "Content-Range": "bytes " + start + "-" + end + "/" + size,
      "Accept-Ranges": "bytes"
    }
  });
}

self.addEventListener(
  "fetch",
  (event) => {
    const request = event.request;

    if (request.method !== "GET") {
      return;
    }

    if (
      request.cache === "only-if-cached" &&
      request.mode !== "same-origin"
    ) {
      return;
    }

    /*
      Handle cached per-verse Meaning ranges only.
      Other partial audio requests retain the browser network path.
    */
    if (request.headers.has("range")) {
      const url = new URL(request.url);
      const scope = new URL(self.registration.scope);
      if (url.origin === self.location.origin &&
          url.pathname.startsWith(scope.pathname) &&
          /^verse_audio\/[a-z0-9_]+_meaning\.mp3$/.test(url.pathname.slice(scope.pathname.length)) &&
          !url.pathname.endsWith("/instructions_meaning.mp3")) {
        event.respondWith(meaningRangeResponse(request));
      }
      return;
    }

    const url =
      new URL(request.url);

    const scopeUrl =
      new URL(
        self.registration.scope
      );

    if (
      url.origin !== self.location.origin ||
      !url.pathname.startsWith(
        scopeUrl.pathname
      )
    ) {
      return;
    }

    /*
      Pages use network-first so deployed updates
      appear promptly. The cached index is the
      offline fallback.
    */
    if (request.mode === "navigate") {
      event.respondWith(
        networkFirst(
          request,
          APP_INDEX_URL
        )
      );

      return;
    }

    const isProfilePicture =
      url.pathname.includes(
        "/profile_pictures/"
      ) &&
      url.pathname.endsWith(".png");

    const isMediaAsset =
      request.destination === "image" ||
      request.destination === "audio" ||
      request.destination === "font";

    /*
      Images, profile pictures, audio, and fonts
      use cache-first after their first request.
    */
    if (
      isProfilePicture ||
      isMediaAsset
    ) {
      event.respondWith(
        cacheFirst(
          request,
          isProfilePicture
            ? PROFILE_FALLBACK_URL
            : ""
        )
      );

      return;
    }

    /*
      JavaScript, CSS, JSON, and other same-origin
      resources use network-first with cached
      offline fallback.
    */
    event.respondWith(
      networkFirst(request)
    );
  }
);

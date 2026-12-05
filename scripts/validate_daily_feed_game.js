"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const rootDir = path.resolve(__dirname, "..");
const feedGamePath = path.join(rootDir, "daily_questions_feed_game.js");
const feedGameCssPath = path.join(rootDir, "daily_questions_feed_game.css");
const appPath = path.join(rootDir, "app.js");
const verseTyperPath = path.join(
  rootDir,
  "verse_playground",
  "verse_typer",
  "game.js"
);
const source = fs.readFileSync(feedGamePath, "utf8");
const feedGameCssSource = fs.readFileSync(feedGameCssPath, "utf8");
const appSource = fs.readFileSync(appPath, "utf8");
const dailyTodo = require(path.join(rootDir, "daily_zoo_todo.js"));
const dailyTodoSource = fs.readFileSync(
  path.join(rootDir, "daily_zoo_todo.js"), "utf8"
);
const verseTyperSource = fs.readFileSync(verseTyperPath, "utf8");

function loadFeedGameForValidation() {
  const exportMarker =
    "  window.BibloZooDailyFeedGame = Object.freeze({";

  assert.strictEqual(
    source.split(exportMarker).length - 1,
    1,
    "Expected one feeding-game public export"
  );

  const hookSource = `
  window.__BibloZooDailyFeedGameTestHooks = Object.freeze({
    BACKGROUND_SCENES,
    SOLID_BALLS,
    RAINBOW_BALL,
    TILT_CALIBRATION_MS,
    INTRO_TAP_LOCKOUT_MS,
    LABYRINTH_GAP_POSITIONS,
    LABYRINTH_ROW_COUNT,
    LABYRINTH_PHYSICS_STEP,
    LABYRINTH_BALL_SIZE_MULTIPLIER,
    getLabyrinthBallRadius,
    spawnLabyrinthBall,
    LABYRINTH_STUCK_MS,
    LABYRINTH_STEER_ACCELERATION_SCALE,
    LABYRINTH_MAX_HORIZONTAL_SPEED_SCALE,
    LABYRINTH_PLATFORM_ROLL_DAMPING,
    LABYRINTH_PLATFORM_RESTITUTION,
    LABYRINTH_PLATFORM_SETTLE_SPEED_RADIUS_SCALE,
    LABYRINTH_PLATFORM_MAX_BOUNCE_SPEED_RADIUS_SCALE,
    BOUNCE_COLUMNS,
    BOUNCE_ROWS,
    BOUNCE_SERVES,
    BOUNCE_STEP,
    BOUNCE_MIN_VERTICAL_FRACTION,
    BOUNCE_SPEED_GAIN_PER_SECOND,
    BOUNCE_MAX_SPEED_MULTIPLIER,
    BOUNCE_PADDLE_HALF_WIDTH_RADIUS_SCALE,
    normalizeFeedAxis,
    pointerFeedAxis,
    feedTiltAngle,
    readNormalizedTilt,
    feedInstructionPrompt,
    bounceBrickGeometry,
    resizeFeedStage,
    createStarBurst,
    showResult,
    createBounceBrickField,
    initializeBounceMode,
    setBouncePaddleX,
    makeBounceWhiteBall,
    launchBounceServe,
    spawnBounceSnack,
    startBounceFullClearBonus,
    breakBounceBrick,
    collideBounceBallWithBricks,
    normalizeBounceBallVelocity,
    getBounceBallSpeed,
    updateBounceWhiteBall,
    updateBounceSnacks,
    updateBounceMode,
    isBounceModeComplete,
    disposeBounceMode,
    MELODY_BPM,
    MELODY_BEAT_MS,
    MELODY_TRAVEL_MS,
    MELODY_BACKGROUND_GAP_MS,
    MELODY_LANE_FRACTIONS,
    MELODY_HOLD_LENGTHS,
    MELODY_TRANSITION_NOTES,
    MELODY_TARGET_LANE_SEQUENCE,
    FEED_MELODIES,
    FEED_MELODY_ROTATION_IDS,
    getFeedMelodyById,
    selectFeedMelody,
    FEED_MODES,
    FEED_MODE_CONFIGS,
    normalizeFeedMode,
    getFeedModeConfig,
    resolveFeedMode,
    getModeController,
    createLabyrinthPlatformRows,
    initializeLabyrinthMode,
    collideLabyrinthBallWithSegment,
    getLabyrinthLandingBounceVelocity,
    updateLabyrinthMode,
    normalizeFeedMelodyNotes,
    createMelodyLanePath,
    createMelodyTimeline,
    MUSIC_NOTE_BALL,
    MELODY_SNACK_COUNT,
    assignMelodySnacks,
    catchMelodyNote,
    spawnMelodyNote,
    midiToFrequency,
    calculateMelodyCatchPercent,
    initializeMelodyMode,
    updateMelodyMode,
    buildMelodyResult,
    disposeMelodyMode,
    pauseMelodyForInterruption,
    resumeMelodyAfterInterruption,
    resumeFeedAudioContext,
    pauseFeedingGame,
    continueFeedingAfterGesture,
    attemptFeedingResumeFromGesture,
    attachFeedInterruptionHandlers,
    detachFeedInterruptionHandlers,
    shiftFeedingDeadlines,
    runFrame,
    playPegTone,
    playStarSound,
    playChompSound,
    playMelodyTone,
    setPreparedBuffersForValidation: (star, chomp) => {
      preparedStarBuffer = star;
      preparedChompBuffer = chomp;
    },
    attachMelodyInterruptionHandlers,
    detachMelodyInterruptionHandlers,
    advanceLabyrinthPet,
    recoverStuckLabyrinthBall,
    isLabyrinthBallRestingOnPlatform,
    buildScheduledBalls,
    chooseBackground,
    createPegField,
    spawnStarBonusBalls,
    ballTouchesPet,
    maybeFinish,
    buildStandardResult,
    disposeMode,
    setActiveRuntimeForValidation: (runtime) => {
      activeRuntime = runtime;
    },
    getActiveRuntimeForValidation: () => activeRuntime
  });

${exportMarker}`;

  const instrumentedSource =
    source.replace(exportMarker, hookSource);

  class StubImage {
    constructor() {
      this.decoding = "";
      this.src = "";
      this.complete = false;
      this.naturalWidth = 0;
    }
  }

  class StubAudio {
    constructor(src = "") {
      this.src = src;
      this.currentTime = 0;
      this.preload = "";
      this.volume = 1;
    }

    load() {}
    pause() {}
    play() { return Promise.resolve(); }
  }

  const events = {
    windowAdds: [],
    windowRemoves: [],
    documentAdds: [],
    documentRemoves: [],
    cancelledRafs: []
  };

  const window = {
    location: { protocol: "https:" },
    devicePixelRatio: 1,
    addEventListener(type) {
      events.windowAdds.push(type);
    },
    removeEventListener(type) {
      events.windowRemoves.push(type);
    },
    AudioContext: null,
    webkitAudioContext: null
  };

  const document = {
    hidden: false,
    addEventListener(type) {
      events.documentAdds.push(type);
    },
    removeEventListener(type) {
      events.documentRemoves.push(type);
    }
  };

  const sandbox = {
    window,
    document,
    Image: StubImage,
    Audio: StubAudio,
    fetch: () => Promise.reject(new Error("Network disabled in validation")),
    performance: { now: () => 1000 },
    requestAnimationFrame: () => 1,
    cancelAnimationFrame(id) {
      events.cancelledRafs.push(id);
    },
    setTimeout,
    clearTimeout,
    console
  };

  vm.createContext(sandbox);
  vm.runInContext(
    instrumentedSource,
    sandbox,
    { filename: "daily_questions_feed_game.js" }
  );

  return {
    api: window.BibloZooDailyFeedGame,
    hooks: window.__BibloZooDailyFeedGameTestHooks,
    events,
    sandboxWindow: window,
    sandboxDocument: document
  };
}

const {
  api,
  hooks,
  events,
  sandboxWindow,
  sandboxDocument
} = loadFeedGameForValidation();

function countStars(field) {
  return Array.from(field.pegs)
    .filter((peg) => peg.isStar)
    .length;
}

function toPlain(value) {
  return JSON.parse(JSON.stringify(value));
}

function testPublicApiContract() {
  assert.strictEqual(api.version, 1);
  assert.deepStrictEqual(
    Object.keys(api).sort(),
    [
      "getResultCopy",
      "prepareAudio",
      "render",
      "start",
      "stop",
      "version"
    ]
  );

  ["prepareAudio", "render", "start", "stop", "getResultCopy"]
    .forEach((name) => {
      assert.strictEqual(
        typeof api[name],
        "function",
        `${name} must remain part of the feeding-game API`
      );
    });
}

function testFeedModeRegistryAndNormalization() {
  assert.deepStrictEqual(
    toPlain(hooks.FEED_MODES),
    {
      CLASSIC: "classic",
      LABYRINTH: "labyrinth",
      MELODY: "melody",
      BOUNCE: "bounce"
    }
  );

  [
    "classic",
    "labyrinth",
    "melody",
    "bounce"
  ].forEach((mode) => {
    assert.strictEqual(
      hooks.normalizeFeedMode(mode),
      mode
    );
  });

  [
    undefined,
    null,
    "",
    "normal",
    "music",
    "paddle",
    "CLASSIC"
  ].forEach((value) => {
    assert.strictEqual(
      hooks.normalizeFeedMode(value),
      "classic"
    );
  });
}

function testFeedModeConfigurations() {
  const configs = hooks.FEED_MODE_CONFIGS;

  assert.deepStrictEqual(
    Object.keys(configs).sort(),
    [
      "bounce",
      "classic",
      "labyrinth",
      "melody"
    ]
  );

  assert.strictEqual(configs.classic.implemented, true);
  assert.strictEqual(configs.classic.schedule, "classic-seven");
  assert.strictEqual(configs.classic.inputTarget, "pet");
  assert.strictEqual(configs.classic.catchTarget, "pet");
  assert.strictEqual(configs.classic.scoring, "points");
  assert.strictEqual(configs.classic.finishDelayMs, 900);
  assert.strictEqual(
    configs.classic.instructions.title,
    "Catch the BibloSnacks!"
  );
  assert.strictEqual(
    configs.classic.instructions.prompt,
    "Steer to catch snacks"
  );

  assert.strictEqual(configs.labyrinth.implemented, true);
  assert.strictEqual(configs.labyrinth.schedule, "classic-seven");
  assert.strictEqual(configs.labyrinth.inputTarget, "snacks");
  assert.strictEqual(configs.labyrinth.catchTarget, "pet");
  assert.strictEqual(configs.labyrinth.scoring, "points");
  assert.strictEqual(configs.labyrinth.finishDelayMs, 900);
  assert.strictEqual(
    configs.labyrinth.instructions.title,
    "Guide the BibloSnacks!"
  );
  assert.strictEqual(
    configs.labyrinth.instructions.prompt,
    "Guide snacks through the gaps!"
  );

  assert.strictEqual(configs.bounce.implemented, true);
  assert.strictEqual(configs.bounce.schedule, "bounce-bricks");
  assert.strictEqual(configs.bounce.inputTarget, "paddle");
  assert.strictEqual(configs.bounce.scoring, "points");

  assert.strictEqual(configs.melody.implemented, true);
  assert.strictEqual(configs.melody.schedule, "melody");
  assert.strictEqual(configs.melody.inputTarget, "pet");
  assert.strictEqual(configs.melody.catchTarget, "pet");
  assert.strictEqual(configs.melody.scoring, "percentage");
  assert.strictEqual(configs.melody.finishDelayMs, 900);
  assert.strictEqual(configs.bounce.inputTarget, "paddle");
}

function testUnavailableModesSafelyResolveToClassic() {
  assert.strictEqual(
    hooks.resolveFeedMode("classic"),
    "classic"
  );
  assert.strictEqual(
    hooks.resolveFeedMode("labyrinth"),
    "labyrinth"
  );

  assert.strictEqual(
    hooks.resolveFeedMode("melody"),
    "melody"
  );

  assert.strictEqual(hooks.resolveFeedMode("bounce"), "bounce");

  assert.strictEqual(
    hooks.resolveFeedMode("not-a-mode"),
    "classic"
  );

  const fallbackMarkup = api.render({
    session: {
      petName: "Pip",
      feedMode: "unknown-mode"
    }
  });

  assert.ok(
    fallbackMarkup.includes(
      'data-daily-feed-mode="classic"'
    )
  );
  assert.ok(
    fallbackMarkup.includes(
      "Catch the BibloSnacks!"
    )
  );
  assert.ok(
    fallbackMarkup.includes(
      "Drag to steer and catch the snacks!"
    )
  );
}

function testClassicModeControllerContract() {
  const controller =
    hooks.getModeController("classic");

  assert.strictEqual(controller.id, "classic");

  [
    "initialize",
    "update",
    "draw",
    "handleInput",
    "isComplete",
    "buildResult",
    "dispose"
  ].forEach((name) => {
    assert.strictEqual(
      typeof controller[name],
      "function",
      `Classic controller must provide ${name}()`
    );
  });

  assert.notStrictEqual(hooks.getModeController("bounce"), controller);

  assert.notStrictEqual(
    hooks.getModeController("melody"),
    controller
  );

  assert.notStrictEqual(
    hooks.getModeController("labyrinth"),
    controller
  );

  assert.ok(
    source.includes(
      "runtime.modeController\n      .update(runtime, dt, now);"
    )
  );
  assert.ok(
    source.includes(
      "runtime.modeController\n      .draw(runtime, now);"
    )
  );
  assert.ok(
    source.includes(
      ".isComplete(runtime, now)"
    )
  );
}

function testLabyrinthRenderAndControllerContract() {
  const markup = api.render({
    session: {
      petName: "Pip",
      feedMode: "labyrinth"
    }
  });

  assert.ok(
    markup.includes(
      'data-daily-feed-mode="labyrinth"'
    )
  );
  assert.ok(
    markup.includes(
      "Guide the BibloSnacks!"
    )
  );
  assert.ok(
    markup.includes(
      "Drag to guide snacks through the gaps!"
    )
  );
  assert.ok(
    markup.includes(
      "steer the falling snacks while the BibloPet moves automatically"
    )
  );

  const controller =
    hooks.getModeController("labyrinth");

  assert.strictEqual(
    controller.id,
    "labyrinth"
  );

  [
    "initialize",
    "update",
    "draw",
    "handleInput",
    "isComplete",
    "buildResult",
    "dispose"
  ].forEach((name) => {
    assert.strictEqual(
      typeof controller[name],
      "function",
      `Labyrinth controller must provide ${name}()`
    );
  });

  assert.deepStrictEqual(
    toPlain(
      controller.buildResult({
        mode: "labyrinth",
        score: 6,
        caughtCount: 2,
        totalCount: 7,
        scheduled: new Array(7)
      })
    ),
    {
      mode: "labyrinth",
      score: 6,
      caughtCount: 2,
      totalCount: 7,
      completed: true
    }
  );
}

function testLabyrinthPlatformGeneration() {
  const first = toPlain(
    hooks.createLabyrinthPlatformRows(
      390,
      844,
      11,
      12345
    )
  );
  const second = toPlain(
    hooks.createLabyrinthPlatformRows(
      390,
      844,
      11,
      12345
    )
  );

  assert.deepStrictEqual(first, second);
  assert.strictEqual(
    first.length,
    hooks.LABYRINTH_ROW_COUNT
  );
  assert.deepStrictEqual(
    Array.from(hooks.LABYRINTH_GAP_POSITIONS),
    ["left", "middle", "right"]
  );

  first.forEach((row, index) => {
    assert.ok(
      row.gapWidth >= 11 * 4,
      "Every Labyrinth gap must comfortably clear a snack"
    );
    assert.ok(row.gapLeft > 0);
    assert.ok(row.gapRight < 390);
    assert.strictEqual(row.segments.length, 2);
    assert.ok(row.segments[0].width > 0);
    assert.ok(row.segments[1].width > 0);

    if (index > 0) {
      assert.notStrictEqual(
        row.gapPosition,
        first[index - 1].gapPosition,
        "Consecutive Labyrinth rows must not repeat a gap category"
      );
      assert.ok(
        row.y - first[index - 1].y > 45,
        "Labyrinth rows must leave steering space"
      );
    }
  });
}

function makeLabyrinthRuntime(
  earnedStarPegCount = 0
) {
  return {
    width: 390,
    height: 844,
    pegRadius: 16,
    petRadius: 48,
    catcherX: 195,
    lastCatcherX: 195,
    smoothedPetVelocity: 0,
    petTilt: 0,
    earnedStarPegCount,
    pegs: [
      { isStar: true },
      { isStar: earnedStarPegCount > 0 }
    ],
    bursts: [{ id: "classic-only" }],
    catcher: {
      style: { left: "" },
      classList: {
        remove() {},
        add() {}
      },
      offsetWidth: 1
    },
    petCircle: {
      style: {
        setProperty() {}
      }
    },
    scoreEl: null,
    scorePopupsEl: null,
    balls: [],
    nextBallId: 1,
    scheduled: [],
    scheduledIndex: 0,
    nextScheduledAt: Infinity,
    score: 0,
    caughtCount: 0,
    petCenterY: 790
  };
}

function testLabyrinthQuestionStarsDoNotAffectBoard() {
  const zeroStars =
    makeLabyrinthRuntime(0);
  const twoStars =
    makeLabyrinthRuntime(2);

  hooks.initializeLabyrinthMode(zeroStars);
  hooks.initializeLabyrinthMode(twoStars);

  assert.deepStrictEqual(
    toPlain(
      zeroStars.labyrinth.platformRows
    ),
    toPlain(
      twoStars.labyrinth.platformRows
    )
  );
  assert.deepStrictEqual(toPlain(zeroStars.pegs), []);
  assert.deepStrictEqual(toPlain(twoStars.pegs), []);
  assert.deepStrictEqual(toPlain(zeroStars.bursts), []);
  assert.deepStrictEqual(toPlain(twoStars.bursts), []);
}

function testLabyrinthPetReversesAtBoundaries() {
  const right =
    hooks.advanceLabyrinthPet(
      265,
      1,
      100,
      0.1,
      30,
      270
    );

  assert.strictEqual(right.direction, -1);
  assert.ok(right.position < 270);

  const left =
    hooks.advanceLabyrinthPet(
      35,
      -1,
      100,
      0.1,
      30,
      270
    );

  assert.strictEqual(left.direction, 1);
  assert.ok(left.position > 30);
}

function testLabyrinthPlatformCollisionIsForgiving() {
  const segment = {
    x: 0,
    y: 100,
    width: 120,
    height: 12
  };
  const landingBall = {
    x: 60,
    y: 95,
    vx: 24,
    vy: 120,
    radius: 10
  };

  assert.strictEqual(
    hooks.collideLabyrinthBallWithSegment(
      landingBall,
      segment,
      80
    ),
    true
  );
  assert.strictEqual(landingBall.y, 90);
  assert.ok(
    Math.abs(landingBall.vy + 40.8) < 0.001,
    "A normal Labyrinth landing should rebound upward a little"
  );
  assert.ok(
    Math.abs(
      landingBall.vx -
      24 *
        hooks.LABYRINTH_PLATFORM_ROLL_DAMPING
    ) < 0.001,
    "Platform contact should preserve most horizontal steering momentum"
  );

  const gapBall = {
    x: 180,
    y: 95,
    vx: 0,
    vy: 120,
    radius: 10
  };

  assert.strictEqual(
    hooks.collideLabyrinthBallWithSegment(
      gapBall,
      segment,
      80
    ),
    false
  );
}

function testLabyrinthLandingBounceIsBounded() {
  assert.strictEqual(
    hooks.LABYRINTH_PLATFORM_RESTITUTION,
    0.34
  );
  assert.strictEqual(
    hooks.LABYRINTH_PLATFORM_SETTLE_SPEED_RADIUS_SCALE,
    4
  );
  assert.strictEqual(
    hooks.LABYRINTH_PLATFORM_MAX_BOUNCE_SPEED_RADIUS_SCALE,
    6.5
  );

  assert.strictEqual(
    hooks.getLabyrinthLandingBounceVelocity({
      vy: 30,
      radius: 10
    }),
    0,
    "Very gentle platform contacts should settle instead of jittering"
  );

  assert.ok(
    Math.abs(
      hooks.getLabyrinthLandingBounceVelocity({
        vy: 120,
        radius: 10
      }) + 40.8
    ) < 0.001,
    "Ordinary falls should get a small speed-dependent rebound"
  );

  assert.strictEqual(
    hooks.getLabyrinthLandingBounceVelocity({
      vy: 520,
      radius: 10
    }),
    -65,
    "Hard impacts must be capped so a snack cannot bounce toward the previous row"
  );
}

function testLabyrinthSteeringAcceleratesAllSnacks() {
  const runtime =
    makeLabyrinthRuntime(0);

  hooks.initializeLabyrinthMode(runtime);
  assert.strictEqual(
    hooks.LABYRINTH_STEER_ACCELERATION_SCALE,
    3.2
  );
  assert.strictEqual(
    hooks.LABYRINTH_MAX_HORIZONTAL_SPEED_SCALE,
    0.72
  );
  assert.strictEqual(
    runtime.labyrinth.steerAcceleration,
    runtime.width * 3.2
  );
  assert.strictEqual(
    runtime.labyrinth.maxHorizontalSpeed,
    runtime.width * 0.72
  );
  assert.ok(
    source.includes(
      "readNormalizedTilt(runtime, event, 0.28)"
    ),
    "Labyrinth tilt smoothing should react faster than the original tuning"
  );

  runtime.labyrinth.platformRows = [];
  runtime.labyrinth.gravity = 0;
  runtime.labyrinth.petSpeed = 0;
  runtime.balls = [
    {
      id: 1,
      config: { id: "red", color: "#f00" },
      x: 100,
      y: 180,
      vx: 0,
      vy: 0,
      radius: 10,
      rotation: 0,
      points: 1,
      bornAt: 1000,
      trail: [],
      lastTrailAt: 0
    },
    {
      id: 2,
      config: { id: "blue", color: "#00f" },
      x: 260,
      y: 260,
      vx: 0,
      vy: 0,
      radius: 10,
      rotation: 0,
      points: 1,
      bornAt: 1000,
      trail: [],
      lastTrailAt: 0
    }
  ];

  const controller =
    hooks.getModeController("labyrinth");

  controller.handleInput(
    runtime,
    { type: "pointer", x: 390 }
  );
  controller.update(
    runtime,
    0.016,
    1016
  );

  assert.ok(
    runtime.balls[0].vx > 15,
    "Labyrinth steering should build useful sideways speed within one frame"
  );
  assert.ok(
    runtime.balls[1].vx > 15,
    "All active Labyrinth snacks should receive the stronger steering force"
  );

  controller.handleInput(
    runtime,
    { type: "pointerend" }
  );
  assert.strictEqual(
    runtime.labyrinth.steering,
    0
  );
}

function testLabyrinthFixedStepPreventsPlatformTunneling() {
  const runtime =
    makeLabyrinthRuntime(0);

  hooks.initializeLabyrinthMode(runtime);
  runtime.labyrinth.platformRows = [
    {
      segments: [
        {
          x: 0,
          y: 100,
          width: 160,
          height: 12
        }
      ]
    }
  ];
  runtime.labyrinth.gravity = 0;
  runtime.labyrinth.petSpeed = 0;
  runtime.balls = [
    {
      id: 1,
      config: { id: "red", color: "#f00" },
      x: 80,
      y: 80,
      vx: 0,
      vy: 520,
      radius: 10,
      rotation: 0,
      angularVelocity: 0,
      points: 1,
      bornAt: 900,
      trail: [],
      lastTrailAt: 0
    }
  ];

  hooks.updateLabyrinthMode(
    runtime,
    0.032,
    1000
  );

  assert.strictEqual(runtime.balls.length, 1);
  assert.ok(
    runtime.balls[0].y <= 90.001,
    "A capped Labyrinth frame must not tunnel through a platform"
  );
  assert.strictEqual(
    hooks.LABYRINTH_PHYSICS_STEP,
    1 / 120
  );
  assert.ok(
    source.includes(
      "Math.ceil(\n        dt / LABYRINTH_PHYSICS_STEP"
    )
  );
  assert.strictEqual(
    (
      source.match(
        /now - ball\.bornAt > 22000/g
      ) || []
    ).length,
    1,
    "The 22-second lifetime must remain Classic-only"
  );
}

function testLabyrinthOldBallsDoNotExpire() {
  const runtime =
    makeLabyrinthRuntime(0);

  hooks.initializeLabyrinthMode(runtime);
  runtime.labyrinth.platformRows = [];
  runtime.labyrinth.gravity = 0;
  runtime.labyrinth.petSpeed = 0;
  runtime.balls = [
    {
      id: 1,
      config: { id: "red", color: "#f00" },
      x: 100,
      y: 260,
      vx: 0,
      vy: 0,
      radius: 10,
      rotation: 0,
      angularVelocity: 0,
      points: 1,
      bornAt: 0,
      trail: [],
      lastTrailAt: 0
    }
  ];

  hooks.updateLabyrinthMode(
    runtime,
    0.016,
    23000
  );

  assert.strictEqual(
    runtime.balls.length,
    1,
    "Labyrinth snacks must not disappear because of age"
  );
}

function testLabyrinthStuckRecoveryNudgesTowardGap() {
  const runtime =
    makeLabyrinthRuntime(0);

  hooks.initializeLabyrinthMode(runtime);
  runtime.labyrinth.platformRows = [
    {
      y: 300,
      gapCenter: 320,
      gapWidth: 100,
      segments: [{
        x: 0, y: 300, width: 240, height: 14
      }]
    }
  ];

  const ball = {
    id: 1,
    x: 90,
    y: 290,
    vx: 0,
    vy: 0,
    radius: 10,
    labyrinthProgressAt: 1000,
    labyrinthProgressX: 90,
    labyrinthProgressY: 290,
    labyrinthReleaseCount: 0
  };

  assert.strictEqual(hooks.LABYRINTH_STUCK_MS, 10000,
    "Stuck recovery must allow a full ten seconds of steering");
  assert.strictEqual(hooks.isLabyrinthBallRestingOnPlatform(runtime, ball), true);
  assert.strictEqual(hooks.recoverStuckLabyrinthBall(runtime, ball, 9999), false,
    "No autopilot before the ten-second stuck timer");
  const airborne = { ...ball, y: 200, labyrinthProgressY: 200 };
  assert.strictEqual(hooks.recoverStuckLabyrinthBall(runtime, airborne, 11001), false,
    "Even a stalled timer must not steer an airborne snack");
  assert.strictEqual(hooks.recoverStuckLabyrinthBall(runtime, ball, 11001), true);
  assert.ok(
    ball.vx > 0,
    "Stuck recovery should nudge a snack toward the nearby gap"
  );
  assert.ok(ball.vy > 0);
  assert.strictEqual(
    ball.labyrinthReleaseCount,
    1
  );
}

function testLabyrinthAlwaysReachesCompletion() {
  const runtime =
    makeLabyrinthRuntime(0);

  runtime.mode = "labyrinth";
  runtime.modeConfig =
    hooks.FEED_MODE_CONFIGS.labyrinth;
  runtime.scheduled =
    new Array(7);
  runtime.scheduledIndex = 7;
  runtime.nextScheduledAt = Infinity;

  hooks.initializeLabyrinthMode(runtime);
  runtime.labyrinth.petSpeed = 0;
  runtime.balls = [
    {
      id: 1,
      config: { id: "red", color: "#f00" },
      x: 195,
      y: runtime.height + 60,
      vx: 0,
      vy: 0,
      radius: 10,
      rotation: 0,
      points: 1,
      bornAt: 0,
      trail: [],
      lastTrailAt: 0
    }
  ];

  hooks.updateLabyrinthMode(
    runtime,
    0.016,
    1000
  );

  assert.strictEqual(runtime.balls.length, 0);

  const controller =
    hooks.getModeController("labyrinth");

  assert.strictEqual(
    controller.isComplete(runtime, 1000),
    false
  );
  assert.strictEqual(runtime.finishAt, 1900);
  assert.strictEqual(
    controller.isComplete(runtime, 1900),
    true
  );
}

function extractVerseTyperOdeToJoy() {
  const match = verseTyperSource.match(
    /id:\s*"odeToJoy"\s*,\s*melody:\s*\[([\s\S]*?)\]\s*\}/
  );
  assert.ok(match, "Verse Typer must still expose the odeToJoy melody block");
  return (match[1].match(/-?\d+/g) || []).map(Number);
}

function makeBounceRuntime(earnedStarPegCount = 0) {
  return {
    mode: "bounce",
    modeConfig: hooks.FEED_MODE_CONFIGS.bounce,
    width: 390,
    height: 844,
    earnedStarPegCount,
    pegRadius: 16,
    petRadius: 48,
    petCenterY: 775,
    catcherX: 195,
    catcher: { style: { left: "" }, classList: { remove() {}, add() {} }, offsetWidth: 1 },
    petCircle: { style: { setProperty() {} } },
    startOverlay: { hidden: true, classList: {
      tokens: new Set(),
      add(name) { this.tokens.add(name); },
      remove(name) { this.tokens.delete(name); },
      contains(name) { return this.tokens.has(name); }
    } },
    startBallsEl: { hidden: false },
    startTitleEl: { textContent: "", hidden: true },
    startInstructionEl: { textContent: "", hidden: false },
    startServeAvatarEl: { hidden: true },
    startConfirmButton: { textContent: "" },
    pegs: [],
    balls: [],
    bursts: [],
    scheduled: [],
    nextBallId: 1,
    score: 0,
    caughtCount: 0,
    finishAt: 0,
    introUnlockAt: 0,
    scoreEl: null,
    scorePopupsEl: null,
    audioContext: null,
    starAudio: null,
    chompAudio: null,
    ctx: null
  };
}

function testBounceRenderAndControllerContract() {
  const markup = api.render({
    session: { feedMode: "bounce", petName: "Pip" }
  });
  assert.ok(markup.includes('data-daily-feed-mode="bounce"'));
  assert.ok(markup.includes("Bounce the BibloSnacks!"));
  assert.ok(markup.includes("data-daily-feed-paddle"));
  assert.ok(!markup.includes("daily-feed-shadow"));
  const paddleCssStart = feedGameCssSource.indexOf(".daily-feed-paddle");
  const paddleCssEnd = feedGameCssSource.indexOf(
    ".daily-feed-catcher.is-catching",
    paddleCssStart
  );
  const paddleCss = feedGameCssSource.slice(paddleCssStart, paddleCssEnd);
  assert.ok(paddleCssStart >= 0 && paddleCssEnd > paddleCssStart);
  assert.ok(paddleCss.includes("border-radius: 999px"));
  assert.ok(paddleCss.includes("box-sizing: border-box"));
  assert.ok(paddleCss.includes("var(--daily-feed-pet-size"));
  assert.ok(markup.includes("Drag to Bounce! Feed your pet the colored snacks!"));
  assert.ok(markup.includes(
    "bounce the white ball while Pip catches colored snacks"
  ));
  assert.ok(markup.includes("data-daily-feed-start-title"));
  assert.ok(markup.includes("data-daily-feed-start-instruction"));
  const controller = hooks.getModeController("bounce");
  assert.strictEqual(controller.id, "bounce");
  ["initialize", "update", "draw", "handleInput", "isComplete", "buildResult", "dispose"]
    .forEach((method) => assert.strictEqual(typeof controller[method], "function"));
}

function testBounceBrickLayoutAndQuestionStars() {
  assert.strictEqual(hooks.BOUNCE_COLUMNS, 5);
  assert.strictEqual(hooks.BOUNCE_ROWS, 4);
  assert.strictEqual(hooks.BOUNCE_SERVES, 3);
  assert.strictEqual(hooks.BOUNCE_STEP, 1 / 120);
  for (const starCount of [0, 1, 2]) {
    const runtime = makeBounceRuntime(starCount);
    hooks.initializeBounceMode(runtime);
    const bricks = runtime.bounce.bricks;
    assert.strictEqual(bricks.length, 20);
    assert.strictEqual(bricks.filter((b) => b.config).length, 7);
    assert.deepStrictEqual(
      toPlain(bricks.filter((b) => b.config).map((b) => b.config.id)).sort(),
      ["red", "yellow", "orange", "green", "blue", "purple", "rainbow"].sort()
    );
    assert.strictEqual(bricks.filter((b) => b.isStar).length, starCount);
    assert.ok(bricks.filter((b) => b.isStar).every((b) => !b.config));
    assert.strictEqual(runtime.totalCount, 7);
    assert.deepStrictEqual(toPlain(runtime.pegs), []);
    assert.strictEqual(runtime.bounce.livesLeft, 3);
    assert.strictEqual(runtime.bounce.waitingServe, true);
    assert.ok(bricks.every((b) => b.x > 0 && b.y > 0 && b.width > 0 && b.height > 0));
  }
  const a = hooks.createBounceBrickField(390, 844, 2, () => 0.23);
  const b = hooks.createBounceBrickField(390, 844, 2, () => 0.23);
  assert.deepStrictEqual(toPlain(a), toPlain(b));
}

function testBounceSeparatePetPaddleAndServe() {
  const runtime = makeBounceRuntime(2);
  hooks.initializeBounceMode(runtime);
  assert.ok(runtime.bounce.paddleHalfWidth > runtime.petRadius);
  assert.ok(runtime.bounce.paddleTopY > runtime.petCenterY + runtime.petRadius);
  hooks.setBouncePaddleX(runtime, 100);
  assert.strictEqual(runtime.bounce.paddleX, 100);
  assert.strictEqual(runtime.catcher.style.left, "100px");
  assert.strictEqual(runtime.catcherX, 195,
    "Bounce paddle must not repurpose Classic's catcherX");
  assert.strictEqual(hooks.launchBounceServe(runtime), true);
  assert.strictEqual(runtime.startOverlay.hidden, true);
  assert.strictEqual(runtime.bounce.whiteBalls.length, 1);
  const ball = runtime.bounce.whiteBalls[0];
  assert.ok(ball.vy > 0, "Serve initially travels down toward the pet");
  assert.ok(ball.y > Math.max(...runtime.bounce.bricks.map((b) => b.y + b.height)));
  assert.ok(Math.abs(ball.vx) > 0);
  assert.strictEqual(hooks.launchBounceServe(runtime), false,
    "Cannot serve twice during an active rally");
}

function testBounceCollisionRemovesBricksAndDropsCorrectSnacks() {
  const runtime = makeBounceRuntime(0);
  hooks.initializeBounceMode(runtime);
  const gray = runtime.bounce.bricks.find((b) => !b.config && !b.isStar);
  const red = runtime.bounce.bricks.find((b) => b.config?.id === "red");
  const rainbow = runtime.bounce.bricks.find((b) => b.config?.id === "rainbow");
  hooks.breakBounceBrick(runtime, gray, {}, 1000);
  assert.strictEqual(gray.active, false);
  assert.strictEqual(runtime.balls.length, 0);
  hooks.breakBounceBrick(runtime, red, {}, 1000);
  hooks.breakBounceBrick(runtime, rainbow, {}, 1000);
  hooks.breakBounceBrick(runtime, rainbow, {}, 1001);
  assert.deepStrictEqual(toPlain(runtime.balls.map((ball) => ball.points)), [1, 5]);
  assert.deepStrictEqual(toPlain(runtime.balls.map((ball) => ball.config.id)), ["red", "rainbow"]);
  assert.strictEqual(runtime.balls.length, 2, "Bricks cannot be broken twice");
}

function testBounceBrickImpactReboundsAndSingleDrop() {
  const runtime = makeBounceRuntime(0);
  hooks.initializeBounceMode(runtime);
  const brick = runtime.bounce.bricks.find((b) => b.config?.id === "yellow");
  runtime.bounce.bricks.forEach((other) => {
    if (other !== brick) other.active = false;
  });
  const radius = runtime.bounce.ballRadius;
  const ball = {
    x: brick.x + brick.width / 2,
    y: brick.y - radius + 0.5,
    vx: 0,
    vy: 200,
    radius
  };
  assert.strictEqual(
    hooks.collideBounceBallWithBricks(
      runtime, ball, ball.x, brick.y - radius - 1, 1000
    ),
    true
  );
  assert.strictEqual(brick.active, false);
  assert.ok(ball.vy < 0);
  assert.ok(ball.y <= brick.y - radius);
  assert.strictEqual(runtime.balls.length, 1);
  assert.strictEqual(runtime.balls[0].config.id, "yellow");
  assert.strictEqual(runtime.balls[0].points, 1);
  runtime.bounce.bricks.forEach((other) => { other.active = false; });
  assert.strictEqual(
    hooks.collideBounceBallWithBricks(
      runtime, ball, ball.x, brick.y - radius - 1, 1001
    ),
    false,
    "Removed bricks cannot collide or release a second snack"
  );
}

function testBounceSnackCatchUsesPetOrPaddleAndScoresRainbow() {
  const runtime = makeBounceRuntime(0);
  hooks.initializeBounceMode(runtime);
  const rainbow = runtime.bounce.bricks.find((b) => b.config?.id === "rainbow");
  hooks.spawnBounceSnack(runtime, rainbow);
  const snack = runtime.balls[0];
  assert.strictEqual(snack.points, 5);
  runtime.bounce.paddleX = 220;

  // Paddle-only contact catches a snack even beyond the pet's round hitbox.
  snack.x = runtime.bounce.paddleX + runtime.bounce.paddleHalfWidth - 3;
  snack.y = runtime.bounce.paddleTopY + runtime.bounce.paddleHeight / 2;
  hooks.updateBounceSnacks(runtime, 1 / 120);
  assert.strictEqual(runtime.balls.length, 0);
  assert.strictEqual(runtime.score, 5);
  assert.strictEqual(runtime.caughtCount, 1);

  // The pet above the paddle must remain a valid catcher too.
  hooks.spawnBounceSnack(runtime, rainbow);
  runtime.balls[0].x = 220;
  runtime.balls[0].y = runtime.petCenterY - 5;
  hooks.updateBounceSnacks(runtime, 1 / 120);
  assert.strictEqual(runtime.balls.length, 0);
  assert.strictEqual(runtime.score, 10);
  assert.strictEqual(runtime.caughtCount, 2);
  assert.strictEqual(runtime.catcherX, 195);

  hooks.spawnBounceSnack(runtime, rainbow);
  runtime.balls[0].x = 10;
  runtime.balls[0].y = runtime.height + 50;
  hooks.updateBounceSnacks(runtime, 1 / 120);
  assert.strictEqual(runtime.balls.length, 0);
  assert.strictEqual(runtime.score, 10, "Missing snacks must not score");
}

function testBounceStarBricksCreateBonusNotLives() {
  const runtime = makeBounceRuntime(2);
  hooks.initializeBounceMode(runtime);
  const state = runtime.bounce;
  const star = state.bricks.find((b) => b.isStar);
  hooks.breakBounceBrick(runtime, star, {}, 1000);
  assert.strictEqual(star.active, false);
  assert.strictEqual(state.pendingWhiteBalls.length, 1);
  const bonus = state.pendingWhiteBalls[0];
  assert.ok(bonus.vy > 0);
  assert.ok(bonus.y > star.y + star.height);
  assert.strictEqual(state.livesLeft, 3);
  assert.strictEqual(runtime.balls.length, 0);
  state.waitingServe = false;
  state.whiteBalls = [
    { ...hooks.makeBounceWhiteBall(runtime, 150, 400), y: 400 },
    { ...hooks.makeBounceWhiteBall(runtime, 160, 400), y: 900 }
  ];
  hooks.updateBounceMode(runtime, 1 / 120, 1000);
  assert.strictEqual(state.livesLeft, 3,
    "Losing one white ball during multiball does not cost a life");
  assert.ok(state.whiteBalls.length >= 1);
  assert.strictEqual(state.pendingWhiteBalls.length, 0);
}

function testBouncePhysicsAndPaddleRebound() {
  const runtime = makeBounceRuntime(0);
  hooks.initializeBounceMode(runtime);
  const state = runtime.bounce;
  const speed = state.ballSpeed;
  const ball = { x: 195, y: 500, vx: speed, vy: 1, radius: state.ballRadius };
  hooks.normalizeBounceBallVelocity(ball, speed);
  assert.ok(Math.abs(ball.vy) >= speed * hooks.BOUNCE_MIN_VERTICAL_FRACTION - 0.001);
  assert.ok(Math.abs(ball.vx) >= speed * 0.12 - 0.001);

  state.paddleX = 195;
  const oldPetPaddleY = runtime.petCenterY - runtime.petRadius * 0.68;
  const petOnlyBall = {
    x: 195, y: oldPetPaddleY - state.ballRadius - 1,
    vx: 20, vy: speed, radius: state.ballRadius, ageSeconds: 0
  };
  hooks.updateBounceWhiteBall(runtime, petOnlyBall, 0.008, 1000);
  assert.ok(petOnlyBall.vy > 0,
    "The pet circle itself must no longer rebound white balls");

  const paddleBall = {
    x: 195, y: state.paddleTopY - state.ballRadius - 1,
    vx: 20, vy: speed, radius: state.ballRadius, ageSeconds: 0
  };
  hooks.updateBounceWhiteBall(runtime, paddleBall, 0.008, 1000);
  const currentSpeed = hooks.getBounceBallSpeed(runtime, paddleBall);
  assert.ok(paddleBall.vy < 0,
    "The rounded-rectangle paddle must reflect descending white balls upward");
  assert.ok(Math.abs(Math.hypot(paddleBall.vx, paddleBall.vy) - currentSpeed) < 0.01);
}

function testBounceWhiteBallsAccelerateIndependently() {
  const runtime = makeBounceRuntime(0);
  hooks.initializeBounceMode(runtime);
  const state = runtime.bounce;
  assert.strictEqual(hooks.BOUNCE_SPEED_GAIN_PER_SECOND, 0.025);
  assert.strictEqual(hooks.BOUNCE_MAX_SPEED_MULTIPLIER, 1.6);
  assert.strictEqual(hooks.BOUNCE_PADDLE_HALF_WIDTH_RADIUS_SCALE, 1.5);

  const young = hooks.makeBounceWhiteBall(runtime, 150, 400);
  const older = hooks.makeBounceWhiteBall(runtime, 240, 400);
  older.ageSeconds = 10;
  assert.strictEqual(young.ageSeconds, 0);
  assert.ok(Math.abs(hooks.getBounceBallSpeed(runtime, young) - state.ballSpeed) < 0.001);
  assert.ok(Math.abs(hooks.getBounceBallSpeed(runtime, older) - state.ballSpeed * 1.25) < 0.001);

  older.ageSeconds = 100;
  assert.ok(Math.abs(
    hooks.getBounceBallSpeed(runtime, older) - state.ballSpeed * 1.6
  ) < 0.001, "White-ball acceleration must stop at the 160% cap");
  assert.ok(Math.abs(hooks.getBounceBallSpeed(runtime, young) - state.ballSpeed) < 0.001,
    "Each multiball white ball must keep its own age and speed curve");
}

function testBounceThreeLivesAndPopup() {
  assert.match(feedGameCssSource,
    /\.daily-feed-start-overlay\.is-bounce-serve \.daily-feed-start-card\s*\{[^}]*width:\s*fit-content;/,
    "Only Bounce relaunch uses content-sized card");
  assert.match(feedGameCssSource, /\.daily-feed-start-instruction\[hidden\]/,
    "Hidden relaunch instruction occupies no card space");
  const runtime = makeBounceRuntime(0);
  hooks.initializeBounceMode(runtime);
  const state = runtime.bounce;
  for (const lives of [2, 1, 0]) {
    assert.strictEqual(hooks.launchBounceServe(runtime), true);
    state.whiteBalls[0].y = runtime.height + 50;
    hooks.updateBounceMode(runtime, 0.008, 1000 + lives * 1000);
    assert.strictEqual(state.livesLeft, lives);
    if (lives) {
      assert.strictEqual(state.waitingServe, true);
      assert.strictEqual(runtime.startTitleEl.textContent,
        lives === 1 ? "1 ball left!" : `${lives} Balls Left!`,
        "Bounce relaunch uses singular for one ball and preserves other counts");
      assert.strictEqual(runtime.startInstructionEl.textContent, "");
      assert.strictEqual(runtime.startInstructionEl.hidden, true,
        "Redundant Tap to launch instruction is hidden");
      assert.strictEqual(runtime.startTitleEl.hidden, false,
        "Balls Left heading is visible on each relaunch");
      assert.strictEqual(runtime.startBallsEl.hidden, true);
      assert.strictEqual(runtime.startServeAvatarEl.hidden, false);
      assert.strictEqual(runtime.startConfirmButton.textContent, "Launch!");
      assert.strictEqual(runtime.startOverlay.classList.contains("is-bounce-serve"), true,
        "Only the lost-ball relaunch uses the compact card");
      assert.strictEqual(runtime.startOverlay.hidden, false);
    } else {
      assert.strictEqual(state.ended, true);
      assert.strictEqual(hooks.launchBounceServe(runtime), false);
    }
  }
}

function testBounceOverlayLifecycleAndRealDailyIsolation() {
  assert.ok(
    source.includes(
      'Keep the intro listener for every mode'
    ),
    "All Feeding modes must retain the intro listener for missing Tilt sensors"
  );
  assert.ok(
    source.includes(
      'runtime.mode === FEED_MODES.BOUNCE && runtime.roundStarted'
    ),
    "Next-ball overlay taps must serve rather than restart the game"
  );
  assert.ok(
    source.includes(
      'if (runtime.mode === FEED_MODES.BOUNCE) {\n      launchBounceServe(runtime);'
    ),
    "Starting Bounce must launch exactly one opening white ball"
  );
  const previewSource = appSource.slice(
    appSource.indexOf("const FEEDING_GAME_TEST_MODES"),
    appSource.indexOf("const showDailyPreviewDialog", appSource.indexOf("const FEEDING_GAME_TEST_MODES"))
  );
  assert.ok(previewSource.includes('selectedMode.id === "classic" || selectedMode.id === "bounce"'));
  assert.ok(previewSource.includes('"Question stars add extra star pegs in Classic or multiball star bricks in Bounce."'));
  const realDaily = appSource.slice(
    appSource.indexOf("async function startDailyTodoSnack("),
    appSource.indexOf("function claimDailyTodoSnack(")
  );
  assert.ok(realDaily.includes("feedMode: selectedFeedMode"),
    "Real Daily uses the saved selected mode");
  assert.ok(realDaily.includes("ENABLE_DAILY_FEEDING_VARIETY"),
    "Classic-only fallback must remain available");
}

function testBounceGrayBricksCannotFinishWhileSnacksRemain() {
  const runtime = makeBounceRuntime(0);
  hooks.initializeBounceMode(runtime);
  const state = runtime.bounce;
  state.bricks.forEach((brick) => {
    if (!brick.config) brick.active = false;
  });
  assert.strictEqual(hooks.launchBounceServe(runtime), true);
  hooks.updateBounceMode(runtime, 1 / 120, 1000);
  assert.strictEqual(state.snacksReleased, false,
    "Breaking every gray brick must not finish the feeding game");
  assert.strictEqual(state.waitingServe, false);
  assert.strictEqual(state.whiteBalls.length, 1);
  assert.strictEqual(hooks.isBounceModeComplete(runtime, 1000), false);
  assert.strictEqual(runtime.finishAt, 0);
}

function testBounceFinalRallyAfterAllSnackBricks() {
  const runtime = makeBounceRuntime(0);
  hooks.initializeBounceMode(runtime);
  const state = runtime.bounce;
  const lastSnack = state.bricks.find(brick => brick.config?.id === "rainbow");
  state.bricks.forEach(brick => {
    if (brick.config && brick !== lastSnack) brick.active = false;
  });
  assert.ok(state.bricks.some(brick => brick.active && !brick.config));
  assert.strictEqual(hooks.launchBounceServe(runtime), true);
  hooks.breakBounceBrick(runtime, lastSnack, {}, 1000);
  assert.strictEqual(state.snacksReleased, true);
  assert.strictEqual(state.bonusTriggered, false);
  hooks.updateBounceMode(runtime, 1 / 120, 1008);
  assert.strictEqual(state.whiteBalls.length, 1,
    "Last snack brick must no longer delete the white ball");
  assert.strictEqual(state.waitingServe, false);
  assert.strictEqual(hooks.isBounceModeComplete(runtime, 1008), false);

  state.whiteBalls[0].y = runtime.height + 50;
  hooks.updateBounceMode(runtime, 1 / 120, 1010);
  assert.strictEqual(state.ended, true,
    "Missing all live balls after all snacks ends the final rally");
  assert.strictEqual(state.livesLeft, 2,
    "Unused launches do not restart the final rally");
  assert.strictEqual(hooks.launchBounceServe(runtime), false);
  assert.strictEqual(runtime.balls.length, 1,
    "Previously released food still gets a chance to fall");
  assert.strictEqual(hooks.isBounceModeComplete(runtime, 1010), false);

  runtime.balls[0].x = state.paddleX;
  runtime.balls[0].y = runtime.petCenterY - 5;
  hooks.updateBounceMode(runtime, 1 / 120, 1016);
  assert.strictEqual(runtime.balls.length, 0);
  assert.strictEqual(runtime.caughtCount, 1);
  assert.strictEqual(runtime.score, 5);
  assert.strictEqual(hooks.isBounceModeComplete(runtime, 1016), false);
  assert.strictEqual(runtime.finishAt, 1916);
  assert.strictEqual(hooks.isBounceModeComplete(runtime, 1916), true);
}

function testBounceBonusBallCountsAndUniqueColors() {
  for (const balls of [1,2,3]) {
    for (const choice of [0,0.999]) {
      const runtime = makeBounceRuntime(2);
      hooks.initializeBounceMode(runtime);
      const state = runtime.bounce;
      assert.strictEqual(hooks.launchBounceServe(runtime), true);
      state.whiteBalls = Array.from({length:balls}, (_,i) =>
        hooks.makeBounceWhiteBall(runtime, 125 + 35*i, 430)
      );
      state.livesLeft = 3;
      assert.strictEqual(hooks.startBounceFullClearBonus(runtime, 1000, () => choice), true);
      const queued = state.bonusPending;
      const expectedCount = balls*2 + (choice===0 ? 0 : 1);
      assert.strictEqual(queued.length, expectedCount,
        `${balls} active on-screen balls: exact 2x or 2x+1 bonus`);
      assert.strictEqual(new Set(queued.map(item => item.config.id)).size,
        expectedCount, "Bonus colors must never repeat");
      assert.strictEqual(queued.some(item => item.config.id==="rainbow"),
        expectedCount===7, "Only seventh bonus snack may be Rainbow");
      assert.ok(queued.every((item,i) =>
        item.x >= 0 && item.x <= runtime.width &&
        item.at === 1120 + i*450
      ), "Alternate randomized left/right spawn lanes and stagger their release");
      assert.strictEqual(hooks.startBounceFullClearBonus(runtime, 1001, () => choice), false,
        "Bonus can only be queued once");
      assert.strictEqual(state.livesLeft, 3,
        "Unused launches must not affect bonus quantity");
    }
  }
}

function testBounceFullClearTriggersBonusAndDrainsWithoutExtraBall() {
  const runtime = makeBounceRuntime(2);
  hooks.initializeBounceMode(runtime);
  const state = runtime.bounce;
  assert.strictEqual(hooks.launchBounceServe(runtime), true);
  // Two on-screen star balls plus the launch ball, regardless of lives left.
  state.whiteBalls = Array.from({length:3}, (_,i) =>
    hooks.makeBounceWhiteBall(runtime, 140 + i*30, 350)
  );
  state.livesLeft = 1;
  const lastBrick = state.bricks.find(brick => !brick.config && !brick.isStar);
  state.bricks.forEach(brick => {
    if (brick !== lastBrick) brick.active = false;
  });
  state.snacksReleased = true;
  hooks.breakBounceBrick(runtime, lastBrick, state.whiteBalls[0], 1000);
  assert.strictEqual(state.bonusTriggered, true);
  assert.strictEqual(state.snacksReleased, true);
  const quantity = state.bonusPending.length;
  assert.ok([6,7].includes(quantity),
    "Three live balls earn 6 or 7 bonus snacks");
  const plannedColors = state.bonusPending.map(item => item.config.id);
  assert.strictEqual(new Set(plannedColors).size, quantity);
  hooks.updateBounceMode(runtime, 1 / 120, 1008);
  assert.strictEqual(state.whiteBalls.length, 0,
    "After a full clear the white balls leave and the snack shower begins");
  assert.strictEqual(hooks.isBounceModeComplete(runtime, 1008), false);
  hooks.updateBounceMode(runtime, 1 / 120, 1100);
  assert.strictEqual(runtime.balls.length, 0, "First bonus snack respects stagger");
  hooks.updateBounceMode(runtime, 1 / 120, 1120);
  assert.strictEqual(runtime.balls.length, 1);
  const lastDue = 1120+(quantity-1)*450;
  hooks.updateBounceMode(runtime, 1 / 120, lastDue);
  assert.strictEqual(runtime.balls.length, quantity);
  assert.deepStrictEqual(toPlain(runtime.balls.map(b=>b.config.id)),toPlain(plannedColors));
  assert.strictEqual(state.bonusPending.length, 0);
  assert.strictEqual(state.ended, false, "No result before all bonus snacks fall");

  // Catch all bonus food via original hitbox, scoring, and sound path.
  runtime.balls.forEach(ball => {
    ball.x = state.paddleX;
    ball.y = runtime.petCenterY - 5;
  });
  hooks.updateBounceMode(runtime, 1 / 120, lastDue+8);
  assert.strictEqual(runtime.balls.length, 0);
  assert.strictEqual(runtime.caughtCount, quantity);
  assert.strictEqual(runtime.score, quantity===7 ? 11 : quantity,
    "Rainbow is five points but just one eaten snack");
  assert.strictEqual(state.ended, true);
  assert.strictEqual(hooks.isBounceModeComplete(runtime, lastDue+8), false);
  assert.strictEqual(hooks.isBounceModeComplete(runtime, lastDue+908), true);
  hooks.updateBounceMode(runtime, 1 / 120, lastDue+916);
  assert.strictEqual(runtime.caughtCount, quantity, "No duplicate bonus credit");
  assert.strictEqual(hooks.launchBounceServe(runtime), false);
}

function testBounceNoFoodLeftStillNeedsFinalBallToExit() {
  const runtime = makeBounceRuntime(0);
  hooks.initializeBounceMode(runtime);
  const state = runtime.bounce;
  state.bricks.forEach(brick => {
    if (brick.config) brick.active = false;
  });
  assert.strictEqual(hooks.launchBounceServe(runtime), true);
  hooks.updateBounceMode(runtime, 1 / 120, 1000);
  assert.strictEqual(state.snacksReleased, true);
  assert.ok(state.bricks.some(brick => brick.active),
    "Gray bricks need not be cleared for normal end");
  assert.strictEqual(state.ended, false);
  assert.strictEqual(hooks.isBounceModeComplete(runtime, 1000), false);
  state.whiteBalls[0].y = runtime.height + 50;
  hooks.updateBounceMode(runtime, 1 / 120, 1010);
  assert.strictEqual(state.ended, true);
  assert.strictEqual(hooks.launchBounceServe(runtime), false,
    "Spare launches cannot be used after last food brick");
  assert.strictEqual(hooks.isBounceModeComplete(runtime, 1010), false);
  assert.strictEqual(hooks.isBounceModeComplete(runtime, 1910), true);
}


function testMelodyExactOdeToJoySequence() {
  const reference = extractVerseTyperOdeToJoy();
  const feeding = Array.from(hooks.FEED_MELODIES[0].notes);

  assert.strictEqual(hooks.FEED_MELODIES[0].id, "odeToJoy");
  assert.strictEqual(hooks.FEED_MELODIES[0].label, "Ode to Joy");
  assert.strictEqual(hooks.FEED_MELODIES[0].bpm, 116);
  assert.strictEqual(reference.length, 60);
  assert.deepStrictEqual(feeding, reference);
}

function testMelodyTuneRegistryAndSelection() {
  const expectedIds = [
    "odeToJoy", "turkeyInTheStraw", "furElise", "theEntertainer",
    "popGoesTheWeasel", "theAntsGoMarching", "itsyBitsySpider",
    "inTheHallOfTheMountainKing", "amazingGrace"
  ];
  assert.deepStrictEqual(
    Array.from(hooks.FEED_MELODIES, (tune) => tune.id),
    expectedIds,
    "Exactly nine approved tunes must be registered"
  );
  assert.deepStrictEqual(
    Array.from(hooks.FEED_MELODY_ROTATION_IDS),
    expectedIds,
    "All nine tunes must be eligible for normal Daily Feeding"
  );
  assert.strictEqual(new Set(expectedIds).size, 9);
  assert.strictEqual(hooks.getFeedMelodyById("richardsTune"), null,
    "Richard's Tune must not exist in the released music registry");
  assert.ok(!source.includes('id: "richardsTune"'),
    "Remove Richard's actual melody data, not merely its rotation id");
  assert.ok(!source.includes("Never gonna give you up"),
    "Do not ship the excluded tune's note block or accompanying comments");
  assert.ok(!appSource.includes('id: "richardsTune"'),
    "Remove Richard's Tune from the hidden Preview selector too");

  const turkey = hooks.getFeedMelodyById("turkeyInTheStraw");
  assert.ok(turkey);
  assert.strictEqual(turkey.label, "Turkey in the Straw");
  assert.strictEqual(turkey.bpm, 132);
  assert.strictEqual(hooks.getFeedMelodyById("missing"), null);
  assert.strictEqual(hooks.selectFeedMelody("turkeyInTheStraw", () => 0).id,
    "turkeyInTheStraw", "Preview must keep explicit tune selection");

  // Every approved tune must be reachable through normal random selection.
  for (let i = 0; i < expectedIds.length; i += 1) {
    const random = () => (i + 0.5) / expectedIds.length;
    assert.strictEqual(hooks.selectFeedMelody("", random).id, expectedIds[i],
      `Rotation slot ${i} must select ${expectedIds[i]}`);
    assert.strictEqual(hooks.selectFeedMelody("invalid", random).id, expectedIds[i],
      "Unknown explicit IDs must fall back to the approved rotation");
  }
  assert.strictEqual(hooks.selectFeedMelody("", () => 0).id, "odeToJoy");
  assert.strictEqual(hooks.selectFeedMelody("", () => 0.999).id, "amazingGrace");
  assert.strictEqual(hooks.selectFeedMelody("", () => 1).id, "amazingGrace");
  assert.strictEqual(hooks.selectFeedMelody("", () => NaN).id, "odeToJoy");
  assert.strictEqual(hooks.selectFeedMelody("", () => { throw Error(); }).id,
    "odeToJoy");
  assert.strictEqual(hooks.selectFeedMelody("richardsTune", () => 0.999).id,
    "amazingGrace", "Richard's ID must not force a tune even in Preview");
}

function testFiveNewMelodiesInRotation() {
  const expected = [
    { id: "furElise", label: "Für Elise", bpm: 116, count: 70,
      events: 81, beats: 47, first: [76, 75, 76, 75, 76, 71, 74, 72] },
    { id: "theEntertainer", label: "The Entertainer", bpm: 126, count: 83,
      events: 83, beats: 65, first: [62, 63, 64, 72, 64, 72, 64, 72] },
    { id: "popGoesTheWeasel", label: "Pop Goes the Weasel", bpm: 126,
      count: 54, events: 61, beats: 48, first: [67, 67, 69, 69, 71, 74, 71, 67] },
    { id: "theAntsGoMarching", label: "The Ants Go Marching", bpm: 132,
      count: 60, events: 60, beats: 47, first: [69, 64, 69, 69, 69, 71, 72, 71] },
    { id: "itsyBitsySpider", label: "The Itsy Bitsy Spider", bpm: 126,
      count: 48, events: 50, beats: 47, first: [60, 65, 65, 65, 67, 69, 69, 69] }
  ];

  assert.ok(Object.isFrozen(hooks.FEED_MELODIES));
  for (const tune of expected) {
    const entry = hooks.getFeedMelodyById(tune.id);
    assert.ok(entry, `${tune.id} must be in the tune registry`);
    assert.strictEqual(entry.label, tune.label);
    assert.strictEqual(entry.bpm, tune.bpm);
    assert.ok(Object.isFrozen(entry.notes));
    assert.strictEqual(entry.notes.length, tune.events);

    const notes = hooks.normalizeFeedMelodyNotes(entry.notes);
    const playable = notes.filter((note) => Number.isFinite(note.midi));
    assert.strictEqual(playable.length, tune.count);
    assert.strictEqual(notes.reduce((sum, note) => sum + note.beats, 0), tune.beats);
    assert.deepStrictEqual(toPlain(playable.slice(0, 8).map((note) => note.midi)),
      tune.first, `${tune.id} must preserve its recognizable opening`);
    assert.ok(Number.isFinite(notes.at(-1).midi),
      `${tune.id} must finish on a playable note, not an uncounted trailing rest`);
    assert.ok(notes.every((note) => note.beats >= 0.5 && note.beats <= 4));
    assert.ok(playable.every((note) => Number.isInteger(note.midi) &&
      note.midi >= 60 && note.midi <= 84));

    const timeline = hooks.createMelodyTimeline(entry.notes, 400,
      { bpm: entry.bpm });
    assert.strictEqual(timeline.length, tune.events);
    assert.strictEqual(timeline.filter((item) => Number.isFinite(item.midi)).length,
      tune.count);
    for (let i = 1; i < timeline.length; i += 1) {
      assert.ok(timeline[i].spawnOffsetMs > timeline[i - 1].spawnOffsetMs,
        `${tune.id} must keep an ordered, positive-duration musical timeline`);
    }
    assert.ok(timeline.every((item) => item.laneFraction === null ||
      (item.laneFraction >= 0.2 && item.laneFraction <= 0.8)));

    const runtime = makeLabyrinthRuntime(0);
    runtime.mode = "melody";
    runtime.dailyTodoPreview = true;
    runtime.requestedMelodyId = tune.id;
    runtime.scoreEl = { textContent: "" };
    hooks.initializeMelodyMode(runtime);
    assert.strictEqual(runtime.melody.tuneId, tune.id);
    assert.strictEqual(runtime.totalCount, tune.count);
    assert.strictEqual(runtime.melody.bpm, tune.bpm);
    hooks.disposeMelodyMode(runtime);

    assert.strictEqual(hooks.selectFeedMelody(tune.id, () => 0).id,
      tune.id, `${tune.id} must remain explicitly selectable in Preview`);
  }

  // All five tunes can be selected in Preview or drawn in a real game.
  const released = Array.from(hooks.FEED_MELODY_ROTATION_IDS);
  for (let i = 0; i <= 100; i += 1) {
    const selected = hooks.selectFeedMelody("", () => i / 100);
    assert.ok(released.includes(selected.id),
      "Real Daily Feeding must choose an approved tune");
  }
  assert.strictEqual(hooks.selectFeedMelody("invalid", () => 0.999).id,
    "amazingGrace", "Unknown IDs use the complete released rotation");
  assert.strictEqual(hooks.selectFeedMelody("", () => NaN).id, "odeToJoy");
  assert.strictEqual(hooks.selectFeedMelody("", () => { throw Error(); }).id,
    "odeToJoy");

  const realRuntime = makeLabyrinthRuntime(0);
  realRuntime.mode = "melody";
  realRuntime.dailyTodoPreview = false;
  realRuntime.requestedMelodyId = "richardsTune";
  realRuntime.scoreEl = { textContent: "" };
  hooks.initializeMelodyMode(realRuntime);
  assert.ok(released.includes(realRuntime.melody.tuneId),
    "An old Richard's ID must be ignored in normal gameplay");
  hooks.disposeMelodyMode(realRuntime);
}


function testTwoAdditionalMelodiesInRotation() {
  const specs = [
    { id: "amazingGrace", label: "Amazing Grace", bpm: 104,
      events: 36, playable: 35, rests: 1, beats: 47,
      first: [62, 67, 71, 67, 71, 69], last: 67 },
    { id: "inTheHallOfTheMountainKing",
      label: "In the Hall of the Mountain King", bpm: 122,
      events: 78, playable: 78, rests: 0, beats: 48,
      first: [71, 73, 74, 76, 78, 74], last: 71 }
  ];

  assert.strictEqual(hooks.FEED_MELODIES.length, 9);
  const ids = Array.from(hooks.FEED_MELODIES, (tune) => tune.id);
  assert.strictEqual(new Set(ids).size, 9, "Every tune must have a unique ID");
  assert.deepStrictEqual(Array.from(hooks.FEED_MELODY_ROTATION_IDS), ids,
    "Every registered tune must be available in real Daily Feeding");

  for (const spec of specs) {
    const tune = hooks.getFeedMelodyById(spec.id);
    assert.ok(tune, `Missing released tune ${spec.id}`);
    assert.strictEqual(tune.label, spec.label);
    assert.strictEqual(tune.bpm, spec.bpm);
    assert.ok(Object.isFrozen(tune) && Object.isFrozen(tune.notes));
    assert.strictEqual(tune.notes.length, spec.events);
    const notes = hooks.normalizeFeedMelodyNotes(tune.notes);
    const playable = notes.filter((note) => Number.isFinite(note.midi));
    assert.strictEqual(playable.length, spec.playable);
    assert.strictEqual(notes.length - playable.length, spec.rests);
    assert.ok(Math.abs(notes.reduce((sum, note) => sum + note.beats, 0) -
      spec.beats) < 0.000001, `Wrong total beats for ${spec.id}`);
    assert.deepStrictEqual(toPlain(playable.slice(0, 6).map((note) => note.midi)),
      spec.first);
    assert.strictEqual(playable.at(-1).midi, spec.last);
    assert.ok(notes.every((note) => Number.isFinite(note.beats) &&
      note.beats > 0), `Nonpositive note/rest duration in ${spec.id}`);
    assert.ok(playable.every((note) => Number.isInteger(note.midi) &&
      note.midi >= 56 && note.midi <= 92));

    const timeline = hooks.createMelodyTimeline(tune.notes, 400,
      { bpm: tune.bpm });
    assert.strictEqual(timeline.length, spec.events);
    assert.strictEqual(timeline.filter((note) => note.midi !== null).length,
      spec.playable);
    assert.strictEqual(timeline.filter((note) => note.laneFraction === null).length,
      spec.rests);
    for (let i = 1; i < timeline.length; i += 1) {
      assert.ok(timeline[i].spawnOffsetMs > timeline[i - 1].spawnOffsetMs,
        `Events must remain ordered for ${spec.id}`);
    }
    assert.ok(timeline.every((note) => note.laneFraction === null ||
      (note.laneFraction >= 0.2 && note.laneFraction <= 0.8)));

    const runtime = makeLabyrinthRuntime(0);
    runtime.mode = "melody";
    runtime.dailyTodoPreview = true;
    runtime.requestedMelodyId = spec.id;
    runtime.scoreEl = { textContent: "" };
    hooks.initializeMelodyMode(runtime);
    assert.strictEqual(runtime.melody.tuneId, spec.id);
    assert.strictEqual(runtime.melody.bpm, spec.bpm);
    assert.strictEqual(runtime.totalCount, spec.playable,
      "Rests must never count toward catch percentage");
    hooks.disposeMelodyMode(runtime);

    const releasedIndex = ids.indexOf(spec.id);
    assert.strictEqual(
      hooks.selectFeedMelody("", () => (releasedIndex + 0.5) / ids.length).id,
      spec.id,
      `${spec.id} must be reachable by real Daily Feeding random selection`
    );
  }
}

function testTwoAdditionalMelodiesFinishAfterAllNotes() {
  for (const id of [
    "inTheHallOfTheMountainKing", "amazingGrace"
  ]) {
    const runtime = makeLabyrinthRuntime(0);
    runtime.mode = "melody";
    runtime.modeConfig = hooks.FEED_MODE_CONFIGS.melody;
    runtime.dailyTodoPreview = true;
    runtime.requestedMelodyId = id;
    runtime.catcherX = -1000; // Deliberately miss every snack.
    hooks.initializeMelodyMode(runtime);
    hooks.updateMelodyMode(runtime, 0.05, 1000);
    const last = runtime.melody.timeline.at(-1);
    const endAt = 1000 + last.arrivalOffsetMs + 100;

    for (let now = 1050; now < endAt; now += 50) {
      hooks.updateMelodyMode(runtime, .05, now);
    }
    hooks.updateMelodyMode(runtime, .05, endAt);
    assert.strictEqual(runtime.melody.classifiedCount, runtime.totalCount,
      `${id} must classify every playable note and ignore rests`);
    assert.strictEqual(runtime.balls.length, 0,
      `${id} must not strand any active snacks`);
    assert.strictEqual(runtime.score, 0);
    assert.strictEqual(hooks.getModeController("melody").isComplete(runtime, endAt), false,
      "The final arrival must still be followed by the usual finish delay");
    assert.strictEqual(hooks.getModeController("melody").isComplete(runtime, endAt + 1000), true);
    const result = hooks.buildMelodyResult(runtime);
    assert.strictEqual(result.catchPercent, 0);
    assert.strictEqual(result.totalCount, runtime.totalCount);
    hooks.disposeMelodyMode(runtime);
  }
}

function testTurkeyInTheStrawVerseTimeline() {
  const tune =
    hooks.getFeedMelodyById(
      "turkeyInTheStraw"
    );
  const notes =
    hooks.normalizeFeedMelodyNotes(
      tune.notes
    );
  const playable =
    notes.filter(
      (note) => Number.isFinite(note.midi)
    );
  const totalBeats =
    notes.reduce(
      (sum, note) => sum + note.beats,
      0
    );

  assert.strictEqual(notes.length, 52);
  assert.strictEqual(playable.length, 51);
  assert.strictEqual(totalBeats, 33);
  assert.deepStrictEqual(
    toPlain(notes.slice(0, 9)),
    [
      { midi: 71, beats: 0.5 },
      { midi: 69, beats: 0.5 },
      { midi: 67, beats: 0.5 },
      { midi: 66, beats: 0.5 },
      { midi: 67, beats: 0.5 },
      { midi: 69, beats: 0.5 },
      { midi: 67, beats: 1 },
      { midi: 59, beats: 0.5 },
      { midi: 60, beats: 0.5 }
    ]
  );
  assert.deepStrictEqual(
    toPlain(notes.slice(-4)),
    [
      { midi: 71, beats: 1 },
      { midi: 69, beats: 1 },
      { midi: 67, beats: 1 },
      { midi: null, beats: 1 }
    ]
  );

  const timeline =
    hooks.createMelodyTimeline(
      tune.notes,
      400,
      { bpm: tune.bpm }
    );
  const beatMs = 60000 / tune.bpm;

  assert.ok(
    Math.abs(
      timeline[1].spawnOffsetMs -
      beatMs * 0.5
    ) < 0.001
  );
  assert.ok(
    Math.abs(
      (
        timeline[7].spawnOffsetMs -
        timeline[6].spawnOffsetMs
      ) -
      beatMs
    ) < 0.001,
    "Quarter-note values must create wider snack spacing than eighth notes"
  );
  assert.strictEqual(timeline.at(-1).midi, null);
  assert.strictEqual(timeline.at(-1).laneFraction, null);

  const runtime = makeLabyrinthRuntime(0);
  runtime.mode = "melody";
  runtime.dailyTodoPreview = true;
  runtime.requestedMelodyId =
    "turkeyInTheStraw";
  runtime.scoreEl = { textContent: "" };
  hooks.initializeMelodyMode(runtime);

  assert.strictEqual(
    runtime.melody.tuneId,
    "turkeyInTheStraw"
  );
  assert.strictEqual(runtime.melody.bpm, 132);
  assert.strictEqual(runtime.totalCount, 51);
  assert.strictEqual(
    runtime.melody.timeline.length,
    52
  );
}

function testMelodyRenderAndControllerContract() {
  const markup = api.render({
    session: {
      petName: "Pip",
      feedMode: "melody"
    }
  });

  assert.ok(markup.includes('data-daily-feed-mode="melody"'));
  assert.ok(markup.includes("Catch the BibloSnacks!"));
  assert.ok(markup.includes("Drag to catch snacks and play the tune!"));
  assert.ok(markup.includes("falling musical snacks"));
  assert.ok(markup.includes("Caught</span>"));
  assert.ok(markup.includes(">0%</strong>"));

  const controller = hooks.getModeController("melody");
  assert.strictEqual(controller.id, "melody");
  [
    "initialize",
    "update",
    "draw",
    "handleInput",
    "isComplete",
    "buildResult",
    "dispose"
  ].forEach((name) => {
    assert.strictEqual(
      typeof controller[name],
      "function",
      `Melody controller must provide ${name}()`
    );
  });
}

function testMelodyTimingModel() {
  assert.strictEqual(hooks.MELODY_BPM, 116);
  assert.strictEqual(hooks.MELODY_BEAT_MS, 60000 / 116);
  assert.strictEqual(hooks.MELODY_TRAVEL_MS, 2400);
  assert.strictEqual(hooks.MELODY_BACKGROUND_GAP_MS, 250);

  const timeline = hooks.createMelodyTimeline(
    [60, 62, { midi: 64, beats: 2 }, { midi: null, beats: 0.5 }, 65],
    400
  );

  assert.strictEqual(timeline[0].spawnOffsetMs, 0);
  assert.ok(Math.abs(timeline[1].spawnOffsetMs - hooks.MELODY_BEAT_MS) < 0.001);
  assert.ok(Math.abs(timeline[2].spawnOffsetMs - hooks.MELODY_BEAT_MS * 2) < 0.001);
  assert.ok(Math.abs(timeline[3].spawnOffsetMs - hooks.MELODY_BEAT_MS * 4) < 0.001);
  assert.strictEqual(timeline[3].midi, null);
  assert.strictEqual(timeline[3].laneFraction, null);
  assert.ok(Math.abs(timeline[4].spawnOffsetMs - hooks.MELODY_BEAT_MS * 4.5) < 0.001);
  assert.strictEqual(
    timeline[0].arrivalOffsetMs - timeline[0].spawnOffsetMs,
    hooks.MELODY_TRAVEL_MS
  );
}

function testMelodyLanePathIsReadable() {
  const path = hooks.createMelodyLanePath(60);
  assert.strictEqual(path.length, 60);
  assert.deepStrictEqual(
    toPlain(hooks.MELODY_HOLD_LENGTHS),
    [3, 5, 4, 6]
  );
  assert.strictEqual(hooks.MELODY_TRANSITION_NOTES, 4);
  assert.deepStrictEqual(
    toPlain(hooks.MELODY_LANE_FRACTIONS),
    {
      farLeft: 0.2,
      left: 0.35,
      middle: 0.5,
      right: 0.65,
      farRight: 0.8
    }
  );
  assert.deepStrictEqual(
    toPlain(hooks.MELODY_TARGET_LANE_SEQUENCE),
    [
      "farLeft",
      "middle",
      "left",
      "right",
      "farRight",
      "middle",
      "farLeft",
      "left",
      "right",
      "middle",
      "farRight",
      "middle"
    ]
  );

  path.forEach((fraction) => {
    assert.ok(fraction >= 0.2 && fraction <= 0.8);
  });

  for (let index = 1; index < path.length; index += 1) {
    assert.ok(
      Math.abs(path[index] - path[index - 1]) <= 0.075 + 1e-9,
      "Melody lane transitions must stay achievable at the existing BPM"
    );
  }

  assert.deepStrictEqual(
    toPlain(path.slice(0, 3)),
    new Array(3).fill(0.2)
  );
  assert.deepStrictEqual(
    toPlain(
      path.slice(3, 7)
        .map((value) => Number(value.toFixed(3)))
    ),
    [0.275, 0.35, 0.425, 0.5]
  );
}

function testMelodyLaneTargetsStayWithinTwoLanes() {
  const laneNames = Object.keys(hooks.MELODY_LANE_FRACTIONS);
  const laneIndexes = new Map(
    laneNames.map((laneName, index) => [laneName, index])
  );
  const targets = Array.from(
    hooks.MELODY_TARGET_LANE_SEQUENCE
  );

  targets.forEach((laneName) => {
    assert.ok(
      laneIndexes.has(laneName),
      `Unknown Melody lane target: ${laneName}`
    );
  });

  for (let index = 0; index < targets.length; index += 1) {
    const current = laneIndexes.get(targets[index]);
    const next = laneIndexes.get(
      targets[(index + 1) % targets.length]
    );

    assert.ok(
      Math.abs(next - current) <= 2,
      "Melody target changes must never jump more than two lanes"
    );
  }
}

function testMelodyMidiFrequencyMatchesVerseTyper() {
  assert.ok(Math.abs(hooks.midiToFrequency(69) - 440) < 0.000001);
  assert.ok(Math.abs(hooks.midiToFrequency(60) - 261.625565) < 0.001);
  assert.ok(
    verseTyperSource.includes(
      "440 * Math.pow(2, (midi - 69) / 12)"
    )
  );
  assert.ok(
    source.includes(
      "440 * Math.pow(2, (Number(midi) - 69) / 12)"
    )
  );
}

function testSevenRealMelodySnacksAndUnchangedNotes() {
  const expected = ["red","yellow","orange","green","blue","purple","rainbow"];
  for (const tune of hooks.FEED_MELODIES) {
    const timeline = hooks.createMelodyTimeline(tune.notes, 390, {bpm:tune.bpm});
    const preserved = timeline.map(entry =>
      [entry.midi,entry.x,entry.spawnOffsetMs,entry.arrivalOffsetMs,entry.beats]);
    assert.strictEqual(hooks.assignMelodySnacks(timeline), 7,
      "Every shipped tune, including the shortest, has seven spaced food notes");
    assert.deepStrictEqual(timeline.map(entry =>
      [entry.midi,entry.x,entry.spawnOffsetMs,entry.arrivalOffsetMs,entry.beats]),preserved,
      "Changing food graphics must NEVER change note timing, pitch, lane or rests");
    const food = timeline.filter(entry => entry.snackConfig);
    assert.deepStrictEqual(Array.from(food, entry => entry.snackConfig.id), expected);
    assert.strictEqual(food.length, 7);
    assert.strictEqual(new Set(food).size, 7);
    assert(food.every(entry => Number.isFinite(entry.midi)));
    assert(timeline.filter(entry => Number.isFinite(entry.midi)).length > 7,
      "Ordinary musical notes stay present and are not food");
    const intervals=food.slice(1).map((entry,i)=>
      entry.arrivalOffsetMs-food[i].arrivalOffsetMs);
    assert(intervals.every(n=>n>0),
      "Food must be separated across increasing musical arrival times");
  }
  assert.strictEqual(hooks.MELODY_SNACK_COUNT,7);
  assert.strictEqual(hooks.MUSIC_NOTE_BALL.asset,
    "./verse_images/daily_questions/dq_feed_music_note.png");

  const tune=hooks.getFeedMelodyById("odeToJoy");
  const timeline=hooks.createMelodyTimeline(tune.notes,390,{bpm:tune.bpm});
  hooks.assignMelodySnacks(timeline);
  const food=timeline.find(entry=>entry.snackConfig);
  const plain=timeline.find(entry=>Number.isFinite(entry.midi)&&!entry.snackConfig);
  // The real scheduler first transitions a note from pending to active.
  plain.status = "active";
  food.status = "active";
  const runtime={mode:"melody",caughtCount:0,snacksCaught:0,totalCount:60,
    score:0,scoreEl:null,scorePopupsEl:null,catcher:null,
    audioContext:null,melody:{classifiedCount:0}};
  hooks.catchMelodyNote(runtime,{melodyEntry:plain,config:hooks.MUSIC_NOTE_BALL});
  assert.strictEqual(runtime.caughtCount,1);
  assert.strictEqual(runtime.snacksCaught,0,
    "An ordinary played note may affect percent but never food");
  hooks.catchMelodyNote(runtime,{melodyEntry:food,config:food.snackConfig});
  assert.strictEqual(runtime.caughtCount,2);
  assert.strictEqual(runtime.snacksCaught,1,
    "Only the seven colored food visuals credit Snacks Eaten");
  hooks.catchMelodyNote(runtime,{melodyEntry:food,config:food.snackConfig});
  assert.strictEqual(runtime.snacksCaught,1,"A duplicate collision cannot count food twice");
  assert.strictEqual(runtime.score,3,"Two of 60 notes still count toward the original percentage");
}

function testMelodyPercentageScoring() {
  assert.strictEqual(hooks.calculateMelodyCatchPercent(60, 60), 100);
  assert.strictEqual(hooks.calculateMelodyCatchPercent(0, 60), 0);
  assert.strictEqual(hooks.calculateMelodyCatchPercent(46, 60), 77);

  const result = hooks.buildMelodyResult({
    mode: "melody",
    score: 0,
    caughtCount: 46,
    totalCount: 60,
    scheduled: []
  });

  assert.deepStrictEqual(
    toPlain(result),
    {
      mode: "melody",
      score: 77,
      caughtCount: 46,
      totalCount: 60,
      completed: true,
      catchPercent: 77,
      snacksCaught: 0,
      snacksTotal: 7
    }
  );
  assert.ok(
    source.includes('class="daily-feed-result-note-image"'),
    "Melody score uses actual note art with unchanged catch percentage"
  );
}

function testMelodyIgnoresQuestionStars() {
  const runtime = makeLabyrinthRuntime(2);
  runtime.mode = "melody";
  runtime.dailyTodoPreview = true;
  runtime.requestedMelodyId = "odeToJoy";
  runtime.scoreEl = { textContent: "" };

  hooks.initializeMelodyMode(runtime);

  assert.deepStrictEqual(toPlain(runtime.pegs), []);
  assert.deepStrictEqual(toPlain(runtime.bursts), []);
  assert.strictEqual(runtime.totalCount, 60);
  assert.strictEqual(runtime.melody.tuneId, "odeToJoy");
  assert.strictEqual(runtime.melody.bpm, 116);
  assert.strictEqual(runtime.scheduled.length, 0);
  assert.strictEqual(runtime.scoreEl.textContent, "0%");
}

function testMelodyCompletionWaitsForFinalArrival() {
  const runtime = makeLabyrinthRuntime(0);
  runtime.mode = "melody";
  runtime.modeConfig = hooks.FEED_MODE_CONFIGS.melody;
  runtime.dailyTodoPreview = true;
  runtime.requestedMelodyId = "odeToJoy";
  runtime.scoreEl = { textContent: "" };
  hooks.initializeMelodyMode(runtime);

  const controller = hooks.getModeController("melody");
  runtime.melody.classifiedCount = 59;
  assert.strictEqual(controller.isComplete(runtime, 1000), false);
  assert.strictEqual(runtime.finishAt, 0);

  runtime.melody.classifiedCount = 60;
  assert.strictEqual(controller.isComplete(runtime, 1000), false);
  assert.strictEqual(runtime.finishAt, 1900);
  assert.strictEqual(controller.isComplete(runtime, 1899), false);
  assert.strictEqual(controller.isComplete(runtime, 1900), true);
}

function testMelodyAudioAndBackgroundSafety() {
  const catchStart = source.indexOf("function catchMelodyNote");
  const catchEnd = source.indexOf("function updateMelodyMode", catchStart);
  const catchSource = source.slice(catchStart, catchEnd);

  assert.ok(catchStart >= 0 && catchEnd > catchStart);
  assert.ok(catchSource.includes("playMelodyTone(runtime, entry.midi);"));
  assert.ok(!catchSource.includes("playChompSound"));
  assert.ok(
    source.includes("gapMs > MELODY_BACKGROUND_GAP_MS")
  );
  assert.ok(
    source.includes("state.startTime += gapMs;")
  );
  assert.ok(
    !source.includes("if (resumedAfterGap) {\n          classifyMelodyMiss(runtime, entry);")
  );

  let stopCount = 0;
  let disconnectCount = 0;
  const runtime = {
    melody: {
      activeVoices: new Set([
        {
          oscillator: {
            stop() { stopCount += 1; },
            disconnect() { disconnectCount += 1; }
          },
          gain: {
            disconnect() { disconnectCount += 1; }
          }
        }
      ]),
      lastUpdateAt: 100
    }
  };

  hooks.disposeMelodyMode(runtime);
  assert.strictEqual(stopCount, 1);
  assert.strictEqual(disconnectCount, 2);
  assert.strictEqual(runtime.melody.activeVoices.size, 0);
  assert.strictEqual(runtime.melody.lastUpdateAt, 0);
}

function makeInterruptedMelodyRuntime() {
  const runtime = {
    mode: "melody",
    modeConfig: hooks.FEED_MODE_CONFIGS.melody,
    dailyTodoPreview: true,
    requestedMelodyId: "odeToJoy",
    roundStarted: true,
    running: true,
    finished: false,
    rafId: 77,
    width: 390,
    height: 844,
    petCenterY: 780,
    pegRadius: 16,
    petRadius: 48,
    catcherX: 195,
    lastCatcherX: 195,
    scoreEl: { textContent: "", closest() { return null; } },
    petCircle: { style: { setProperty() {} } },
    balls: [],
    nextBallId: 1,
    score: 0,
    caughtCount: 0,
    finishAt: 0,
    lastFrameAt: 1000
  };
  hooks.initializeMelodyMode(runtime);
  runtime.melody.startTime = 1000;
  runtime.melody.lastUpdateAt = 1000;
  hooks.setActiveRuntimeForValidation(runtime);
  return runtime;
}

function testMelodyInterruptionFreezesTimelineAndFinishingDelay() {
  const runtime = makeInterruptedMelodyRuntime();
  const entry = runtime.melody.timeline[0];
  entry.status = "active";
  runtime.balls = [{
    x: entry.x, y: 30, radius: 10,
    melodyEntry: entry
  }];
  runtime.finishAt = 2000;
  let stopped = 0;
  runtime.melody.activeVoices.add({
    oscillator: {
      stop() { stopped += 1; }, disconnect() {}
    },
    gain: { disconnect() {} }
  });

  events.cancelledRafs.length = 0;
  assert.strictEqual(hooks.pauseMelodyForInterruption(runtime, 1500), true);
  assert.strictEqual(hooks.pauseMelodyForInterruption(runtime, 1800), false);
  assert.strictEqual(runtime.melody.pausedAt, 1500);
  assert.strictEqual(runtime.rafId, 0);
  assert.deepStrictEqual(events.cancelledRafs, [77]);
  assert.strictEqual(stopped, 1);
  hooks.updateMelodyMode(runtime, 0.016, 9000);
  assert.strictEqual(entry.status, "active");

  sandboxDocument.hidden = true;
  assert.strictEqual(hooks.resumeMelodyAfterInterruption(runtime, 10000), false);
  sandboxDocument.hidden = false;
  assert.strictEqual(hooks.resumeMelodyAfterInterruption(runtime, 10000), true);
  assert.strictEqual(hooks.resumeMelodyAfterInterruption(runtime, 10001), false);
  assert.strictEqual(runtime.melody.pausedAt, null);
  assert.strictEqual(runtime.melody.startTime, 9500);
  assert.strictEqual(runtime.finishAt, 10500);
  assert.strictEqual(runtime.melody.lastUpdateAt, 10000);
  assert.strictEqual(runtime.lastFrameAt, 10000);
  assert.strictEqual(runtime.rafId, 1);

  hooks.updateMelodyMode(runtime, 0.016, 10016);
  assert.strictEqual(entry.status, "active");
  assert.strictEqual(runtime.caughtCount, 0);
  assert.strictEqual(runtime.melody.classifiedCount, 0);
  hooks.setActiveRuntimeForValidation(null);
}

// Patch 21A: isolate actual runtime timekeeping from the long JS validation.
function makePausedFeedRuntime(mode = "classic") {
  const classes = new Set();
  const runtime = {
    mode, modeConfig: hooks.FEED_MODE_CONFIGS[mode],
    roundStarted: true, running: true, finished: false, rafId: 77,
    feedPausedAt: null, feedPageHidden: false,
    feedResumePending: false, feedResumeGeneration: 0,
    audioContext: { state: "running", resume() { return Promise.resolve(); } },
    resumeOverlay: { hidden: true }, resumeButton: { disabled: false },
    gameEl: { classList: {
      add(name) { classes.add(name); }, remove(name) { classes.delete(name); }
    } },
    stage: { releasePointerCapture() {} },
    modeController: { update() { throw Error("Paused physics advanced"); },
      draw() {}, isComplete() { return false; } },
    lastFrameAt: 1000, nextScheduledAt: 2600, introUnlockAt: 1700,
    tiltCalibrationUntil: 0, lastPegSoundAt: 800,
    balls: [{ x: 120, y: 200, radius: 10, vx: 10, vy: 25,
      bornAt: 500, labyrinthProgressAt: 700, lastTrailAt: 900,
      trail: [{ bornAt: 850, x: 100, y: 100 }] }],
    bursts: [{ startedAt: 850, duration: 780 }],
    finishAt: 2000, score: 3, caughtCount: 2,
    dragging: false, activePointerId: null,
    tiltEnabled: false, tiltObserved: false,
    modeTimers: new Set(), feedSoundNodes: new Set(),
    startOverlay: { hidden: false }
  };
  hooks.setActiveRuntimeForValidation(runtime);
  return { runtime, classes };
}

function testUniversalResumeOverlayIsMinimalAndSeparateFromBounceServe() {
  for (const mode of ["classic", "labyrinth", "melody", "bounce"]) {
    const markup = api.render({ session: { feedMode: mode, petName: "Pip" } });
    assert.strictEqual((markup.match(/data-daily-feed-resume-overlay/g) || []).length, 1);
    assert.strictEqual((markup.match(/data-daily-feed-resume\s*>/g) || []).length, 1);
    assert.ok(markup.includes(">Let's go!</button>"));
    assert.ok(markup.includes('data-welcome-back-picture'));
    assert.ok(markup.includes('data-welcome-back-name'));
    assert.ok(markup.includes('data-daily-feed-resume-back'));
    assert.ok(markup.includes('aria-label="Back to Zoo"'));
    assert.ok(markup.includes('data-daily-feed-start-overlay'),
      "Bounce must retain its separate tap-to-serve instructions");
  }
  assert.ok(feedGameCssSource.includes(".daily-feed-resume-overlay[hidden]"));
  assert.ok(feedGameCssSource.includes(".daily-feed-game.is-interruption-paused *"));
  assert.ok(source.includes('2026_Oct_17_patch21a_universal_feed_pause') === false,
    "Cache version belongs in service-worker.js, not the game implementation");
}

function testAllModesPreserveTimeAndBoardWhenPaused() {
  for (const mode of ["classic", "labyrinth", "bounce"]) {
    const {runtime, classes} = makePausedFeedRuntime(mode);
    events.cancelledRafs.length = 0;
    assert.strictEqual(hooks.pauseFeedingGame(runtime, 1000), true);
    assert.strictEqual(hooks.pauseFeedingGame(runtime, 1200), false);
    assert.strictEqual(runtime.rafId, 0);
    assert.deepStrictEqual(events.cancelledRafs, [77]);
    assert.strictEqual(runtime.resumeOverlay.hidden, false);
    assert.ok(classes.has("is-interruption-paused"));
    const ballBefore = {x: runtime.balls[0].x, y: runtime.balls[0].y,
      score: runtime.score, caught: runtime.caughtCount};
    hooks.runFrame(runtime, 31000); // Must not run physics or expire Classic balls.
    assert.deepStrictEqual({x: runtime.balls[0].x, y: runtime.balls[0].y,
      score: runtime.score, caught: runtime.caughtCount}, ballBefore);
    assert.strictEqual(hooks.continueFeedingAfterGesture(runtime, 31000), true);
    assert.strictEqual(runtime.balls[0].bornAt, 30500);
    assert.strictEqual(31000 - runtime.balls[0].bornAt, 500,
      "Classic's 22-second expiry uses only active game time");
    assert.strictEqual(runtime.balls[0].labyrinthProgressAt, 30700);
    assert.strictEqual(runtime.balls[0].lastTrailAt, 30900);
    assert.strictEqual(runtime.balls[0].trail[0].bornAt, 30850);
    assert.strictEqual(runtime.bursts[0].startedAt, 30850);
    assert.strictEqual(runtime.nextScheduledAt, 32600);
    assert.strictEqual(runtime.finishAt, 32000);
    assert.strictEqual(runtime.lastFrameAt, 31000);
    assert.strictEqual(runtime.resumeOverlay.hidden, true);
    assert.ok(!classes.has("is-interruption-paused"));
    assert.strictEqual(runtime.startOverlay.hidden, false,
      "Bounce's serve overlay must not be dismissed by a game resume");
    assert.strictEqual(runtime.score, 3);
    assert.strictEqual(runtime.caughtCount, 2);
    assert.strictEqual(hooks.pauseFeedingGame(runtime, 31010), true);
    assert.strictEqual(hooks.continueFeedingAfterGesture(runtime, 35010), true);
    assert.strictEqual(runtime.balls[0].bornAt, 34500);
  }
  hooks.setActiveRuntimeForValidation(null);
}

function testMelodyUniversalPauseKeepsExactNoteAndRewardState() {
  const runtime = makeInterruptedMelodyRuntime();
  runtime.feedPausedAt = null;
  runtime.feedPageHidden = false;
  runtime.resumeOverlay = { hidden: true };
  runtime.resumeButton = { disabled: false };
  runtime.gameEl = { classList: { add() {}, remove() {} } };
  runtime.feedSoundNodes = new Set();
  runtime.startOverlay = { hidden: true };
  runtime.audioContext = { state: "running", resume() { return Promise.resolve(); } };
  const first = runtime.melody.timeline[0];
  first.status = "active";
  runtime.balls = [{ x: first.x, y: 50, radius: 10,
    melodyEntry: first, trail: [], lastTrailAt: 0 }];
  runtime.score = 38;
  runtime.caughtCount = 3;
  runtime.finishAt = 1600;
  assert.strictEqual(hooks.pauseFeedingGame(runtime, 1100), true);
  assert.strictEqual(runtime.melody.pausedAt, 1100);
  assert.strictEqual(runtime.resumeOverlay.hidden, false);
  hooks.runFrame(runtime, 29000);
  assert.strictEqual(first.status, "active");
  assert.strictEqual(hooks.continueFeedingAfterGesture(runtime, 31100), true);
  assert.strictEqual(runtime.melody.startTime, 31000);
  assert.strictEqual(runtime.finishAt, 31600);
  assert.strictEqual(runtime.melody.pausedAt, null);
  assert.strictEqual(first.status, "active");
  assert.strictEqual(runtime.score, 38);
  assert.strictEqual(runtime.caughtCount, 3);
  assert.strictEqual(runtime.balls.length, 1);
  hooks.setActiveRuntimeForValidation(null);
}

async function testResumeAudioFailureNeedsAnotherTapNotLostProgress() {
  const { runtime } = makePausedFeedRuntime("classic");
  let calls = 0;
  runtime.audioContext = {
    state: "suspended",
    // A mock audio engine needs a moving clock after resume, not merely a
    // successful resume() promise (Patch 56's new recovery contract).
    get currentTime() { return this.state === "running" ? Date.now() / 1000 : 0; },
    resume() { calls++; return Promise.reject(new Error("Gesture required")); }
  };
  assert.strictEqual(hooks.pauseFeedingGame(runtime, 1000), true);
  assert.strictEqual(hooks.attemptFeedingResumeFromGesture(runtime), true);
  assert.strictEqual(runtime.resumeButton.disabled, true);
  assert.strictEqual(hooks.attemptFeedingResumeFromGesture(runtime), false,
    "Double taps must not issue duplicate resume promises");
  await new Promise(resolve => setImmediate(resolve));
  assert.strictEqual(calls, 1);
  assert.strictEqual(runtime.feedPausedAt, 1000);
  assert.strictEqual(runtime.resumeButton.disabled, false);
  assert.strictEqual(runtime.score, 3);
  runtime.audioContext.resume = function () {
    calls++; this.state = "running"; return Promise.resolve();
  };
  assert.strictEqual(hooks.attemptFeedingResumeFromGesture(runtime), true);
  await new Promise(resolve => setImmediate(resolve));
  assert.strictEqual(runtime.feedPausedAt, 1000,
    "running is not proof of sound before the Web Audio clock advances");
  await new Promise(resolve => setTimeout(resolve, 225));
  assert.strictEqual(calls, 2);
  assert.strictEqual(runtime.feedPausedAt, null);
  assert.strictEqual(runtime.resumeOverlay.hidden, true);
  assert.strictEqual(runtime.score, 3);
  hooks.setActiveRuntimeForValidation(null);
}

async function testOldAudioRecoveryCannotResumeDifferentGame() {
  const { runtime } = makePausedFeedRuntime("classic");
  let finishResume;
  runtime.audioContext = {
    state: "suspended",
    resume() { return new Promise(resolve => { finishResume = resolve; }); }
  };
  hooks.pauseFeedingGame(runtime, 1000);
  hooks.attemptFeedingResumeFromGesture(runtime);
  hooks.setActiveRuntimeForValidation(null);
  runtime.audioContext.state = "running";
  finishResume();
  await new Promise(resolve => setImmediate(resolve));
  assert.strictEqual(runtime.feedPausedAt, 1000);
  assert.strictEqual(runtime.resumeOverlay.hidden, false);
}

function testLifecycleSuspendsAllModesWithoutAutoResuming() {
  const {runtime} = makePausedFeedRuntime("labyrinth");
  const adds = events.documentAdds.length;
  const windowAdds = events.windowAdds.length;
  const removes = events.documentRemoves.length;
  const windowRemoves = events.windowRemoves.length;
  hooks.attachFeedInterruptionHandlers(runtime);
  assert.deepStrictEqual(events.documentAdds.slice(adds), ["visibilitychange"]);
  assert.deepStrictEqual(events.windowAdds.slice(windowAdds), ["pagehide", "pageshow"]);
  sandboxDocument.hidden = true;
  runtime.feedVisibilityHandler();
  assert.strictEqual(runtime.feedPausedAt, 1000);
  runtime.feedPageHideHandler();
  runtime.feedPageShowHandler();
  assert.strictEqual(runtime.feedPageHidden, false);
  sandboxDocument.hidden = false;
  runtime.feedVisibilityHandler();
  assert.strictEqual(runtime.feedPausedAt, 1000,
    "Visibility restoration alone must not resume physics");
  hooks.detachFeedInterruptionHandlers(runtime);
  assert.deepStrictEqual(events.documentRemoves.slice(removes), ["visibilitychange"]);
  assert.deepStrictEqual(events.windowRemoves.slice(windowRemoves), ["pagehide", "pageshow"]);
  hooks.setActiveRuntimeForValidation(null);
}

function testSilentAudioEffectsAreNotQueuedDuringInterruption() {
  const {runtime} = makePausedFeedRuntime("classic");
  let started = 0;
  let resumes = 0;
  runtime.audioContext = {
    state: "suspended", currentTime: 2, destination: {},
    resume() { resumes++; return Promise.reject(Error("off gesture")); },
    createOscillator() { return { connect(){},start(){started++;},stop(){} }; },
    createBufferSource() { return { connect(){},start(){started++;},stop(){} }; },
    createGain() { return { connect(){},gain:{setValueAtTime(){},exponentialRampToValueAtTime(){}} }; }
  };
  hooks.setPreparedBuffersForValidation({sound:'star'}, {sound:'chomp'});
  try {
    hooks.playStarSound(runtime);
    hooks.playChompSound(runtime);
    hooks.playPegTone(runtime, 1200);
    assert.strictEqual(started, 0);
    assert.strictEqual(resumes, 0);
  } finally {
    hooks.setPreparedBuffersForValidation(null, null);
    hooks.setActiveRuntimeForValidation(null);
  }
}

function testLongFrameGapFreezesBeforeCollisionOrExpiration() {
  const { runtime } = makePausedFeedRuntime("classic");
  hooks.runFrame(runtime, 41000, 0);
  assert.strictEqual(runtime.feedPausedAt, 1000,
    "A lost visibility event must not charge 40 seconds to Classic balls");
  assert.strictEqual(runtime.resumeOverlay.hidden, false);
  assert.strictEqual(runtime.score, 3);
  assert.strictEqual(runtime.balls[0].bornAt, 500);
  assert.strictEqual(hooks.continueFeedingAfterGesture(runtime, 41000), true);
  assert.strictEqual(runtime.balls[0].bornAt, 40500);
  hooks.setActiveRuntimeForValidation(null);
}

function testStaleAnimationFrameCannotScoreAfterAnotherResume() {
  const { runtime } = makePausedFeedRuntime("bounce");
  const oldFrameGeneration = runtime.feedFrameGeneration || 0;
  hooks.pauseFeedingGame(runtime, 1000);
  hooks.continueFeedingAfterGesture(runtime, 6000);
  assert.notStrictEqual(runtime.feedFrameGeneration, oldFrameGeneration);
  assert.doesNotThrow(() => hooks.runFrame(runtime, 6016, oldFrameGeneration),
    "A queued pre-pause RAF must never create a second physics loop");
  assert.strictEqual(runtime.score, 3);
  hooks.setActiveRuntimeForValidation(null);
}

function testLabyrinthReleasesInterruptedTouchSteering() {
  const { runtime } = makePausedFeedRuntime("labyrinth");
  runtime.labyrinth = { steering: 1 };
  runtime.modeController = hooks.getModeController("labyrinth");
  runtime.dragging = true;
  runtime.activePointerId = 12;
  hooks.pauseFeedingGame(runtime, 1000);
  assert.strictEqual(runtime.labyrinth.steering, 0,
    "A cancelled touch must not keep steering after the lock screen");
  assert.strictEqual(runtime.dragging, false);
  assert.strictEqual(runtime.activePointerId, null);
  hooks.setActiveRuntimeForValidation(null);
}

function testTiltCalibrationStaysFixedAfterReturning() {
  // Resume is a recovery gesture, NOT a request for another tilt baseline.
  for (const mode of ["classic", "labyrinth", "bounce", "melody"]) {
    const { runtime } = makePausedFeedRuntime(mode);
    runtime.tiltEnabled = true;
    runtime.tiltObserved = true;
    runtime.neutralGamma = 5;
    runtime.smoothedTilt = 4;
    runtime.tiltSamples = [];
    runtime.tiltCalibrationUntil = 0;
    runtime.orientationHandler = () => {};
    runtime.startInstructionEl = { textContent: "" };
    if (mode === "melody") {
      // Only the timeline clock differs on Melody; the tilt state is shared.
      runtime.melody = { pausedAt: null, startTime: 700,
        lastUpdateAt: 1000, timeline: [], activeVoices: new Set() };
    }
    assert.strictEqual(hooks.pauseFeedingGame(runtime, 1000), true);
    assert.strictEqual(hooks.continueFeedingAfterGesture(runtime, 5000), true);
    assert.strictEqual(runtime.tiltObserved, false,
      "Verify motion events resume after unlock without losing the baseline");
    assert.strictEqual(runtime.neutralGamma, 5,
      `${mode}: Resume must preserve the original neutral angle`);
    assert.strictEqual(runtime.smoothedTilt, 4,
      `${mode}: Resume must not reset motion smoothing`);
    assert.strictEqual(runtime.tiltCalibrationUntil, 0,
      `${mode}: No second calibration window after Resume`);
    assert.ok(runtime.tiltFallbackId,
      `${mode}: Existing drag fallback is rearmed if sensor never returns`);
    const axis = hooks.readNormalizedTilt(runtime, { gamma: 20 }, 0.5);
    assert.ok(axis > 0.3,
      `${mode}: Holding phone at an angle when returning must steer relative to old center`);
    assert.strictEqual(runtime.neutralGamma, 5,
      `${mode}: A new sensor reading must not change the neutral angle`);
    assert.strictEqual(runtime.tiltObserved, true);
    clearTimeout(runtime.tiltFallbackId);
    runtime.modeTimers?.delete(runtime.tiltFallbackId);
    runtime.tiltFallbackId = null;
    hooks.setActiveRuntimeForValidation(null);
  }
}

function testInterruptedInitialTiltCalibrationIsPreserved() {
  // If the phone locks *during* the first calibration, preserve the samples
  // and shift the remaining deadline instead of starting a fresh calibration.
  const { runtime } = makePausedFeedRuntime("classic");
  runtime.tiltEnabled = true;
  runtime.tiltObserved = true;
  runtime.neutralGamma = null;
  runtime.smoothedTilt = 0;
  runtime.tiltSamples = [3, 6];
  runtime.tiltCalibrationUntil = 1400;
  runtime.orientationHandler = () => {};
  runtime.startInstructionEl = { textContent: "" };
  assert.strictEqual(hooks.pauseFeedingGame(runtime, 1000), true);
  assert.strictEqual(hooks.continueFeedingAfterGesture(runtime, 5000), true);
  assert.strictEqual(runtime.neutralGamma, null);
  assert.deepStrictEqual(Array.from(runtime.tiltSamples), [3, 6],
    "Samples from the initial calibration are not discarded");
  assert.strictEqual(runtime.tiltCalibrationUntil, 5400,
    "Only active calibration time should count against the 750ms window");
  clearTimeout(runtime.tiltFallbackId);
  runtime.modeTimers?.delete(runtime.tiltFallbackId);
  runtime.tiltFallbackId = null;
  hooks.setActiveRuntimeForValidation(null);
}


function testInterruptionStopsOldEffectsWithoutChangingVolume() {
  const {runtime} = makePausedFeedRuntime("classic");
  let effectStops = 0;
  let effectStarts = 0;
  let volume = null;
  runtime.audioContext = {
    state: "running", currentTime: 2, destination: {},
    createBufferSource() { return {
      connect() {}, start() { effectStarts++; },
      stop() { effectStops++; }, disconnect() {}
    }; },
    createGain() { return { connect() {},
      gain: { setValueAtTime(v) { volume = v; } } }; }
  };
  hooks.setPreparedBuffersForValidation({ star: true }, null);
  try {
    hooks.playStarSound(runtime);
    assert.strictEqual(effectStarts, 1);
    const volumeMasterMatch = source.match(/const FEED_AUDIO_MASTER_VOLUME = ([0-9.]+);/);
    assert.ok(volumeMasterMatch, "Feeding master volume remains editable");
    const master = Number(volumeMasterMatch[1]);
    assert.strictEqual(volume, Math.max(0, Math.min(1, 0.78 * master)));
    hooks.pauseFeedingGame(runtime, 1000);
    assert.strictEqual(effectStops, 1);
    assert.strictEqual(runtime.feedSoundNodes.size, 0);
  } finally {
    hooks.setPreparedBuffersForValidation(null, null);
    hooks.setActiveRuntimeForValidation(null);
  }
}

function testMelodyPageLifecycleAndCleanup() {
  const runtime = makeInterruptedMelodyRuntime();
  runtime.rafId = 101;
  const adds = events.documentAdds.length;
  const removes = events.documentRemoves.length;
  const windowAdds = events.windowAdds.length;
  const windowRemoves = events.windowRemoves.length;
  hooks.attachMelodyInterruptionHandlers(runtime);
  assert.deepStrictEqual(events.documentAdds.slice(adds), ["visibilitychange"]);
  assert.deepStrictEqual(events.windowAdds.slice(windowAdds), ["pagehide", "pageshow"]);

  runtime.melodyPageHideHandler();
  assert.strictEqual(runtime.melodyPageHidden, true);
  assert.strictEqual(runtime.melody.pausedAt, 1000);
  assert.strictEqual(hooks.resumeMelodyAfterInterruption(runtime, 3000), false);
  sandboxDocument.hidden = true;
  runtime.melodyPageShowHandler();
  assert.strictEqual(runtime.melody.pausedAt, 1000);
  sandboxDocument.hidden = false;
  runtime.melodyVisibilityHandler();
  assert.strictEqual(runtime.melody.pausedAt, null);

  hooks.detachMelodyInterruptionHandlers(runtime);
  hooks.detachMelodyInterruptionHandlers(runtime);
  assert.deepStrictEqual(events.documentRemoves.slice(removes), ["visibilitychange"]);
  assert.deepStrictEqual(events.windowRemoves.slice(windowRemoves), ["pagehide", "pageshow"]);
  assert.strictEqual(runtime.melodyVisibilityHandler, null);
  assert.strictEqual(runtime.melodyPageHideHandler, null);
  assert.strictEqual(runtime.melodyPageShowHandler, null);
  hooks.setActiveRuntimeForValidation(null);
}

function testMelodyLongFrameStallPreservesNotes() {
  const runtime = makeInterruptedMelodyRuntime();
  const entry = runtime.melody.timeline[0];
  entry.status = "active";
  runtime.balls = [{ x: entry.x, y: 40, radius: 10, melodyEntry: entry }];
  runtime.finishAt = 1800;
  // No pagehide event: a heavily throttled frame is still treated as a pause.
  hooks.updateMelodyMode(runtime, 0.016, 9000);
  assert.strictEqual(runtime.melody.startTime, 9000);
  assert.strictEqual(runtime.finishAt, 9800);
  assert.strictEqual(entry.status, "active");
  assert.strictEqual(runtime.caughtCount, 0);
  hooks.setActiveRuntimeForValidation(null);
}

function testDailyFeedAssetsArePrecachedWithoutRiskingShellInstall() {
  const sw = fs.readFileSync(path.join(rootDir, "service-worker.js"), "utf8");
  const sandbox = {
    self: {
      location: { href: "https://example.org/biblozoo/service-worker.js" },
      addEventListener() {}
    },
    URL,
    console
  };
  vm.createContext(sandbox);
  vm.runInContext(sw, sandbox, { filename: "service-worker.js" });
  const paths = toPlain(vm.runInContext("FEED_ASSET_PATHS", sandbox));
  const prefix = "./verse_images/daily_questions/";
  const expected = [
    ...Array.from(hooks.BACKGROUND_SCENES).flatMap((scene) =>
      ["phone", "tablet"].map((format) =>
        `${prefix}dq_feed_bg_${scene}_${format}.jpg`
      )
    ),
    ...Array.from(hooks.SOLID_BALLS).map((ball) =>
      `${prefix}dq_feed_ball_${ball.id}.png`
    ),
    `${prefix}dq_feed_ball_rainbow.png`,
    `${prefix}dq_feed_music_note.png`,
    ...[10,25,50,100,200,300,400,500,600,700,800,900]
      .map(n => `./verse_images/daily_zoo_todo/snacks_${n}.png`),
    "./verse_images/daily_zoo_todo/snacks_1000.gif.gif",
    `${prefix}dq_feed_star_peg.png`,
    `${prefix}dq_feed_shadow.png`,
    `${prefix}dq_feed_control_tilt.png`,
    `${prefix}dq_feed_control_drag.png`,
    `${prefix}dq_feed_star.mp3`,
    `${prefix}dq_feed_chomp.mp3`
  ];
  assert.strictEqual(expected.length, 49);
  assert.deepStrictEqual(paths, expected);
  assert.strictEqual(new Set(paths).size, paths.length);
  assert.ok(sw.includes("await precacheDailyFeedAssets(cache);"));
  assert.ok(sw.includes("Promise.allSettled("));
  assert.ok(sw.includes("cache.add(new URL(path, APP_ROOT).href)"));
  assert.strictEqual(
    vm.runInContext('CORE_PATHS.includes("./verse_images/daily_questions/dq_feed_ball_red.png")', sandbox),
    false,
    "Feeding assets must not be in the fail-fast shell cache list"
  );
  assert.match(sw, /const CACHE_VERSION = "[A-Za-z0-9_]+";/);
}

async function testDailyFeedPrecacheSurvivesIndividualFailures() {
  const sw = fs.readFileSync(path.join(rootDir, "service-worker.js"), "utf8");
  const topicIds = require("../verse_games/shared/verse-picker-metadata.js").TOPICS.map(topic => topic.id);
  const baseUrl = "https://example.org/biblozoo/";
  const expectedTopicUrls = topicIds.map(id => baseUrl + "verse_images/verse_picker_topics/" + id + ".png");
  const missingFeedUrl = baseUrl + "verse_images/daily_questions/dq_feed_bg_beach_phone.jpg";

  async function simulateInstall(failFeed, missingTopics = []) {
    const handlers = {};
    const cached = new Map();
    const attempted = [];
    const warnings = [];
    const missing = new Set(missingTopics);
    const cache = {
      async addAll(urls) {
        urls.forEach((url) => cached.set(url, "shell"));
      },
      async add(url) {
        attempted.push(url);
        if ((failFeed && url === missingFeedUrl) || missing.has(url)) {
          throw new Error("optional image temporarily unavailable");
        }
        cached.set(url, "optional");
      },
      async put(url) {
        cached.set(url, "verse");
      }
    };
    const sandbox = {
      self: {
        location: {
          href: baseUrl + "service-worker.js",
          origin: "https://example.org"
        },
        addEventListener(type, handler) { handlers[type] = handler; }
      },
      URL,
      console: {
        warn(...items) { warnings.push(items); }
      },
      caches: { async open() { return cache; } },
      fetch: async () => ({
        ok: true,
        clone() { return this; },
        async json() { return []; }
      })
    };
    vm.createContext(sandbox);
    vm.runInContext(sw, sandbox, { filename: "service-worker.js" });

    const feedUrls = Array.from(vm.runInContext("FEED_ASSET_PATHS", sandbox), p => new URL(p, baseUrl).href);
    assert.strictEqual(feedUrls.length, 49, "preserve the original Feeding inventory");
    assert.strictEqual(expectedTopicUrls.length, 12, "all approved topic images");
    assert.strictEqual(new Set([...feedUrls, ...expectedTopicUrls]).size, 61, "distinct optional asset groups");
    assert.deepStrictEqual(Array.from(vm.runInContext("TOPIC_ART_PATHS", sandbox),
      p => new URL(p, baseUrl).href), expectedTopicUrls, "precache follows stable topic IDs");

    let installing = null;
    handlers.install({ waitUntil(promise) { installing = promise; } });
    assert.ok(installing, "Service-worker install must call waitUntil");
    await installing;

    assert.deepStrictEqual(attempted.slice().sort(), [...feedUrls, ...expectedTopicUrls].sort(),
      "each optional asset attempted exactly once");
    for (const url of feedUrls) {
      assert.strictEqual(cached.has(url), !(failFeed && url === missingFeedUrl), url);
    }
    for (const url of expectedTopicUrls) {
      assert.strictEqual(cached.has(url), !missing.has(url), url);
    }
    assert.strictEqual(feedUrls.filter(url => cached.has(url)).length, failFeed ? 48 : 49);
    assert.strictEqual(expectedTopicUrls.filter(url => cached.has(url)).length, 12 - missing.size);
    assert.ok(cached.has(baseUrl + "daily_questions_feed_game.js"));
    assert.strictEqual(warnings.length, failFeed ? 1 : 0);
  }

  await simulateInstall(false);
  await simulateInstall(true);
  await simulateInstall(false, expectedTopicUrls.slice(0, 1));
  await simulateInstall(false, expectedTopicUrls);
  await simulateInstall(true, expectedTopicUrls);
}

function testStandardResultContract() {
  assert.deepStrictEqual(
    toPlain(
      hooks.buildStandardResult({
        mode: "classic",
        score: 8,
        caughtCount: 4,
        totalCount: 7,
        scheduled: new Array(7)
      })
    ),
    {
      mode: "classic",
      score: 8,
      caughtCount: 4,
      totalCount: 7,
      completed: true
    }
  );

  assert.deepStrictEqual(
    toPlain(
      hooks.buildStandardResult({
        mode: "not-a-mode",
        score: -2,
        caughtCount: -3,
        scheduled: new Array(7)
      })
    ),
    {
      mode: "classic",
      score: 0,
      caughtCount: 0,
      totalCount: 7,
      completed: true
    }
  );
}

function testModeDisposalAndStopAreIdempotent() {
  let disposeCount = 0;
  const timerId = setTimeout(() => {}, 10000);
  const modeRuntime = {
    modeDisposed: false,
    modeTimers: new Set([timerId]),
    modeController: {
      dispose() {
        disposeCount += 1;
      }
    }
  };

  hooks.disposeMode(modeRuntime);
  hooks.disposeMode(modeRuntime);

  assert.strictEqual(disposeCount, 1);
  assert.strictEqual(modeRuntime.modeDisposed, true);
  assert.strictEqual(modeRuntime.modeTimers.size, 0);

  events.windowRemoves.length = 0;
  events.cancelledRafs.length = 0;

  const stageRemoves = [];
  const overlayRemoves = [];
  const resultRemoves = [];
  const exitRemoves = [];
  let releasedPointer = 0;
  let disconnected = 0;
  let audioClosed = 0;
  let stopDisposeCount = 0;

  const runtime = {
    running: true,
    rafId: 77,
    orientationHandler() {},
    resizeHandler() {},
    resizeObserver: { disconnect() { disconnected += 1; } },
    pointerDownHandler() {},
    pointerMoveHandler() {},
    pointerEndHandler() {},
    activePointerId: 3,
    dragging: true,
    stage: {
      removeEventListener(type) {
        stageRemoves.push(type);
      },
      releasePointerCapture() {
        releasedPointer += 1;
      }
    },
    startOverlay: {
      removeEventListener(type) {
        overlayRemoves.push(type);
      }
    },
    startOverlayHandler() {},
    exitButton: {
      removeEventListener(type) { exitRemoves.push(type); }
    },
    exitHandler() {},
    resultBackButton: {
      removeEventListener(type) {
        resultRemoves.push(type);
      }
    },
    resultBackHandler() {},
    starAudio: null,
    chompAudio: null,
    audioContext: {
      state: "running",
      close() {
        audioClosed += 1;
      }
    },
    modeDisposed: false,
    modeTimers: new Set(),
    modeController: {
      dispose() {
        stopDisposeCount += 1;
      }
    },
    onComplete() {},
    onBackToZoo() {}
  };

  hooks.setActiveRuntimeForValidation(runtime);
  api.stop();
  api.stop();

  assert.strictEqual(
    hooks.getActiveRuntimeForValidation(),
    null
  );
  assert.strictEqual(runtime.running, false);
  assert.deepStrictEqual(events.cancelledRafs, [77]);
  assert.deepStrictEqual(
    events.windowRemoves,
    ["deviceorientation", "resize", "orientationchange"]
  );
  assert.strictEqual(disconnected, 1);
  assert.deepStrictEqual(
    stageRemoves,
    [
      "pointerdown",
      "pointermove",
      "pointerup",
      "pointercancel"
    ]
  );
  assert.deepStrictEqual(overlayRemoves, ["click"]);
  assert.deepStrictEqual(exitRemoves, ["click"]);
  assert.deepStrictEqual(resultRemoves, ["click"]);
  assert.strictEqual(releasedPointer, 1);
  assert.strictEqual(audioClosed, 1);
  assert.strictEqual(stopDisposeCount, 1);
  assert.strictEqual(runtime.onComplete, null);
  assert.strictEqual(runtime.onBackToZoo, null);
  assert.strictEqual(runtime.startOverlayHandler, null);
  assert.strictEqual(runtime.resultBackHandler, null);
  assert.strictEqual(runtime.exitHandler, null);
}

function testFeedingGameTesterRegistration() {
  assert.ok(
    appSource.includes(
      'id: "feeding",\n      label: "Feeding Game Tester",\n      order: 90'
    ),
    "Daily To-Do Preview must register the Feeding Game Tester"
  );
  assert.ok(
    appSource.includes(
      "onSelect:\n        showFeedingGameTesterDialog"
    )
  );
}

function testFeedingGameTesterModesAndStars() {
  const start =
    appSource.indexOf(
      "const FEEDING_GAME_TEST_MODES"
    );
  const end =
    appSource.indexOf(
      "const showDailyPreviewDialog",
      start
    );
  const testerSource =
    appSource.slice(start, end);

  assert.ok(start >= 0 && end > start);
  ["classic", "labyrinth", "melody", "bounce"]
    .forEach((mode) => {
      assert.ok(
        testerSource.includes(
          `id: "${mode}"`
        ),
        `Feeding Game Tester must list ${mode}`
      );
    });

  assert.strictEqual(
    (testerSource.match(/enabled: false/g) || []).length,
    0,
    "All four feeding modes should be enabled in Preview"
  );
  assert.ok(
    testerSource.includes(
      'id: "bounce",\n          label: "Bounce",\n          enabled: true'
    )
  );

  assert.ok(
    testerSource.includes(
      'id: "labyrinth",\n          label: "Labyrinth",\n          enabled: true'
    ),
    "Labyrinth must be launchable from the Feeding Game Tester"
  );
  assert.ok(
    testerSource.includes(
      'id: "melody",\n          label: "Melody",\n          enabled: true'
    ),
    "Melody must be launchable from the Feeding Game Tester"
  );

  assert.ok(
    testerSource.includes(
      "...[0, 1, 2].map("
    )
  );
  assert.ok(
    testerSource.includes(
      "`${starCount} ★`"
    )
  );
}

function testFeedingGamePreviewTuneSelector() {
  const start =
    appSource.indexOf(
      "const FEEDING_GAME_TEST_MELODIES"
    );
  const end =
    appSource.indexOf(
      "const showDailyPreviewDialog",
      start
    );
  const testerSource =
    appSource.slice(start, end);

  assert.ok(start >= 0 && end > start);
  assert.ok(
    testerSource.includes(
      'id: "odeToJoy",\n          label: "Ode to Joy"'
    )
  );
  assert.ok(
    testerSource.includes(
      'id: "turkeyInTheStraw",\n          label: "Turkey in the Straw"'
    )
  );
  const previewTuneIds = Array.from(hooks.FEED_MELODIES)
    .map((tune) => tune.id);
  assert.strictEqual(previewTuneIds.length, 9);
  assert.ok(!testerSource.includes('id: "richardsTune"'),
    "Richard's Tune must no longer appear in Preview");
  for (const tune of hooks.FEED_MELODIES) {
    assert.ok(testerSource.includes(
      `id: "${tune.id}",\n          label: "${tune.label}"`
    ), `Preview must offer ${tune.label}`);
  }
  assert.ok(!testerSource.includes("FEED_MELODY_ROTATION_IDS"),
    "Preview must not use the released-tune filter");
  assert.ok(testerSource.includes('actionsClass:\n          "melody-preview-tune-actions"'),
    "Long Preview tune lists need a phone-friendly grid");
  assert.ok(appSource.includes('"melody-preview-tune-actions"'),
    "Tune-only dialog style must be removed when another dialog opens");
  assert.ok(feedGameCssSource.includes(
    '#dlgActions.melody-preview-tune-actions'),
    "Preview tune actions must fit and scroll on narrow devices");
  assert.ok(
    testerSource.includes(
      'title: "Choose Melody Tune"'
    )
  );
  assert.ok(
    testerSource.includes(
      'mode.id === "melody"\n                      ? showFeedingGameTuneDialog()'
    ),
    "Melody Preview must open the tune selector before launch"
  );
  assert.ok(
    testerSource.includes(
      'feedMelodyId:\n          selectedMelody?.id || ""'
    ),
    "Preview session must carry its explicit Melody tune"
  );
}

function testFeedingGamePreviewSessionIsolation() {
  const start =
    appSource.indexOf(
      "const launchFeedingGameTest"
    );
  const end =
    appSource.indexOf(
      "const showFeedingGameStarDialog",
      start
    );
  const launchSource =
    appSource.slice(start, end);

  assert.ok(start >= 0 && end > start);
  assert.ok(
    launchSource.includes(
      "getOrCreateDailyTodoPreviewPlan({\n          persist: false"
    )
  );
  assert.ok(
    launchSource.includes(
      "feedGame.stop?.();\n      State.dailySnackSession = null;"
    ),
    "Preview launch must invalidate any stale snack session first"
  );
  assert.ok(
    launchSource.includes(
      "feedGame.prepareAudio?.();"
    )
  );
  assert.ok(
    launchSource.includes(
      'typeof window.DeviceOrientationEvent !== "undefined";'
    )
  );
  assert.ok(
    launchSource.includes(
      "dailyTodoPreview: true"
    )
  );
  assert.ok(
    launchSource.includes(
      "planId:\n          `daily-feed-preview-${Date.now()}`"
    )
  );
  assert.ok(
    launchSource.includes(
      "feedMode: selectedMode.id"
    )
  );
  assert.ok(
    launchSource.includes(
      'selectedMode.id === "melody" &&\n        !selectedMelody'
    ),
    "Preview Melody launches must reject unknown tune ids"
  );
  assert.ok(
    launchSource.includes(
      'feedMelodyId:\n          selectedMelody?.id || ""'
    )
  );
  assert.ok(
    launchSource.includes(
      "earnedStarPegCount:\n          selectedStars"
    )
  );
  assert.ok(
    launchSource.includes(
      "rewardScore: 0"
    )
  );
  assert.ok(
    launchSource.includes(
      "rewardCaught: 0"
    )
  );
  assert.ok(
    launchSource.includes(
      "rewardComplete: false"
    )
  );
  assert.ok(
    launchSource.includes(
      "rewardClaimed: false"
    )
  );
}

function testRealDailySnackUsesPersistedRotationAndHasClassicFallback() {
  const start = appSource.indexOf("async function startDailyTodoSnack(");
  const end = appSource.indexOf("function claimDailyTodoSnack(", start);
  const startSource = appSource.slice(start, end);
  assert.ok(start >= 0 && end > start);
  assert.ok(appSource.includes("const ENABLE_DAILY_FEEDING_VARIETY = true;"));
  assert.ok(startSource.includes("ready.plan.feedMode"));
  assert.ok(startSource.includes("ready.engine.DAILY_FEED_MODES?.includes"));
  assert.ok(startSource.includes("ENABLE_DAILY_FEEDING_VARIETY"));
  assert.ok(startSource.includes('      : "classic";'));
  assert.ok(startSource.includes("feedMode: selectedFeedMode"));
  assert.ok(startSource.includes("ready.plan.earnedStarPegCount"));
  assert.ok(!startSource.includes("dailyTodoPreview: true"));
}

function feedRotationState() {
  return dailyTodo.normalizeState({
    activePlan: null,
    stats: { feedRotation: { order: [], index: 0 } }
  });
}

function feedingPlan(mode, now, id = "feeding-test") {
  const completed = {
    status: "complete", startedAt: 1, pendingAt: 0,
    completedAt: 1, launchToken: "", pendingData: null
  };
  return {
    kind: "care", id, profileId: "profile-A",
    day: dailyTodo.localDayKey(now), verseId: "john_3_16",
    activity: { kind: "game", id: "verse_game", mode: "easy" },
    requiredTaskIds: ["review", "questions", "activity"],
    tasks: {
      review: { ...completed }, questions: { ...completed },
      activity: { ...completed }
    },
    educationalCompletedAt: 1,
    earnedStarPegCount: 2,
    feedMode: mode,
    snack: { unlocked: true, claimed: false, claimedAt: 0 }
  };
}

function testDailyFeedRotationIsPermutationAndSurvivesPersistence() {
  let state = feedRotationState();
  const expected = ["classic", "labyrinth", "melody", "bounce"];
  assert.deepStrictEqual(Array.from(dailyTodo.DAILY_FEED_MODES), expected);
  const first = dailyTodo.nextDailyFeedMode(state.stats, () => 0.3);
  assert.ok(expected.includes(first));
  const before = JSON.stringify(state);
  const restored = dailyTodo.normalizeState(JSON.parse(before));
  assert.strictEqual(dailyTodo.nextDailyFeedMode(restored.stats), first);
  assert.strictEqual(JSON.stringify(restored), before);
  assert.strictEqual(new Set(restored.stats.feedRotation.order).size, 4);
  assert.strictEqual(restored.stats.feedRotation.index, 0);
}

function testFourClaimedFeedingDaysGetEveryMode() {
  let state = feedRotationState();
  const modes = [];
  const now = new Date(2026, 9, 14, 12, 0);
  for (let index = 0; index < 8; index += 1) {
    const selected = dailyTodo.nextDailyFeedMode(state.stats, () => 0.2);
    modes.push(selected);
    state.activePlan = feedingPlan(selected, now, `plan-${index}`);
    const claimed = dailyTodo.markSnackClaimed(state, {
      planId: `plan-${index}`, now, feedMode: selected, random: () => 0.2
    });
    assert.strictEqual(claimed.changed, true);
    state = claimed.state;
    assert.strictEqual(state.activePlan.snack.claimed, true);
    assert.strictEqual(state.activePlan.earnedStarPegCount, 2);
  }
  assert.deepStrictEqual(
    modes.slice(0, 4).sort(),
    Array.from(dailyTodo.DAILY_FEED_MODES).sort()
  );
  assert.deepStrictEqual(
    modes.slice(4, 8).sort(),
    Array.from(dailyTodo.DAILY_FEED_MODES).sort()
  );
  assert.notStrictEqual(modes[3], modes[4],
    "Adjacent four-day rotations should not repeat across the boundary");
}

function testFeedRotationDoesNotAdvanceForSkippedDaysOrDuplicateClaims() {
  let state = feedRotationState();
  const now = new Date(2026, 9, 14, 12, 0);
  const selected = dailyTodo.nextDailyFeedMode(state.stats, () => 0.4);
  const persisted = JSON.stringify(state.stats.feedRotation);
  assert.strictEqual(dailyTodo.nextDailyFeedMode(state.stats), selected);
  assert.strictEqual(JSON.stringify(state.stats.feedRotation), persisted);
  state.activePlan = feedingPlan(selected, now);
  const claimed = dailyTodo.markSnackClaimed(state, {
    planId: "feeding-test", now, feedMode: selected,
    random: () => 0.4
  });
  assert.strictEqual(claimed.changed, true);
  const afterFirst = JSON.stringify(claimed.state.stats.feedRotation);
  const again = dailyTodo.markSnackClaimed(claimed.state, {
    planId: "feeding-test", now, feedMode: selected
  });
  assert.strictEqual(again.changed, false);
  assert.strictEqual(JSON.stringify(again.state.stats.feedRotation), afterFirst);
}

function testClassicFallbackCanClaimWithoutAdvancingHiddenRotation() {
  let state = feedRotationState();
  const now = new Date(2026, 9, 14, 12, 0);
  const selected = dailyTodo.nextDailyFeedMode(state.stats, () => 0.5);
  state.activePlan = feedingPlan(selected, now);
  const before = JSON.stringify(state.stats.feedRotation);
  const fallback = dailyTodo.markSnackClaimed(state, {
    planId: "feeding-test", now, feedMode: ""
  });
  assert.strictEqual(fallback.changed, true);
  assert.strictEqual(JSON.stringify(fallback.state.stats.feedRotation), before);

  // Even a cycle whose next scheduled mode is Classic must not
  // advance while the emergency Classic-only switch is off.
  const classicState = feedRotationState();
  const classic = dailyTodo.nextDailyFeedMode(classicState.stats, () => 0.9999);
  assert.strictEqual(classic, "classic");
  classicState.activePlan = feedingPlan(classic, now);
  const classicBefore = JSON.stringify(classicState.stats.feedRotation);
  const classicFallback = dailyTodo.markSnackClaimed(classicState, {
    planId: "feeding-test", now, feedMode: ""
  });
  assert.strictEqual(classicFallback.changed, true);
  assert.strictEqual(JSON.stringify(classicFallback.state.stats.feedRotation),
    classicBefore);
}

function testLegacyPlanAndInvalidRotationDataAreSafe() {
  const now = new Date(2026, 9, 14, 12, 0);
  const oldPlan = feedingPlan("classic", now);
  delete oldPlan.feedMode;
  const normalized = dailyTodo.normalizeState({
    activePlan: oldPlan,
    stats: { feedRotation: { order: ["bounce", "bounce"], index: 99 } }
  });
  assert.strictEqual(normalized.activePlan.feedMode, "classic");
  assert.deepStrictEqual(normalized.stats.feedRotation, { order: [], index: 0 });
  assert.strictEqual(dailyTodo.normalizeFeedRotation({
    order: ["classic", "labyrinth", "melody", "bounce"], index: 8
  }).index, 0);
}

function carePlanOptions(progress, now) {
  return {
    progress, profileId: "profile-A", verseList: [{ id: "john_3_16" }],
    gameRegistry: [{ manifest: {
      id: "verse_game", modes: ["easy"],
      visibleInCarousel: true, progressType: "standard"
    } }],
    playgroundRegistry: [], isPetUnlocked: () => true,
    getPetStatus: () => "hungry", tutorialActive: true,
    now, random: () => 0.31
  };
}

function testRealCarePlanAssignsGameOnceAndRestoresIt() {
  const now = new Date(2026, 9, 14, 12, 0);
  const progress = { verses: { john_3_16: {
    learnCompleted: true, learnedAt: now.getTime(),
    lastPracticedAt: now.getTime()
  } } };
  const created = dailyTodo.getOrCreatePlan(carePlanOptions(progress, now));
  assert.strictEqual(created.created, true);
  assert.strictEqual(created.plan.kind, "care");
  assert.ok(dailyTodo.DAILY_FEED_MODES.includes(created.plan.feedMode));
  assert.strictEqual(created.plan.feedMode,
    created.state.stats.feedRotation.order[0]);
  const saved = JSON.parse(JSON.stringify(created.progress));
  const reopened = dailyTodo.getOrCreatePlan(
    carePlanOptions(saved, now)
  );
  assert.strictEqual(reopened.created, false);
  assert.strictEqual(reopened.plan.id, created.plan.id);
  assert.strictEqual(reopened.plan.feedMode, created.plan.feedMode);
  assert.strictEqual(reopened.state.stats.feedRotation.index, 0);
}

function testPersistedDailyPlanKeepsFeedAssignment() {
  const now = new Date(2026, 9, 14, 12, 0);
  let storage = { verses: { john_3_16: {
    learnCompleted: true, learnedAt: now.getTime()
  } } };
  const options = carePlanOptions(null, now);
  delete options.progress;
  const callbacks = {
    loadProgress: () => JSON.parse(JSON.stringify(storage)),
    saveProgress: (data) => {
      storage = JSON.parse(JSON.stringify(data));
      return true;
    }
  };
  const first = dailyTodo.getOrCreatePersistedPlan({ ...options, ...callbacks });
  assert.strictEqual(first.ok, true);
  assert.strictEqual(first.created, true);
  const second = dailyTodo.getOrCreatePersistedPlan({ ...options, ...callbacks });
  assert.strictEqual(second.ok, true);
  assert.strictEqual(second.created, false);
  assert.strictEqual(second.plan.feedMode, first.plan.feedMode);
  assert.deepStrictEqual(second.state.stats.feedRotation,
    first.state.stats.feedRotation);
}

function testIncompleteSnackCannotAdvanceRotation() {
  const now = new Date(2026, 9, 14, 12, 0);
  const state = feedRotationState();
  const selected = dailyTodo.nextDailyFeedMode(state.stats, () => 0.25);
  state.activePlan = feedingPlan(selected, now);
  state.activePlan.tasks.questions.status = "open";
  const before = JSON.stringify(state.stats.feedRotation);
  const rejected = dailyTodo.markSnackClaimed(state, {
    planId: "feeding-test", now, feedMode: selected
  });
  assert.strictEqual(rejected.changed, false);
  assert.strictEqual(rejected.state.activePlan.snack.claimed, false);
  assert.strictEqual(JSON.stringify(rejected.state.stats.feedRotation), before);
}

function testExpiredSnackCannotAdvanceRotation() {
  const now = new Date(2026, 9, 14, 12, 0);
  const nextDay = new Date(2026, 9, 15, 12, 0);
  const state = feedRotationState();
  const selected = dailyTodo.nextDailyFeedMode(state.stats, () => 0.25);
  state.activePlan = feedingPlan(selected, now);
  const before = JSON.stringify(state.stats.feedRotation);
  const rejected = dailyTodo.markSnackClaimed(state, {
    planId: "feeding-test", now: nextDay, feedMode: selected
  });
  assert.strictEqual(rejected.changed, false);
  assert.strictEqual(rejected.state.activePlan.snack.claimed, false);
  assert.strictEqual(JSON.stringify(rejected.state.stats.feedRotation), before);
}

function testDailyRotationAssignmentAndClaimPathAreSeparated() {
  const creationStart = dailyTodoSource.indexOf("  function getOrCreatePlan(");
  const creationEnd = dailyTodoSource.indexOf("  function getOrCreatePersistedPlan(", creationStart);
  const creation = dailyTodoSource.slice(creationStart, creationEnd);
  assert.ok(creation.includes("plan.feedMode = nextDailyFeedMode(state.stats, random)"));
  assert.ok(creation.indexOf("if (state.activePlan)") < creation.indexOf("plan.feedMode ="));
  const claimStart = appSource.indexOf("function claimDailyTodoSnack(");
  const claimEnd = appSource.indexOf("function markLearnCompleted(", claimStart);
  const claimSource = appSource.slice(claimStart, claimEnd);
  assert.ok(claimSource.includes("session.rewardClaimed"));
  assert.ok(claimSource.includes("markSnackClaimed("));
  assert.ok(claimSource.includes("feedMode: ENABLE_DAILY_FEEDING_VARIETY"));
  assert.ok(claimSource.includes('? session.feedMode\n          : ""'));

  assert.ok(claimSource.includes("saveDailyTodoRuntime("));
  assert.ok(claimSource.includes("session.planDay !== plan?.day"));
}

function testDailyFeedModeSpecificStarAndMelodyBehavior() {
  const realStart = appSource.indexOf("async function startDailyTodoSnack(");
  const realEnd = appSource.indexOf("function claimDailyTodoSnack(", realStart);
  const real = appSource.slice(realStart, realEnd);
  assert.ok(real.includes("ready.plan.earnedStarPegCount"));
  assert.ok(!real.includes("feedMelodyId:"),
    "Real Melody sessions should randomly choose between registered tunes");
  assert.ok(source.includes("session.feedMelodyId || \"\""));
  const config = hooks.FEED_MODE_CONFIGS;
  for (const mode of dailyTodo.DAILY_FEED_MODES) {
    assert.strictEqual(config[mode].implemented, true);
  }
  assert.strictEqual(config.bounce.schedule, "bounce-bricks");
  assert.strictEqual(config.melody.schedule, "melody");
}


function testPreviewClaimPathStaysTemporary() {
  const start =
    appSource.indexOf(
      "function claimDailyTodoSnack("
    );
  const realBranch =
    appSource.indexOf(
      "const loaded =\n    loadDailyTodoRuntime();",
      start
    );
  const previewSource =
    appSource.slice(
      start,
      realBranch
    );

  assert.ok(start >= 0 && realBranch > start);
  assert.ok(
    previewSource.includes(
      "session?.dailyTodoPreview === true"
    )
  );
  assert.ok(
    previewSource.includes(
      "session.rewardComplete = true;"
    )
  );
  assert.ok(
    previewSource.includes(
      "session.rewardClaimed = true;"
    )
  );
  assert.ok(
    !previewSource.includes(
      "markSnackClaimed"
    ),
    "Preview completion must not claim the real Daily snack"
  );
  assert.ok(
    !previewSource.includes(
      "saveDailyTodoRuntime"
    ),
    "Preview completion must not save real Daily progress"
  );
}

function testClassicRenderContract() {
  const normal = api.render({
    session: { petName: "Pip" },
    profilePictureHtml: "<span>pet</span>"
  });

  assert.ok(normal.includes("data-daily-feed-game"));
  assert.ok(normal.includes('data-daily-feed-mode="classic"'));
  assert.ok(normal.includes("data-daily-feed-stage"));
  assert.ok(normal.includes("data-daily-feed-canvas"));
  assert.ok(normal.includes("data-daily-feed-catcher"));
  assert.ok(normal.includes("daily-feed-shadow"));
  assert.ok(!normal.includes("data-daily-feed-paddle"));
  assert.ok(normal.includes("Catch the BibloSnacks!"));
  assert.ok(normal.includes("Drag to steer and catch the snacks!"));
  assert.ok(normal.includes("Thanks for the snack!"));
  assert.ok(normal.includes('class="daily-feed-result-check"') && normal.includes("<span>To-Do Complete!</span>"));
  assert.ok(normal.includes("Tilt or drag Pip left and right"));
  assert.ok(normal.includes("<span>pet</span>"));

  const daily = api.render({
    session: {
      petName: "Pip",
      dailyTodoSnack: true
    }
  });

  assert.ok(daily.includes("is-daily-todo-snack"));
  assert.ok(daily.includes("Thanks for the snack!"));
  assert.ok(!daily.includes("Zoo To-Do Complete!"));
  assert.ok(daily.includes('class="daily-feed-result-check"') && daily.includes("<span>To-Do Complete!</span>"));
}

function testClassicScheduledBalls() {
  const scheduled = Array.from(hooks.buildScheduledBalls());
  const ids = scheduled.map((ball) => ball.id);
  const expectedSolids = [
    "red", "yellow", "orange", "green", "blue", "purple"
  ];

  assert.strictEqual(scheduled.length, 7);
  assert.strictEqual(ids[6], "rainbow");
  assert.deepStrictEqual(
    ids.slice(0, 6).sort(),
    [...expectedSolids].sort()
  );
  assert.strictEqual(hooks.RAINBOW_BALL.points, 5);
  assert.strictEqual(
    Array.from(hooks.SOLID_BALLS).every((ball) => !ball.points),
    true,
    "Solid Classic snacks must keep their default 1-point value"
  );
}

function testClassicPegField() {
  const field = hooks.createPegField(390, 844, 0);
  const pegs = Array.from(field.pegs);

  assert.strictEqual(pegs.length, 41);
  assert.deepStrictEqual(
    Array.from(new Set(pegs.map((peg) => peg.row))).sort((a, b) => a - b),
    [0, 1, 2, 3, 4, 5, 6, 7, 8]
  );

  for (let row = 0; row < 9; row += 1) {
    assert.strictEqual(
      pegs.filter((peg) => peg.row === row).length,
      row % 2 === 0 ? 5 : 4
    );
  }
}

function testClassicQuestionStarCounts() {
  assert.strictEqual(countStars(hooks.createPegField(390, 844, 0)), 1);
  assert.strictEqual(countStars(hooks.createPegField(390, 844, 1)), 2);
  assert.strictEqual(countStars(hooks.createPegField(390, 844, 2)), 3);
}

function testClassicStarBonusSpawnsThreeSnacks() {
  const runtime = {
    width: 390,
    height: 844,
    pegRadius: 18,
    balls: [],
    nextBallId: 1
  };

  hooks.spawnStarBonusBalls(runtime, 1234);

  assert.strictEqual(runtime.balls.length, 3);
  assert.deepStrictEqual(
    runtime.balls.map((ball) => ball.bonus),
    [true, true, true]
  );
  assert.deepStrictEqual(
    runtime.balls.map((ball) => Math.round(ball.x)),
    [78, 195, 312]
  );
  assert.strictEqual(
    new Set(runtime.balls.map((ball) => ball.config.id)).size,
    3
  );
}

function testClassicBackgroundSelection() {
  const phone = hooks.chooseBackground(390, 844);
  const tablet = hooks.chooseBackground(1024, 1366);

  assert.match(
    phone,
    /^\.\/verse_images\/daily_questions\/dq_feed_bg_[a-z]+_phone\.jpg$/
  );
  assert.match(
    tablet,
    /^\.\/verse_images\/daily_questions\/dq_feed_bg_[a-z]+_tablet\.jpg$/
  );
}

function testClassicCatchGeometry() {
  const runtime = {
    catcherX: 100,
    petCenterY: 200,
    petRadius: 30
  };

  assert.strictEqual(
    hooks.ballTouchesPet(runtime, {
      x: 100,
      y: 240,
      radius: 10
    }),
    true
  );
  assert.strictEqual(
    hooks.ballTouchesPet(runtime, {
      x: 100,
      y: 241,
      radius: 10
    }),
    false
  );
}

function testClassicCompletionDelay() {
  const runtime = {
    scheduled: new Array(7),
    scheduledIndex: 7,
    balls: [],
    finishAt: 0
  };

  assert.strictEqual(hooks.maybeFinish(runtime, 1000), false);
  assert.strictEqual(runtime.finishAt, 1900);
  assert.strictEqual(hooks.maybeFinish(runtime, 1899), false);
  assert.strictEqual(hooks.maybeFinish(runtime, 1900), true);

  runtime.balls.push({ id: 1 });
  assert.strictEqual(hooks.maybeFinish(runtime, 2000), false);
  assert.strictEqual(runtime.finishAt, 0);
}

function testClassicResultCopyThresholds() {
  assert.strictEqual(api.getResultCopy(13, 7, "Pip").title, "Amazing Catching!");
  assert.strictEqual(api.getResultCopy(12, 7, "Pip").title, "Snack Superstar!");
  assert.strictEqual(api.getResultCopy(8, 5, "Pip").title, "Great Catching!");
  assert.strictEqual(api.getResultCopy(4, 3, "Pip").title, "Nice Catching!");
  assert.strictEqual(api.getResultCopy(0, 0, "Pip").chomp, "ALL DONE!");
  assert.strictEqual(api.getResultCopy(0, 1, "Pip").chomp, "CHOMP!");
}

function testClassicTimingAndPhysicsConstants() {
  assert.strictEqual(hooks.TILT_CALIBRATION_MS, 750);
  assert.strictEqual(hooks.INTRO_TAP_LOCKOUT_MS, 800);
  assert.ok(
    source.includes("runtime.nextScheduledAt = now + 4000 + Math.random() * 1000"),
    "Classic scheduled snacks must remain on the 4-5 second cadence"
  );
  assert.ok(
    source.includes("const dt = clamp((now - runtime.lastFrameAt) / 1000, 0.001, 0.032)"),
    "Classic frame delta clamp must remain unchanged"
  );
  assert.strictEqual(
    (source.match(/updateBalls\(runtime, step, now\);/g) || []).length,
    2,
    "Classic must keep its two physics half-steps"
  );
  assert.ok(source.includes("gravity: height * 0.31"));
  assert.ok(source.includes("now - ball.bornAt > 22000"));
}

function testClassicInputAndCleanupContract() {
  assert.ok(source.includes('window.addEventListener("deviceorientation", runtime.orientationHandler)'));
  assert.ok(source.includes('window.removeEventListener(\n        "deviceorientation"') || source.includes('window.removeEventListener("deviceorientation", runtime.orientationHandler)'));
  assert.ok(source.includes('stage.addEventListener(\n      "pointerdown"'));
  assert.ok(source.includes('stage.addEventListener(\n      "pointermove"'));
  assert.ok(source.includes('stage.addEventListener(\n      "pointerup"'));
  assert.ok(source.includes('stage.addEventListener(\n      "pointercancel"'));
  assert.ok(source.includes("detachGameplayInput(runtime);"));
  assert.ok(source.includes("if (runtime.rafId) cancelAnimationFrame(runtime.rafId);"));
  assert.ok(source.includes("stopAudioContext(runtime.audioContext);"));
  assert.ok(source.includes("stopAudioContext(preparedAudioContext);"));
}

function testClassicStartRejectsMissingInputs() {
  assert.strictEqual(api.start(null, { session: {} }), null);
  assert.strictEqual(api.start({}, {}), null);
  assert.strictEqual(api.start({}, { session: null }), null);
}

function testModeAwareInstructionsAndTiltFallback() {
  const expected = {
    classic: "Drag to steer and catch the snacks!",
    labyrinth: "Drag to guide snacks through the gaps!",
    melody: "Drag to catch snacks and play the tune!",
    bounce: "Drag to Bounce! Feed your pet the colored snacks!"
  };
  Object.entries(expected).forEach(([mode, instruction]) => {
    assert.ok(api.render({ session: { feedMode: mode } }).includes(instruction));
    assert.ok(hooks.feedInstructionPrompt(mode, false).startsWith("Drag"));
    assert.ok(hooks.feedInstructionPrompt(mode, true).startsWith("Tilt or drag"));
  });
  const prior = sandboxWindow.DeviceOrientationEvent;
  sandboxWindow.DeviceOrientationEvent = function DeviceOrientationEvent() {};
  try {
    for (const mode of Object.keys(expected)) {
      assert.ok(api.render({ session: { feedMode: mode, rewardTiltEnabled: true } })
        .includes(hooks.feedInstructionPrompt(mode, true)));
    }
  } finally {
    sandboxWindow.DeviceOrientationEvent = prior;
  }
  assert.ok(source.includes('runtime.tiltObserved = true;'));
  assert.ok(source.includes('runtime.tiltObserved || runtime.tiltFallbackId'));
}

function testNormalizedPointerAndLandscapeTilt() {
  assert.strictEqual(hooks.normalizeFeedAxis(-2), -1);
  assert.strictEqual(hooks.normalizeFeedAxis(3), 1);
  assert.strictEqual(hooks.normalizeFeedAxis(NaN), 0);
  assert.strictEqual(hooks.pointerFeedAxis(0, 390), -1);
  assert.strictEqual(hooks.pointerFeedAxis(195, 390), 0);
  assert.strictEqual(hooks.pointerFeedAxis(390, 390), 1);
  assert.strictEqual(hooks.pointerFeedAxis(500, 390), 1);
  assert.strictEqual(hooks.feedTiltAngle({ gamma: null, beta: null }), null);
  sandboxWindow.screen = { orientation: { angle: 90 } };
  assert.strictEqual(hooks.feedTiltAngle({ gamma: 10, beta: 25 }), -25);
  sandboxWindow.screen.orientation.angle = 270;
  assert.strictEqual(hooks.feedTiltAngle({ gamma: 10, beta: 25 }), 25);
  sandboxWindow.screen.orientation.angle = 0;
  assert.strictEqual(hooks.feedTiltAngle({ gamma: -15, beta: 30 }), -15);
  delete sandboxWindow.screen;
}

function testUnifiedControlsAreModeSpecific() {
  const bounce = makeBounceRuntime(0);
  hooks.initializeBounceMode(bounce);
  hooks.getModeController("bounce").handleInput(bounce, { type: "pointer", axis: -1 });
  assert.strictEqual(bounce.bounce.paddleX, bounce.bounce.paddleHalfWidth);
  const labyrinth = makeLabyrinthRuntime(0);
  hooks.initializeLabyrinthMode(labyrinth);
  hooks.getModeController("labyrinth").handleInput(labyrinth, { type: "pointer", axis: 0.8 });
  assert.strictEqual(labyrinth.labyrinth.steering, 1);
  hooks.getModeController("labyrinth").handleInput(labyrinth, { type: "pointerend" });
  assert.strictEqual(labyrinth.labyrinth.steering, 0);
  const classic = makeBounceRuntime(0);
  hooks.getModeController("classic").handleInput(classic, { type: "pointer", axis: 1 });
  assert.strictEqual(classic.catcherX, classic.width - classic.petRadius);
  hooks.getModeController("melody").handleInput(classic, { type: "pointer", axis: -1 });
  assert.strictEqual(classic.catcherX, classic.petRadius);
}

function makeResizableRuntime(mode) {
  const runtime = makeBounceRuntime(1);
  runtime.mode = mode;
  runtime.width = 390;
  runtime.height = 844;
  runtime.dpr = 1;
  runtime.pegRadius = 16;
  runtime.petRadius = 48;
  runtime.petCenterY = 775;
  runtime.catcher.style.setProperty = () => {};
  runtime.petCircle.getBoundingClientRect = () => ({ left: 0, top: 490, width: 96, height: 96 });
  runtime.stage = {
    clientWidth: 844,
    clientHeight: 390,
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 844, height: 390 })
  };
  runtime.canvas = { width: 390, height: 844 };
  runtime.modeController = { draw() {} };
  runtime.tiltEnabled = true;
  runtime.neutralGamma = 12;
  runtime.smoothedTilt = 7;
  runtime.tiltSamples = [10, 12];
  runtime.bursts = [];
  runtime.pegs = [];
  runtime.balls = [];
  return runtime;
}

function testResizeBouncePreservesLiveBoardAndMultiball() {
  const runtime = makeResizableRuntime("bounce");
  hooks.initializeBounceMode(runtime);
  const state = runtime.bounce;
  const oldIds = state.bricks.map((brick) => [brick.row, brick.column, brick.config?.id, brick.isStar]);
  const brick = state.bricks.find((item) => item.config);
  brick.active = false;
  state.livesLeft = 2;
  state.waitingServe = false;
  state.whiteBalls.push(hooks.makeBounceWhiteBall(runtime, 195, 400));
  state.whiteBalls[0].ageSeconds = 17;
  state.pendingWhiteBalls.push(hooks.makeBounceWhiteBall(runtime, 100, 250));
  const snackBrick = state.bricks.find((item) => item.config && item.active);
  hooks.spawnBounceSnack(runtime, snackBrick);
  const originalSnackId = runtime.balls[0].id;
  hooks.setActiveRuntimeForValidation(runtime);
  assert.strictEqual(hooks.resizeFeedStage(runtime), true);
  assert.strictEqual(runtime.width, 844);
  assert.strictEqual(runtime.height, 390);
  assert.strictEqual(runtime.canvas.width, 844);
  assert.strictEqual(runtime.canvas.height, 390);
  assert.strictEqual(state.livesLeft, 2);
  assert.strictEqual(state.waitingServe, false);
  assert.strictEqual(brick.active, false);
  assert.deepStrictEqual(
    state.bricks.map((item) => [item.row, item.column, item.config?.id, item.isStar]),
    oldIds
  );
  for (const item of state.bricks) {
    const rect = hooks.bounceBrickGeometry(844, 390, item.row, item.column);
    assert.strictEqual(item.x, rect.x);
    assert.strictEqual(item.y, rect.y);
  }
  assert.strictEqual(state.whiteBalls.length, 1);
  assert.strictEqual(state.pendingWhiteBalls.length, 1);
  assert.strictEqual(state.whiteBalls[0].ageSeconds, 17);
  assert.strictEqual(runtime.balls[0].id, originalSnackId);
  assert.ok(runtime.balls[0].x >= 0 && runtime.balls[0].x <= 844);
  assert.strictEqual(runtime.tiltSamples.length, 0);
  assert.strictEqual(runtime.neutralGamma, null);
  assert.strictEqual(hooks.resizeFeedStage(runtime), false,
    "No-op resize must leave the in-progress game unchanged");
  hooks.setActiveRuntimeForValidation(null);
}

function testResizeLabyrinthPreservesGapsAndSnackState() {
  const runtime = makeResizableRuntime("labyrinth");
  hooks.initializeLabyrinthMode(runtime);
  runtime.labyrinth.platformRows[0].gapPosition = "right";
  runtime.labyrinth.steering = 0.5;
  runtime.score = 4;
  runtime.balls.push({
    id: 1, x: 100, y: 120, vx: 20, vy: 45,
    radius: 10, trail: [], labyrinthProgressX: 95, labyrinthProgressY: 110
  });
  const rows = runtime.labyrinth.platformRows;
  hooks.setActiveRuntimeForValidation(runtime);
  assert.strictEqual(hooks.resizeFeedStage(runtime), true);
  assert.strictEqual(runtime.labyrinth.platformRows, rows,
    "Do not replace platform rows after resizing");
  assert.strictEqual(rows[0].gapPosition, "right");
  assert.strictEqual(runtime.labyrinth.steering, 0.5);
  assert.strictEqual(runtime.balls[0].id, 1);
  assert.strictEqual(runtime.score, 4);
  assert.ok(runtime.balls[0].x > 100);
  assert.ok(runtime.balls[0].labyrinthProgressX > 95);
  hooks.setActiveRuntimeForValidation(null);
}

function testResizeMelodyPreservesTimingAndNoteStatus() {
  const runtime = makeResizableRuntime("melody");
  runtime.dailyTodoPreview = true;
  runtime.requestedMelodyId = "turkeyInTheStraw";
  hooks.initializeMelodyMode(runtime);
  const state = runtime.melody;
  const timeline = state.timeline;
  state.startTime = 1000;
  state.classifiedCount = 2;
  timeline[0].status = "caught";
  timeline[1].status = "missed";
  runtime.caughtCount = 1;
  runtime.score = 1;
  hooks.setActiveRuntimeForValidation(runtime);
  assert.strictEqual(hooks.resizeFeedStage(runtime), true);
  assert.strictEqual(state.timeline, timeline);
  assert.strictEqual(state.startTime, 1000);
  assert.strictEqual(state.classifiedCount, 2);
  assert.strictEqual(timeline[0].status, "caught");
  assert.strictEqual(timeline[1].status, "missed");
  assert.strictEqual(runtime.caughtCount, 1);
  assert.strictEqual(runtime.score, 1);
  const nextNote = timeline.find((entry) => entry.laneFraction !== null);
  assert.strictEqual(nextNote.x, 844 * nextNote.laneFraction);
  hooks.setActiveRuntimeForValidation(null);
}

function testPreviewMatchesDailyResultsWithoutClaiming() {
  const resultOverlayMarkup = html => html.slice(
    html.indexOf('class="daily-feed-result-overlay"')
  );
  for (const mode of ["classic","labyrinth","bounce","melody"]) {
    const preview = api.render({session:{
      feedMode:mode,dailyTodoSnack:true,dailyTodoPreview:true,petName:"Pip"
    }});
    const daily = api.render({session:{
      feedMode:mode,dailyTodoSnack:true,dailyTodoPreview:false,petName:"Pip"
    }});
    assert.strictEqual(resultOverlayMarkup(preview), resultOverlayMarkup(daily),
      `${mode}: developer and real Daily ending must render the SAME card`);
    assert.ok(preview.includes('class="daily-feed-result-check"') && preview.includes("<span>To-Do Complete!</span>"));
    assert.ok(!preview.includes("Zoo To-Do Complete!"));
    assert.ok(preview.includes("Caught 0 Snacks"));
    if (mode==="melody") {
      assert.ok(preview.includes('dq_feed_music_note.png'));
      assert.ok(preview.includes("× 0%"));
    }
  }
  assert.ok(feedGameCssSource.includes("background: #24783c;"),
    "Completion button must match the Zookeeper Stats pill green");
  assert.ok(feedGameCssSource.includes(".daily-feed-result-note-image"),
    "Melody uses the actual music-note image");
  const target = (mode, isPreview) => {
    const runtime = {
      mode, dailyTodoSnack: true, dailyTodoPreview: isPreview,
      zookeeperName: "Someone", petName: "Pip", running: true,
      rafId: 0, stage: {}, startOverlay: { hidden: false },
      resultOverlay: { hidden: true }, resultTitleEl: { textContent: "" },
      resultScoreEl: { textContent: "", innerHTML: "" },
      resultCatchesEl: { textContent: "", hidden: false },
      gameEl: { classList: { add() {} } },
      modeTimers: new Set(), modeController: { dispose() {} }
    };
    hooks.setActiveRuntimeForValidation(runtime);
    hooks.showResult(runtime,{
      mode,score:5,caughtCount:3,totalCount:7,catchPercent:71,
      snacksCaught:2,snacksTotal:7
    });
    return runtime;
  };
  for (const mode of ["classic","labyrinth","bounce","melody"]) {
    const previewRuntime=target(mode,true);
    const dailyRuntime=target(mode,false);
    assert.strictEqual(previewRuntime.resultTitleEl.textContent,
      dailyRuntime.resultTitleEl.textContent);
    assert.strictEqual(previewRuntime.resultCatchesEl.textContent,
      dailyRuntime.resultCatchesEl.textContent);
    assert.strictEqual(previewRuntime.resultScoreEl.innerHTML,
      dailyRuntime.resultScoreEl.innerHTML);
    assert.strictEqual(previewRuntime.resultScoreEl.textContent,
      dailyRuntime.resultScoreEl.textContent);
    assert.strictEqual(previewRuntime.resultTitleEl.textContent,
      "Thanks for the snack, Someone!");
    assert.strictEqual(previewRuntime.resultCatchesEl.textContent,
      mode==="melody" ? "Caught 2 Snacks" : "Caught 3 Snacks");
    if (mode==="melody") {
      assert.ok(previewRuntime.resultScoreEl.innerHTML.includes(
        'dq_feed_music_note.png'));
      assert.ok(previewRuntime.resultScoreEl.innerHTML.includes("× 71%"));
    } else {
      assert.strictEqual(previewRuntime.resultScoreEl.textContent,"Score: 5");
    }
  }
  // Rendering a congratulatory preview is not itself a claim: the actual
  // onComplete/claimDailyTodoSnack path stays gated by preview flags.
  assert.ok(appSource.includes("session?.dailyTodoPreview === true"));
  assert.ok(appSource.includes("session.rewardClaimed = true"));
  hooks.setActiveRuntimeForValidation(null);
}


function testResizeClassicPreservesStarsBallsAndScore() {
  const runtime = makeResizableRuntime("classic");
  runtime.pegs = [{ id: "star", x: 140, y: 200, radius: 16, isStar: true }];
  runtime.balls = [{
    id: 5, config: { id: "red" }, x: 100, y: 300,
    radius: 10, vx: 30, vy: 60, bornAt: 555, trail: []
  }];
  runtime.score = 6;
  runtime.caughtCount = 2;
  runtime.scheduledIndex = 3;
  hooks.setActiveRuntimeForValidation(runtime);
  assert.strictEqual(hooks.resizeFeedStage(runtime), true);
  assert.strictEqual(runtime.pegs.length, 1);
  assert.strictEqual(runtime.pegs[0].id, "star");
  assert.strictEqual(runtime.pegs[0].isStar, true);
  assert.strictEqual(runtime.balls.length, 1);
  assert.strictEqual(runtime.balls[0].id, 5);
  assert.strictEqual(runtime.balls[0].bornAt, 555);
  assert.ok(runtime.balls[0].x > 100);
  assert.strictEqual(runtime.score, 6);
  assert.strictEqual(runtime.caughtCount, 2);
  assert.strictEqual(runtime.scheduledIndex, 3);
  hooks.setActiveRuntimeForValidation(null);
}

function testTiltTouchSwitchingAndSensorUnavailability() {
  const runtime = makeResizableRuntime("classic");
  runtime.tiltEnabled = true;
  runtime.dragging = false;
  runtime.tiltCalibrationUntil = 0;
  runtime.neutralGamma = null;
  runtime.smoothedTilt = 0;
  runtime.tiltSamples = [];
  hooks.setActiveRuntimeForValidation(runtime);
  assert.strictEqual(hooks.readNormalizedTilt(runtime, { gamma: null }), null);
  assert.strictEqual(runtime.tiltObserved, undefined);
  assert.strictEqual(hooks.readNormalizedTilt(runtime, { gamma: 5 }), 0);
  const steered = hooks.readNormalizedTilt(runtime, { gamma: 30 });
  assert.ok(steered > 0 && steered <= 1);
  runtime.dragging = true;
  assert.strictEqual(hooks.readNormalizedTilt(runtime, { gamma: -20 }), null);
  assert.ok(hooks.pointerFeedAxis(0, runtime.width) < 0);
  runtime.dragging = false;
  runtime.neutralGamma = null;
  assert.strictEqual(hooks.readNormalizedTilt(runtime, { gamma: 12 }), 0);
  hooks.setActiveRuntimeForValidation(null);
}

function testReducedMotionPreservesGameplayAndAudioSafety() {
  const runtime = { reducedMotion: true, bursts: [], pegRadius: 16 };
  hooks.createStarBurst(runtime, { x: 40, y: 50 }, 1000);
  assert.strictEqual(runtime.bursts.length, 0);
  assert.ok(source.includes('if (runtime.reducedMotion) return;'));
  assert.ok(source.includes('if (runtime.reducedMotion) setTimeout(() => popup.remove(), 850)'));
  assert.ok(feedGameCssSource.includes('@media (prefers-reduced-motion: reduce)'));
  assert.ok(feedGameCssSource.includes('animation: none'));
  assert.ok(source.includes('if (!context || context.state === "closed") return;'));
}

function testFeedingEscapeButtonInAllModes() {
  for (const mode of Object.values(hooks.FEED_MODES)) {
    const markup = api.render({
      session: { feedMode: mode, dailyTodoSnack: true, petName: "Buffy" }
    });
    assert.ok(markup.includes('data-daily-feed-exit'),
      `${mode}: active gameplay must offer a Back button`);
    assert.ok(markup.includes('aria-label="Exit feeding game and return Home"'));
    assert.strictEqual((markup.match(/data-daily-feed-exit/g) || []).length, 1);
  }
  const preview = api.render({ session: { feedMode: "labyrinth", dailyTodoPreview: true } });
  assert.ok(preview.includes('aria-label="Back to Zoo"'));
  assert.ok(feedGameCssSource.includes('z-index: 22;'),
    "Back must sit above the opening instructions overlay");
  assert.ok(feedGameCssSource.includes('.daily-feed-game.is-finished .daily-feed-exit'),
    "Hide duplicate Back after finishing");
  assert.ok(feedGameCssSource.includes('.daily-feed-game.is-interruption-paused .daily-feed-exit'),
    "Paused view retains its own Back button");
  assert.ok(source.includes('exitButton.addEventListener("click", runtime.exitHandler)'));
  assert.ok(source.includes('runtime.exitButton.removeEventListener("click", runtime.exitHandler)'));
  assert.ok(source.includes('if (shouldClose !== false) stop();'),
    "Existing callback must retain the ability to block an exit");
}

function testDailySnackEarlyExitDoesNotClaimReward() {
  const dailyScreen = appSource.slice(appSource.indexOf('function screenDailySnack(idx)'));
  const backStart = dailyScreen.indexOf('onBackToZoo: () => {');
  assert.ok(backStart > 0, "Expected Daily To-Do feeding exit callback");
  const backEnd = dailyScreen.indexOf('\n          }', backStart);
  assert.ok(backEnd > backStart);
  const callback = dailyScreen.slice(backStart, backEnd);
  assert.ok(callback.includes('State.dailySnackSession = null;'));
  assert.ok(callback.includes('transitionToAppScreen(Screen.TITLE)'),
    "IP06 reuses app-level black fade to the SAME Home destination");
  assert.ok(callback.indexOf('transitionToAppScreen') < callback.indexOf('State.dailySnackSession = null;'),
    "a refused/hidden fade must not discard the Feeding session");
  assert.ok(!callback.includes('rewardClaimed'),
    "An incomplete reward must not trap the player");
  assert.ok(!callback.includes('claimDailyTodoSnack'),
    "Back must never consume or claim the feeding reward");
  assert.ok(dailyScreen.slice(0, backStart).includes('onComplete: (result = {}) => {'));
  assert.ok(dailyScreen.slice(0, backStart).includes('claimDailyTodoSnack('),
    "Successful game completion is still the only claim path");

  // Execute the actual app callback with an unclaimed reward: leaving must
  // never claim it, and a hidden/busy fade retains it for retry.
  const callbackBody = callback.slice(callback.indexOf('{') + 1);
  const session = { rewardComplete: false, rewardClaimed: false };
  const State = { dailySnackSession: session };
  const document = { hidden: false };
  const Screen = { TITLE: 'home' };
  let destination = null, allowed = true, calls = 0;
  const transitionToAppScreen = next => {
    calls++;
    if (allowed) destination = next;
    return allowed;
  };
  const back = new Function('State', 'document', 'transitionToAppScreen', 'Screen',
    `return () => {${callbackBody}}`)(State, document, transitionToAppScreen, Screen);
  document.hidden = true;
  assert.strictEqual(back(), false);
  assert.strictEqual(calls, 0);
  assert.strictEqual(State.dailySnackSession, session);
  document.hidden = false;
  allowed = false;
  assert.strictEqual(back(), false);
  assert.strictEqual(State.dailySnackSession, session);
  allowed = true;
  assert.strictEqual(back(), true);
  assert.strictEqual(State.dailySnackSession, null);
  assert.strictEqual(destination, 'home');
  assert.strictEqual(session.rewardClaimed, false);
  assert.strictEqual(calls, 2);
}

function testLabyrinthDoubleDiameterAndPassableGaps() {
  const runtime = makeLabyrinthRuntime(0);
  const classicBallRadius = runtime.pegRadius * 0.66;
  assert.strictEqual(hooks.LABYRINTH_BALL_SIZE_MULTIPLIER, 2);
  assert.strictEqual(hooks.getLabyrinthBallRadius(runtime), classicBallRadius * 2,
    "Only Labyrinth snacks should double in diameter");

  hooks.initializeLabyrinthMode(runtime);
  hooks.spawnLabyrinthBall(runtime, { id: "red", color: "#f00" }, 1000, 0);
  assert.strictEqual(runtime.balls.length, 1);
  assert.strictEqual(runtime.balls[0].radius, classicBallRadius * 2);
  assert.ok(runtime.balls[0].x >= runtime.balls[0].radius);
  assert.ok(runtime.balls[0].x <= runtime.width - runtime.balls[0].radius);
  for (const row of runtime.labyrinth.platformRows) {
    assert.ok(row.gapWidth > runtime.balls[0].radius * 2,
      "Labyrinth platform gap must clear the enlarged ball");
  }

  // The actual page uses a clamped peg radius, so test phone + tablet widths.
  for (const [width, height] of [[320, 568], [375, 667], [390, 844], [430, 932], [768, 1024], [844, 390]]) {
    const pegRadius = Math.min(26, Math.max(14, width * 0.04));
    const radius = hooks.getLabyrinthBallRadius({ pegRadius });
    for (const row of hooks.createLabyrinthPlatformRows(width, height, radius, 54321)) {
      assert.ok(row.gapWidth >= radius * 2 + 8,
        `${width}x${height}: enlarged snack needs an 8px clearance margin`);
    }
  }
  const classicRuntime = { pegRadius: runtime.pegRadius, width: 390, height: 844 };
  const classicRadius = classicRuntime.pegRadius * 0.66;
  assert.ok(source.includes("function spawnBall(runtime, config, now"));
  assert.ok(source.includes("const radius = runtime.pegRadius * 0.66;"),
    "Classic spawn radius must remain unchanged");
  assert.strictEqual(classicRadius, classicBallRadius);
}

function testBackButtonMatchesExternalGameTitle() {
  const sharedCss = fs.readFileSync(path.join(rootDir, "verse_games", "shared", "shell.css"), "utf8");
  const sharedGameShell = fs.readFileSync(path.join(rootDir, "verse_games", "shared", "game-shell.js"), "utf8");
  const css = feedGameCssSource.slice(feedGameCssSource.indexOf(".daily-feed-exit,"), feedGameCssSource.indexOf(".daily-feed-score-badge {"));
  assert.ok(sharedCss.includes(".vm-game-back-pill {"));
  assert.ok(sharedGameShell.includes('class="vm-game-back-pill no-zoom"'));
  for (const [style, val] of [
    ["min-width", "58px"], ["min-height", "42px"],
    ["border-radius", "999px"], ["font-size", "22px"],
    ["box-shadow", "0 6px 0 rgba(0, 0, 0, 0.25)"],
    ["left", "calc(14px + env(safe-area-inset-left))"]
  ]) {
    assert.ok(css.includes(`${style}: ${val}`), `Feeding Back style missing ${style}`);
    if (style === "box-shadow") {
      assert.ok(sharedCss.includes(`--vm-shadow-btn: ${val}`),
        "Reference Back shadow should come from the shared CSS variable");
    } else {
      assert.ok(sharedCss.includes(`${style}: ${val}`), `Reference Back style missing ${style}`);
    }
  }
  assert.ok(css.includes(".daily-feed-resume-back"), "Paused Back button should match");
  assert.ok(css.includes(".daily-feed-exit { z-index: 22; }"), "Button must remain above instructions");
  for (const mode of Object.values(hooks.FEED_MODES)) {
    const markup = api.render({ session: { feedMode: mode, dailyTodoSnack: true } });
    assert.match(markup, /data-daily-feed-exit[\s\S]*?>◀<\/button>/);
    assert.match(markup, /data-daily-feed-resume-back[\s\S]*?>◀<\/button>/);
  }
}

function testLabyrinthStrongerGravityAndResizeSafety() {
  const runtime = makeLabyrinthRuntime(0);
  hooks.initializeLabyrinthMode(runtime);
  assert.strictEqual(runtime.labyrinth.gravity, runtime.height * 0.60);
  assert.strictEqual(runtime.labyrinth.maxVerticalSpeed, runtime.height * 0.55);
  assert.ok(runtime.labyrinth.gravity > runtime.height * 0.24);
  assert.ok(runtime.labyrinth.maxVerticalSpeed > runtime.height * 0.29);
  const resized = makeResizableRuntime("labyrinth");
  hooks.initializeLabyrinthMode(resized);
  hooks.setActiveRuntimeForValidation(resized);
  try {
    assert.strictEqual(hooks.resizeFeedStage(resized), true);
    assert.strictEqual(resized.labyrinth.gravity, resized.height * 0.60);
    assert.strictEqual(resized.labyrinth.maxVerticalSpeed, resized.height * 0.55);
  } finally {
    hooks.setActiveRuntimeForValidation(null);
  }
  assert.ok(source.includes('dt / LABYRINTH_PHYSICS_STEP'),
    "Substepping should remain enabled with stronger gravity");
}

async function main() {
  const tests = [
    testPublicApiContract,
    testFeedModeRegistryAndNormalization,
    testFeedModeConfigurations,
    testUnavailableModesSafelyResolveToClassic,
    testClassicModeControllerContract,
    testLabyrinthRenderAndControllerContract,
    testLabyrinthPlatformGeneration,
    testLabyrinthQuestionStarsDoNotAffectBoard,
    testLabyrinthPetReversesAtBoundaries,
    testLabyrinthPlatformCollisionIsForgiving,
    testLabyrinthLandingBounceIsBounded,
    testLabyrinthSteeringAcceleratesAllSnacks,
    testLabyrinthFixedStepPreventsPlatformTunneling,
    testLabyrinthOldBallsDoNotExpire,
    testLabyrinthStuckRecoveryNudgesTowardGap,
    testLabyrinthAlwaysReachesCompletion,
    testLabyrinthDoubleDiameterAndPassableGaps,
    testBackButtonMatchesExternalGameTitle,
    testLabyrinthStrongerGravityAndResizeSafety,
    testBounceRenderAndControllerContract,
    testBounceBrickLayoutAndQuestionStars,
    testBounceSeparatePetPaddleAndServe,
    testBounceCollisionRemovesBricksAndDropsCorrectSnacks,
    testBounceBrickImpactReboundsAndSingleDrop,
    testBounceSnackCatchUsesPetOrPaddleAndScoresRainbow,
    testBounceStarBricksCreateBonusNotLives,
    testBouncePhysicsAndPaddleRebound,
    testBounceWhiteBallsAccelerateIndependently,
    testBounceThreeLivesAndPopup,
    testBounceGrayBricksCannotFinishWhileSnacksRemain,
    testBounceFinalRallyAfterAllSnackBricks,
    testBounceBonusBallCountsAndUniqueColors,
    testBounceFullClearTriggersBonusAndDrainsWithoutExtraBall,
    testBounceNoFoodLeftStillNeedsFinalBallToExit,
    testBounceOverlayLifecycleAndRealDailyIsolation,
    testMelodyExactOdeToJoySequence,
    testMelodyTuneRegistryAndSelection,
    testFiveNewMelodiesInRotation,
    testTwoAdditionalMelodiesInRotation,
    testTwoAdditionalMelodiesFinishAfterAllNotes,
    testTurkeyInTheStrawVerseTimeline,
    testMelodyRenderAndControllerContract,
    testMelodyTimingModel,
    testMelodyLanePathIsReadable,
    testMelodyLaneTargetsStayWithinTwoLanes,
    testMelodyMidiFrequencyMatchesVerseTyper,
    testMelodyPercentageScoring,
    testSevenRealMelodySnacksAndUnchangedNotes,
    testMelodyIgnoresQuestionStars,
    testMelodyCompletionWaitsForFinalArrival,
    testMelodyAudioAndBackgroundSafety,
    testMelodyInterruptionFreezesTimelineAndFinishingDelay,
    testUniversalResumeOverlayIsMinimalAndSeparateFromBounceServe,
    testAllModesPreserveTimeAndBoardWhenPaused,
    testMelodyUniversalPauseKeepsExactNoteAndRewardState,
    testResumeAudioFailureNeedsAnotherTapNotLostProgress,
    testOldAudioRecoveryCannotResumeDifferentGame,
    testLifecycleSuspendsAllModesWithoutAutoResuming,
    testSilentAudioEffectsAreNotQueuedDuringInterruption,
    testLongFrameGapFreezesBeforeCollisionOrExpiration,
    testStaleAnimationFrameCannotScoreAfterAnotherResume,
    testLabyrinthReleasesInterruptedTouchSteering,
    testTiltCalibrationStaysFixedAfterReturning,
    testInterruptedInitialTiltCalibrationIsPreserved,
    testInterruptionStopsOldEffectsWithoutChangingVolume,
    testMelodyPageLifecycleAndCleanup,
    testMelodyLongFrameStallPreservesNotes,
    testDailyFeedAssetsArePrecachedWithoutRiskingShellInstall,
    testDailyFeedPrecacheSurvivesIndividualFailures,
    testStandardResultContract,
    testModeDisposalAndStopAreIdempotent,
    testFeedingGameTesterRegistration,
    testFeedingGameTesterModesAndStars,
    testFeedingGamePreviewTuneSelector,
    testFeedingGamePreviewSessionIsolation,
    testRealDailySnackUsesPersistedRotationAndHasClassicFallback,
    testDailyFeedRotationIsPermutationAndSurvivesPersistence,
    testFourClaimedFeedingDaysGetEveryMode,
    testFeedRotationDoesNotAdvanceForSkippedDaysOrDuplicateClaims,
    testClassicFallbackCanClaimWithoutAdvancingHiddenRotation,
    testLegacyPlanAndInvalidRotationDataAreSafe,
    testRealCarePlanAssignsGameOnceAndRestoresIt,
    testPersistedDailyPlanKeepsFeedAssignment,
    testIncompleteSnackCannotAdvanceRotation,
    testExpiredSnackCannotAdvanceRotation,
    testDailyRotationAssignmentAndClaimPathAreSeparated,
    testDailyFeedModeSpecificStarAndMelodyBehavior,
    testPreviewClaimPathStaysTemporary,
    testClassicRenderContract,
    testClassicScheduledBalls,
    testClassicPegField,
    testClassicQuestionStarCounts,
    testClassicStarBonusSpawnsThreeSnacks,
    testClassicBackgroundSelection,
    testClassicCatchGeometry,
    testClassicCompletionDelay,
    testClassicResultCopyThresholds,
    testClassicTimingAndPhysicsConstants,
    testClassicInputAndCleanupContract,
    testFeedingEscapeButtonInAllModes,
    testDailySnackEarlyExitDoesNotClaimReward,
    testClassicStartRejectsMissingInputs,
    testModeAwareInstructionsAndTiltFallback,
    testNormalizedPointerAndLandscapeTilt,
    testUnifiedControlsAreModeSpecific,
    testResizeBouncePreservesLiveBoardAndMultiball,
    testResizeLabyrinthPreservesGapsAndSnackState,
    testResizeMelodyPreservesTimingAndNoteStatus,
    testResizeClassicPreservesStarsBallsAndScore,
    testTiltTouchSwitchingAndSensorUnavailability,
    testPreviewMatchesDailyResultsWithoutClaiming,
    testReducedMotionPreservesGameplayAndAudioSafety
  ];

  for (const test of tests) {
    await test();
  }

  console.log(
    `Daily feeding game validation passed (${tests.length} checks).`
  );
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});

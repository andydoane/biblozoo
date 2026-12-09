"use strict";

const assert = require("assert");
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const DailyTodo = require("../daily_zoo_todo.js");
const DailyTodoUI = require("../daily_zoo_todo_ui.js");

const rootDir = path.resolve(__dirname, "..");

function loadRegistry(relativePath, globalName) {
  const source = fs.readFileSync(path.join(rootDir, relativePath), "utf8");
  const sandbox = { window: {} };
  vm.createContext(sandbox);
  vm.runInContext(source, sandbox, { filename: relativePath });
  return sandbox.window[globalName];
}

function loadDailyTodoShellApi() {
  const relativePath =
    "verse_games/shared/daily-todo-shell.js";
  const source = fs.readFileSync(
    path.join(rootDir, relativePath),
    "utf8"
  );
  const sandbox = {
    window: {
      VerseGameShell: {
        renderModeSelect() {},
        renderCompleteScreen() {}
      }
    }
  };

  vm.createContext(sandbox);
  vm.runInContext(source, sandbox, {
    filename: relativePath
  });
  return sandbox.window
    .BibloZooDailyTodoShell;
}

function makeVerseProgress({
  status = "happy",
  lastPracticedAt = 1000,
  games = {},
  playground = {}
} = {}) {
  return {
    learnCompleted: true,
    unlockedForTest: true,
    statusForTest: status,
    lastPracticedAt,
    games,
    playground
  };
}

function isPetUnlocked(progress) {
  return progress?.unlockedForTest === true;
}

function getPetStatus(progress) {
  return progress?.statusForTest || "locked";
}

function makeSimpleRegistries() {
  return {
    games: [
      {
        enabled: true,
        manifest: {
          id: "game_a",
          visibleInCarousel: true,
          progressType: "standard",
          modes: ["easy", "medium", "hard"]
        }
      },
      {
        enabled: true,
        manifest: {
          id: "game_b",
          visibleInCarousel: true,
          progressType: "standard",
          modes: ["easy", "medium", "hard"]
        }
      }
    ],
    playground: [
      {
        enabled: true,
        manifest: {
          id: "play_a",
          visibleInCarousel: true,
          modes: ["beginner", "advanced"]
        }
      }
    ]
  };
}

function makePlanState({
  day = "2026-10-05",
  currentStreak = 0,
  bestStreak = 0,
  lastCompletedDay = "",
  totalTasks = 0
} = {}) {
  const state = DailyTodo.createDefaultState();
  state.stats.currentStreak = currentStreak;
  state.stats.bestStreak = bestStreak;
  state.stats.lastCompletedDay = lastCompletedDay;
  state.stats.totalTasks = totalTasks;
  state.activePlan = {
    kind: DailyTodo.PLAN_KINDS.CARE,
    id: `plan-${day}`,
    profileId: "profile-a",
    day,
    verseId: "verse_a",
    requiredTaskIds: [
      DailyTodo.TASK_IDS.REVIEW,
      DailyTodo.TASK_IDS.QUESTIONS,
      DailyTodo.TASK_IDS.ACTIVITY
    ],
    reviewAssignment: {
      kind: DailyTodo.REVIEW_KINDS.FLASHCARD,
      activityId: ""
    },
    activity: {
      kind: DailyTodo.ACTIVITY_KINDS.GAME,
      id: "game_a",
      mode: "easy"
    },
    tasks: {
      review: {
        status: "complete",
        startedAt: 1,
        pendingAt: 2,
        completedAt: 3,
        launchToken: "",
        pendingData: null
      },
      questions: {
        status: "complete",
        startedAt: 1,
        pendingAt: 2,
        completedAt: 3,
        launchToken: "",
        pendingData: null
      },
      activity: {
        status: "pending",
        startedAt: 1,
        pendingAt: 2,
        completedAt: 0,
        launchToken: "token-a",
        pendingData: { newlyEarnedMedal: "silver" }
      }
    },
    educationalCompletedAt: 0,
    snack: {
      unlocked: false,
      claimed: false,
      claimedAt: 0
    },
    rolloverHold: null
  };
  return state;
}

function testLocalDayMath() {
  assert.strictEqual(
    DailyTodo.shiftLocalDayKey("2026-03-08", -1),
    "2026-03-07"
  );
  assert.strictEqual(
    DailyTodo.shiftLocalDayKey("2026-11-01", -1),
    "2026-10-31"
  );
  assert.deepStrictEqual(
    DailyTodo.previousThreeDayKeys("2026-03-10"),
    ["2026-03-09", "2026-03-08", "2026-03-07"]
  );
  assert.strictEqual(
    DailyTodo.dayDifference("2026-03-07", "2026-03-10"),
    3
  );
}

function testPetPriorityAndOldestSelection() {
  const verseList = [
    { id: "happy_old" },
    { id: "hungry_old" },
    { id: "sleeping_new" },
    { id: "sleeping_old" }
  ];

  const progress = {
    verses: {
      happy_old: makeVerseProgress({ status: "happy", lastPracticedAt: 1 }),
      hungry_old: makeVerseProgress({ status: "hungry", lastPracticedAt: 2 }),
      sleeping_new: makeVerseProgress({ status: "sleeping", lastPracticedAt: 20 }),
      sleeping_old: makeVerseProgress({ status: "sleeping", lastPracticedAt: 10 })
    }
  };

  const chosen = DailyTodo.chooseTodaysPet({
    verseList,
    progress,
    isPetUnlocked,
    getPetStatus,
    random: () => 0
  });

  assert.strictEqual(chosen.verseId, "sleeping_old");
}

function testMissingPracticeTimestampIsOldest() {
  const verseList = [
    { id: "with_time" },
    { id: "without_time" }
  ];

  const progress = {
    verses: {
      with_time: makeVerseProgress({ status: "hungry", lastPracticedAt: 100 }),
      without_time: makeVerseProgress({ status: "hungry", lastPracticedAt: 0 })
    }
  };

  const chosen = DailyTodo.chooseTodaysPet({
    verseList,
    progress,
    isPetUnlocked,
    getPetStatus,
    random: () => 0
  });

  assert.strictEqual(chosen.verseId, "without_time");
}

function testExactTieCanRandomize() {
  const verseList = [{ id: "first" }, { id: "second" }];
  const progress = {
    verses: {
      first: makeVerseProgress({ status: "happy", lastPracticedAt: 100 }),
      second: makeVerseProgress({ status: "happy", lastPracticedAt: 100 })
    }
  };

  const chosen = DailyTodo.chooseTodaysPet({
    verseList,
    progress,
    isPetUnlocked,
    getPetStatus,
    random: () => 0.99
  });

  assert.strictEqual(chosen.verseId, "second");
}

function testRegistryPool() {
  const games = loadRegistry(
    "verse_games/registry.js",
    "EXTERNAL_VERSE_GAMES"
  );
  const playground = loadRegistry(
    "verse_playground/registry.js",
    "EXTERNAL_VERSE_PLAYGROUND"
  );

  const pool = DailyTodo.buildActivityPool(games, playground);
  const gameCount = pool.filter(item => item.kind === "game").length;
  const playgroundCount = pool.filter(item => item.kind === "playground").length;

  assert.strictEqual(gameCount, 12);
  assert.strictEqual(playgroundCount, 5);
  assert.strictEqual(pool.length, 17);
}

function testGameDifficultySelection() {
  const activity = {
    kind: "game",
    id: "game_a",
    modes: ["easy", "medium", "hard"]
  };

  assert.strictEqual(
    DailyTodo.chooseGameMode(activity, { games: {} }),
    "easy"
  );

  assert.strictEqual(
    DailyTodo.chooseGameMode(activity, {
      games: { game_a: { easyCompleted: true } }
    }),
    "medium"
  );

  assert.strictEqual(
    DailyTodo.chooseGameMode(activity, {
      games: { game_a: { mediumCompleted: true } }
    }),
    "easy"
  );

  assert.strictEqual(
    DailyTodo.chooseGameMode(activity, {
      games: {
        game_a: {
          easyCompleted: true,
          mediumCompleted: true,
          hardCompleted: true
        }
      }
    }),
    "hard"
  );
}

function testMilestoneDefinitionsAndAssets() {
  assert.deepStrictEqual(
    DailyTodo.STREAK_BADGE_THRESHOLDS,
    [3, 7, 14, 28, 50, 100, 200, 300, 365]
  );
  assert.deepStrictEqual(
    DailyTodo.TASK_BADGE_THRESHOLDS,
    [
      10, 25, 50, 100, 200, 300, 400,
      500, 600, 700, 800, 900, 1000
    ]
  );

  assert.deepStrictEqual(
    DailyTodo.SNACK_BADGE_THRESHOLDS,
    [10,25,50,100,200,300,400,500,600,700,800,900,1000],
    "Snack milestones match the supplied real image filenames"
  );
  const definitions = [
    ...DailyTodo.BADGE_DEFINITIONS.streak,
    ...DailyTodo.BADGE_DEFINITIONS.tasks,
    ...DailyTodo.BADGE_DEFINITIONS.snacks
  ];
  assert.strictEqual(
    DailyTodo.BADGE_DEFINITIONS.snacks.at(-1).asset,
    "snacks_1000.gif.gif",
    "The actual supplied 1000-Snack badge is an animated GIF"
  );

  for (const badge of definitions) {
    assert.ok(badge.id);
    assert.ok(badge.label);
    assert.ok(
      fs.existsSync(
        path.join(
          rootDir,
          "verse_images/daily_zoo_todo",
          badge.asset
        )
      ),
      `Missing badge asset: ${badge.asset}`
    );
  }
}

function testMilestoneBoundaries() {
  for (
    const threshold of
      DailyTodo.STREAK_BADGE_THRESHOLDS
  ) {
    const below =
      DailyTodo.getEarnedBadgeDefinitions({
        bestStreak: threshold - 1
      });
    const at =
      DailyTodo.getEarnedBadgeDefinitions({
        bestStreak: threshold
      });

    assert.strictEqual(
      below.streak.some(
        (badge) =>
          badge.threshold === threshold
      ),
      false
    );
    assert.strictEqual(
      at.streak.some(
        (badge) =>
          badge.threshold === threshold
      ),
      true
    );
  }

  for (
    const threshold of
      DailyTodo.TASK_BADGE_THRESHOLDS
  ) {
    const below =
      DailyTodo.getEarnedBadgeDefinitions({
        totalTasks: threshold - 1
      });
    const at =
      DailyTodo.getEarnedBadgeDefinitions({
        totalTasks: threshold
      });

    assert.strictEqual(
      below.tasks.some(
        (badge) =>
          badge.threshold === threshold
      ),
      false
    );
    assert.strictEqual(
      at.tasks.some(
        (badge) =>
          badge.threshold === threshold
      ),
      true
    );
  }
}

function testDailyGameUsesSharedDefaultModes() {
  const shell = loadDailyTodoShellApi();
  const context = {
    dailyActivityKind: "game",
    dailyActivityId: "bible_bugs",
    dailyActivityMode: "medium"
  };

  assert.strictEqual(
    shell.resolveAssignedMode(
      context,
      {}
    ),
    "medium"
  );
  assert.strictEqual(
    shell.resolveAssignedMode(
      {
        ...context,
        dailyActivityMode: "unknown"
      },
      {}
    ),
    ""
  );
}

function testPlaygroundModes() {
  const activity = {
    kind: "playground",
    id: "play_a",
    modes: ["beginner", "advanced"]
  };

  assert.strictEqual(
    DailyTodo.choosePlaygroundMode(activity, { playground: {} }),
    "beginner"
  );

  assert.strictEqual(
    DailyTodo.choosePlaygroundMode(activity, {
      playground: { play_a: true }
    }),
    "advanced"
  );

  assert.strictEqual(
    DailyTodo.choosePlaygroundMode(
      { kind: "playground", id: "no_modes", modes: [] },
      { playground: {} }
    ),
    ""
  );
}

function testUnfinishedContentWins() {
  const pool = [
    { kind: "game", id: "done", modes: ["easy", "medium", "hard"] },
    { kind: "game", id: "unfinished", modes: ["easy", "medium", "hard"] }
  ];

  const verseProgress = {
    games: {
      done: {
        easyCompleted: true,
        mediumCompleted: true,
        hardCompleted: true
      },
      unfinished: {
        easyCompleted: true,
        mediumCompleted: false,
        hardCompleted: false
      }
    }
  };

  const assignment = DailyTodo.chooseActivityAssignment({
    pool,
    verseProgress,
    recentAssignments: [
      { day: "2026-10-04", kind: "game", id: "unfinished", mode: "medium" }
    ],
    day: "2026-10-05",
    random: () => 0
  });

  assert.strictEqual(assignment.id, "unfinished");
  assert.strictEqual(assignment.mode, "medium");
}

function testRecentAssignmentAvoidance() {
  const pool = [
    { kind: "game", id: "recent", modes: ["easy", "medium", "hard"] },
    { kind: "game", id: "fresh", modes: ["easy", "medium", "hard"] }
  ];

  const assignment = DailyTodo.chooseActivityAssignment({
    pool,
    verseProgress: { games: {} },
    recentAssignments: [
      { day: "2026-10-04", kind: "game", id: "recent", mode: "easy" }
    ],
    day: "2026-10-05",
    random: () => 0
  });

  assert.strictEqual(assignment.id, "fresh");
}

function testEverythingCompleteFallback() {
  const pool = [
    { kind: "game", id: "game_a", modes: ["easy", "medium", "hard"] },
    { kind: "playground", id: "play_a", modes: ["beginner", "advanced"] }
  ];

  const verseProgress = {
    games: {
      game_a: {
        easyCompleted: true,
        mediumCompleted: true,
        hardCompleted: true
      }
    },
    playground: { play_a: true }
  };

  const gameAssignment = DailyTodo.chooseActivityAssignment({
    pool: [pool[0]],
    verseProgress,
    day: "2026-10-05",
    random: () => 0
  });
  assert.strictEqual(gameAssignment.mode, "hard");

  const playgroundAssignment = DailyTodo.chooseActivityAssignment({
    pool: [pool[1]],
    verseProgress,
    day: "2026-10-05",
    random: () => 0
  });
  assert.strictEqual(playgroundAssignment.mode, "advanced");
}

function testPlanGenerationAndProfileIndependence() {
  const registries = makeSimpleRegistries();
  const verseList = [{ id: "verse_a" }];
  const now = new Date(2026, 9, 5, 12, 0, 0);

  const progressA = {
    verses: {
      verse_a: makeVerseProgress({ status: "happy", lastPracticedAt: 1 })
    }
  };
  const progressB = {
    verses: {
      verse_a: makeVerseProgress({ status: "happy", lastPracticedAt: 1 })
    }
  };

  const resultA = DailyTodo.getOrCreatePlan({
    progress: progressA,
    profileId: "profile-a",
    verseList,
    gameRegistry: registries.games,
    playgroundRegistry: registries.playground,
    isPetUnlocked,
    getPetStatus,
    now,
    random: () => 0,
    idFactory: () => "plan-a"
  });

  const resultB = DailyTodo.getOrCreatePlan({
    progress: progressB,
    profileId: "profile-b",
    verseList,
    gameRegistry: registries.games,
    playgroundRegistry: registries.playground,
    isPetUnlocked,
    getPetStatus,
    now,
    random: () => 0,
    idFactory: () => "plan-b"
  });

  assert.strictEqual(resultA.plan.id, "plan-a");
  assert.strictEqual(resultB.plan.id, "plan-b");
  assert.strictEqual(resultA.plan.profileId, "profile-a");
  assert.strictEqual(resultB.plan.profileId, "profile-b");

  resultA.state.stats.totalTasks = 9;
  assert.strictEqual(resultB.state.stats.totalTasks, 0);

  const repeatA = DailyTodo.getOrCreatePlan({
    progress: progressA,
    profileId: "profile-a",
    verseList,
    gameRegistry: registries.games,
    playgroundRegistry: registries.playground,
    isPetUnlocked,
    getPetStatus,
    now,
    random: () => 0,
    idFactory: () => "should-not-be-used"
  });

  assert.strictEqual(repeatA.plan.id, "plan-a");
  assert.strictEqual(repeatA.created, false);

  const mismatchedProgress = JSON.parse(JSON.stringify(progressA));
  const repairedProfile = DailyTodo.getOrCreatePlan({
    progress: mismatchedProgress,
    profileId: "profile-b",
    verseList,
    gameRegistry: registries.games,
    playgroundRegistry: registries.playground,
    isPetUnlocked,
    getPetStatus,
    now,
    random: () => 0,
    idFactory: () => "profile-b-replacement"
  });

  assert.strictEqual(repairedProfile.created, true);
  assert.strictEqual(repairedProfile.plan.id, "profile-b-replacement");
  assert.strictEqual(repairedProfile.plan.profileId, "profile-b");
}

function testPersistedPlanUsesProfileScopedProgress() {
  const registries = makeSimpleRegistries();
  const stores = {
    "profile-a": {
      verses: {
        verse_a: makeVerseProgress({ status: "happy", lastPracticedAt: 1 })
      }
    },
    "profile-b": {
      verses: {
        verse_a: makeVerseProgress({ status: "happy", lastPracticedAt: 1 })
      }
    }
  };

  function run(profileId, planId) {
    return DailyTodo.getOrCreatePersistedPlan({
      loadProgress: () => JSON.parse(JSON.stringify(stores[profileId])),
      saveProgress: progress => {
        stores[profileId] = JSON.parse(JSON.stringify(progress));
        return true;
      },
      profileId,
      verseList: [{ id: "verse_a" }],
      gameRegistry: registries.games,
      playgroundRegistry: registries.playground,
      isPetUnlocked,
      getPetStatus,
      now: new Date(2026, 9, 5, 12, 0, 0),
      random: () => 0,
      idFactory: () => planId
    });
  }

  const resultA = run("profile-a", "persisted-a");
  const resultB = run("profile-b", "persisted-b");

  assert.strictEqual(resultA.ok, true);
  assert.strictEqual(resultB.ok, true);
  assert.strictEqual(stores["profile-a"].dailyZooTodo.activePlan.id, "persisted-a");
  assert.strictEqual(stores["profile-b"].dailyZooTodo.activePlan.id, "persisted-b");
  assert.notDeepStrictEqual(
    stores["profile-a"].dailyZooTodo.activePlan,
    stores["profile-b"].dailyZooTodo.activePlan
  );
}

function testNoUnlockedPetCreatesNoPlan() {
  const registries = makeSimpleRegistries();
  const progress = {
    verses: {
      verse_a: {
        learnCompleted: false,
        unlockedForTest: false,
        statusForTest: "locked",
        games: {}
      }
    }
  };

  const result = DailyTodo.getOrCreatePlan({
    progress,
    profileId: "profile-a",
    verseList: [{ id: "verse_a" }],
    gameRegistry: registries.games,
    playgroundRegistry: registries.playground,
    isPetUnlocked,
    getPetStatus,
    now: new Date(2026, 9, 5, 12, 0, 0)
  });

  assert.strictEqual(result.plan, null);
}

function testRolloverCreatesFreshPlan() {
  const registries = makeSimpleRegistries();
  const progress = {
    verses: {
      verse_a: makeVerseProgress({ status: "happy", lastPracticedAt: 1 })
    },
    dailyZooTodo: {
      version: 1,
      activePlan: {
        id: "old-plan",
        profileId: "profile-a",
        day: "2026-10-04",
        verseId: "verse_a",
        activity: { kind: "game", id: "game_a", mode: "easy" },
        tasks: {
          flashcard: { status: "open" },
          questions: { status: "open" },
          activity: { status: "open" }
        },
        educationalCompletedAt: 0,
        snack: { unlocked: false, claimed: false },
        rolloverHold: null
      },
      stats: {
        currentStreak: 0,
        bestStreak: 0,
        lastCompletedDay: "",
        totalTasks: 0,
        recentAssignments: []
      }
    }
  };

  const result = DailyTodo.getOrCreatePlan({
    progress,
    profileId: "profile-a",
    verseList: [{ id: "verse_a" }],
    gameRegistry: registries.games,
    playgroundRegistry: registries.playground,
    isPetUnlocked,
    getPetStatus,
    now: new Date(2026, 9, 5, 12, 0, 0),
    random: () => 0,
    idFactory: () => "new-plan"
  });

  assert.strictEqual(result.created, true);
  assert.strictEqual(result.plan.id, "new-plan");
  assert.strictEqual(result.plan.day, "2026-10-05");
}

function testOldDayActiveFlowPreservation() {
  let state = DailyTodo.createDefaultState();
  state.activePlan = {
    kind: DailyTodo.PLAN_KINDS.CARE,
    id: "old-plan",
    profileId: "profile-a",
    day: "2026-10-04",
    verseId: "verse_a",
    activity: { kind: "game", id: "game_a", mode: "easy" },
    tasks: {
      review: { status: "open" },
      questions: { status: "open" },
      activity: { status: "open" }
    },
    educationalCompletedAt: 0,
    snack: { unlocked: false, claimed: false },
    rolloverHold: null
  };

  const started = DailyTodo.beginTask(state, {
    planId: "old-plan",
    taskId: "activity",
    preserveAcrossDay: true,
    now: new Date(2026, 9, 4, 23, 58, 0),
    random: () => 0
  });
  assert.strictEqual(started.changed, true);
  state = started.state;

  // Ordinary Daily To-Do work cannot preserve yesterday's checklist
  // just because the child was playing at midnight.
  const expired = DailyTodo.expireOldPlanIfNeeded(
    state,
    "2026-10-05"
  );
  assert.strictEqual(expired.preserved, false);
  assert.strictEqual(expired.expired, true);
  assert.strictEqual(expired.state.activePlan, null);

  // A stale game callback does not finish yesterday's task after midnight.
  const late = DailyTodo.setPendingCompletion(state, {
    planId: "old-plan",
    taskId: "activity",
    launchToken: started.launchToken,
    now: new Date(2026, 9, 5, 0, 2, 0)
  });
  assert.strictEqual(late.changed, false);
  assert.strictEqual(late.state.activePlan.tasks.activity.status, "running");
}

function testCrossDayChecklistCannotUnlockOrClaimSnack() {
  const midnight = new Date(2026, 9, 6, 0, 1, 0);
  const oldState = makePlanState({
    day: "2026-10-05",
    totalTasks: 2
  });

  // On Monday the first two tasks were confirmed. On Tuesday a still-open
  // screen has its third task pending. The UI must not mint a Tuesday
  // completion or unlock Monday's now-expired snack.
  const confirmed = DailyTodo.confirmPendingCompletion(oldState, {
    planId: "plan-2026-10-05",
    taskId: "activity",
    now: midnight
  });
  assert.strictEqual(confirmed.changed, false);
  assert.strictEqual(confirmed.taskCompleted, false);
  assert.strictEqual(confirmed.educationalCompleted, false);
  assert.strictEqual(confirmed.state.activePlan.educationalCompletedAt, 0);
  assert.strictEqual(confirmed.state.activePlan.snack.unlocked, false);
  assert.strictEqual(confirmed.state.stats.totalTasks, 2);

  const pending = DailyTodo.setPendingCompletion(oldState, {
    planId: "plan-2026-10-05",
    taskId: "activity",
    now: midnight
  });
  assert.strictEqual(pending.changed, false);

  const openOldState = DailyTodo.normalizeState(oldState);
  openOldState.activePlan.tasks.activity.status = "open";
  const launched = DailyTodo.beginTask(openOldState, {
    planId: "plan-2026-10-05",
    taskId: "activity",
    now: midnight
  });
  assert.strictEqual(launched.changed, false);

  // Even legacy/in-memory saves that already show three checkmarks and
  // 'snack unlocked' must never receive an expired feeding reward.
  const oldReady = DailyTodo.normalizeState(oldState);
  oldReady.activePlan.tasks.activity.status = "complete";
  oldReady.activePlan.educationalCompletedAt = midnight.getTime() - 3600000;
  oldReady.activePlan.snack.unlocked = true;
  const deniedSnack = DailyTodo.markSnackClaimed(oldReady, {
    planId: "plan-2026-10-05",
    now: midnight,
    snacksCaught: 16
  });
  assert.strictEqual(deniedSnack.changed, false);
  assert.strictEqual(deniedSnack.state.stats.totalSnacksEaten, 0);

  // An old completed/unfinished care plan is replaced, but lifetime task
  // credit and other saved verse progress survive without backfilling.
  const registries = makeSimpleRegistries();
  const progress = {
    verses: {
      verse_a: makeVerseProgress({ status: "happy", lastPracticedAt: 1 })
    },
    dailyZooTodo: oldReady
  };
  const fresh = DailyTodo.getOrCreatePlan({
    progress,
    profileId: "profile-a",
    verseList: [{ id: "verse_a" }],
    gameRegistry: registries.games,
    playgroundRegistry: registries.playground,
    isPetUnlocked,
    getPetStatus,
    now: midnight,
    random: () => 0,
    idFactory: () => "fresh-tuesday-plan"
  });
  assert.strictEqual(fresh.created, true);
  assert.strictEqual(fresh.plan.id, "fresh-tuesday-plan");
  assert.strictEqual(fresh.plan.day, "2026-10-06");
  assert.strictEqual(fresh.plan.educationalCompletedAt, 0);
  assert.strictEqual(fresh.plan.snack.unlocked, false);
  assert.strictEqual(fresh.state.stats.totalTasks, 2);
  assert.strictEqual(fresh.progress.verses.verse_a.learnCompleted, true);
}

function testAppRefreshesAtLocalMidnightAndRejectsStaleTap() {
  const appSource = fs.readFileSync(
    path.join(rootDir, "app.js"),
    "utf8"
  );
  assert.match(appSource, /function scheduleDailyDayBoundaryRefresh\(/);
  assert.match(appSource, /tomorrow\.getTime\(\) - now\.getTime\(\)/);
  assert.match(appSource, /"pageshow",\s*checkDailyDayBoundaryOnReturn/);
  assert.match(appSource, /"visibilitychange",\s*checkDailyDayBoundaryOnReturn/);
  assert.match(appSource, /dailyPreviewPlan\.day === today/);
  assert.match(appSource, /showNewDailyTodoDayMessage\(/);
  assert.match(appSource, /plan\.day !==\s*engine\.localDayKey\?\.\(now\)/);
}

function testCarriedMissionActualTapGuard() {
  const app = fs.readFileSync(path.join(rootDir, "app.js"), "utf8");
  const helperStart = app.indexOf("function canContinueCarriedDailyNewPetMission(");
  const helperEnd = app.indexOf("\n}", helperStart) + 2;
  const guardStart = app.indexOf('  if (dailyPreviewMode === "actual" && dailyPreviewPlan) {');
  const guardEnd = app.indexOf("\n  bindHomePill(wrap);", guardStart);
  assert.ok(helperStart >= 0 && helperEnd > helperStart && guardStart >= 0 && guardEnd > guardStart);
  const source = app.slice(helperStart, helperEnd) + "\n" + app.slice(guardStart, guardEnd);
  const plan = DailyTodo.createNewPetMissionPlan({
    profileId: "profile-a", day: "2026-10-05",
    gameRegistry: makeSimpleRegistries().games,
    idFactory: () => "overnight-tap", random: () => 0
  });
  const initial = DailyTodo.normalizeState({ activePlan: plan });
  let state = DailyTodo.selectNewPetMissionVerse(initial, {
    planId: plan.id, verseId: "verse_new"
  }).state;
  const at = day => new Date(2026, 9, day, 9);
  const reload = day => {
    const result = DailyTodo.expireOldPlanIfNeeded(
      JSON.parse(JSON.stringify(state)), DailyTodo.localDayKey(at(day))
    );
    assert.strictEqual(result.preserved, true);
    state = result.state;
  };
  const checkTap = ({ rendered = state.activePlan, saved = state.activePlan,
    profileId = "profile-a", today = "2026-10-06", selector = "task", allowed }) => {
    let listener, stopped = 0, prevented = 0, refreshes = 0, renders = 0, messages = 0;
    vm.runInNewContext(source, {
      dailyPreviewMode: "actual", dailyPreviewPlan: rendered,
      wrap: { addEventListener(name, callback, capture) {
        assert.strictEqual(name, "click"); assert.strictEqual(capture, true); listener = callback;
      }},
      dailyTodoApiDayKey: () => today,
      loadDailyTodoRuntime: () => ({ engine: DailyTodo, plan: saved }),
      getProfileApi: () => ({ getActiveProfileId: () => profileId }),
      getOrCreateDailyTodoPreviewPlan: () => { refreshes++; },
      render: () => { renders++; },
      showNewDailyTodoDayMessage: () => { messages++; }
    });
    assert.ok(listener);
    listener({
      target: { closest(query) {
        return selector === "task" ? query.includes("[data-daily-todo-preview-task]") :
          selector === "confirm" ? query.includes("[data-daily-complete-task]") : false;
      }},
      preventDefault() { prevented++; },
      stopImmediatePropagation() { stopped++; }
    });
    assert.deepStrictEqual([prevented, stopped, refreshes, renders, messages],
      Array(5).fill(allowed ? 0 : 1));
  };
  reload(6);
  checkTap({ allowed: true });
  const started = DailyTodo.beginTask(state, {
    planId: plan.id, taskId: "learn", preserveAcrossDay: true, now: at(6)
  });
  assert.ok(started.launchToken);
  state = started.state;
  reload(7);
  const resumed = DailyTodo.beginTask(state, {
    planId: plan.id, taskId: "learn", preserveAcrossDay: true, now: at(7)
  });
  assert.strictEqual(resumed.launchToken, started.launchToken);
  checkTap({ today: "2026-10-07", allowed: true });
  state = DailyTodo.setPendingCompletion(state, {
    planId: plan.id, taskId: "learn", launchToken: started.launchToken, now: at(7)
  }).state;
  reload(8);
  checkTap({ today: "2026-10-08", selector: "confirm", allowed: true });
  state = DailyTodo.confirmPendingCompletion(state, {
    planId: plan.id, taskId: "learn", now: at(8)
  }).state;
  reload(9);
  assert.strictEqual(state.activePlan.tasks.learn.status, "complete");
  checkTap({ today: "2026-10-09", allowed: true });
  const game = DailyTodo.beginTask(state, {
    planId: plan.id, taskId: "activity", now: at(9), preserveAcrossDay: true
  });
  state = DailyTodo.setPendingCompletion(game.state, {
    planId: plan.id, taskId: "activity", launchToken: game.launchToken, now: at(9)
  }).state;
  reload(10);
  checkTap({ today: "2026-10-10", selector: "confirm", allowed: true });
  state = DailyTodo.confirmPendingCompletion(state, {
    planId: plan.id, taskId: "activity", now: at(10)
  }).state;
  reload(11);
  assert.strictEqual(state.activePlan.tasks.learn.status, "complete");
  assert.strictEqual(state.activePlan.tasks.activity.status, "complete");
  assert.strictEqual(state.activePlan.tasks.package.status, "open");
  checkTap({ today: "2026-10-11", allowed: true });

  const care = { ...state.activePlan, kind: DailyTodo.PLAN_KINDS.CARE };
  checkTap({ rendered: care, saved: care, allowed: false });
  checkTap({ rendered: care, saved: care, today: care.day, allowed: true });
  checkTap({ rendered: care, saved: care, selector: "other", allowed: true });
  checkTap({ rendered: initial.activePlan, saved: initial.activePlan, allowed: false });
  checkTap({ saved: { ...state.activePlan, id: "replacement" }, allowed: false });
  checkTap({ saved: { ...state.activePlan, verseId: "different" }, allowed: false });
  checkTap({ saved: { ...state.activePlan, educationalCompletedAt: at(11).getTime() }, allowed: false });
  checkTap({ saved: null, allowed: false });
  checkTap({ profileId: "profile-b", allowed: false });
  const opened = DailyTodo.openNewPetPackage(state, {
    planId: plan.id, verseId: "verse_new", now: at(11)
  });
  assert.strictEqual(opened.educationalCompleted, true);
  assert.strictEqual(opened.state.stats.lastCompletedDay, "2026-10-11");
  assert.strictEqual(opened.state.stats.currentStreak, 1);
  assert.strictEqual(opened.state.stats.totalTasks, 3);
  assert.strictEqual(DailyTodo.expireOldPlanIfNeeded(opened.state, "2026-10-11").preserved, true);
  assert.strictEqual(DailyTodo.expireOldPlanIfNeeded(opened.state, "2026-10-12").expired, true);
}

function testConfirmationReleasesRolloverHold() {
  let state = makePlanState({
    day: "2026-10-05"
  });

  state.activePlan.rolloverHold = {
    taskId: "activity",
    launchToken: "token-a",
    startedAt: 1
  };

  const confirmed =
    DailyTodo.confirmPendingCompletion(
      state,
      {
        planId: state.activePlan.id,
        taskId: "activity",
        now: new Date(
          2026,
          9,
          5,
          18,
          0,
          0
        )
      }
    );

  assert.strictEqual(
    confirmed.taskCompleted,
    true
  );
  assert.strictEqual(
    confirmed.state.activePlan
      .rolloverHold,
    null
  );

  const nextDay =
    DailyTodo.expireOldPlanIfNeeded(
      confirmed.state,
      "2026-10-06"
    );

  assert.strictEqual(nextDay.expired, true);
  assert.strictEqual(
    nextDay.state.activePlan,
    null
  );
}

function testCompletedRolloverHoldSelfHeals() {
  const state = makePlanState({
    day: "2026-10-05"
  });

  state.activePlan.tasks.activity.status =
    "complete";
  state.activePlan.tasks.activity.completedAt =
    3;
  state.activePlan.educationalCompletedAt = 4;
  state.activePlan.snack = {
    unlocked: true,
    claimed: true,
    claimedAt: 5
  };
  state.activePlan.rolloverHold = {
    taskId: "activity",
    launchToken: "token-a",
    startedAt: 1
  };

  const normalized =
    DailyTodo.normalizeState(state);

  assert.strictEqual(
    normalized.activePlan.rolloverHold,
    null
  );

  const nextDay =
    DailyTodo.expireOldPlanIfNeeded(
      state,
      "2026-10-06"
    );

  assert.strictEqual(nextDay.preserved, false);
  assert.strictEqual(nextDay.expired, true);
  assert.strictEqual(
    nextDay.state.activePlan,
    null
  );
}

function testIdempotentTaskConfirmationAndStreak() {
  let state = makePlanState({
    day: "2026-10-05",
    currentStreak: 2,
    bestStreak: 2,
    lastCompletedDay: "2026-10-04",
    totalTasks: 8
  });

  const first = DailyTodo.confirmPendingCompletion(state, {
    planId: "plan-2026-10-05",
    taskId: "activity",
    now: new Date(2026, 9, 5, 18, 0, 0)
  });
  state = first.state;

  assert.strictEqual(first.changed, true);
  assert.strictEqual(first.educationalCompleted, true);
  assert.strictEqual(state.stats.totalTasks, 9);
  assert.strictEqual(state.stats.currentStreak, 3);
  assert.strictEqual(state.stats.bestStreak, 3);
  assert.strictEqual(state.stats.lastCompletedDay, "2026-10-05");
  assert.strictEqual(state.activePlan.snack.unlocked, true);

  const duplicate = DailyTodo.confirmPendingCompletion(state, {
    planId: "plan-2026-10-05",
    taskId: "activity",
    now: new Date(2026, 9, 5, 18, 1, 0)
  });

  assert.strictEqual(duplicate.changed, false);
  assert.strictEqual(duplicate.state.stats.totalTasks, 9);
  assert.strictEqual(duplicate.state.stats.currentStreak, 3);
}

function testStreakResetAfterGapAndBestStreakPersistence() {
  const state = makePlanState({
    day: "2026-10-05",
    currentStreak: 6,
    bestStreak: 10,
    lastCompletedDay: "2026-10-03",
    totalTasks: 20
  });

  const completed = DailyTodo.confirmPendingCompletion(state, {
    planId: "plan-2026-10-05",
    taskId: "activity",
    now: new Date(2026, 9, 5, 18, 0, 0)
  });

  assert.strictEqual(completed.state.stats.currentStreak, 1);
  assert.strictEqual(completed.state.stats.bestStreak, 10);
  assert.strictEqual(completed.state.stats.totalTasks, 21);
}

function testSnackLifetimeBadgesCreditOnlyRealClaim() {
  const ready = DailyTodo.confirmPendingCompletion(
    makePlanState({
      day:"2026-10-05",currentStreak:2,bestStreak:4,
      lastCompletedDay:"2026-10-04",totalTasks:8
    }),
    {planId:"plan-2026-10-05",taskId:"activity",
     now:new Date(2026,9,5,18,0,0)}
  );
  const claimed = DailyTodo.markSnackClaimed(ready.state,{
    planId:"plan-2026-10-05",now:new Date(2026,9,5,18,5,0),
    snacksCaught:10,feedMode:"classic"
  });
  assert.strictEqual(claimed.changed,true);
  assert.strictEqual(claimed.state.stats.totalSnacksEaten,10);
  assert(claimed.state.stats.earnedSnackBadges.includes(10));
  assert.deepStrictEqual(claimed.state.stats.earnedTaskBadges, ready.state.stats.earnedTaskBadges);
  const restored=DailyTodo.normalizeState(JSON.parse(JSON.stringify(claimed.state)));
  assert.strictEqual(restored.stats.totalSnacksEaten,10,
    "An existing Zookeeper's food total survives reload");
  assert.deepStrictEqual(restored.stats.earnedSnackBadges,[10],
    "Snack awards survive save/normalize/reload");
  const replay=DailyTodo.markSnackClaimed(restored,{
    planId:"plan-2026-10-05",now:new Date(2026,9,5,18,6,0),snacksCaught:16
  });
  assert.strictEqual(replay.changed,false,"Cannot claim the same Daily reward twice");
  assert.strictEqual(replay.state.stats.totalSnacksEaten,10,
    "A result replay can't double count snacks");
  const preview=DailyTodo.normalizeState({stats:{totalSnacksEaten:1000}});
  assert.strictEqual(preview.stats.totalSnacksEaten,1000);
  assert(preview.stats.earnedSnackBadges.includes(1000));
  assert(DailyTodo.getEarnedBadgeDefinitions(preview.stats).snacks.some(b=>b.asset==="snacks_1000.gif.gif"));
  assert.strictEqual(DailyTodo.normalizeState({}).stats.totalSnacksEaten,0,
    "Legacy saved profiles default to zero, not invented historical catches");
  const blocked=DailyTodo.markSnackClaimed(makePlanState({day:"2026-10-05"}),{
    planId:"plan-2026-10-05",now:new Date(2026,9,5,18,0,0),snacksCaught:500
  });
  assert.strictEqual(blocked.changed,false);
  assert.strictEqual(blocked.state.stats.totalSnacksEaten,0,
    "Incomplete/preview-like game may not award food");
  const capped=DailyTodo.markSnackClaimed(ready.state,{
    planId:"plan-2026-10-05",now:new Date(2026,9,5,18,5,0),snacksCaught:999
  });
  assert.strictEqual(capped.state.stats.totalSnacksEaten,16,
    "A single feeding round cannot contribute an unbounded count");
}

function testSnackClaimIsOptionalIdempotentAndStatNeutral() {
  const ready = DailyTodo.confirmPendingCompletion(
    makePlanState({
      day: "2026-10-05",
      currentStreak: 2,
      bestStreak: 4,
      lastCompletedDay: "2026-10-04",
      totalTasks: 8
    }),
    {
      planId: "plan-2026-10-05",
      taskId: "activity",
      now: new Date(2026, 9, 5, 18, 0, 0)
    }
  );
  const statsBefore = JSON.parse(
    JSON.stringify(ready.state.stats)
  );

  const claimed = DailyTodo.markSnackClaimed(
    ready.state,
    {
      planId: "plan-2026-10-05",
      now: new Date(2026, 9, 5, 18, 5, 0)
    }
  );

  assert.strictEqual(claimed.changed, true);
  assert.strictEqual(claimed.state.activePlan.snack.claimed, true);
  assert.strictEqual(
    claimed.state.activePlan.snack.claimedAt,
    new Date(2026, 9, 5, 18, 5, 0).getTime()
  );
  assert.deepStrictEqual(claimed.state.stats, statsBefore);

  const duplicate = DailyTodo.markSnackClaimed(
    claimed.state,
    {
      planId: "plan-2026-10-05",
      now: new Date(2026, 9, 5, 18, 6, 0)
    }
  );

  assert.strictEqual(duplicate.changed, false);
  assert.strictEqual(
    duplicate.state.activePlan.snack.claimedAt,
    claimed.state.activePlan.snack.claimedAt
  );
  assert.deepStrictEqual(duplicate.state.stats, statsBefore);

  const expired = DailyTodo.markSnackClaimed(
    ready.state,
    {
      planId: "plan-2026-10-05",
      now: new Date(2026, 9, 6, 0, 1, 0)
    }
  );
  assert.strictEqual(expired.changed, false);

  const uncredited = makePlanState({
    day: "2026-10-05"
  });
  uncredited.activePlan.tasks.activity.status = "complete";
  uncredited.activePlan.snack.unlocked = true;

  const premature = DailyTodo.markSnackClaimed(
    uncredited,
    {
      planId: "plan-2026-10-05",
      now: new Date(2026, 9, 5, 18, 5, 0)
    }
  );
  assert.strictEqual(premature.changed, false);
}

function testCurrentStreakDisplaysZeroAfterMissedDay() {
  const state = DailyTodo.createDefaultState();
  state.stats.currentStreak = 5;
  state.stats.bestStreak = 5;
  state.stats.lastCompletedDay = "2026-10-03";

  const stats = DailyTodo.getStatsForDay(state, "2026-10-05");
  assert.strictEqual(stats.currentStreak, 0);
  assert.strictEqual(stats.bestStreak, 5);
}

function testPendingStateIsDistinctFromComplete() {
  let state = DailyTodo.createDefaultState();
  state.activePlan = {
    id: "plan-a",
    profileId: "profile-a",
    day: "2026-10-05",
    verseId: "verse_a",
    activity: { kind: "game", id: "game_a", mode: "easy" },
    tasks: {
      flashcard: { status: "open" },
      questions: { status: "open" },
      activity: { status: "open" }
    },
    educationalCompletedAt: 0,
    snack: { unlocked: false, claimed: false },
    rolloverHold: null
  };

  const prematurePending = DailyTodo.setPendingCompletion(state, {
    planId: "plan-a",
    taskId: "questions",
    pendingData: { source: "questions" },
    now: new Date(2026, 9, 5, 9, 55, 0)
  });
  assert.strictEqual(prematurePending.changed, false);
  assert.strictEqual(
    prematurePending.state.activePlan.tasks.questions.status,
    "open"
  );

  const started = DailyTodo.beginTask(state, {
    planId: "plan-a",
    taskId: "review",
    now: new Date(2026, 9, 5, 10, 0, 0),
    random: () => 0
  });
  state = started.state;
  assert.strictEqual(state.activePlan.tasks.review.status, "running");

  const pending = DailyTodo.setPendingCompletion(state, {
    planId: "plan-a",
    taskId: "review",
    launchToken: started.launchToken,
    pendingData: { source: "flashcard" },
    now: new Date(2026, 9, 5, 10, 5, 0)
  });
  state = pending.state;

  assert.strictEqual(state.activePlan.tasks.review.status, "pending");
  assert.strictEqual(state.stats.totalTasks, 0);

  const confirmed = DailyTodo.confirmPendingCompletion(state, {
    planId: "plan-a",
    taskId: "review",
    now: new Date(2026, 9, 5, 10, 6, 0)
  });

  assert.strictEqual(confirmed.state.activePlan.tasks.review.status, "complete");
  assert.strictEqual(confirmed.state.stats.totalTasks, 1);
}

function testHomePlanProgressSummary() {
  let state = makePlanState();
  let summary = DailyTodo.getPlanProgress(
    state.activePlan
  );

  assert.deepStrictEqual(summary.taskComplete, {
    review: true,
    questions: true,
    activity: false
  });
  assert.strictEqual(summary.completeCount, 2);
  assert.strictEqual(summary.educationalComplete, false);
  assert.strictEqual(summary.feedingTime, false);
  assert.strictEqual(summary.snackClaimed, false);

  const confirmed = DailyTodo.confirmPendingCompletion(
    state,
    {
      planId: state.activePlan.id,
      taskId: DailyTodo.TASK_IDS.ACTIVITY,
      now: new Date(2026, 9, 5, 12, 0, 0)
    }
  );
  state = confirmed.state;
  summary = DailyTodo.getPlanProgress(
    state.activePlan
  );

  assert.strictEqual(summary.completeCount, 3);
  assert.strictEqual(summary.educationalComplete, true);
  assert.strictEqual(summary.feedingTime, true);

  const claimed = DailyTodo.markSnackClaimed(
    state,
    {
      planId: state.activePlan.id,
      now: new Date(2026, 9, 5, 12, 5, 0)
    }
  );
  summary = DailyTodo.getPlanProgress(
    claimed.state.activePlan
  );

  assert.strictEqual(summary.feedingTime, false);
  assert.strictEqual(summary.snackClaimed, true);
}

function testDailyPlanPresentationRouting() {
  const state = makePlanState();

  assert.strictEqual(
    DailyTodo.shouldShowFocusedPlan(
      state.activePlan
    ),
    true
  );

  state.activePlan.tasks.activity.status =
    "complete";
  state.activePlan.educationalCompletedAt = 4;
  state.activePlan.snack.unlocked = true;

  assert.strictEqual(
    DailyTodo.shouldShowFocusedPlan(
      state.activePlan
    ),
    true
  );

  state.activePlan.snack.claimed = true;
  state.activePlan.snack.claimedAt = 5;

  assert.strictEqual(
    DailyTodo.shouldShowFocusedPlan(
      state.activePlan
    ),
    false
  );
  assert.strictEqual(
    DailyTodo.shouldShowFocusedPlan(null),
    false
  );
}

function testResetActivePlanProgress() {
  let state = makePlanState({
    totalTasks: 7
  });
  const originalAssignment =
    JSON.parse(JSON.stringify(
      state.activePlan.activity
    ));
  state.activePlan.earnedStarPegCount = 2;
  state.activePlan.questionSession = {
    version: 1,
    verseId: state.activePlan.verseId,
    items: [{}, {}, {}]
  };

  const reset =
    DailyTodo.resetActivePlanProgress(
      state,
      {
        planId: state.activePlan.id,
        day: "2026-10-05"
      }
    );

  assert.strictEqual(reset.changed, true);
  assert.deepStrictEqual(
    reset.state.activePlan.activity,
    originalAssignment
  );
  assert.strictEqual(
    reset.state.stats.totalTasks,
    5
  );
  assert.strictEqual(
    reset.state.activePlan.earnedStarPegCount,
    0
  );
  assert.strictEqual(
    reset.state.activePlan.questionSession,
    null
  );
  assert.strictEqual(
    reset.state.activePlan.educationalCompletedAt,
    0
  );
  assert.deepStrictEqual(
    reset.state.activePlan.snack,
    {
      unlocked: false,
      claimed: false,
      claimedAt: 0
    }
  );

  reset.state.activePlan.requiredTaskIds
    .forEach((taskId) => {
      const task =
        reset.state.activePlan.tasks[taskId];
      assert.strictEqual(task.status, "open");
      assert.strictEqual(task.startedAt, 0);
      assert.strictEqual(task.pendingAt, 0);
      assert.strictEqual(task.completedAt, 0);
      assert.strictEqual(task.launchToken, "");
      assert.strictEqual(task.pendingData, null);
    });
}

function testResetCompletedPlanRollsBackToday() {
  const state = makePlanState({
    currentStreak: 4,
    bestStreak: 6,
    lastCompletedDay: "2026-10-05",
    totalTasks: 10
  });

  state.activePlan.tasks.activity = {
    status: "complete",
    startedAt: 1,
    pendingAt: 2,
    completedAt: 3,
    launchToken: "",
    pendingData: null
  };
  state.activePlan.educationalCompletedAt = 4;
  state.activePlan.earnedStarPegCount = 2;
  state.activePlan.snack = {
    unlocked: true,
    claimed: true,
    claimedAt: 5
  };

  const reset =
    DailyTodo.resetActivePlanProgress(
      state,
      {
        planId: state.activePlan.id,
        day: "2026-10-05"
      }
    );

  assert.strictEqual(reset.changed, true);
  assert.strictEqual(
    reset.state.stats.totalTasks,
    7
  );
  assert.strictEqual(
    reset.state.stats.currentStreak,
    3
  );
  assert.strictEqual(
    reset.state.stats.lastCompletedDay,
    "2026-10-04"
  );
  assert.strictEqual(
    reset.state.stats.bestStreak,
    6
  );

  const wrongDay =
    DailyTodo.resetActivePlanProgress(
      state,
      {
        planId: state.activePlan.id,
        day: "2026-10-06"
      }
    );

  assert.strictEqual(wrongDay.changed, false);
}

function testEarnedBadgesNeverDisappear() {
  const state = makePlanState({
    totalTasks: 10
  });

  const reset =
    DailyTodo.resetActivePlanProgress(
      state,
      {
        planId: state.activePlan.id,
        day: "2026-10-05"
      }
    );
  const badges =
    DailyTodo.getEarnedBadgeDefinitions(
      reset.state.stats
    );

  assert.strictEqual(
    reset.state.stats.totalTasks,
    8
  );
  assert.deepStrictEqual(
    reset.state.stats.earnedTaskBadges,
    [10]
  );
  assert.strictEqual(
    badges.tasks.some(
      (badge) => badge.threshold === 10
    ),
    true
  );

  const persistedStreak =
    DailyTodo.getEarnedBadgeDefinitions({
      bestStreak: 2,
      earnedStreakBadges: [3, 999]
    });

  assert.deepStrictEqual(
    persistedStreak.streak.map(
      (badge) => badge.threshold
    ),
    [3]
  );
}

function testVersion2PlanMigratesWithoutLosingWork() {
  const state = DailyTodo.normalizeState({
    version: 2,
    activePlan: {
      id: "legacy-plan",
      profileId: "profile-a",
      day: "2026-10-05",
      verseId: "verse_a",
      activity: {
        kind: "game",
        id: "game_a",
        mode: "medium"
      },
      earnedStarPegCount: 2,
      tasks: {
        flashcard: {
          status: "pending",
          startedAt: 100,
          pendingAt: 200,
          completedAt: 0,
          launchToken: "legacy-token",
          pendingData: {
            planId: "legacy-plan",
            taskId: "flashcard",
            source: "flashcard"
          }
        },
        questions: {
          status: "complete",
          completedAt: 150
        },
        activity: {
          status: "running",
          startedAt: 175,
          launchToken: "activity-token"
        }
      },
      educationalCompletedAt: 0,
      snack: {
        unlocked: false,
        claimed: false,
        claimedAt: 0
      },
      rolloverHold: {
        taskId: "flashcard",
        launchToken: "legacy-token",
        startedAt: 100
      }
    },
    stats: {
      totalTasks: 1
    }
  });

  assert.strictEqual(state.version, 3);
  assert.strictEqual(
    state.activePlan.kind,
    DailyTodo.PLAN_KINDS.CARE
  );
  assert.deepStrictEqual(
    state.activePlan.requiredTaskIds,
    ["review", "questions", "activity"]
  );
  assert.strictEqual(
    state.activePlan.reviewAssignment.kind,
    DailyTodo.REVIEW_KINDS.FLASHCARD
  );
  assert.strictEqual(
    state.activePlan.tasks.review.status,
    "pending"
  );
  assert.strictEqual(
    state.activePlan.tasks.review.launchToken,
    "legacy-token"
  );
  assert.strictEqual(
    state.activePlan.tasks.review.pendingData.taskId,
    "review"
  );
  assert.strictEqual(
    state.activePlan.tasks.flashcard,
    undefined
  );
  assert.strictEqual(
    state.activePlan.tasks.activity.status,
    "running"
  );
  assert.strictEqual(
    state.activePlan.earnedStarPegCount,
    2
  );
  assert.deepStrictEqual(
    state.activePlan.rolloverHold,
    {
      taskId: "review",
      launchToken: "legacy-token",
      startedAt: 100
    }
  );
}

function testTwoTaskPlanProgressAndExactOnceCompletion() {
  let state = DailyTodo.normalizeState({
    version: 3,
    activePlan: {
      kind: "new_pet",
      id: "new-pet-plan",
      profileId: "profile-a",
      day: "2026-10-05",
      verseId: "",
      requiredTaskIds: ["learn", "activity"],
      activity: {
        kind: "game",
        id: "game_a",
        mode: "easy"
      },
      tasks: {
        learn: { status: "open" },
        activity: { status: "open" }
      },
      snack: {
        unlocked: true,
        claimed: false
      }
    }
  });

  let summary = DailyTodo.getPlanProgress(
    state.activePlan
  );
  assert.strictEqual(summary.requiredCount, 2);
  assert.strictEqual(summary.completeCount, 0);
  assert.strictEqual(state.activePlan.snack, null);

  for (const taskId of ["learn", "activity"]) {
    const started = DailyTodo.beginTask(state, {
      planId: "new-pet-plan",
      taskId,
      now: new Date(2026, 9, 5, 10, 0, 0),
      random: () => 0
    });
    const pending = DailyTodo.setPendingCompletion(
      started.state,
      {
        planId: "new-pet-plan",
        taskId,
        launchToken: started.launchToken,
        now: new Date(2026, 9, 5, 10, 5, 0)
      }
    );
    const confirmed =
      DailyTodo.confirmPendingCompletion(
        pending.state,
        {
          planId: "new-pet-plan",
          taskId,
          now: new Date(2026, 9, 5, 10, 6, 0)
        }
      );
    state = confirmed.state;
  }

  summary = DailyTodo.getPlanProgress(
    state.activePlan
  );
  assert.strictEqual(summary.completeCount, 2);
  assert.strictEqual(summary.educationalComplete, true);
  assert.strictEqual(summary.feedingTime, false);
  assert.strictEqual(state.stats.totalTasks, 2);
  assert.strictEqual(state.stats.currentStreak, 1);

  const duplicate =
    DailyTodo.confirmPendingCompletion(state, {
      planId: "new-pet-plan",
      taskId: "activity",
      now: new Date(2026, 9, 5, 10, 7, 0)
    });
  assert.strictEqual(duplicate.changed, false);
  assert.strictEqual(duplicate.state.stats.totalTasks, 2);

  const snack = DailyTodo.markSnackClaimed(
    duplicate.state,
    {
      planId: "new-pet-plan",
      now: new Date(2026, 9, 5, 10, 8, 0)
    }
  );
  assert.strictEqual(snack.changed, false);
}

function testNewPetMissionReadinessRules() {
  const registries = makeSimpleRegistries();
  registries.playground.push({
    enabled: true,
    manifest: {
      id: "play_b",
      visibleInCarousel: true,
      modes: ["beginner", "advanced"]
    }
  });
  const verseList = [
    { id: "learned" },
    { id: "unlearned" }
  ];
  const learnedAt = new Date(
    2026, 9, 2, 12, 0, 0
  ).getTime();
  const baseVerse = {
    learnCompleted: true,
    unlockedForTest: true,
    learnedAt,
    games: {
      game_a: {
        easyCompleted: true,
        mediumCompleted: true,
        hardCompleted: true
      },
      game_b: {
        easyCompleted: true
      }
    },
    playground: {
      play_a: true,
      play_b: { completed: true }
    }
  };
  const progress = {
    verses: {
      learned: baseVerse
    }
  };
  const readiness = (overrides = {}) =>
    DailyTodo.getNewPetMissionReadiness({
      progress:
        overrides.progress || progress,
      verseList:
        overrides.verseList || verseList,
      gameRegistry: registries.games,
      playgroundRegistry:
        registries.playground,
      isPetUnlocked,
      tutorialActive:
        overrides.tutorialActive || false,
      now:
        overrides.now ||
        new Date(2026, 9, 5, 9, 0, 0)
    });

  assert.deepStrictEqual(
    DailyTodo.NEW_PET_MISSION_RULES,
    {
      minimumAgeDays: 3,
      normalAccomplishments: 5,
      relaxedAgeDays: 7,
      relaxedAccomplishments: 3
    }
  );
  assert.strictEqual(
    DailyTodo.NEW_PET_MISSION_AUTOMATIC_CREATION_ENABLED,
    true
  );
  assert.deepStrictEqual(
    readiness().accomplishments,
    [
      "game:easy",
      "game:medium",
      "game:hard",
      "playground:play_a",
      "playground:play_b"
    ]
  );
  assert.strictEqual(readiness().eligible, true);
  assert.strictEqual(readiness().ageDays, 3);

  const tooNew = readiness({
    now: new Date(2026, 9, 4, 9, 0, 0)
  });
  assert.strictEqual(tooNew.eligible, false);
  assert.strictEqual(tooNew.reason, "too_new");

  const fourAccomplishments = structuredClone(
    progress
  );
  fourAccomplishments.verses.learned
    .playground.play_b = false;
  assert.strictEqual(
    readiness({
      progress: fourAccomplishments
    }).reason,
    "more_accomplishments_needed"
  );

  const threeAccomplishments = structuredClone(
    progress
  );
  threeAccomplishments.verses.learned
    .playground = {};
  const relaxed = readiness({
    progress: threeAccomplishments,
    now: new Date(2026, 9, 9, 9, 0, 0)
  });
  assert.strictEqual(relaxed.ageDays, 7);
  assert.strictEqual(
    relaxed.requiredAccomplishments,
    3
  );
  assert.strictEqual(relaxed.eligible, true);

  const twoAccomplishments =
    structuredClone(
      threeAccomplishments
    );
  twoAccomplishments.verses.learned
    .games.game_a.hardCompleted = false;
  assert.strictEqual(
    readiness({
      progress: twoAccomplishments,
      now: new Date(2026, 9, 9, 9, 0, 0)
    }).reason,
    "more_accomplishments_needed"
  );

  const memorized = structuredClone(progress);
  memorized.verses.learned.games = {};
  memorized.verses.learned.playground = {};
  memorized.verses.learned.flashcards = {
    bestMemoryLevel: "memorized"
  };
  assert.strictEqual(
    readiness({ progress: memorized }).eligible,
    true
  );
  assert.strictEqual(
    readiness({
      progress: memorized,
      now: new Date(2026, 9, 4, 9, 0, 0)
    }).reason,
    "too_new"
  );

  assert.strictEqual(
    readiness({
      verseList: [{ id: "learned" }]
    }).reason,
    "no_unlearned_verses"
  );

  const firstPetPending = structuredClone(progress);
  firstPetPending.verses.learned
    .unlockedForTest = false;
  assert.strictEqual(
    readiness({ progress: firstPetPending }).reason,
    "first_pet_pending"
  );
  assert.strictEqual(
    readiness({ tutorialActive: true }).reason,
    "tutorial_active"
  );

  const activeMission = structuredClone(progress);
  activeMission.dailyZooTodo = {
    version: DailyTodo.STATE_VERSION,
    activePlan: {
      kind: "new_pet",
      id: "existing-mission",
      profileId: "profile-a",
      day: "2026-10-05",
      verseId: "",
      requiredTaskIds: ["learn", "activity"],
      activity: {
        kind: "game",
        id: "game_a",
        mode: "easy"
      },
      tasks: {
        learn: { status: "open" },
        activity: { status: "open" }
      }
    }
  };
  assert.strictEqual(
    readiness({ progress: activeMission }).reason,
    "mission_active"
  );
}

function testNewPetMissionPlanSelectionAndUi() {
  const registries = makeSimpleRegistries();
  const plan = DailyTodo.createNewPetMissionPlan({
    profileId: "profile-a",
    day: "2026-10-05",
    gameRegistry: registries.games,
    recentAssignments: [
      {
        day: "2026-10-04",
        kind: "game",
        id: "game_a"
      }
    ],
    now: new Date(2026, 9, 5, 8, 0, 0),
    random: () => 0,
    idFactory: () => "new-pet-mission"
  });

  assert.ok(plan);
  assert.strictEqual(
    plan.kind,
    DailyTodo.PLAN_KINDS.NEW_PET
  );
  assert.strictEqual(plan.verseId, "");
  assert.deepStrictEqual(
    plan.requiredTaskIds,
    ["learn", "activity", "package"]
  );
  assert.strictEqual(plan.tasks.package.status, "open");
  assert.strictEqual(plan.reviewAssignment, null);
  assert.strictEqual(plan.questionSession, null);
  assert.strictEqual(plan.snack, null);
  assert.strictEqual(plan.activity.kind, "game");
  assert.strictEqual(plan.activity.id, "game_b");
  assert.strictEqual(plan.activity.mode, "easy");

  let state = DailyTodo.normalizeState({
    activePlan: plan
  });
  const selected =
    DailyTodo.selectNewPetMissionVerse(
      state,
      {
        planId: plan.id,
        verseId: "verse_new"
      }
    );
  assert.strictEqual(selected.changed, true);
  assert.strictEqual(
    selected.state.activePlan.verseId,
    "verse_new"
  );

  const changedAgain =
    DailyTodo.selectNewPetMissionVerse(
      selected.state,
      {
        planId: plan.id,
        verseId: "different_verse"
      }
    );
  assert.strictEqual(changedAgain.changed, false);
  assert.strictEqual(
    changedAgain.state.activePlan.verseId,
    "verse_new"
  );

  const html = DailyTodoUI.renderPreview({
    mode: "actual",
    plan: selected.state.activePlan,
    engine: DailyTodo,
    verseRef: "Romans 8:28"
  });
  assert.match(html, /Unlock a New BibloPet!/);
  assert.match(html, /Continue Learning/);
  assert.match(html, /Play a Game/);
  assert.match(html, /You&#39;ve Got a Package!/);
  assert.match(html, /verse_images\/biblopet_box\.png/);
  assert.match(
    html,
    /data-daily-todo-preview-task="activity"[\s\S]*?disabled/
  );
  const packageIndex = html.indexOf('data-daily-todo-preview-task="package"');
  assert.ok(packageIndex > 0);
  assert.match(html.slice(packageIndex, html.indexOf('</button>', packageIndex)), /disabled/);
  assert.match(html.slice(packageIndex - 75, packageIndex), /is-faded/);
  assert.doesNotMatch(html, /Feed me a snack/);

  const progress = {
    verses: {
      verse_a: makeVerseProgress()
    }
  };
  const ordinary = DailyTodo.getOrCreatePlan({
    progress,
    profileId: "profile-a",
    verseList: [{ id: "verse_a" }],
    gameRegistry: registries.games,
    playgroundRegistry: registries.playground,
    isPetUnlocked,
    getPetStatus,
    now: new Date(2026, 9, 5, 8, 0, 0),
    random: () => 0,
    idFactory: () => "ordinary-care-plan"
  });
  assert.strictEqual(
    ordinary.plan.kind,
    DailyTodo.PLAN_KINDS.CARE
  );
}

function testNewPetMissionMidnightAndLearnConfirmation() {
  const registries = makeSimpleRegistries();
  const plan = DailyTodo.createNewPetMissionPlan({
    profileId: "profile-a",
    day: "2026-10-05",
    gameRegistry: registries.games,
    random: () => 0,
    idFactory: () => "overnight-mission"
  });
  let state = DailyTodo.normalizeState({
    activePlan: plan
  });

  const unselectedRollover =
    DailyTodo.expireOldPlanIfNeeded(
      state,
      "2026-10-06"
    );
  assert.strictEqual(
    unselectedRollover.expired,
    true
  );

  state = DailyTodo.selectNewPetMissionVerse(
    state,
    {
      planId: plan.id,
      verseId: "verse_new"
    }
  ).state;
  const selectedRollover =
    DailyTodo.expireOldPlanIfNeeded(
      state,
      "2026-10-06"
    );
  assert.strictEqual(
    selectedRollover.preserved,
    true
  );
  assert.strictEqual(
    selectedRollover.state.activePlan.verseId,
    "verse_new"
  );

  const started = DailyTodo.beginTask(
    selectedRollover.state,
    {
      planId: plan.id,
      taskId: "learn",
      preserveAcrossDay: true,
      now: new Date(2026, 9, 6, 8, 0, 0),
      random: () => 0
    }
  );
  const pending = DailyTodo.setPendingCompletion(
    started.state,
    {
      planId: plan.id,
      taskId: "learn",
      launchToken: started.launchToken,
      pendingData: {
        source: "new_pet_learn",
        thankYouKey: "learn"
      },
      now: new Date(2026, 9, 6, 8, 5, 0)
    }
  );
  assert.strictEqual(
    pending.state.activePlan.tasks.learn.status,
    "pending"
  );
  assert.strictEqual(
    pending.state.activePlan.tasks.activity.status,
    "open"
  );

  const confirmed =
    DailyTodo.confirmPendingCompletion(
      pending.state,
      {
        planId: plan.id,
        taskId: "learn",
        now: new Date(2026, 9, 6, 8, 6, 0)
      }
    );
  assert.strictEqual(confirmed.taskCompleted, true);
  assert.strictEqual(
    confirmed.state.activePlan.tasks.learn.status,
    "complete"
  );
  assert.strictEqual(
    confirmed.state.activePlan.tasks.activity.status,
    "open"
  );
  assert.deepStrictEqual(
    DailyTodo.getPlanProgress(
      confirmed.state.activePlan
    ),
    {
      kind: "new_pet",
      requiredTaskIds: ["learn", "activity", "package"],
      requiredCount: 3,
      completeCount: 1,
      taskComplete: {
        learn: true,
        activity: false,
        package: false
      },
      educationalComplete: false,
      feedingTime: false,
      snackClaimed: false
    }
  );

  const html = DailyTodoUI.renderPreview({
    mode: "actual",
    plan: confirmed.state.activePlan,
    engine: DailyTodo,
    verseRef: "Romans 8:28"
  });
  assert.match(
    html,
    /data-daily-todo-preview-task="activity"/
  );
  const activityMarker =
    'data-daily-todo-preview-task="activity"';
  const activityMarkerIndex =
    html.indexOf(activityMarker);
  const activityButtonStart =
    html.lastIndexOf(
      "<button",
      activityMarkerIndex
    );
  const activityButtonEnd =
    html.indexOf(
      "</button>",
      activityMarkerIndex
    );
  const activityButtonHtml = html.slice(
    activityButtonStart,
    activityButtonEnd + 9
  );
  assert.doesNotMatch(
    activityButtonHtml,
    /disabled/
  );
}

// A completed game earns the pet, but does not finish the Daily mission.
// The saved package survives a reload and rollover, and opens only once.
function testNewPetPackageSequenceAndPersistence() {
  const registries = makeSimpleRegistries();
  const plan = DailyTodo.createNewPetMissionPlan({
    profileId: "profile-a",
    day: "2026-10-05",
    gameRegistry: registries.games,
    idFactory: () => "package-mission",
    random: () => 0
  });
  let state = DailyTodo.normalizeState({ activePlan: plan });
  state = DailyTodo.selectNewPetMissionVerse(state, {
    planId: plan.id, verseId: "verse_new"
  }).state;
  const now = new Date(2026, 9, 5, 8);
  const open = (taskId, time) => {
    const started = DailyTodo.beginTask(state, {
      planId: plan.id, taskId, now: time, random: () => 0.314159
    });
    assert.ok(started.launchToken);
    const pending = DailyTodo.setPendingCompletion(started.state, {
      planId: plan.id, taskId, launchToken: started.launchToken,
      now: new Date(time.getTime() + 1000)
    });
    assert.strictEqual(pending.changed, true);
    const result = DailyTodo.confirmPendingCompletion(pending.state, {
      planId: plan.id, taskId, now: new Date(time.getTime() + 2000)
    });
    assert.strictEqual(result.taskCompleted, true);
    state = result.state;
    return result;
  };
  assert.strictEqual(DailyTodo.beginTask(state, {
    planId: plan.id, taskId: "activity", now
  }).changed, false);
  assert.strictEqual(DailyTodo.beginTask(state, {
    planId: plan.id, taskId: "package", now
  }).changed, false);
  assert.strictEqual(DailyTodo.openNewPetPackage(state, {
    planId: plan.id, verseId: "verse_new", now
  }).changed, false);
  open("learn", now);
  assert.strictEqual(DailyTodo.openNewPetPackage(state, {
    planId: plan.id, verseId: "verse_new", now
  }).changed, false);
  const completedGame = open("activity", new Date(2026, 9, 5, 9));
  assert.strictEqual(completedGame.educationalCompleted, false);
  assert.strictEqual(state.activePlan.educationalCompletedAt, 0);
  assert.strictEqual(state.activePlan.tasks.package.status, "open");
  assert.strictEqual(state.stats.totalTasks, 2);
  assert.strictEqual(state.stats.lastCompletedDay, "");

  const waiting = DailyTodo.getPlanProgress(state.activePlan);
  assert.strictEqual(waiting.requiredCount, 3);
  assert.strictEqual(waiting.completeCount, 2);
  assert.strictEqual(waiting.educationalComplete, false);
  const html = DailyTodoUI.renderPreview({
    mode: "actual", plan: state.activePlan, engine: DailyTodo
  });
  const marker = 'data-daily-todo-preview-task="package"';
  const at = html.indexOf(marker);
  assert.ok(at > 0);
  assert.doesNotMatch(html.slice(at, html.indexOf('</button>', at)), /disabled/);
  assert.doesNotMatch(html.slice(at - 75, at), /is-faded/);
  assert.strictEqual(DailyTodo.shouldShowFocusedPlan(state.activePlan), true);

  // Simulate app restart with persisted JSON, followed by midnight.
  state = DailyTodo.normalizeState(JSON.parse(JSON.stringify(state)));
  const rollover = DailyTodo.expireOldPlanIfNeeded(state, "2026-10-06");
  assert.strictEqual(rollover.preserved, true);
  state = rollover.state;
  assert.strictEqual(DailyTodo.openNewPetPackage(state, {
    planId: plan.id, verseId: "not_the_same_verse",
    now: new Date(2026, 9, 6, 8)
  }).changed, false);
  assert.strictEqual(DailyTodo.setPendingCompletion(state, {
    planId: plan.id, taskId: "package"
  }).changed, false);
  const opened = DailyTodo.openNewPetPackage(state, {
    planId: plan.id, verseId: "verse_new", now: new Date(2026, 9, 6, 8)
  });
  assert.strictEqual(opened.changed, true);
  assert.strictEqual(opened.educationalCompleted, true);
  state = opened.state;
  assert.strictEqual(state.activePlan.tasks.package.status, "complete");
  assert.ok(state.activePlan.educationalCompletedAt > 0);
  assert.strictEqual(state.stats.totalTasks, 3);
  assert.strictEqual(state.stats.lastCompletedDay, "2026-10-06");
  assert.strictEqual(state.stats.currentStreak, 1);
  assert.strictEqual(state.activePlan.day, "2026-10-05");
  assert.strictEqual(DailyTodo.getPlanProgress(state.activePlan).educationalComplete, true);
  const today = DailyTodo.getOrCreatePlan({
    progress: { dailyZooTodo: JSON.parse(JSON.stringify(state)) },
    profileId: "profile-a", now: new Date(2026, 9, 6, 12)
  });
  assert.strictEqual(today.created, false);
  assert.strictEqual(today.plan.id, plan.id);
  assert.strictEqual(today.plan.educationalCompletedAt, state.activePlan.educationalCompletedAt);
  assert.strictEqual(DailyTodo.expireOldPlanIfNeeded(state, "2026-10-07").expired, true);
  assert.strictEqual(DailyTodo.expireOldPlanIfNeeded(state, "2026-10-06", { force: true }).expired, true);
  assert.strictEqual(DailyTodo.getStatsForDay(state, "2026-10-07").currentStreak, 1);
  assert.strictEqual(DailyTodo.getStatsForDay(state, "2026-10-08").currentStreak, 0);
  assert.strictEqual(DailyTodo.shouldShowFocusedPlan(state.activePlan), false);
  assert.match(DailyTodoUI.renderPreview({
    mode: "actual", plan: state.activePlan, engine: DailyTodo
  }), /Mission Complete!/);
  const again = DailyTodo.openNewPetPackage(state, {
    planId: plan.id, verseId: "verse_new", now: new Date(2026, 9, 6, 9)
  });
  assert.strictEqual(again.changed, false);
  assert.strictEqual(again.state.stats.totalTasks, 3);
}

function testAppPackageClickAndPreviewIsolation() {
  const app = fs.readFileSync(path.join(rootDir, "app.js"), "utf8");
  const start = app.indexOf("function openDailyNewPetPackage(");
  const end = app.indexOf("function completeDailyNewPetLearn()", start);
  assert.ok(start > 0 && end > start);
  const functions = app.slice(start, end);
  const engine = DailyTodo;
  const plan = engine.createNewPetMissionPlan({
    profileId: "profile-a", day: "2026-10-05",
    gameRegistry: makeSimpleRegistries().games,
    idFactory: () => "app-package", random: () => 0
  });
  let real = engine.normalizeState({ activePlan: plan });
  real = engine.selectNewPetMissionVerse(real, {
    planId: plan.id, verseId: "verse_new"
  }).state;
  real.activePlan.tasks.learn.status = "complete";
  real.activePlan.tasks.activity.status = "complete";
  const test = engine.normalizeState({ activePlan: {
    ...real.activePlan, id: "preview-package"
  }});
  const state = { pendingPetUnlockVerseId: null, dailyNewPetUnlockContext: null };
  const nav = [];
  let unlocked = true;
  let realSaves = 0;
  let previewSaves = 0;
  const loadRuntime = (scope) => ({
    engine,
    state: scope === "new_pet_test" ? test : real,
    previewScope: scope
  });
  const api = new Function(
    "State", "loadDailyNewPetMissionRuntime", "getProfileApi",
    "isBibloPetUnlocked", "getVerseProgress", "go", "Screen",
    "saveDailyNewPetMissionRuntime", functions +
    "\nreturn { openDailyNewPetPackage, completeDailyNewPetPackage };"
  )(
    state, loadRuntime,
    () => ({ getActiveProfileId: () => "profile-a" }),
    () => unlocked, () => ({ learnCompleted: true }),
    (screen) => nav.push(screen), { PET_UNLOCK: "pet_unlock" },
    (runtime, next) => {
      if (runtime.previewScope === "new_pet_test") {
        previewSaves++;
        test.activePlan = next.activePlan;
      } else {
        realSaves++;
        real = next;
      }
      return true;
    }
  );

  assert.strictEqual(api.openDailyNewPetPackage(plan), true);
  assert.deepStrictEqual(nav, ["pet_unlock"]);
  assert.strictEqual(real.activePlan.tasks.package.status, "open");
  // Navigating to the box alone must not complete the mission.
  assert.strictEqual(realSaves, 0);
  assert.strictEqual(api.completeDailyNewPetPackage(), true);
  assert.strictEqual(real.activePlan.tasks.package.status, "complete");
  assert.strictEqual(realSaves, 1);
  assert.strictEqual(api.completeDailyNewPetPackage(), false);
  assert.strictEqual(realSaves, 1);
  assert.strictEqual(api.openDailyNewPetPackage(plan), false);

  unlocked = false;
  assert.strictEqual(api.openDailyNewPetPackage(test.activePlan), false);
  assert.strictEqual(
    api.openDailyNewPetPackage(test.activePlan, "new_pet_test"),
    true
  );
  assert.strictEqual(api.completeDailyNewPetPackage(), true);
  assert.strictEqual(previewSaves, 1);
  assert.strictEqual(realSaves, 1);
}

function testPackageIntegrationGuards() {
  const app = fs.readFileSync(path.join(rootDir, "app.js"), "utf8");
  const ui = fs.readFileSync(path.join(rootDir, "daily_zoo_todo_ui.js"), "utf8");
  const worker = fs.readFileSync(path.join(rootDir, "service-worker.js"), "utf8");
  assert.match(app, /function openDailyNewPetPackage\(/);
  assert.match(app, /function completeDailyNewPetPackage\(/);
  assert.match(app, /Back to Mission/);
  assert.match(app, /setDailyTodoPreviewMode\(missionScope\)/);
  assert.match(app, /isDailyMissionUnlock && !completeDailyNewPetPackage\(\)/);
  assert.doesNotMatch(app, /"biblozoo:daily-task-confirmed"/);
  assert.match(ui, /function unlockNewPetPackageRow\(/);
  assert.match(ui, /verse_images\/biblopet_box\.png/);
  assert.match(worker, /const CACHE_VERSION = "2026_[^"\r\n]+";/);
}

function testPerVerseHistoryAdvancesOnConfirmationOnly() {
  let state = DailyTodo.createDefaultState();
  state.activePlan = {
    kind: "care",
    id: "history-plan",
    profileId: "profile-a",
    day: "2026-10-05",
    verseId: "verse_a",
    requiredTaskIds: [
      "review",
      "questions",
      "activity"
    ],
    reviewAssignment: {
      kind: "read",
      activityId: "balloons"
    },
    activity: {
      kind: "game",
      id: "game_a",
      mode: "easy"
    },
    tasks: {
      review: { status: "open" },
      questions: { status: "open" },
      activity: { status: "open" }
    },
    educationalCompletedAt: 0,
    snack: {
      unlocked: false,
      claimed: false,
      claimedAt: 0
    }
  };

  const launched = DailyTodo.beginTask(state, {
    planId: "history-plan",
    taskId: "questions",
    now: new Date(2026, 9, 5, 9, 0, 0),
    random: () => 0
  });
  state = launched.state;
  assert.deepStrictEqual(state.byVerse, {});

  const questionPending =
    DailyTodo.setPendingCompletion(state, {
      planId: "history-plan",
      taskId: "questions",
      launchToken: launched.launchToken,
      pendingData: {
        generatedQuestionTypes: [
          "missing_word",
          "application"
        ]
      },
      now: new Date(2026, 9, 5, 9, 5, 0)
    });
  assert.deepStrictEqual(
    questionPending.state.byVerse,
    {}
  );

  const questionConfirmed =
    DailyTodo.confirmPendingCompletion(
      questionPending.state,
      {
        planId: "history-plan",
        taskId: "questions",
        now: new Date(2026, 9, 5, 9, 6, 0)
      }
    );
  state = questionConfirmed.state;
  assert.strictEqual(
    state.byVerse.verse_a.questionsCompleted,
    1
  );
  assert.deepStrictEqual(
    state.byVerse.verse_a
      .recentGeneratedQuestionTypes,
    ["missing_word", "application"]
  );

  const readStarted = DailyTodo.beginTask(state, {
    planId: "history-plan",
    taskId: "review",
    now: new Date(2026, 9, 5, 9, 10, 0),
    random: () => 0
  });
  const readPending = DailyTodo.setPendingCompletion(
    readStarted.state,
    {
      planId: "history-plan",
      taskId: "review",
      launchToken: readStarted.launchToken,
      now: new Date(2026, 9, 5, 9, 15, 0)
    }
  );
  const readConfirmed =
    DailyTodo.confirmPendingCompletion(
      readPending.state,
      {
        planId: "history-plan",
        taskId: "review",
        now: new Date(2026, 9, 5, 9, 16, 0)
      }
    );
  state = readConfirmed.state;
  assert.strictEqual(
    state.byVerse.verse_a.readActivities
      .balloons.completedCount,
    1
  );
  assert.strictEqual(
    state.byVerse.verse_a.readActivities
      .balloons.lastCompletedAt,
    new Date(2026, 9, 5, 9, 16, 0)
      .getTime()
  );

  const activityStarted = DailyTodo.beginTask(
    state,
    {
      planId: "history-plan",
      taskId: "activity",
      now: new Date(2026, 9, 5, 9, 20, 0),
      random: () => 0
    }
  );
  const activityPending =
    DailyTodo.setPendingCompletion(
      activityStarted.state,
      {
        planId: "history-plan",
        taskId: "activity",
        launchToken:
          activityStarted.launchToken,
        now: new Date(2026, 9, 5, 9, 25, 0)
      }
    );
  const activityConfirmed =
    DailyTodo.confirmPendingCompletion(
      activityPending.state,
      {
        planId: "history-plan",
        taskId: "activity",
        now: new Date(2026, 9, 5, 9, 26, 0)
      }
    );
  state = activityConfirmed.state;
  assert.strictEqual(
    state.byVerse.verse_a.completedDailyTodos,
    1
  );

  const duplicate =
    DailyTodo.confirmPendingCompletion(state, {
      planId: "history-plan",
      taskId: "activity",
      now: new Date(2026, 9, 5, 9, 27, 0)
    });
  assert.strictEqual(
    duplicate.state.byVerse.verse_a
      .completedDailyTodos,
    1
  );
  assert.strictEqual(
    duplicate.state.byVerse.verse_a
      .questionsCompleted,
    1
  );
}

function testReadActivityAssignmentRotation() {
  const activities = [
    { id: "typewriter", enabled: true },
    { id: "balloons", enabled: true },
    { id: "fish", enabled: false },
    { id: "not_real", enabled: true }
  ];
  const history = {
    readActivities: {
      typewriter: {
        completedCount: 2,
        lastCompletedAt: 300
      },
      balloons: {
        completedCount: 0,
        lastCompletedAt: 0
      }
    }
  };

  assert.deepStrictEqual(
    DailyTodo.chooseReadActivityAssignment({
      activities,
      verseHistory: history,
      random: () => 0
    }),
    {
      kind: "read",
      activityId: "balloons"
    }
  );

  history.readActivities.balloons = {
    completedCount: 1,
    lastCompletedAt: 100
  };

  assert.deepStrictEqual(
    DailyTodo.chooseReadActivityAssignment({
      activities,
      verseHistory: history,
      random: () => 0
    }),
    {
      kind: "read",
      activityId: "balloons"
    }
  );

  const normalized = DailyTodo.normalizeState({
    activePlan: {
      kind: "care",
      id: "saved-read-plan",
      profileId: "profile-a",
      day: "2026-10-05",
      verseId: "verse_a",
      requiredTaskIds: [
        "review",
        "questions",
        "activity"
      ],
      reviewAssignment: {
        kind: "read",
        activityId: "typewriter"
      },
      activity: {
        kind: "game",
        id: "game_a",
        mode: "easy"
      },
      tasks: {
        review: { status: "open" },
        questions: { status: "open" },
        activity: { status: "open" }
      }
    }
  });

  assert.deepStrictEqual(
    normalized.activePlan.reviewAssignment,
    {
      kind: "read",
      activityId: "typewriter"
    }
  );
}

function testReadReadFlashcardCadence() {
  const activities = [
    {
      id: "typewriter",
      enabled: true,
      eligible: true
    },
    {
      id: "chunk_sequence",
      enabled: true,
      eligible: true
    }
  ];

  [
    [0, "read"],
    [1, "read"],
    [2, "flashcard"],
    [3, "read"],
    [4, "read"],
    [5, "flashcard"]
  ].forEach(([completedDailyTodos, kind]) => {
    const assignment =
      DailyTodo.chooseReviewAssignment({
        verseHistory: {
          completedDailyTodos
        },
        activities,
        random: () => 0
      });

    assert.strictEqual(
      assignment.kind,
      kind
    );
  });

  assert.deepStrictEqual(
    DailyTodo.chooseReviewAssignment({
      verseHistory: {
        completedDailyTodos: 0
      },
      activities: [],
      random: () => 0
    }),
    {
      kind: "flashcard",
      activityId: ""
    }
  );

  const registries = makeSimpleRegistries();
  const progress = {
    verses: {
      verse_a: makeVerseProgress()
    },
    dailyZooTodo: {
      byVerse: {
        verse_a: {
          completedDailyTodos: 1
        }
      }
    }
  };
  const created = DailyTodo.getOrCreatePlan({
    progress,
    profileId: "profile-a",
    verseList: [{ id: "verse_a" }],
    gameRegistry: registries.games,
    playgroundRegistry:
      registries.playground,
    isPetUnlocked,
    getPetStatus,
    getReadActivitiesForVerse:
      () => activities,
    now: new Date(2026, 9, 5, 12),
    random: () => 0,
    idFactory: () => "cadence-plan"
  });

  assert.deepStrictEqual(
    created.plan.reviewAssignment,
    {
      kind: "read",
      activityId: "typewriter"
    }
  );

  const reloaded =
    DailyTodo.getOrCreatePlan({
      progress,
      profileId: "profile-a",
      verseList: [{ id: "verse_a" }],
      gameRegistry: registries.games,
      playgroundRegistry:
        registries.playground,
      isPetUnlocked,
      getPetStatus,
      getReadActivitiesForVerse:
        () => [
          {
            id: "balloons",
            enabled: true,
            eligible: true
          }
        ],
      now: new Date(2026, 9, 5, 13),
      random: () => 0.99
    });

  assert.strictEqual(reloaded.created, false);
  assert.deepStrictEqual(
    reloaded.plan.reviewAssignment,
    created.plan.reviewAssignment
  );
}

function testDefensiveNormalization() {
  const state = DailyTodo.normalizeState({
    version: 999,
    activePlan: { broken: true },
    stats: {
      currentStreak: -10,
      bestStreak: "not-a-number",
      totalTasks: -3,
      recentAssignments: [null, { day: "bad", id: "x" }]
    },
    byVerse: {
      verse_a: {
        completedDailyTodos: -2,
        questionsCompleted: "3.9",
        recentGeneratedQuestionTypes: [
          "one",
          "two",
          "three",
          "four",
          "five",
          "six",
          "seven"
        ],
        readActivities: {
          balloons: {
            completedCount: -1,
            lastCompletedAt: "bad"
          }
        }
      }
    }
  });

  assert.strictEqual(state.version, DailyTodo.STATE_VERSION);
  assert.strictEqual(state.activePlan, null);
  assert.strictEqual(state.stats.currentStreak, 0);
  assert.strictEqual(state.stats.bestStreak, 0);
  assert.strictEqual(state.stats.totalTasks, 0);
  assert.deepStrictEqual(state.stats.recentAssignments, []);
  assert.strictEqual(
    state.byVerse.verse_a.completedDailyTodos,
    0
  );
  assert.strictEqual(
    state.byVerse.verse_a.questionsCompleted,
    3
  );
  assert.deepStrictEqual(
    state.byVerse.verse_a
      .recentGeneratedQuestionTypes,
    ["two", "three", "four", "five", "six", "seven"]
  );
  assert.deepStrictEqual(
    state.byVerse.verse_a.readActivities
      .balloons,
    {
      completedCount: 0,
      lastCompletedAt: 0
    }
  );
}

// Patch 13: exercise the actual Daily To-Do wrapper callbacks without a browser.
function makeDailyAudioShellHarness(params) {
  const events = [];
  const original = {
    renderTitleScreen(options) {
      events.push("title-rendered");
      this.titleOptions = options;
    },
    renderModeSelect() {
      events.push("normal-mode-rendered");
    },
    renderCompleteScreen() {
      events.push("normal-complete-rendered");
    }
  };
  const root = {
    VerseGameShell: original,
    VerseGameBridge: {
      getLaunchParams: () => params,
      returnToDailyTodo(data) {
        events.push(`returned:${data.status}`);
        return true;
      }
    },
    BibloZooAudioDiagnostics: {
      record(type) { events.push(type); }
    }
  };
  const relativePath = "verse_games/shared/daily-todo-shell.js";
  const sandbox = { window: root };
  vm.createContext(sandbox);
  vm.runInContext(
    fs.readFileSync(path.join(rootDir, relativePath), "utf8"),
    sandbox,
    { filename: relativePath }
  );
  return { root, events };
}

function makeAssignedDailyAudioParams(overrides = {}) {
  return {
    todoSource: "daily_todo",
    dailyProfileId: "profile-a",
    dailyPlanId: "plan-a",
    dailyPlanDay: "2026-10-16",
    dailyTaskId: "activity",
    dailyLaunchToken: "token-a",
    dailyVerseId: "verse_a",
    dailyActivityKind: "game",
    dailyActivityId: "bible_bugs",
    dailyActivityMode: "medium",
    dailyReturnContext: "daily_tasks_clipboard",
    ...overrides
  };
}

function testDailyAudioAutoModePreservesStart() {
  const { root, events } = makeDailyAudioShellHarness(
    makeAssignedDailyAudioParams()
  );
  const app = { innerHTML: "" };
  let startCount = 0;
  const titleOptions = { app, onStart: () => { startCount += 1; } };

  root.VerseGameShell.renderTitleScreen(titleOptions);
  assert.strictEqual(startCount, 0, "Daily launch must not click Start automatically");
  assert.deepStrictEqual(events, ["title-rendered"]);
  assert.strictEqual(root.VerseGameShell.titleOptions.onStart, titleOptions.onStart);

  // The real shell must still wire its Start button to the supplied handler.
  const gameShellSource = fs.readFileSync(
    path.join(rootDir, "verse_games/shared/game-shell.js"), "utf8"
  );
  assert.match(gameShellSource, /startBtn\.onclick\s*=\s*onStart/);

  titleOptions.onStart();
  assert.strictEqual(startCount, 1);
  const selected = [];
  root.VerseGameShell.renderModeSelect({
    app,
    onSelect: mode => selected.push(mode)
  });
  assert.deepStrictEqual(selected, ["medium"]);
  assert.match(app.innerHTML, /Starting Daily To-Do/);
  assert.ok(events.includes("daily-mode-auto-selected"));
  assert.ok(!events.includes("normal-mode-rendered"));
}

function testDailyAudioInvalidModeAndNormalLaunchKeepButtons() {
  for (const params of [
    makeAssignedDailyAudioParams({ dailyActivityMode: "unknown" }),
    makeAssignedDailyAudioParams({ todoSource: "ordinary_launch" })
  ]) {
    const { root, events } = makeDailyAudioShellHarness(params);
    const selected = [];
    root.VerseGameShell.renderModeSelect({
      app: { innerHTML: "" },
      onSelect: mode => selected.push(mode)
    });
    assert.deepStrictEqual(selected, []);
    assert.ok(events.includes("normal-mode-rendered"));
    assert.ok(!events.includes("daily-mode-auto-selected"));
  }
}

function testDailyAudioPlaygroundModeAlias() {
  const { root } = makeDailyAudioShellHarness(makeAssignedDailyAudioParams({
    dailyActivityKind: "playground",
    dailyActivityId: "verse_typer",
    dailyActivityMode: "beginner"
  }));
  const selected = [];
  root.VerseGameShell.renderModeSelect({
    app: { innerHTML: "" },
    modes: [{ id: "easy" }, { id: "hard" }],
    onSelect: mode => selected.push(mode)
  });
  assert.deepStrictEqual(selected, ["easy"]);
}

function testDailyAudioCompletionRoutingUnchanged() {
  const { root, events } = makeDailyAudioShellHarness(
    makeAssignedDailyAudioParams()
  );
  const completion = {
    ok: true,
    verseId: "verse_a",
    gameId: "bible_bugs",
    mode: "medium"
  };
  root.VerseGameShell.renderCompleteScreen({ completion });
  assert.ok(events.includes("returned:success"));
  assert.ok(!events.includes("normal-complete-rendered"));

  root.VerseGameShell.renderCompleteScreen({
    completion: { ...completion, mode: "hard" }
  });
  assert.ok(events.includes("normal-complete-rendered"));
}

function makeAudioDiagnosticsHarness(enabled) {
  const store = new Map();
  class TestAudioContext {
    constructor() { this.state = "suspended"; this.listeners = []; }
    addEventListener(type, handler) {
      if (type === "statechange") this.listeners.push(handler);
    }
    resume() {
      return Promise.resolve().then(() => {
        this.state = "running";
        for (const handler of this.listeners) handler();
      });
    }
    decodeAudioData() {
      return Promise.reject(Object.assign(new Error("bad audio"), {
        name: "EncodingError"
      }));
    }
  }
  class TestMediaElement {
    constructor() { this.src = "https://example.test/sound.mp3"; }
    play() {
      return Promise.reject(Object.assign(new Error("blocked"), {
        name: "NotAllowedError"
      }));
    }
  }
  const nativeCtor = TestAudioContext;
  const nativePlay = TestMediaElement.prototype.play;
  const root = {
    AudioContext: TestAudioContext,
    HTMLMediaElement: TestMediaElement,
    localStorage: { getItem: () => enabled ? "1" : null },
    sessionStorage: {
      getItem: key => store.get(key) || null,
      setItem: (key, value) => store.set(key, value),
      removeItem: key => store.delete(key)
    },
    location: {
      href: "https://example.test/verse_games/bible_bugs/index.html",
      pathname: "/verse_games/bible_bugs/index.html",
      protocol: "https:"
    },
    console: { debug() { } },
    fetch: () => Promise.resolve({ ok: false, status: 404 }),
    URL
  };
  const source = fs.readFileSync(
    path.join(rootDir, "verse_games/shared/audio-diagnostics.js"), "utf8"
  );
  const sandbox = { window: root, URL };
  vm.createContext(sandbox);
  vm.runInContext(source, sandbox, {
    filename: "verse_games/shared/audio-diagnostics.js"
  });
  return { root, store, nativeCtor, nativePlay };
}

function testDailyAudioDiagnosticsDisabledByDefault() {
  const { root, nativeCtor, nativePlay } = makeAudioDiagnosticsHarness(false);
  assert.strictEqual(root.BibloZooAudioDiagnostics, undefined);
  assert.strictEqual(root.AudioContext, nativeCtor);
  assert.strictEqual(root.HTMLMediaElement.prototype.play, nativePlay);
}

async function testDailyAudioDiagnosticsFailureSignals() {
  const { root, store } = makeAudioDiagnosticsHarness(true);
  const api = root.BibloZooAudioDiagnostics;
  assert.ok(api, "An opt-in diagnostic API should be available");

  const ctx = new root.AudioContext();
  await ctx.resume();
  const media = new root.HTMLMediaElement();
  await assert.rejects(media.play(), { name: "NotAllowedError" });
  const response = await root.fetch("https://example.test/missing.mp3");
  assert.strictEqual(response.status, 404, "Diagnostic must preserve fetch result");
  await assert.rejects(ctx.decodeAudioData(new ArrayBuffer(5)), {
    name: "EncodingError"
  });
  await Promise.resolve();

  const types = api.getEvents().map(entry => entry.type);
  for (const type of [
    "diagnostics-enabled", "context-created", "context-resume-attempt",
    "context-state", "context-resume-settled", "media-play-rejected",
    "sound-fetch-failed", "sound-decode-failed"
  ]) assert.ok(types.includes(type), `Missing diagnostic: ${type}`);
  assert.strictEqual(ctx.state, "running");
  assert.ok(store.has("biblozooAudioDiagnosticsLog"));
  api.clear();
  // Clearing storage deliberately records a new in-memory audit marker.
  // Check that old events are gone instead of expecting zero events.
  assert.deepStrictEqual(Array.from(api.getEvents(), entry => entry.type),
    ["diagnostics-cleared"]);
  assert.deepStrictEqual(JSON.parse(store.get("biblozooAudioDiagnosticsLog"))
    .map(entry => entry.type), ["diagnostics-cleared"]);
}

function makeDailyAudioParentHarness() {
  const params = makeAssignedDailyAudioParams();
  const activity = {
    kind: params.dailyActivityKind,
    id: params.dailyActivityId,
    mode: params.dailyActivityMode
  };
  const plan = {
    kind: "care",
    profileId: params.dailyProfileId,
    id: params.dailyPlanId,
    day: params.dailyPlanDay,
    verseId: params.dailyVerseId,
    activity,
    tasks: {
      activity: {
        status: "running",
        launchToken: params.dailyLaunchToken,
        startedAt: 12
      }
    }
  };
  const store = new Map([
    ["biblozooPwaProgress:profile-a", JSON.stringify({
      dailyZooTodo: { activePlan: plan }, verses: {}
    })]
  ]);
  const root = {
    location: {
      href: "https://example.test/index.html",
      search: ""
    },
    localStorage: {
      getItem: key => store.get(key) || null,
      setItem: (key, value) => store.set(key, value)
    },
    history: { replaceState() {}, state: null },
    BibloZooDailyTodo: {
      normalizeState: state => state,
      setPendingCompletion(state, data) {
        const pendingState = JSON.parse(JSON.stringify(state));
        const task = pendingState.activePlan.tasks[data.taskId];
        task.status = "pending";
        task.pendingData = data.pendingData;
        return { changed: true, state: pendingState };
      }
    }
  };
  const relativePath = "verse_games/shared/daily-todo-parent.js";
  const sandbox = { window: root, URL, URLSearchParams };
  vm.createContext(sandbox);
  vm.runInContext(
    fs.readFileSync(path.join(rootDir, relativePath), "utf8"),
    sandbox,
    { filename: relativePath }
  );
  const search = new URLSearchParams({
    ...params,
    dailyReturnStatus: "success"
  });
  return { root, plan, store, search };
}

function testDailyAudioParentAcceptsAndRejectsReturns() {
  const success = makeDailyAudioParentHarness();
  const api = success.root.BibloZooDailyTodoParent;
  assert.strictEqual(api.matchesPersistedLaunch(
    success.plan,
    success.plan.tasks.activity,
    api.getReturnData(`?${success.search}`)
  ), true);
  const accepted = api.processReturn(`?${success.search}`);
  assert.strictEqual(accepted.handled, true);
  assert.strictEqual(accepted.accepted, true);
  assert.strictEqual(accepted.status, "success");
  const stored = JSON.parse(success.store.get("biblozooPwaProgress:profile-a"));
  assert.strictEqual(stored.dailyZooTodo.activePlan.tasks.activity.status, "pending");
  assert.strictEqual(stored.dailyZooTodo.activePlan.tasks.activity.pendingData.activityId, "bible_bugs");

  const quit = makeDailyAudioParentHarness();
  quit.search.set("dailyReturnStatus", "quit");
  const quitResult = quit.root.BibloZooDailyTodoParent.processReturn(`?${quit.search}`);
  assert.strictEqual(quitResult.accepted, true);
  const quitProgress = JSON.parse(quit.store.get("biblozooPwaProgress:profile-a"));
  assert.strictEqual(quitProgress.dailyZooTodo.activePlan.tasks.activity.status, "open");
  assert.strictEqual(quitProgress.dailyZooTodo.activePlan.tasks.activity.launchToken, "");

  const tampered = makeDailyAudioParentHarness();
  tampered.search.set("dailyLaunchToken", "wrong-token");
  assert.strictEqual(
    tampered.root.BibloZooDailyTodoParent.processReturn(`?${tampered.search}`).accepted,
    false
  );
  assert.strictEqual(
    JSON.parse(tampered.store.get("biblozooPwaProgress:profile-a"))
      .dailyZooTodo.activePlan.tasks.activity.status,
    "running"
  );
}

function testDailyAudioActualGameShellStartButton() {
  const params = makeAssignedDailyAudioParams();
  const startButton = { onclick: null };
  const app = { innerHTML: "", style: { setProperty() {} } };
  const style = { setProperty() {} };
  const document = {
    documentElement: { style },
    body: { style },
    head: { appendChild() {} },
    querySelector() { return null; },
    createElement() { return { setAttribute() {} }; },
    getElementById(id) {
      if (id === "app") return app;
      if (id === "gameShellStartBtn") return startButton;
      return null;
    },
    querySelectorAll() { return []; }
  };
  const root = {
    VerseGameBridge: { getLaunchParams: () => params }
  };
  const sandbox = { window: root, document };
  vm.createContext(sandbox);
  for (const relativePath of [
    "verse_games/shared/game-shell.js",
    "verse_games/shared/daily-todo-shell.js"
  ]) {
    vm.runInContext(fs.readFileSync(
      path.join(rootDir, relativePath), "utf8"
    ), sandbox, { filename: relativePath });
  }
  let started = 0;
  let selected = "";
  root.VerseGameShell.renderTitleScreen({
    app,
    title: "Bible Bugs",
    onStart() {
      started += 1;
      root.VerseGameShell.renderModeSelect({
        app,
        onSelect: mode => { selected = mode; }
      });
    }
  });
  assert.match(app.innerHTML, /id="gameShellStartBtn"/);
  assert.strictEqual(typeof startButton.onclick, "function");
  assert.strictEqual(started, 0);
  assert.strictEqual(selected, "");
  startButton.onclick();
  assert.strictEqual(started, 1);
  assert.strictEqual(selected, "medium");
  assert.match(app.innerHTML, /Starting Daily To-Do/);
}

async function main() {
  const tests = [
    testLocalDayMath,
    testPetPriorityAndOldestSelection,
    testMissingPracticeTimestampIsOldest,
    testExactTieCanRandomize,
    testRegistryPool,
    testGameDifficultySelection,
    testMilestoneDefinitionsAndAssets,
    testMilestoneBoundaries,
    testDailyGameUsesSharedDefaultModes,
    testPlaygroundModes,
    testUnfinishedContentWins,
    testRecentAssignmentAvoidance,
    testEverythingCompleteFallback,
    testPlanGenerationAndProfileIndependence,
    testPersistedPlanUsesProfileScopedProgress,
    testNoUnlockedPetCreatesNoPlan,
    testRolloverCreatesFreshPlan,
    testOldDayActiveFlowPreservation,
    testCrossDayChecklistCannotUnlockOrClaimSnack,
    testAppRefreshesAtLocalMidnightAndRejectsStaleTap,
    testCarriedMissionActualTapGuard,
    testConfirmationReleasesRolloverHold,
    testCompletedRolloverHoldSelfHeals,
    testIdempotentTaskConfirmationAndStreak,
    testSnackClaimIsOptionalIdempotentAndStatNeutral,
    testSnackLifetimeBadgesCreditOnlyRealClaim,
    testStreakResetAfterGapAndBestStreakPersistence,
    testCurrentStreakDisplaysZeroAfterMissedDay,
    testPendingStateIsDistinctFromComplete,
    testHomePlanProgressSummary,
    testDailyPlanPresentationRouting,
    testResetActivePlanProgress,
    testResetCompletedPlanRollsBackToday,
    testEarnedBadgesNeverDisappear,
    testVersion2PlanMigratesWithoutLosingWork,
    testTwoTaskPlanProgressAndExactOnceCompletion,
    testNewPetMissionReadinessRules,
    testNewPetMissionPlanSelectionAndUi,
    testNewPetMissionMidnightAndLearnConfirmation,
    testNewPetPackageSequenceAndPersistence,
    testAppPackageClickAndPreviewIsolation,
    testPackageIntegrationGuards,
    testPerVerseHistoryAdvancesOnConfirmationOnly,
    testReadActivityAssignmentRotation,
    testReadReadFlashcardCadence,
    testDefensiveNormalization,
    testDailyAudioAutoModePreservesStart,
    testDailyAudioActualGameShellStartButton,
    testDailyAudioInvalidModeAndNormalLaunchKeepButtons,
    testDailyAudioPlaygroundModeAlias,
    testDailyAudioCompletionRoutingUnchanged,
    testDailyAudioParentAcceptsAndRejectsReturns,
    testDailyAudioDiagnosticsDisabledByDefault,
    testDailyAudioDiagnosticsFailureSignals
  ];

  for (const test of tests) {
    await test();
  }

  console.log(`Daily Zoo To-Do validation passed (${tests.length} checks).`);
}

main().catch(err => {
  console.error(err);
  process.exitCode = 1;
});

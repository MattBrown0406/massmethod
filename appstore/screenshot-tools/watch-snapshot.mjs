// Prints a sample watch workout (JSON) for the Debug-only MASSMETHOD_WATCH_SNAPSHOT hook.
// Usage: node watch-snapshot.mjs <ready|rest|squat|pullup|done>
const name = process.argv[2] || "ready";
const now = Date.now();
const sets = (count, done, weight, reps, extra = {}) => Array.from({ length: count }, (_, i) => ({
  index: i, label: String(i + 1), weight: i < done ? String(weight[i] ?? weight.at(-1)) : "", reps: i < done ? String(reps[i] ?? reps.at(-1)) : "",
  done: i < done, drop: false, suggestedWeight: String(weight[i] ?? weight.at(-1)), suggestedReps: String(reps[i] ?? reps.at(-1)), ...extra
}));
const ex = (index, id, name, targetReps, rest, s, { repsOnly = false, weight = "", reps = "" } = {}) => ({
  index, id, rest, restAfterNext: false, group: "", name, targetReps, repsOnly, suggestedWeight: weight, suggestedReps: reps, sets: s
});
const chest = (done) => [
  ex(0, "incline-db-press", "Incline Dumbbell Press", "8-10", 150, sets(4, done, [85], [10, 9, 8, 8]), { weight: "85", reps: "10" }),
  ex(1, "flat-db-press", "Flat Dumbbell Press", "8-12", 120, sets(4, 0, [80], [10]), { weight: "80", reps: "10" }),
  ex(2, "low-cable-fly", "Low Cable Fly", "12-15", 60, sets(4, 0, [30], [14]), { weight: "30", reps: "14" }),
  ex(3, "weighted-dip", "Weighted Chest Dip", "8-12", 90, sets(3, 0, [25], [10]), { weight: "25", reps: "10" })
];
const legs = (doneSquat, doneAll = false) => [
  ex(0, "barbell-squat", "Barbell Back Squat", "5-8", 150, sets(5, doneAll ? 5 : doneSquat, [300], [8, 7, 6, 6, 6]), { weight: "300", reps: "6" }),
  ex(1, "db-rdl", "Dumbbell RDL", "8-12", 120, sets(4, doneAll ? 4 : 0, [70], [10]), { weight: "70", reps: "10" }),
  ex(2, "db-bulgarian-split-squat", "Bulgarian Split Squat", "10 each", 90, sets(3, doneAll ? 3 : 0, [40], [10]), { weight: "40", reps: "10" }),
  ex(3, "standing-calf-raise", "Standing Calf Raise", "12-20", 45, sets(5, doneAll ? 5 : 0, [180], [15]), { weight: "180", reps: "15" })
];
const back = [
  ex(0, "pull-up", "Pull-Up", "8-12", 120, sets(4, 2, [""], [11, 10, 9], { suggestedWeight: "" }), { repsOnly: true, reps: "9" }),
  ex(1, "chest-supported-row", "Chest-Supported Row", "8-12", 120, sets(4, 0, [70], [10]), { weight: "70", reps: "10" })
];
const count = (list) => [list.reduce((n, e) => n + e.sets.filter((s) => s.done).length, 0), list.reduce((n, e) => n + e.sets.length, 0)];
const make = (title, exercises, currentExercise, rest = { running: false, startedAt: null, endsAt: null }) => {
  const [completedSets, totalSets] = count(exercises);
  return { active: true, workoutId: `sample-${title}`, title, unit: "lb", blockLine: "Block week 3", completedSets, totalSets, currentExercise, exercises, rest, nextPlanTitle: "Back: Width + Thickness" };
};
const snapshots = {
  ready: () => make("Chest: Density + Shape", chest(1), 0),
  rest: () => make("Chest: Density + Shape", chest(1), 0, { running: true, startedAt: now, endsAt: now + 270000 }),
  squat: () => make("Legs: Thick + Balanced", legs(3), 0),
  pullup: () => make("Back: Width + Thickness", back, 0),
  done: () => make("Legs: Thick + Balanced", legs(0, true), 3)
};
process.stdout.write(JSON.stringify(snapshots[name]()));

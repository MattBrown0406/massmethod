// Sample athlete for App Store screenshots. Runs inside the app page.
(function seedSampleAthlete() {
  var at = function (daysAgo, hour) { var d = new Date(); d.setDate(d.getDate() - daysAgo); d.setHours(hour == null ? 18 : hour, 12, 0, 0); return d; };
  var seedValue = 7;
  var rand = function () { seedValue = (seedValue * 16807) % 2147483647; return seedValue / 2147483647; };
  var round5 = function (value) { return Math.max(5, Math.round(value / 5) * 5); };

  state.units = "imperial";
  state.phase = "prep";
  state.profile = { gender: "male", age: 34, bodyweight: 212.4, division: "Classic Physique", goalDate: dateKey(addDays(new Date(), 70)), createdAt: at(60).toISOString() };

  // Daily weigh-ins: 221 down to about 212 over six weeks.
  state.weightLogs = [];
  for (var d = 42; d >= 0; d -= 1) {
    var weight = 221 - (42 - d) * 0.2 + (rand() - 0.5) * 1.1;
    state.weightLogs.push({ id: "w-" + d, date: at(d, 7).toISOString(), bodyweight: Math.round(weight * 10) / 10, bodyFat: d % 7 === 0 ? Math.round((13.8 - (42 - d) * 0.045) * 10) / 10 : null, note: "" });
  }
  state.weightLogs.sort(function (a, b) { return new Date(b.date) - new Date(a.date); });
  state.profile.bodyweight = state.weightLogs[0].bodyweight;

  state.measurements = [
    { id: "m-1", date: at(42, 8).toISOString(), chest: 46.5, shoulders: 53.5, arm: 17.5, thigh: 26.5, calf: 16.5, waist: 33.5, note: "" },
    { id: "m-2", date: at(21, 8).toISOString(), chest: 46.75, shoulders: 54, arm: 17.5, thigh: 26.25, calf: 16.5, waist: 32.75, note: "" },
    { id: "m-3", date: at(2, 8).toISOString(), chest: 47, shoulders: 54.25, arm: 17.75, thigh: 26.25, calf: 16.5, waist: 32, note: "" }
  ].reverse();

  // Six weeks of training: five sessions a week, loads creeping up.
  var rotation = ["chest-density", "back-width", "legs-thick", "shoulder-caps", "arms-pump"];
  var weekdays = [5, 4, 3, 2, 1];
  var baseFor = function (exercise) {
    var equipment = String(exercise.equipment || "").toLowerCase();
    var bodyPart = exercise.muscle;
    if (/barbell|smith|leg press|hack/.test(equipment)) return bodyPart === "legs" ? 275 : bodyPart === "back" ? 185 : 205;
    if (/machine/.test(equipment)) return bodyPart === "legs" ? 180 : 140;
    if (/cable|rope/.test(equipment)) return 60;
    if (/dumbbell/.test(equipment)) return bodyPart === "shoulders" || bodyPart === "arms" ? 30 : 75;
    return 45;
  };
  state.workoutLogs = [];
  for (var week = 5; week >= 0; week -= 1) {
    rotation.forEach(function (planId, index) {
      var daysAgo = week * 7 + weekdays[index];
      if (daysAgo < 1) return;
      var plan = planTemplates.find(function (item) { return item.id === planId; });
      if (!plan) return;
      var sets = [];
      plan.exercises.forEach(function (row) {
        var exercise = exerciseById(row[0]);
        var repsOnly = isRepsOnlyExercise(exercise);
        var range = String(row[2]).match(/\d+/g) || ["8", "12"];
        var low = Number(range[0]), high = Number(range[1] || range[0]);
        var load = round5(baseFor(exercise) * (1 + (5 - week) * 0.018));
        for (var s = 0; s < row[1]; s += 1) {
          var reps = Math.max(low, Math.min(high, Math.round(high - s * 1.2 - rand() * 1.5)));
          sets.push({ exercise: exercise.name, exerciseId: exercise.id, weight: repsOnly ? "" : String(load), reps: String(reps), rir: String(Math.max(0, 2 - s)), setType: "standard", group: "", repsOnly: repsOnly, dropSet: false, label: String(s + 1), targetReps: row[2] });
        }
      });
      var end = at(daysAgo, 18);
      state.workoutLogs.push({ id: "log-" + week + "-" + index, title: plan.title, phase: plan.phase, date: end.toISOString(), startedAt: new Date(end.getTime() - 68 * 60000).toISOString(), sets: sets, volume: sets.reduce(function (sum, set) { return sum + (Number(set.weight) || 0) * (Number(set.reps) || 0); }, 0) });
    });
  }
  state.workoutLogs.sort(function (a, b) { return new Date(b.date) - new Date(a.date); });

  state.trainingBlock = { id: "block-1", name: "Prep block 2", startDate: dateKey(addDays(startOfWeek(), -14)), accumulationWeeks: 4, deload: true, focus: ["sideDelts", "hamstrings"], createdAt: at(15).toISOString() };

  nutritionReady();
  state.nutrition.targets = { kcal: 2650, protein: 225, carbs: 270, fat: 70 };
  state.nutrition.highDay = { kcal: 3100, protein: 225, carbs: 380, fat: 70 };
  state.nutrition.log = [];
  for (var n = 9; n >= 0; n -= 1) {
    var today = n === 0;
    state.nutrition.log.push({ id: "n-" + dateKey(at(n)), date: dateKey(at(n)), kcal: today ? 1720 : Math.round(2650 + (rand() - 0.5) * 260), protein: today ? 152 : Math.round(225 + (rand() - 0.5) * 24), carbs: today ? 168 : Math.round(270 + (rand() - 0.5) * 50), fat: today ? 44 : Math.round(70 + (rand() - 0.5) * 12) });
  }
  state.nutrition.log.sort(function (a, b) { return a.date < b.date ? 1 : -1; });

  state.prepLogs = [];
  for (var p = 9; p >= 1; p -= 1) state.prepLogs.push({ id: "p-" + p, date: at(p, 7).toISOString(), cardioType: "Incline walk", cardioMinutes: 30, steps: 9000 + Math.round(rand() * 3000), posingMinutes: p % 2 ? 12 : 0, notes: "" });
  state.prepLogs.sort(function (a, b) { return new Date(b.date) - new Date(a.date); });

  state.activeWorkout = null;
  state.trip = { active: false };
  state.activeEquipmentProfileId = "all-equipment";
  state.todayPlanId = null;
  state.todayWorkoutPick = "recommended";
  state.view = "today";
  saveState();
  render();
})();

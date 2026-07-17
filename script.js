// Strength Progression Planner
// 1RM estimation (Epley, Brzycki, Lombardi) + periodized progression table generation.
//
// References:
//  Epley B (1985). Poundage chart. Boyd Epley Workout.
//  Brzycki M (1993). Strength testing - predicting a one-rep max from reps-to-fatigue. JOPERD 64(1).
//  Lombardi VP (1989). Beginning Weight Training.
//  Baechle TR, Earle RW (eds) (2008). NSCA Essentials of Strength Training and Conditioning, 3rd ed. — %1RM/rep tables.

function epley(weight, reps) {
  return weight * (1 + reps / 30);
}
function brzycki(weight, reps) {
  return weight * (36 / (37 - reps));
}
function lombardi(weight, reps) {
  return weight * Math.pow(reps, 0.1);
}

function estimate1RM(weight, reps) {
  const e = epley(weight, reps);
  const b = brzycki(weight, reps);
  const l = lombardi(weight, reps);
  const avg = (e + b + l) / 3;
  return { epley: e, brzycki: b, lombardi: l, average: avg };
}

// %1RM -> approximate reps-to-failure, standard strength-training reference table.
const PCT_REP_TABLE = [
  [100, 1], [95, 2], [93, 3], [90, 4], [87, 5],
  [85, 6], [83, 7], [80, 8], [77, 9], [75, 10],
  [70, 12], [67, 15],
];

function repsForPercent(pct) {
  let closest = PCT_REP_TABLE[0];
  for (const row of PCT_REP_TABLE) {
    if (Math.abs(row[0] - pct) < Math.abs(closest[0] - pct)) closest = row;
  }
  return closest[1];
}

function linearModel(weeks) {
  const rows = [];
  const startPct = 70;
  const endPct = Math.min(70 + (weeks - 1) * 3.5, 92);
  for (let w = 1; w <= weeks; w++) {
    const pct = Math.round(startPct + ((endPct - startPct) * (w - 1)) / Math.max(weeks - 1, 1));
    rows.push({ week: w, day: 1, phase: 'linear', pct, sets: pct >= 88 ? 3 : 4, reps: repsForPercent(pct) });
  }
  return rows;
}

function undulatingModel(weeks) {
  const rows = [];
  const dayTemplates = [
    { label: 'hypertrophy', base: 70 },
    { label: 'strength', base: 82 },
    { label: 'power', base: 90 },
  ];
  for (let w = 1; w <= weeks; w++) {
    const bump = Math.min((w - 1) * 1.2, 6);
    dayTemplates.forEach((t, i) => {
      const pct = Math.min(Math.round(t.base + bump), 95);
      rows.push({ week: w, day: i + 1, phase: t.label, pct, sets: pct >= 88 ? 3 : 4, reps: repsForPercent(pct) });
    });
  }
  return rows;
}

function blockModel(weeks) {
  const rows = [];
  const accWeeks = Math.max(1, Math.round(weeks * 0.4));
  const transWeeks = Math.max(1, Math.round(weeks * 0.35));
  const realWeeks = Math.max(1, weeks - accWeeks - transWeeks);
  let week = 1;

  for (let i = 0; i < accWeeks; i++, week++) {
    const pct = 65 + i * 2;
    rows.push({ week, day: 1, phase: 'accumulation', pct, sets: 4, reps: repsForPercent(pct) });
  }
  for (let i = 0; i < transWeeks; i++, week++) {
    const pct = 78 + i * 2;
    rows.push({ week, day: 1, phase: 'transmutation', pct, sets: 4, reps: repsForPercent(pct) });
  }
  for (let i = 0; i < realWeeks; i++, week++) {
    const pct = 88 + i * 2;
    rows.push({ week, day: 1, phase: 'realization', pct: Math.min(pct, 97), sets: 3, reps: repsForPercent(Math.min(pct, 97)) });
  }
  return rows;
}

function renderOneRm() {
  const weight = Number(document.getElementById('weight').value);
  const reps = Number(document.getElementById('reps').value);
  const { epley, brzycki, lombardi, average } = estimate1RM(weight, reps);
  document.getElementById('oneRmResults').innerHTML = `
    <div class="stat"><span>Epley</span><strong>${epley.toFixed(1)} kg</strong></div>
    <div class="stat"><span>Brzycki</span><strong>${brzycki.toFixed(1)} kg</strong></div>
    <div class="stat"><span>Lombardi</span><strong>${lombardi.toFixed(1)} kg</strong></div>
    <div class="stat"><span>Average</span><strong>${average.toFixed(1)} kg</strong></div>
  `;
  document.getElementById('baseRm').value = average.toFixed(1);
}

let lastRows = [];

function renderProgression() {
  const baseRm = Number(document.getElementById('baseRm').value);
  const weeks = Number(document.getElementById('weeks').value);
  const model = document.getElementById('model').value;

  let rows;
  if (model === 'linear') rows = linearModel(weeks);
  else if (model === 'undulating') rows = undulatingModel(weeks);
  else rows = blockModel(weeks);

  lastRows = rows.map((r) => ({ ...r, load: Math.round((baseRm * r.pct) / 100 * 10) / 10 }));

  const tbody = document.querySelector('#progTable tbody');
  tbody.innerHTML = '';
  lastRows.forEach((r) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${r.week}</td><td>${r.day}</td><td>${r.phase}</td><td>${r.pct}%</td><td>${r.load}</td><td>${r.sets} × ${r.reps}</td>`;
    tbody.appendChild(tr);
  });
}

function exportCsv() {
  const header = 'week,day,phase,pct_1rm,load_kg,sets,reps\n';
  const body = lastRows.map((r) => `${r.week},${r.day},${r.phase},${r.pct},${r.load},${r.sets},${r.reps}`).join('\n');
  const blob = new Blob([header + body], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'progression.csv';
  a.click();
  URL.revokeObjectURL(url);
}

document.getElementById('weight').addEventListener('input', renderOneRm);
document.getElementById('reps').addEventListener('input', renderOneRm);
document.getElementById('genBtn').addEventListener('click', renderProgression);
document.getElementById('exportBtn').addEventListener('click', exportCsv);

renderOneRm();
renderProgression();

// Rode com: node test.js
const assert = require('assert');
const L = require('./logic.js');
const DAY = L.DAY, now = Date.parse('2026-12-22T12:00:00');

const s = L.defaultState(now - 10 * DAY);
assert.equal(L.streakDays(s, now), 10);
assert.equal(L.flameStage(0)[1], 'Apagada');
assert.equal(L.flameStage(10)[1], 'Brilhando');
assert.equal(L.flameStage(1)[1], 'Faisquinha'); // começa amarelinha
assert.equal(L.flameStage(25)[1], 'Fogo vermelho');
assert.equal(L.flameStage(95)[1], 'Fogo azul');
assert.equal(L.flameStage(200)[1], 'Fogo roxo');
assert.equal(L.flameStage(400)[1], 'Fogo cósmico');
{ // a cor evolui aos poucos entre as fases
  const a = L.flameLook(30), m = L.flameLook(45), b = L.flameLook(60);
  assert.deepEqual(a.cols[1], [255, 106, 26]); assert.deepEqual(b.cols[1], [86, 172, 255]);
  assert.ok(m.cols[1][2] > a.cols[1][2] && m.cols[1][2] < b.cols[1][2]);
  assert.equal(m.next.name, 'Fogo azul'); assert.equal(m.next.in, 15);
  assert.ok(L.flameLook(0).base === null && L.flameLook(5000).next === null);
}
assert.deepEqual(L.nextGoal(10), { goal: 14, prev: 7 });
assert.equal(L.nextGoal(400), null);

// 10 dias * 20 cigarros = 200 evitados; R$12/20 = R$0,60 cada
assert.equal(L.savings(s, now).avoided, 200);
assert.equal(Math.round(L.savings(s, now).money), 120);

// Recaída: zera ofensiva, guarda recorde, não apaga economia (só desconta o que foi fumado)
L.recordRelapse(s, { at: new Date(now - 2 * DAY).toISOString(), qty: 5, trigger: 'Café' });
assert.equal(L.streakDays(s, now), 2);
assert.equal(L.bestDays(s, now), 8);
assert.equal(L.savings(s, now).avoided, 195);
assert.equal(L.totalCleanDays(s, now), 9);
assert.equal(L.dayStatus(s, now - 2 * DAY, now), 'relapse');
assert.equal(L.dayStatus(s, now - DAY, now), 'missing');
assert.deepEqual(L.triggerRanking(s), [['Café', 1]]);

// Recaída registrada com hora anterior ao último uso não mexe na ofensiva
L.recordRelapse(s, { at: new Date(now - 5 * DAY).toISOString(), qty: 1, trigger: 'Tédio' });
assert.equal(L.streakDays(s, now), 2);

s.checkins[L.dayKey(now)] = 'clean'; s.checkins[L.dayKey(now - DAY)] = 'clean';
assert.equal(L.checkinStreak(s, now), 2);

const ms = L.milestones(s, now);
assert.ok(ms.filter((m) => m.isNext).length === 1);
assert.ok(ms.find((m) => m.title === '48 horas').reached);

// Tragos valem fração de cigarro na economia
const t = L.defaultState(now - DAY);
L.recordRelapse(t, { at: new Date(now - 1000).toISOString(), qty: 3, unit: 'tragos', eq: 0.3, trigger: 'Café' });
assert.equal(L.savings(t, now).avoided, 19); // 20 - 0,3
assert.equal(L.qtyOptions(t).find((o) => o[0] === 'maco')[3], 20);

// Vício personalizado: perguntas usam o nome que a pessoa deu
const c = L.defaultState(now); c.module = 'custom'; c.customName = 'Vape';
assert.equal(L.mod(c).q.last, 'Quando foi a última vez de vape?');
assert.equal(L.mod(c).inf, 'vape');
c.customName = ''; assert.equal(L.mod(c).q.last, 'Quando foi a última vez?');

// Notificações: frequência por plano e mensagens sempre preenchidas
const n = L.defaultState(now - 2 * DAY); n.reason = 'Meu filho';
const day = (k) => { const a = new Date(now + k * DAY); a.setHours(0, 0, 0, 0); return [a.getTime(), a.getTime() + DAY - 1]; };
assert.equal(L.notifSlots(n, ...day(1)).length, 3);
n.notifPlan = 'intenso'; assert.equal(L.notifSlots(n, ...day(1)).length, 5);
n.notifPlan = 'leve'; assert.equal(L.notifSlots(n, ...day(1)).length, 1);
n.notifPlan = 'equilibrado'; assert.equal(L.notifSlots(n, ...day(40)).length, 1);
const week = L.notifSlots(n, ...[day(200)[0], day(206)[1]]); assert.equal(week.length, 3);
for (const t of L.notifSlots(n, now, now + 10 * DAY)) {
  const msg = L.notifMessage(n, t);
  assert.ok(!/[{}]/.test(msg.body) && msg.body.length > 20, msg.body);
}
L.recordRelapse(n, { at: new Date(now).toISOString(), qty: 1, trigger: 'Café' });
assert.equal(L.notifMessage(n, now + 3600e3).kind, 'recaida');

const sample = L.sampleState(now);
assert.ok(L.streakDays(sample, now) >= 12);
{ // vários vícios: cada um com a sua ofensiva, e a geral é a menor
  const now = Date.now();
  let s = { ...L.defaultState(now), lastUse: new Date(now - 10 * L.DAY).toISOString() };
  s = L.addHabit(s, 'alcool', now - 3 * L.DAY);
  assert.equal(s.module, 'alcool'); assert.equal(s.others.length, 1); assert.equal(L.streakDays(s, now), 3);
  assert.equal(L.overallStreak(s, now), 3);
  L.recordRelapse(s, { at: new Date(now).toISOString(), qty: 1 });
  const sw = L.switchHabit(s, 0);
  assert.equal(sw.module, 'cigarro'); assert.equal(L.streakDays(sw, now), 10); assert.equal(sw.relapses.length, 0);
  assert.equal(sw.others[0].module, 'alcool'); assert.equal(sw.others[0].relapses.length, 1);
  assert.equal(L.overallStreak(sw, now), 0);
  const rm = L.removeHabit(sw);
  assert.equal(rm.module, 'alcool'); assert.equal(rm.others.length, 0);
  assert.deepEqual(L.switchHabit(L.switchHabit(s, 0), 0).checkins, s.checkins);
}
console.log('ok — todos os testes passaram');

// Gatilho da vontade (SOS)
{
  const s = L.defaultState();
  s.sos.push({ at: 'x', won: true, trigger: 'Café' }, { at: 'y', won: false, trigger: 'Café' }, { at: 'z', won: true, trigger: 'Estresse' }, { at: 'w', won: true });
  const r = L.cravingRanking(s);
  if (r[0][0] !== 'Café' || r[0][1] !== 2 || r.length !== 2) throw new Error('cravingRanking');
}
console.log('ok — gatilho da vontade');

// Regras puras (sem DOM): fáceis de testar com `node test.js`.
const DAY = 864e5;
const D = typeof module !== 'undefined' ? require('./data.js') : window;

const dayKey = (t) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

function defaultState(now = Date.now()) {
  return {
    v: 1, module: 'cigarro', lastUse: new Date(now).toISOString(), startedAt: new Date(now).toISOString(),
    unitsPerDay: 20, packPrice: 12, unitsPerPack: 20, reason: '', reminder: '20:00', notify: false, notifPlan: 'equilibrado', theme: 'claro',
    mascot: { name: 'Faísca', color: '#ff8a3d', acc: 'none' },
    triggers: null, // null = usa os gatilhos do módulo
    checkins: {}, relapses: [], sos: [], bestMs: 0, notified: {}, onboarded: false,
    others: [], // outros vícios acompanhados ao mesmo tempo (só os campos de HABIT_KEYS)
  };
}

// No módulo personalizado, a pessoa dá nome ao hábito (ex.: "vape") e todas as perguntas usam esse nome.
function mod(s) {
  const m = D.MODULES[s.module] || D.MODULES.cigarro;
  const x = s.module === 'custom' && (s.customName || '').trim().toLowerCase();
  if (!x) return m;
  return { ...m, name: x[0].toUpperCase() + x.slice(1), inf: x, past: `teve ${x}`, yes: 'Rolou', no: 'Não rolou',
    q: { last: `Quando foi a última vez de ${x}?`, perDay: `Quantas vezes por dia rolava ${x}?`, price: `Quanto você gastava com ${x} por vez? (pode deixar 0)`, qty: `Quantas vezes rolou ${x}?`, today: `Rolou ${x} hoje?` } };
}
// Vários vícios: o vício ativo fica no topo do estado (assim todo o resto do app continua igual)
// e os outros ficam guardados em s.others. Trocar de vício = trocar esses campos de lugar.
const HABIT_KEYS = ['module', 'customName', 'lastUse', 'startedAt', 'unitsPerDay', 'packPrice', 'unitsPerPack', 'reason', 'triggers', 'checkins', 'relapses', 'sos', 'bestMs'];
const habitOf = (s) => Object.fromEntries(HABIT_KEYS.map((k) => [k, s[k]]));
const habits = (s) => [habitOf(s), ...(s.others || [])];
const switchHabit = (s, i) => ({ ...s, ...s.others[i], others: s.others.map((h, j) => (j === i ? habitOf(s) : h)) });
function addHabit(s, module, now = Date.now()) {
  const m = D.MODULES[module] || D.MODULES.custom, t = new Date(now).toISOString();
  return { ...s, others: [habitOf(s), ...(s.others || [])], module, customName: '', lastUse: t, startedAt: t, unitsPerDay: m.unitsPerDay, packPrice: 0, unitsPerPack: m.unitsPerPack, reason: '', triggers: null, checkins: {}, relapses: [], sos: [], bestMs: 0 };
}
const removeHabit = (s) => (s.others?.length ? { ...s, ...s.others[0], others: s.others.slice(1) } : s);
// Ofensiva geral: dias seguidos sem nenhum dos vícios (a menor das ofensivas).
const overallStreak = (s, now) => Math.min(...habits(s).map((h) => streakDays(h, now)));

const triggers = (s) => s.triggers || mod(s).triggers;
const elapsedMs = (s, now) => Math.max(0, now - Date.parse(s.lastUse));
const streakDays = (s, now) => Math.floor(elapsedMs(s, now) / DAY);
const bestDays = (s, now) => Math.floor(Math.max(s.bestMs, elapsedMs(s, now)) / DAY);

function flameStage(days) {
  let st = D.FLAME_STAGES[0];
  for (const f of D.FLAME_STAGES) if (days >= f[0]) st = f;
  return st;
}

const hexRGB = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const mixRGB = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
// Aparência do fogo no dia exato: mistura a fase atual com a próxima, para a cor evoluir aos poucos.
function flameLook(days) {
  const st = D.FLAME_STAGES, i = st.indexOf(flameStage(days)), a = st[i], b = st[i + 1];
  const t = b && days > 0 ? (days - a[0]) / (b[0] - a[0]) : 0, nb = b || a;
  const base = a[4] || nb[4];
  return {
    name: a[1], next: b ? { name: b[1], in: Math.ceil(b[0] - days) } : null,
    cols: a[2].map((c, j) => mixRGB(hexRGB(c), hexRGB(nb[2][j]), t)),
    k: a[3] + (nb[3] - a[3]) * t,
    base: base ? mixRGB(hexRGB(a[4] || base), hexRGB(nb[4] || base), t) : null,
    bz: (a[5] || 0) + ((nb[5] || 0) - (a[5] || 0)) * t,
  };
}

function nextGoal(days) {
  const i = D.GOALS.findIndex((g) => g > days);
  if (i < 0) return null;
  const prev = i ? D.GOALS[i - 1] : 0;
  return { goal: D.GOALS[i], prev };
}

// Economia: tudo desde o início, menos o que foi consumido nas recaídas (recaída não apaga o progresso).
function savings(s, now) {
  const days = Math.max(0, now - Date.parse(s.startedAt)) / DAY;
  const used = s.relapses.reduce((a, r) => a + (+(r.eq ?? r.qty) || 0), 0);
  const avoided = Math.max(0, days * s.unitsPerDay - used);
  const money = s.unitsPerPack > 0 ? avoided * (s.packPrice / s.unitsPerPack) : 0;
  return { avoided: Math.floor(avoided), money };
}

function totalCleanDays(s, now) {
  const all = Math.floor(Math.max(0, now - Date.parse(s.startedAt)) / DAY);
  const relapseDays = new Set(s.relapses.map((r) => dayKey(Date.parse(r.at)))).size;
  return Math.max(0, all - relapseDays);
}

function checkinStreak(s, now) {
  let n = 0;
  for (let t = now; s.checkins[dayKey(t)] === 'clean'; t -= DAY) n++;
  return n;
}

function recordRelapse(s, r) {
  const at = Date.parse(r.at);
  s.bestMs = Math.max(s.bestMs, at - Date.parse(s.lastUse));
  if (at > Date.parse(s.lastUse)) s.lastUse = new Date(at).toISOString();
  s.relapses.push(r);
  s.checkins[dayKey(at)] = 'relapse';
  return s;
}

function dayStatus(s, t, now) {
  const k = dayKey(t);
  if (s.relapses.some((r) => dayKey(Date.parse(r.at)) === k) || s.checkins[k] === 'relapse') return 'relapse';
  if (s.checkins[k] === 'clean') return 'clean';
  if (k > dayKey(now) || k < dayKey(Date.parse(s.startedAt))) return 'none';
  return 'missing';
}

function triggerRanking(s) {
  const c = {};
  for (const r of s.relapses) c[r.trigger] = (c[r.trigger] || 0) + 1;
  return Object.entries(c).sort((a, b) => b[1] - a[1]);
}
// O que mais dá vontade: gatilhos marcados no botão "Estou com vontade" (SOS)
function cravingRanking(s) {
  const c = {};
  for (const r of s.sos) if (r.trigger) c[r.trigger] = (c[r.trigger] || 0) + 1;
  return Object.entries(c).sort((a, b) => b[1] - a[1]);
}

// Marcos: alcançados, o próximo (com %), e futuros.
function milestones(s, now) {
  const h = elapsedMs(s, now) / 36e5;
  return mod(s).milestones.map(([mh, title, text], i, all) => {
    const prevH = i ? all[i - 1][0] : 0;
    const reached = h >= mh;
    const isNext = !reached && h >= prevH;
    return { h: mh, title, text, reached, isNext, pct: reached ? 100 : isNext ? Math.floor(((h - prevH) / (mh - prevH)) * 100) : 0 };
  });
}

function achievements(s, now) {
  const best = bestDays(s, now);
  const wins = s.sos.filter((x) => x.won).length;
  const list = [
    ['primeiro', '🌱', 'Primeiro check-in', Object.keys(s.checkins).length > 0],
    ['d1', '⏱️', '24 horas', best >= 1], ['d3', '🔥', '3 dias', best >= 3], ['d7', '🏅', '1 semana', best >= 7],
    ['d14', '✨', '2 semanas', best >= 14], ['d30', '🥈', '1 mês', best >= 30], ['d90', '🤍', '3 meses — fogo branco', best >= 90],
    ['d180', '🥇', '6 meses', best >= 180], ['d365', '🏆', '1 ano', best >= 365],
    ['sos1', '🛡️', 'Primeira vontade vencida no SOS', wins >= 1], ['sos10', '🦸', '10 vontades vencidas', wins >= 10],
    ['ci7', '📅', '7 check-ins seguidos', checkinStreak(s, now) >= 7 || s.notified.ci7],
    ['honesto', '💛', 'Coragem: registrou uma recaída com honestidade', s.relapses.length > 0],
  ];
  return list.map(([id, icon, name, ok]) => ({ id, icon, name, ok: !!ok }));
}

// Como a pessoa pode contar a recaída: [id, rótulo do botão, unidade no plural, quanto vale em unidades do módulo].
// shortcut: 1 trago ≈ 1/10 de cigarro (um cigarro tem em média ~10 tragos); ajustar se quiser mais precisão.
function qtyOptions(s) {
  const m = mod(s);
  if (s.module !== 'cigarro') return [[m.unit, m.unit[0].toUpperCase() + m.unit.slice(1), m.unit, 1]];
  return [['trago', 'Só uns tragos', 'tragos', 0.1], ['cigarro', 'Cigarros', 'cigarros', 1], ['maco', 'Maços', 'maços', s.unitsPerPack]];
}

const accessoryUnlocked = (s, now, acc) => bestDays(s, now) >= (D.ACCESSORIES.find((a) => a[0] === acc) || [0, 0, 0])[2];

function mascotMood(s, now) {
  const last = s.relapses[s.relapses.length - 1];
  if (last && now - Date.parse(last.at) < 6 * 36e5) return 'worried';
  const d = streakDays(s, now);
  if (d >= 90) return 'super';
  if (d >= 7 || s.checkins[dayKey(now)] === 'clean') return 'proud';
  return 'happy';
}

function sampleState(now = Date.now()) {
  const s = defaultState(now);
  Object.assign(s, { onboarded: true, startedAt: new Date(now - 45 * DAY).toISOString(), reason: 'Quero subir a escada brincando com meu filho sem perder o fôlego.' });
  s.lastUse = s.startedAt;
  const rel = [[40, 3, 'Café'], [33, 5, 'Álcool/cerveja'], [26, 2, 'Estresse'], [12.3, 4, 'Amigos fumando']];
  for (const [ago, qty, trigger] of rel) {
    recordRelapse(s, { at: new Date(now - ago * DAY).toISOString(), qty, trigger, why: 'Exemplo de registro.', intensity: 7, instead: 'Sair por 5 minutos e beber água.' });
  }
  for (let i = 1; i < 45; i++) { const t = now - i * DAY; if (s.checkins[dayKey(t)] !== 'relapse' && i % 5) s.checkins[dayKey(t)] = 'clean'; }
  s.sos = [{ at: new Date(now - 5 * DAY).toISOString(), won: true }, { at: new Date(now - 2 * DAY).toISOString(), won: true }];
  return s;
}


// ---------- Notificações ----------
// Horários de incentivo entre `from` e `to` (ms), conforme o plano e os dias desde o último uso.
function notifSlots(s, from, to) {
  const plan = D.NOTIF_PLANS[s.notifPlan] || D.NOTIF_PLANS.equilibrado, out = [];
  const start = new Date(from); start.setHours(0, 0, 0, 0);
  for (let day = start.getTime(); day <= to; day += DAY) {
    const d = new Date(day), age = (day - Date.parse(s.lastUse)) / DAY;
    let times = plan.early;
    if (age >= 35) {
      const week3 = [1, 3, 5].includes(d.getDay()) ? [[9, 0]] : [];
      times = plan.later === 'daily' && age < 180 ? [[9, 0]] : week3;
    }
    for (const [h, m] of times) {
      const t = new Date(d.getFullYear(), d.getMonth(), d.getDate(), h, m).getTime();
      if (t >= from && t <= to && t > Date.parse(s.lastUse)) out.push(t);
    }
  }
  return out;
}

// Texto da notificação de um horário: alterna os tipos e preenche com os dados da pessoa.
function notifMessage(s, t) {
  const m = mod(s), days = streakDays(s, t), sv = savings(s, t);
  const next = milestones(s, t).find((x) => x.isNext);
  const top = triggerRanking(s)[0]?.[0] || triggers(s)[0][0];
  const plan = (triggers(s).find((x) => x[0] === top) || ['', ''])[1];
  const last = s.relapses[s.relapses.length - 1];
  // Cada tipo vem de uma linha de estudo: plano se-então (Gollwitzer), conexão (Hari, Maté), atenção plena (Brewer, MBRP),
  // dopamina (Lembke), recompensa (manejo de contingências), pergunta motivacional (Entrevista Motivacional).
  let kinds = ['ofensiva', 'vontade', 'plano', 'beneficio', 'conexao', 'motivacao', 'atencao', 'economia', 'pergunta', 'recompensa', 'equilibrio'];
  if (days > 30) kinds = kinds.filter((k) => k !== 'equilibrio');
  if (!s.reason) kinds = kinds.filter((k) => k !== 'motivacao');
  if (!next) kinds = kinds.filter((k) => k !== 'beneficio');
  if (!(sv.money > 0)) kinds = kinds.filter((k) => k !== 'economia' && k !== 'recompensa');
  const n = Math.floor(t / 36e5); // muda a cada hora: horários diferentes = mensagens diferentes
  const kind = last && t - Date.parse(last.at) < 2 * DAY ? 'recaida' : kinds[n % kinds.length];
  const list = D.NOTIF_MSGS[kind], tpl = list[Math.floor(n / kinds.length) % list.length];
  const vals = { nome: s.mascot.name, dias: days, inf: m.inf, motivo: s.reason, economia: sv.money.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }),
    evitados: sv.avoided.toLocaleString('pt-BR'), unidade: m.unit, proximo: next?.title || '', pct: next?.pct || 0, gatilho: top, plan: plan, plano: plan,
    estagio: flameStage(days)[1], total: totalCleanDays(s, t) };
  return { kind, title: `${s.mascot.name || 'Faísca'} 🔥`, body: tpl.replace(/\{(\w+)\}/g, (_, k) => vals[k] ?? '') };
}

const L = { cravingRanking, HABIT_KEYS, habits, switchHabit, addHabit, removeHabit, overallStreak, notifSlots, notifMessage, qtyOptions, DAY, dayKey, defaultState, mod, triggers, elapsedMs, streakDays, bestDays, flameStage, flameLook, nextGoal, savings, totalCleanDays, checkinStreak, recordRelapse, dayStatus, triggerRanking, milestones, achievements, accessoryUnlocked, mascotMood, sampleState };
if (typeof module !== 'undefined') module.exports = L; else window.L = L;

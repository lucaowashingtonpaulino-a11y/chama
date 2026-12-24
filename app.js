// Interface. Estado em localStorage (só no aparelho). Telas = funções que devolvem HTML.
const KEY = 'chama-v1';
const $ = (q) => document.querySelector(q);
const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const brl = (v) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const toLocalInput = (t) => { const d = new Date(t); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 16); };

function load() {
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.v === 1) return { ...L.defaultState(), ...s }; } catch (e) { /* dado corrompido: começa do zero */ }
  return L.defaultState();
}
let S = load();
let tab = 'home', calOffset = 0, line = null, needProfile = false;
const save = () => { S.savedAt = Date.now(); if (window.Cloud?.user) Cloud.push(S); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { toast('Não consegui salvar neste navegador (armazenamento bloqueado).'); } afterSave(); };
const M = () => L.mod(S);
const name = () => esc(S.mascot.name || 'Faísca');

function toast(msg, ms = 3500) {
  const t = $('#toast'); t.innerHTML = msg; t.hidden = false;
  clearTimeout(toast.h); toast.h = setTimeout(() => (t.hidden = true), ms);
}
function confetti() {
  for (let i = 0; i < 14; i++) {
    const e = document.createElement('span'); e.className = 'confetti'; e.textContent = pick(['🔥', '✨', '🎉', '💛']);
    e.style.left = 30 + Math.random() * 40 + '%'; e.style.setProperty('--x', (Math.random() * 240 - 120) + 'px'); e.style.setProperty('--r', (Math.random() * 360) + 'deg');
    document.body.appendChild(e); setTimeout(() => e.remove(), 1500);
  }
}
function modal(html) { const m = $('#modal'); m.innerHTML = `<div class="sheet">${html}</div>`; m.hidden = false; m.scrollTop = 0; }
function closeModal() { const m = $('#modal'); m.hidden = true; m.innerHTML = ''; clearInterval(sosTimer); sosEntry = null; if (needProfile && window.Cloud?.user) { needProfile = false; return profileForm(); } if (!S.onboarded) { if (tab !== 'home') { tab = 'home'; render(); } onboard(); } } // sem cadastro, fechar uma janela volta para as boas-vindas (senão a tela fica vazia)
// Diálogo próprio: confirm() é bloqueado em alguns navegadores/webviews.
function ask(msg, yes, onYes, no = 'Cancelar', onNo) {
  modal(`<div class="center" style="text-align:center"><p>${msg}</p><div class="row"><button class="btn soft" id="ask-no">${no}</button><button class="btn primary" id="ask-yes">${yes}</button></div></div>`);
  $('#ask-yes').onclick = () => { closeModal(); onYes(); };
  $('#ask-no').onclick = () => { closeModal(); onNo?.(); };
}
const loadSample = () => { S = L.sampleState(); save(); closeModal(); tab = 'home'; line = null; render(); toast('Dados de exemplo carregados. Apague em Ajustes quando quiser.'); };

// ---------- Telas ----------
// Vícios acompanhados: um botão por vício com a sua ofensiva, + "Outro vício", e a ofensiva geral.
function habitBar(now) {
  const hs = L.habits(S), all = L.overallStreak(S, now);
  const pill = (h, i) => { const m = L.mod({ ...S, ...h }), d = L.streakDays(h, now);
    return `<button class="hb ${i ? '' : 'on'}" ${i ? `data-act="habit" data-i="${i - 1}"` : 'aria-current="true"'}><i style="background:rgb(${L.flameLook(d).cols[2]})"></i>${m.icon} ${esc(m.name)} · <b>${d}d</b></button>`; };
  return `<div class="habits">${hs.map(pill).join('')}<button class="hb add" data-act="addhabit">＋ Outro vício</button></div>
  ${hs.length > 1 ? `<p class="overall">🔥 Ofensiva geral: <b>${all} ${all === 1 ? 'dia' : 'dias'}</b> sem nenhum dos ${hs.length} vícios</p>` : ''}`;
}

function homeView() {
  const now = Date.now(), d = L.streakDays(S, now), mood = L.mascotMood(S, now), st = L.flameStage(d);
  line = line || pick(MASCOT_LINES[mood]);
  const g = L.nextGoal(d), sv = L.savings(S, now), ms = L.milestones(S, now);
  const last = [...ms].reverse().find((m) => m.reached), next = ms.find((m) => m.isNext);
  const checked = S.checkins[L.dayKey(now)];
  const first = d < 1 ? `<p><b>Hoje é o seu primeiro dia sem ${esc(M().inf)}.</b> Seu corpo já começou a se recuperar — veja abaixo o que já está acontecendo.</p>` : '';
  return `${habitBar(now)}
  <section class="hero">
    <div class="flame-box"><canvas class="flame" id="fire" role="img" aria-label="Foguinho: ${esc(st[1])}. Toque para uma labareda."></canvas></div>
    <div class="mascot-box"><div class="bubble">${esc(line)}<br><b>— ${name()}</b></div>${mascotSVG(mood, S.mascot.color, S.mascot.acc)}</div>
  </section>
  <div class="big"><div class="n">${d}</div><div class="l">${d === 1 ? 'dia' : 'dias'} sem ${esc(M().inf)}</div><span class="stage">🔥 ${st[1]}${d >= 90 ? ' — você está muito forte agora!' : ''}</span></div>
  <div class="counter" id="counter"></div>
  ${g ? `<div class="card"><div class="row"><span>Próxima meta: <b>${goalLabel(g.goal)}</b></span><span class="muted" style="text-align:right">faltam ${fmtLeft(g.goal * L.DAY - L.elapsedMs(S, now))}</span></div>
    <div class="bar"><i style="width:${Math.min(100, ((L.elapsedMs(S, now) / L.DAY - g.prev) / (g.goal - g.prev)) * 100)}%"></i></div></div>`
    : '<div class="card ok-text">Você passou de 1 ano! 🏆</div>'}
  <div class="card">
    ${checked ? `<p class="ok-text">✓ Check-in de hoje feito${checked === 'relapse' ? ' (com recaída registrada — obrigado pela honestidade)' : ''}.</p>
      ${checked === 'clean' ? `<button class="btn soft small" data-act="relapse">Registrar que ${esc(M().past)} depois</button>` : ''}`
    : `<h3>${esc(M().q.today || `Você ${M().past} hoje?`)}</h3><div class="row"><button class="btn primary" data-act="clean">${esc(M().no)} 💪</button><button class="btn soft" data-act="relapse">${esc(M().yes)}</button></div>`}
  </div>
  <button class="btn fire" data-act="sos">🆘 Estou com vontade agora</button>
  <div class="tiles" style="margin-top:12px">
    <div class="tile"><span class="muted">Economizado</span><b>${brl(sv.money)}</b></div>
    <div class="tile"><span class="muted">${esc(M().unit[0].toUpperCase() + M().unit.slice(1))} evitados</span><b>${sv.avoided.toLocaleString('pt-BR')}</b></div>
  </div>
  <div class="card">${first}
    ${last ? `<h3>✅ ${esc(last.title)}</h3><p>${esc(last.text)}</p>` : ''}
    ${next ? `<h3>⏳ Próximo marco: ${esc(next.title)} (${next.pct}%)</h3><div class="bar"><i style="width:${next.pct}%"></i></div><p class="muted">${esc(next.text)}</p>` : ''}
    <button class="btn soft small" data-tab="body">Ver linha do tempo completa</button>
  </div>
  <div class="card"><h3>💛 Meu motivo para parar</h3><p>${S.reason ? esc(S.reason) : '<span class="muted">Escreva seu motivo em Ajustes ⚙️ — ele aparece aqui e no SOS.</span>'}</p></div>`;
}

function bodyView() {
  const ms = L.milestones(S, Date.now());
  return `<h2>Seu corpo se recuperando</h2>
  <p class="muted">Marcos baseados em evidências para <b>${esc(M().name)}</b>. Cada pessoa é diferente: são tendências gerais, não garantias. ${esc(M().help)}</p>
  <div class="card"><ul class="tl">${ms.map((m) => `
    <li class="${m.reached ? 'done' : m.isNext ? 'next' : 'future'}"><span class="dot">${m.reached ? '✓' : m.isNext ? '🔥' : ''}</span>
      <b>${esc(m.title)}</b>${m.isNext ? ` <span class="muted">— ${m.pct}%</span><div class="bar"><i style="width:${m.pct}%"></i></div>` : ''}
      <div class="${m.reached ? '' : 'muted'}">${esc(m.text)}</div></li>`).join('')}</ul></div>
  ${sourcesHTML()}`;
}

function sourcesHTML(card = true) {
  const keys = [...M().sources, ...GENERAL_SOURCES];
  return `<div${card ? ' class="card"' : ''}>${card ? '<h3>📚 Fontes</h3>' : ''}<p class="muted">Este app não substitui acompanhamento médico ou psicológico.</p><ul class="muted">${keys.map((k) => `<li><a href="${SOURCES[k][1]}" target="_blank" rel="noopener">${esc(SOURCES[k][0])}</a></li>`).join('')}</ul></div>`;
}

function triggersView() {
  const rank = L.triggerRanking(S), max = rank[0] ? rank[0][1] : 1;
  const plans = L.triggers(S);
  const order = [...plans].sort((a, b) => (rank.find((r) => r[0] === b[0]) || [0, 0])[1] - (rank.find((r) => r[0] === a[0]) || [0, 0])[1]);
  const crave = L.cravingRanking(S), cmax = crave[0] ? crave[0][1] : 1;
  return `<h2>Seus gatilhos</h2>
  <div class="card"><h3>O que mais te dá vontade</h3>${crave.length ? crave.map(([t, n]) => `<div class="rank"><span>${esc(t)}</span><div class="bar"><i style="width:${(n / cmax) * 100}%"></i></div><b>${n}</b></div>`).join('')
    : '<p class="muted">Quando der vontade, toque em "Estou com vontade agora" e marque o que despertou. Aqui aparece o que mais pesa para você.</p>'}</div>
  <div class="card"><h3>Mais frequentes nas recaídas</h3>${rank.length ? rank.map(([t, n]) => `<div class="rank"><span>${esc(t)}</span><div class="bar"><i style="width:${(n / max) * 100}%"></i></div><b>${n}</b></div>`).join('')
    : '<p class="muted">Ainda sem recaídas registradas. Quando houver, o ranking aparece aqui.</p>'}</div>
  <div class="card"><h3>Ciclo do hábito</h3><p class="muted">Todo hábito tem <b>deixa → rotina → recompensa</b> (Duhigg). O truque não é só resistir: é manter a deixa e a recompensa e <b>trocar a rotina</b>. Pense em cada linha como um plano <b>“se, então”</b>: <i>se</i> aparecer o gatilho, <i>então</i> faço a rotina nova. Decidir antes aumenta muito a chance de agir certo na hora (Gollwitzer).</p>
    ${order.map(([t, p]) => `<div class="plan"><b>${esc(t)}</b><br>${esc(p)}</div>`).join('')}
    <p class="muted">Edite gatilhos e planos em Ajustes ⚙️.</p></div>
  <button class="btn fire" data-act="sos">🆘 Estou com vontade agora</button>`;
}

function historyView() {
  const now = Date.now(), base = new Date(now); base.setDate(1); base.setMonth(base.getMonth() + calOffset);
  const y = base.getFullYear(), mo = base.getMonth(), daysIn = new Date(y, mo + 1, 0).getDate();
  const cells = Array(base.getDay()).fill('<span></span>');
  for (let i = 1; i <= daysIn; i++) {
    const t = new Date(y, mo, i, 12).getTime(), st = L.dayStatus(S, t, now);
    cells.push(`<span class="d ${st} ${L.dayKey(t) === L.dayKey(now) ? 'today' : ''}" title="${st}">${st === 'clean' ? '🔥' : i}</span>`);
  }
  const sv = L.savings(S, now);
  const rel = [...S.relapses].sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
  return `<h2>Histórico</h2>
  <div class="card"><div class="row" style="align-items:center"><button class="btn soft small" data-cal="-1" aria-label="Mês anterior">‹</button>
    <b style="text-align:center">${base.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}</b><button class="btn soft small" data-cal="1" aria-label="Próximo mês">›</button></div>
    <div class="cal" style="margin-top:10px">${['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map((x) => `<span class="h">${x}</span>`).join('')}${cells.join('')}</div>
    <div class="legend"><span><i class="clean"></i>Sem ${esc(M().inf)}</span><span><i class="relapse"></i>Recaída</span><span><i class="missing"></i>Sem check-in</span></div></div>
  <div class="tiles">
    <div class="tile"><span class="muted">Ofensiva atual</span><b>${L.streakDays(S, now)} dias</b></div>
    <div class="tile"><span class="muted">Maior ofensiva</span><b>${L.bestDays(S, now)} dias</b></div>
    <div class="tile"><span class="muted">Total de dias limpos</span><b>${L.totalCleanDays(S, now)}</b></div>
    <div class="tile"><span class="muted">Recaídas</span><b>${S.relapses.length}</b></div>
    <div class="tile"><span class="muted">Economizado</span><b>${brl(sv.money)}</b></div>
    <div class="tile"><span class="muted">${esc(M().unit)} evitados</span><b>${sv.avoided.toLocaleString('pt-BR')}</b></div>
  </div>
  <div class="card"><h3>Linha do tempo das recaídas</h3>${rel.length ? `<ul class="tl">${rel.map((r) => `<li><span class="dot">•</span>
    <b>${new Date(r.at).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })}</b> — ${esc(r.trigger)} · ${esc(r.qty)} ${esc(r.unit || M().unit)} · vontade ${esc(r.intensity)}/10
    ${r.why ? `<div>${esc(r.why)}</div>` : ''}${r.instead ? `<div class="muted">Da próxima vez: ${esc(r.instead)}</div>` : ''}</li>`).join('')}</ul>`
    : '<p class="muted">Nenhuma recaída registrada.</p>'}</div>`;
}

function awardsView() {
  const now = Date.now(), list = L.achievements(S, now);
  return `<h2>Conquistas</h2>
  <div class="medals">${list.map((a) => `<div class="medal ${a.ok ? '' : 'lock'}"><span class="ic">${a.icon}</span>${esc(a.name)}</div>`).join('')}</div>
  <div class="card" style="margin-top:16px"><h3>Seu mascote</h3>
    <div class="center" style="text-align:center">${mascotSVG(L.mascotMood(S, now), S.mascot.color, S.mascot.acc)}</div>
    ${namePicker('m-name')}
    <label>Cor</label><div class="swatches">${MASCOT_COLORS.map((c) => `<button class="sw ${c === S.mascot.color ? 'on' : ''}" style="background:${c}" data-color="${c}" aria-label="Cor ${c}"></button>`).join('')}</div>
    <label>Acessório</label><div class="acc-grid">${ACCESSORIES.map(([id, n, days]) => {
      const ok = L.accessoryUnlocked(S, now, id);
      return `<button class="acc ${S.mascot.acc === id ? 'on' : ''} ${ok ? '' : 'lock'}" data-acc="${id}" ${ok ? '' : 'disabled'} aria-pressed="${S.mascot.acc === id}">${mascotSVG('happy', S.mascot.color, id)}<b>${n}</b>${ok ? '' : `<span>🔒 ${unlockLabel(days)}</span>`}</button>`;
    }).join('')}</div>
    <p class="muted">Acessórios trancados abrem conforme seu recorde de ofensiva.</p></div>`;
}

// Escolha do nome: cartões com o significado de cada opção + campo livre.
function namePicker(id) {
  const cur = S.mascot.name || 'Faísca';
  return `<label for="${id}">Escolha o nome do seu mascote</label>
  <div class="names">${MASCOT_NAMES.map(([n, why]) => `<button type="button" class="name-opt ${n === cur ? 'on' : ''}" data-name="${n}" data-for="${id}" aria-pressed="${n === cur}"><b>${n}</b><span>${why}</span></button>`).join('')}</div>
  <input id="${id}" value="${esc(cur)}" maxlength="20" placeholder="Ou escreva outro nome" aria-label="Nome do mascote">
  <p class="muted">Pode trocar quando quiser em Conquistas. Evitamos nomes como "Fuminho" ou "Brasinha" para não lembrar o cigarro.</p>`;
}

// Ajustes: conta no topo e o resto em seções que abrem com um toque (só uma coisa por vez na tela)
const sec = (icon, title, body, open = false) => `<details class="card sec"${open ? ' open' : ''}><summary>${icon} ${title}</summary><div class="sec-body">${body}</div></details>`;
function settingsView() {
  const trig = L.triggers(S).map(([t, p]) => `${t} | ${p}`).join('\n');
  const acct = window.Cloud?.user
    ? `<p>Conectado como <b>${esc(Cloud.profile?.name || Cloud.user.email)}</b>${Cloud.profile ? ` <span class="muted">@${esc(Cloud.profile.username)}</span>` : ''}. Seu progresso é salvo sozinho na sua conta.</p><button type="button" class="btn soft small" data-act="logout">Sair da conta</button>`
    : `<p class="muted">Entre para salvar seu progresso e não perder nada se trocar de celular. É opcional.</p><button type="button" class="btn soft google" data-act="login">Entrar ou criar conta</button>`;
  return `<div class="head-row"><h2>Ajustes</h2><button type="button" class="icon-btn" data-tab="home" aria-label="Fechar ajustes e voltar ao início">✕</button></div>
  <div class="card" id="acct"><h3>👤 Sua conta</h3>${acct}</div>
  <form id="settings">
    ${sec('🔥', `Meu vício: ${esc(M().name)}`, `
    <label for="s-mod">Do que você quer se livrar?</label>
    <select id="s-mod">${Object.entries(MODULES).map(([k, m]) => `<option value="${k}" ${k === S.module ? 'selected' : ''}>${m.icon} ${m.name}</option>`).join('')}</select>
    <div id="w-custom" ${S.module === 'custom' ? '' : 'hidden'}><label for="s-custom">Qual é o hábito? (ex.: vape, maconha, roer unha)</label><input id="s-custom" maxlength="30" value="${esc(S.customName || '')}" ${S.module === 'custom' ? 'required' : ''}></div>
    <label for="s-last">Data e hora do último uso</label><input id="s-last" type="datetime-local" value="${toLocalInput(S.lastUse)}" required>
    <div class="row"><div><label for="s-upd" id="l-upd">${esc(M().perDayLabel)}</label><input id="s-upd" type="number" min="0" step="0.5" value="${S.unitsPerDay}"></div>
      <div><label for="s-upp">Unidades por maço</label><input id="s-upp" type="number" min="1" value="${S.unitsPerPack}"></div></div>
    <label for="s-price" id="l-price">${esc(M().packLabel)}</label><input id="s-price" type="number" min="0" step="0.01" value="${S.packPrice}">
    <label for="s-reason">Meu motivo para parar</label><textarea id="s-reason" placeholder="Ex.: quero ter fôlego para jogar bola com meus filhos">${esc(S.reason)}</textarea>
    ${S.others?.length ? `<button type="button" class="btn soft small" style="margin-top:10px" data-act="rmhabit">Parar de acompanhar ${esc(M().name)}</button>` : ''}`)}
    ${sec('🔔', 'Notificações', `${notifSettings()}
    <label for="s-rem">Lembrete diário de check-in</label><input id="s-rem" type="time" value="${S.reminder}">
    <p class="muted">${LN ? 'As mensagens chegam mesmo com o app fechado.' : 'No navegador, as mensagens chegam com o app aberto ou usado há pouco.'}</p>`)}
    ${sec('🎯', 'Gatilhos e planos', `<p class="muted">Um por linha: <i>gatilho | plano</i></p><textarea id="s-trig" aria-label="Gatilhos e planos" style="min-height:180px">${esc(trig)}</textarea>
    <button type="button" class="btn soft small" data-act="trigreset">Restaurar os sugeridos</button>`)}
    <button class="btn primary" style="margin-top:4px">Salvar</button>
  </form>
  ${sec('🎨', 'Aparência', `<div class="seg" role="radiogroup" aria-label="Aparência">${[['claro', '☀️ Claro'], ['escuro', '🌙 Escuro'], ['auto', '⚙️ Automático']].map(([k, t]) => `<button type="button" class="chip ${(S.theme || 'claro') === k ? 'on' : ''}" role="radio" aria-checked="${(S.theme || 'claro') === k}" data-act="theme" data-v="${k}">${t}</button>`).join('')}</div>
  <p class="muted">Automático segue o modo claro/escuro do celular.</p>`)}
  <button type="button" class="btn soft" style="margin-top:14px" data-act="help">💬 Avaliar, sugerir ou contribuir</button>
  ${sec('📚', 'Fontes', sourcesHTML(false))}
  <button type="button" class="link danger" data-act="reset">Apagar meus dados</button>
  <p class="muted" style="text-align:center">Chama — gratuito e de código aberto (MIT).</p>`;
}

// ---------- Fluxos ----------
// Assistente: uma pergunta por tela, com barra de progresso e Voltar/Próximo.
function wizShell(id, done, steps) {
  return `<form id="${id}" data-done="${done}" novalidate>
    <div class="wiz-top"><span class="wiz-count muted"></span><div class="bar"><i></i></div></div>
    ${steps.map((x) => `<div class="step" ${x.includes('id="q-price"') && !M().q.price ? 'data-skip="1"' : ''}>${x}</div>`).join('')}
    <div class="row wiz-nav"><button type="button" class="btn soft" data-wiz="back"></button><button type="button" class="btn primary" data-wiz="next"></button></div>
  </form>`;
}
function wizard(form, canCancel = true) {
  const steps = [...form.querySelectorAll('.step')], back = form.querySelector('[data-wiz=back]'), next = form.querySelector('[data-wiz=next]');
  let i = 0;
  const show = () => {
    steps.forEach((x, k) => (x.hidden = k !== i));

    const vis = steps.filter((x) => x.dataset.skip !== '1');
    form.querySelector('.wiz-count').textContent = `${vis.indexOf(steps[i]) + 1} de ${vis.length}`;
    form.querySelector('.wiz-top i').style.width = ((vis.indexOf(steps[i]) + 1) / vis.length) * 100 + '%';
    back.textContent = i ? 'Voltar' : 'Cancelar'; back.hidden = !i && !canCancel;
    next.textContent = last() ? form.dataset.done : 'Próximo';
    $('#modal').scrollTop = 0;
  };
  // Passos marcados com data-skip (ex.: preço em módulos sem gasto) são pulados.
  const move = (d) => { let j = i + d; while (steps[j] && steps[j].dataset.skip === '1') j += d; return j; };
  const last = () => move(1) >= steps.length;
  back.onclick = () => (i ? ((i = Math.max(0, move(-1))), show()) : closeModal());
  form.go = next.onclick = () => {
    const bad = [...steps[i].querySelectorAll('input,select,textarea')].find((x) => !x.checkValidity());
    if (bad) return bad.reportValidity();
    if (!last()) { i = move(1); show(); } else form.requestSubmit();
  };
  form.onkeydown = (e) => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); form.go(); } };
  show();
}

function relapseForm() {
  const trig = L.triggers(S), opts = L.qtyOptions(S);
  const def = opts.find((o) => o[3] === 1) || opts[0];
  modal(wizShell('relapse', 'Registrar', [
    `<div class="center" style="text-align:center">${mascotSVG('worried', S.mascot.color, S.mascot.acc)}<p><b>Obrigado por me contar.</b> Ser honesto é o que faz você aprender.</p></div>
     <h2 class="q">${esc(M().q.qty)}</h2>
     ${opts.length > 1 ? `<div class="chips" id="r-unit">${opts.map((o) => `<button type="button" class="chip ${o === def ? 'on' : ''}" data-u="${o[0]}">${o[1]}</button>`).join('')}</div>` : ''}
     <div class="stepper"><button type="button" class="btn soft" data-step="-1" aria-label="Menos">−</button><input id="r-qty" type="number" inputmode="decimal" min="0" step="1" value="1" aria-label="Quantidade"><button type="button" class="btn soft" data-step="1" aria-label="Mais">+</button></div>
     <p class="center muted" id="r-unitlbl" style="text-align:center">${def[2]}</p>`,
    `<h2 class="q">Que horas foi?</h2><input id="r-at" type="datetime-local" value="${toLocalInput(Date.now())}" max="${toLocalInput(Date.now())}" required>
     <p class="muted">Se foi agora, é só seguir.</p>`,
    `<h2 class="q">O que te levou a isso?</h2><div class="chips" id="r-trig">${trig.map(([t]) => `<button type="button" class="chip" data-t="${esc(t)}">${esc(t)}</button>`).join('')}</div>`,
    `<h2 class="q">Quão forte era a vontade?</h2><div class="intensity"><b id="r-intv">5</b><span class="muted">de 10</span></div>
     <input id="r-int" type="range" min="1" max="10" value="5" aria-label="Intensidade da vontade"><div class="row muted" style="font-size:.85rem"><span>Fraquinha</span><span style="text-align:right">Fortíssima</span></div>`,
    `<h2 class="q">O que aconteceu?</h2><textarea id="r-why" placeholder="Conte com suas palavras. Pode pular se quiser."></textarea>`,
    `<h2 class="q">O que você poderia ter feito no lugar?</h2><div class="card" id="r-idea" hidden></div><textarea id="r-inst" placeholder="Ex.: sair por 5 minutos e beber água gelada"></textarea>`,
  ]));
  const form = $('#relapse');
  wizard(form);
  const unit = () => opts.find((o) => o[0] === ($('#r-unit .on')?.dataset.u || def[0]));
  const trigger = () => $('#r-trig .on')?.dataset.t || 'Outro';
  $('#r-int').oninput = (e) => ($('#r-intv').textContent = e.target.value);
  form.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.step) $('#r-qty').value = Math.max(0, (+$('#r-qty').value || 0) + +b.dataset.step);
    if (b.dataset.u) { $('#r-unit .on')?.classList.remove('on'); b.classList.add('on'); $('#r-unitlbl').textContent = unit()[2]; if (b.dataset.u === 'trago') $('#r-qty').value = 3; }
    if (b.dataset.t) {
      $('#r-trig .on')?.classList.remove('on'); b.classList.add('on');
      const plan = (trig.find((t) => t[0] === b.dataset.t) || [])[1];
      $('#r-idea').hidden = !plan;
      if (plan) $('#r-idea').innerHTML = `<p class="muted">Ideia para "${esc(b.dataset.t)}":</p><p>${esc(plan)}</p><button type="button" class="btn soft small" id="r-use">Usar essa ideia</button>`;
      setTimeout(form.go, 250);
    }
    if (b.id === 'r-use') $('#r-inst').value = (trig.find((t) => t[0] === trigger()) || [])[1] || '';
  });
  form.onsubmit = (e) => {
    e.preventDefault();
    const at = Math.min(Date.now(), new Date($('#r-at').value).getTime() || Date.now());
    const bestBefore = L.bestDays(S, Date.now()), u = unit(), qty = +$('#r-qty').value || 0, t = trigger();
    L.recordRelapse(S, { at: new Date(at).toISOString(), qty, unit: u[2], eq: qty * u[3], trigger: t, why: $('#r-why').value.trim(), intensity: +$('#r-int').value, instead: $('#r-inst').value.trim() });
    save(); line = pick(MASCOT_LINES.worried);
    modal(`<div class="center" style="text-align:center">${mascotSVG('worried', S.mascot.color, S.mascot.acc)}
      <h2>Recaída não apaga seu progresso</h2>
      <p>Você já tem <b>${L.totalCleanDays(S, Date.now())} dias limpos</b> no total e economizou <b>${brl(L.savings(S, Date.now()).money)}</b>.</p>
      <p>Seu recorde é de <b>${bestBefore} dias</b>, e ele continua seu. A nova ofensiva começa agora mesmo.</p>
      <button class="btn primary" data-act="close">Recomeçar agora 🔥</button></div>`);
    render();
  };
}

let sosTimer, sosEntry = null; // sosEntry: a vontade em andamento (com o gatilho marcado)
function sos(seconds = 300) {
  const top = L.triggerRanking(S).slice(0, 3).map(([t]) => L.triggers(S).find((x) => x[0] === t)).filter(Boolean);
  const end = Date.now() + seconds * 1000;
  modal(`<div class="center" style="text-align:center">${mascotSVG('sos', S.mascot.color, S.mascot.acc)}
    <div class="bubble">${esc(pick(MASCOT_LINES.sos))} <b>— ${name()}</b></div>
    <div class="timer" id="sos-t">5:00</div><p class="muted">A vontade costuma durar poucos minutos. Ela sobe, atinge o pico e passa.</p>
    <div class="breath" id="sos-b">Inspire</div><p class="muted">Inspire 4s · solte 6s</p></div>
    ${S.reason ? `<div class="card"><h3>💛 Seu motivo</h3><p>${esc(S.reason)}</p></div>` : ''}
    <div class="card"><h3>O que despertou a vontade?</h3><div class="chips" id="sos-trig">${L.triggers(S).map(([t]) => `<button type="button" class="chip${sosEntry?.trigger === t ? ' on' : ''}" data-t="${esc(t)}">${esc(t)}</button>`).join('')}</div>
      <input id="sos-other" maxlength="40" placeholder="Outro: escreva aqui" aria-label="Outro gatilho" style="margin-top:10px" value="${sosEntry && !L.triggers(S).some(([t]) => t === sosEntry.trigger) ? esc(sosEntry.trigger) : ''}">
      <div id="sos-plan"></div></div>
    ${top.length ? `<div class="card"><h3>Seus gatilhos principais</h3>${top.map(([t, p]) => `<div class="plan"><b>${esc(t)}</b><br>${esc(p)}</div>`).join('')}</div>` : ''}
    <div class="card muted">Também ajuda: beber água gelada, escovar os dentes, sair do lugar, ligar para alguém. Se estiver muito difícil emocionalmente, o CVV atende 24h no <a href="tel:188">188</a>.</div>
    <div class="row"><button class="btn soft" data-act="sos-end">A vontade já passou</button></div>`);
  const tick = () => {
    const left = Math.max(0, end - Date.now()), s = Math.ceil(left / 1000);
    const t = $('#sos-t'); if (!t) return clearInterval(sosTimer);
    t.textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    $('#sos-b').textContent = ((Date.now() / 1000) % 10) < 4 ? 'Inspire' : 'Solte';
    if (!left) { clearInterval(sosTimer); sosEnd(); }
  };
  clearInterval(sosTimer); sosTimer = setInterval(tick, 250); tick();
  // Gatilho da vontade: fica salvo na hora (mesmo se a pessoa fechar) e mostra o plano "se… então…" dele
  const pickTrig = (t) => {
    t = t.trim(); if (!t) return;
    if (!sosEntry) { sosEntry = { at: new Date().toISOString(), won: false, trigger: t }; S.sos.push(sosEntry); } else sosEntry.trigger = t;
    save();
    const plan = (L.triggers(S).find(([x]) => x === t) || [])[1];
    $('#sos-plan').innerHTML = plan ? `<div class="plan" style="margin-top:10px"><b>Seu plano:</b> ${esc(plan)}</div>` : '<p class="muted" style="margin-top:10px">Anotado. Depois, em Ajustes, você pode criar um plano para esse gatilho.</p>';
  };
  $('#sos-trig').onclick = (e) => { const b = e.target.closest('[data-t]'); if (!b) return; $('#sos-trig .on')?.classList.remove('on'); b.classList.add('on'); $('#sos-other').value = ''; pickTrig(b.dataset.t); };
  $('#sos-other').onchange = (e) => { $('#sos-trig .on')?.classList.remove('on'); pickTrig(e.target.value); };
  if (sosEntry) pickTrig(sosEntry.trigger);
}
function sosEnd() {
  clearInterval(sosTimer);
  modal(`<div class="center" style="text-align:center">${mascotSVG('happy', S.mascot.color, S.mascot.acc)}<h2>A vontade passou?</h2>
    <div class="row"><button class="btn primary" data-act="sos-won">Passou! 💪</button><button class="btn soft" data-act="sos-more">Ainda não</button></div></div>`);
}

// ---------- Notificações ----------
// No navegador (PWA) só dá para notificar com o app aberto ou recente. No app instalado
// (Capacitor) as notificações são agendadas para os próximos 7 dias e chegam com o app fechado.
const Cap = window.Capacitor?.isNativePlatform?.() ? window.Capacitor : null;
const LN = Cap?.Plugins?.LocalNotifications;
const Widget = Cap?.registerPlugin ? Cap.registerPlugin('ChamaWidget') : null;

async function notify(title, body, url = '') {
  if (LN || !S.notify || !('Notification' in window) || Notification.permission !== 'granted') return;
  const reg = await navigator.serviceWorker?.getRegistration();
  const opts = { body, icon: 'icon.svg', data: { url } };
  reg ? reg.showNotification(title, opts) : new Notification(title, opts);
}
function checkNotifications() {
  const now = Date.now(), today = L.dayKey(now);
  for (const m of L.milestones(S, now)) {
    const k = `m:${S.lastUse}:${m.h}`;
    if (m.reached && !S.notified[k] && L.elapsedMs(S, now) - m.h * 36e5 < L.DAY) {
      S.notified[k] = 1; save();
      toast(`🎉 <b>${esc(m.title)}!</b> ${esc(m.text)}`, 7000);
      notify(`${S.mascot.name}: ${m.title} sem ${M().inf}! 🔥`, m.text);
    }
  }
  const [hh, mm] = (S.reminder || '20:00').split(':').map(Number), d = new Date(now);
  if (!S.checkins[today] && S.notified.rem !== today && d.getHours() * 60 + d.getMinutes() >= hh * 60 + mm) {
    S.notified.rem = today; save();
    const n = L.milestones(S, now).find((x) => x.isNext);
    notify(`${S.mascot.name}: ${L.streakDays(S, now)} dias de ofensiva! Bora fazer o check-in?`, `${pick(MASCOT_LINES[L.mascotMood(S, now)])}${n ? ` Próximo marco: ${n.title} (${n.pct}%).` : ''}`);
  }
  // Incentivo: entrega só o último horário que passou (até 3h atrás), para não acumular mensagens.
  const t = L.notifSlots(S, now - 3 * 36e5, now).pop();
  if (t && t > (S.notified.inc || 0)) {
    S.notified.inc = t; save();
    const msg = L.notifMessage(S, t);
    notify(msg.title, msg.body, msg.kind === 'vontade' ? '#sos' : '');
  }
  if (L.checkinStreak(S, now) >= 7) S.notified.ci7 = 1;
}

async function scheduleNative() {
  if (!LN) return;
  try {
    const pend = await LN.getPending();
    if (pend.notifications.length) await LN.cancel({ notifications: pend.notifications.map((n) => ({ id: n.id })) });
    if (!S.notify || !S.onboarded) return;
    const now = Date.now(), end = now + 7 * L.DAY, items = L.notifSlots(S, now, end).map((t) => ({ t, ...L.notifMessage(S, t) }));
    const [hh, mm] = (S.reminder || '20:00').split(':').map(Number);
    for (let i = 0; i < 7; i++) {
      const d = new Date(now + i * L.DAY); d.setHours(hh, mm, 0, 0);
      if (d.getTime() > now && !(i === 0 && S.checkins[L.dayKey(now)])) items.push({ t: d.getTime(), title: `${S.mascot.name} 🔥`, body: `${L.streakDays(S, d.getTime())} dias de ofensiva! Bora fazer o check-in?` });
    }
    for (const m of L.milestones(S, now)) {
      const t = Date.parse(S.lastUse) + m.h * 36e5;
      if (!m.reached && t < end) items.push({ t, title: `${m.title} sem ${M().inf}! 🎉`, body: m.text });
    }
    items.sort((a, b) => a.t - b.t);
    // iOS aceita no máximo 64 notificações pendentes.
    await LN.schedule({ notifications: items.slice(0, 60).map((x, i) => ({ id: i + 1, title: x.title, body: x.body, schedule: { at: new Date(x.t), allowWhileIdle: true }, extra: { url: x.kind === 'vontade' ? '#sos' : '' } })) });
  } catch (e) { console.warn('Chama: falha ao agendar notificações', e); }
}

// Resumo para os widgets da tela inicial. O widget calcula os dias sozinho a partir de `start`.
function pushWidget() {
  if (!Widget) return;
  const cost = S.unitsPerPack > 0 ? S.packPrice / S.unitsPerPack : 0;
  const used = S.relapses.reduce((a, r) => a + (+(r.eq ?? r.qty) || 0), 0);
  Widget.update({ data: JSON.stringify({
    start: Date.parse(S.lastUse), startedAt: Date.parse(S.startedAt), inf: M().inf, mascot: S.mascot.name || 'Faísca',
    perDay: S.unitsPerDay * cost, used: used * cost,
    stages: FLAME_STAGES.map(([d, label, [, inner, outer]]) => [d, label, outer, inner]), goals: GOALS,
  }) }).catch(() => {});
}
let nativeTimer;
const afterSave = () => { clearTimeout(nativeTimer); nativeTimer = setTimeout(() => { scheduleNative(); pushWidget(); }, 1500); };

function notifSettings() {
  return `<label for="s-plan">Mensagens de incentivo</label>
  <select id="s-plan">${Object.entries(NOTIF_PLANS).map(([k, p]) => `<option value="${k}" ${k === (S.notifPlan || 'equilibrado') ? 'selected' : ''}>${p.name}</option>`).join('')}</select>
  <p class="muted" id="s-plan-desc">${esc((NOTIF_PLANS[S.notifPlan] || NOTIF_PLANS.equilibrado).desc)}</p>
  <div class="row"><button type="button" class="btn soft small" data-act="perm">${S.notify ? '🔔 Notificações ativas' : '🔔 Ativar notificações'}</button><button type="button" class="btn soft small" data-act="ntest">Testar</button></div>`;
}

// ---------- Helpers de texto ----------
const unlockLabel = (d) => (d >= 365 ? `${d / 365} ${d >= 730 ? 'anos' : 'ano'}` : `${d} ${d === 1 ? 'dia' : 'dias'}`);
const goalLabel = (g) => ({ 180: '6 meses', 365: '1 ano' }[g] || `${g} ${g === 1 ? 'dia' : 'dias'}`);
function fmtLeft(ms) {
  const m = Math.max(0, Math.ceil(ms / 6e4)), d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60);
  return d ? `${d}d ${h}h` : `${h}h ${m % 60}min`;
}
function updateCounter() {
  const c = $('#counter'); if (!c) return;
  const s = Math.floor(L.elapsedMs(S, Date.now()) / 1000);
  c.textContent = `${Math.floor(s / 86400)}d ${String(Math.floor((s % 86400) / 3600)).padStart(2, '0')}h ${String(Math.floor((s % 3600) / 60)).padStart(2, '0')}min ${String(s % 60).padStart(2, '0')}s desde o último uso`;
}

// ---------- Render e eventos ----------
const TAB_ORDER = ['home', 'body', 'triggers', 'history', 'awards'];
let shownTab = null, swiped = false;
function render() {
  // Troca de aba pelo menu: a tela nova entra deslizando do lado certo (o arrastar faz a própria animação)
  const from = TAB_ORDER.indexOf(shownTab), to = TAB_ORDER.indexOf(tab);
  if (shownTab && shownTab !== tab && from >= 0 && to >= 0 && !swiped && !matchMedia('(prefers-reduced-motion: reduce)').matches)
    requestAnimationFrame(() => $('#view').animate([{ transform: `translateX(${to > from ? 28 : -28}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 220, easing: 'cubic-bezier(.2,.8,.2,1)' }));
  shownTab = tab; swiped = false;
  $('#modname').textContent = `${M().icon} ${M().name}`;
  document.querySelectorAll('#tb-icons button').forEach((b) => { b.classList.toggle('on', b.dataset.tab === tab); b.setAttribute('aria-selected', b.dataset.tab === tab); });
  window.chamaTabs?.sync();
  const views = { home: homeView, body: bodyView, triggers: triggersView, history: historyView, awards: awardsView, settings: settingsView };
  $('#view').innerHTML = views[tab]();
  updateCounter();
  if (tab === 'home') Fire.mount($('#fire'), L.streakDays(S, Date.now()));
  // Aviso de acessório novo liberado (uma vez por acessório)
  const unl = ACCESSORIES.filter(([id]) => L.accessoryUnlocked(S, Date.now(), id));
  if (S.onboarded && S.accSeen != null && unl.length > S.accSeen) toast(`🎁 Acessório novo para ${name()}: ${unl[unl.length - 1][1]}! Veja em Conquistas.`);
  if (S.accSeen !== unl.length) { S.accSeen = unl.length; save(); }
  // Pop-up de avaliação + Pix em dois momentos, uma vez cada: 10 min de uso e 7 dias; depois, só no botão 💬
  else maybeAskLove();
  if (tab === 'settings') bindSettings(false);
  // Administrador: aparece a caixa de feedback (o banco é quem decide quem pode ler)
  if (tab === 'settings' && window.Cloud?.user) Cloud.isAdmin().then((ok) => { const c = $('#acct'); if (ok && c && !$('#acct [data-act=inbox]')) c.insertAdjacentHTML('beforeend', '<button type="button" class="btn primary small" style="margin-top:10px" data-act="inbox">📊 Painel do administrador</button>'); });
  if (tab === 'awards') $('#m-name').onchange = (e) => { S.mascot.name = e.target.value.trim() || 'Faísca'; save(); toast(`Prazer, eu sou ${name()}!`); };
  window.scrollTo(0, 0);
}

function bindSettings(onboarding) {
  const f = $('#settings');
  // Atualiza rótulos e perguntas conforme o vício escolhido (e o nome do hábito personalizado).
  const sync = () => {
    const key = $('#s-mod').value, isC = key === 'custom';
    $('#w-custom').hidden = !isC; $('#s-custom').required = isC;
    const m = L.mod({ ...S, module: key, customName: $('#s-custom').value });
    if ($('#q-last')) { $('#q-last').textContent = m.q.last; $('#q-upd').textContent = m.q.perDay; $('#q-price').textContent = m.q.price || ''; $('#q-price').closest('.step').dataset.skip = m.q.price ? '' : '1'; }
  };
  $('#s-custom').oninput = sync;
  $('#s-mod').onchange = (e) => { sync(); const m = MODULES[e.target.value]; $('#l-upd').textContent = m.perDayLabel; $('#l-price').textContent = m.packLabel; $('#s-upd').value = m.unitsPerDay; $('#s-upp').value = m.unitsPerPack; if ($('#w-upp')) $('#w-upp').hidden = m.unitsPerPack <= 1;
    if (!m.q.price) $('#s-price').value = 0;
  };
  f.onsubmit = (e) => {
    e.preventDefault();
    const modChanged = S.module !== $('#s-mod').value, last = new Date($('#s-last').value).getTime();
    if (!last || last > Date.now()) return toast('A data do último uso precisa estar no passado.');
    if (onboarding === 'add') S = L.addHabit(S, $('#s-mod').value);
    S.module = $('#s-mod').value; S.customName = $('#s-custom').value.trim();
    S.lastUse = new Date(last).toISOString();
    if (onboarding || Date.parse(S.startedAt) > last) S.startedAt = S.lastUse;
    S.unitsPerDay = Math.max(0, +$('#s-upd').value || 0); S.unitsPerPack = Math.max(1, +$('#s-upp').value || 1); S.packPrice = Math.max(0, +$('#s-price').value || 0);
    S.reason = $('#s-reason').value.trim();
    if (onboarding === 'add') S.triggers = null;
    else if (onboarding) { S.mascot.name = $('#s-mname').value.trim() || 'Faísca'; S.notifPlan = $('#s-plan').value; S.onboarded = true; S.triggers = null; }
    else {
      S.reminder = $('#s-rem').value || '20:00'; S.notifPlan = $('#s-plan').value;
      const lines = $('#s-trig').value.split('\n').map((l) => l.split('|').map((x) => x.trim())).filter((l) => l[0]);
      S.triggers = modChanged ? null : lines.length ? lines.map(([t, p]) => [t, p || '']) : null;
    }
    save(); line = null; closeModal(); tab = 'home'; render();
    toast(onboarding === 'add' ? `Nova ofensiva acesa: ${esc(M().name)} 🔥` : onboarding ? `Ofensiva acesa! ${name()} está contigo. 🔥` : 'Salvo ✓');
  };
}

document.addEventListener('click', async (e) => {
  const el = e.target.closest('[data-tab],[data-act],[data-cal],[data-color],[data-acc],[data-name]'); if (!el) return;
  if (el.dataset.name) {
    const inp = $('#' + el.dataset.for); inp.value = el.dataset.name;
    document.querySelectorAll('.name-opt').forEach((b) => { b.classList.toggle('on', b === el); b.setAttribute('aria-pressed', b === el); });
    const h = $('#hello'); if (h) h.textContent = `Oi! Eu sou ${el.dataset.name} 🔥`;
    return inp.dispatchEvent(new Event('change'));
  }
  if (el.dataset.tab) { tab = el.dataset.tab; closeModal(); return render(); }
  if (el.dataset.cal) { calOffset += +el.dataset.cal; return render(); }
  if (el.dataset.color) { S.mascot.color = el.dataset.color; save(); return render(); }
  if (el.dataset.acc) { S.mascot.acc = el.dataset.acc; save(); return render(); }
  const act = el.dataset.act;
  if (act === 'rate') { S.rating = +el.dataset.v; save(); return feedbackForm('rate'); }
  if (act === 'bug') return feedbackForm('bug');
  if (act === 'help') return modal(`<h2>Fale com a gente 💬</h2>
    <div class="help-list"><button class="btn soft" data-act="rate-open">⭐ Avaliar o Chama</button>
    <button class="btn soft" data-act="bug">🐞 Relatar um problema</button>
    <button class="btn soft" data-act="idea">💡 Dar uma sugestão</button>
    <button class="btn soft" data-act="pix">💛 Contribuir com Pix</button>
    <button class="btn soft" data-act="close">Fechar</button></div>`);
  if (act === 'rate-open') return askLove(true);
  if (act === 'idea') return feedbackForm('idea');
  if (act === 'pix') return pixView();
  if (act === 'fb-send') return sendFeedback(el.dataset.kind);
  if (act === 'pix-copy') { try { await navigator.clipboard.writeText(CONTACT.pix); toast('Chave Pix copiada. Obrigado de coração! 💛'); } catch (e) { toast(`Copie a chave: ${esc(CONTACT.pix)}`, 8000); } return; }
  if (act === 'habit') { S = L.switchHabit(S, +el.dataset.i); save(); line = null; return render(); }
  if (act === 'addhabit') return addHabitFlow();
  if (act === 'rmhabit') return ask(`Parar de acompanhar ${esc(M().name)}? O histórico desse vício será apagado.`, 'Remover', () => { S = L.removeHabit(S); save(); tab = 'home'; render(); toast('Removido.'); });
  if (act === 'theme') { S.theme = el.dataset.v; save(); applyTheme(); return render(); }
  if (act === 'clean') {
    S.checkins[L.dayKey(Date.now())] = 'clean'; save(); line = pick(MASCOT_LINES.proud); render(); confetti();
    Fire.celebrate(); toast(`🔥 Vitória! ${esc(line)}`);
  }
  if (act === 'relapse') relapseForm();
  if (act === 'close') closeModal();
  if (act === 'sos') { sosEntry = null; sos(); }
  if (act === 'sos-end') sosEnd();
  if (act === 'sos-more') sos();
  if (act === 'sos-won') { if (sosEntry) sosEntry.won = true; else S.sos.push({ at: new Date().toISOString(), won: true }); sosEntry = null; save(); closeModal(); confetti(); toast(`🛡️ Vontade vencida! Já são ${S.sos.filter((x) => x.won).length} vitórias.`); render(); }
  if (act === 'perm') {
    if (LN) S.notify = (await LN.requestPermissions()).display === 'granted';
    else if ('Notification' in window) S.notify = (await Notification.requestPermission()) === 'granted';
    else return toast('Este navegador não suporta notificações.');
    save(); el.textContent = S.notify ? '🔔 Notificações ativas' : '🔔 Ativar notificações';
    toast(S.notify ? 'Notificações ativadas 🔔' : 'Permissão negada. Dá para ativar nas configurações do celular.');
  }
  if (act === 'ntest') {
    const msg = L.notifMessage(S, Date.now());
    if (!S.notify) return toast('Ative as notificações primeiro.');
    if (LN) await LN.schedule({ notifications: [{ id: 999, title: msg.title, body: msg.body, schedule: { at: new Date(Date.now() + 3000) } }] });
    else notify(msg.title, msg.body);
    toast(`Exemplo: ${esc(msg.body)}`, 6000);
  }
  if (act === 'trigreset') { $('#s-trig').value = L.mod(S).triggers.map(([t, p]) => `${t} | ${p}`).join('\n'); }
  if (act === 'sample') S.onboarded ? ask('Substituir seus dados pelos dados de exemplo?', 'Substituir', loadSample) : loadSample();
  if (act === 'login') return login();
  if (act === 'inbox') return inbox();
  if (act === 'fb-del') return Cloud.delFeedback(el.dataset.id).then(() => { el.closest('.fb-item').remove(); toast('Apagado.'); }).catch(() => toast('Não consegui apagar agora.'));
  if (act === 'logout') return ask('Sair da conta? Seu progresso continua neste aparelho e na sua conta.', 'Sair', () => Cloud.signOut());
  if (act === 'reset') ask(`Apagar todos os dados deste aparelho${window.Cloud?.user ? ' e a cópia na sua conta' : ''}? Isso não pode ser desfeito.`, 'Apagar tudo', () => { if (window.Cloud?.user) Cloud.remove().then(() => Cloud.signOut()).catch(() => {}); try { localStorage.removeItem(KEY); } catch (e) { /* sem armazenamento */ } S = L.defaultState(); onboard(); });
});

document.addEventListener('change', (e) => {
  if (e.target.id === 's-plan') $('#s-plan-desc').textContent = NOTIF_PLANS[e.target.value].desc;
});

function onboardingView(add = false) {
  const upp = M().unitsPerPack > 1;
  return wizShell('settings', add ? 'Acender essa ofensiva 🔥' : 'Começar minha ofensiva 🔥', [
    `${add ? '' : `<div class="center" style="text-align:center">${mascotSVG('happy', S.mascot.color, 'none')}<h2 id="hello">Oi! Eu sou ${name()} 🔥</h2>
     <p>Vou te acompanhar dia a dia, sem bronca e sem julgamento. Seus dados ficam neste aparelho.</p>
     <button type="button" class="btn soft google" data-act="login">Já usei o Chama: entrar na minha conta</button></div>`}
     <h2 class="q">${add ? 'Qual outro vício você quer superar?' : 'Do que você quer se livrar?'}</h2>
     <select id="s-mod" aria-label="Do que você quer se livrar">${Object.entries(MODULES).map(([k, m]) => `<option value="${k}" ${k === S.module ? 'selected' : ''}>${m.icon} ${m.name}</option>`).join('')}</select>
     <div id="w-custom" ${S.module === 'custom' ? '' : 'hidden'}><label for="s-custom">Qual é o hábito? (ex.: vape, maconha, roer unha)</label><input id="s-custom" maxlength="30" value="${esc(S.customName || '')}" ${S.module === 'custom' ? 'required' : ''}></div>
     ${add ? '<p class="muted">Cada vício ganha a sua própria ofensiva. Você troca entre eles no topo da tela inicial.</p>' : '<button type="button" class="btn soft small" style="margin-top:14px" data-act="sample">Só quero ver com dados de exemplo</button>'}`,
    `<h2 class="q" id="q-last">${esc(M().q.last)}</h2><input id="s-last" type="datetime-local" value="${toLocalInput(S.lastUse)}" max="${toLocalInput(Date.now())}" required aria-label="Data e hora da última vez">
     <p class="muted">Se você está parando agora, é só seguir.</p>`,
    `<h2 class="q" id="q-upd">${esc(M().q.perDay)}</h2><label for="s-upd" id="l-upd" class="sr">${esc(M().perDayLabel)}</label><input id="s-upd" type="number" inputmode="decimal" min="0" step="0.5" value="${S.unitsPerDay}">
     <div id="w-upp" ${upp ? '' : 'hidden'}><label for="s-upp">Quantos vêm num maço?</label><input id="s-upp" type="number" inputmode="numeric" min="1" value="${S.unitsPerPack}"></div>`,
    `<h2 class="q" id="q-price">${esc(M().q.price || '')}</h2><label for="s-price" id="l-price">${esc(M().packLabel)}</label><input id="s-price" type="number" inputmode="decimal" min="0" step="0.01" value="${S.packPrice}">
     <p class="muted">É com isso que eu calculo quanto você está economizando.</p>`,
    `<h2 class="q">Qual é o seu motivo para parar?</h2><textarea id="s-reason" placeholder="Ex.: quero ter fôlego para jogar bola com meus filhos">${esc(S.reason)}</textarea>
     <p class="muted">Eu vou te lembrar dele nas horas difíceis.</p>`,
    ...(add ? [] : [namePicker('s-mname'),
    `<h2 class="q">Posso te mandar mensagens de incentivo?</h2>
     <p>Estudos mostram que mensagens de apoio no celular aumentam bastante a chance de parar de vez. Você escolhe quantas quer receber.</p>
     ${notifSettings()}`]),
  ]);
}
// ---------- Avaliação, problemas e contribuição ----------
// Sem servidor: a mensagem abre no app de e-mail da pessoa, já preenchida, e ela decide se envia.
function feedbackForm(kind) {
  const rate = kind === 'rate', st = '★'.repeat(S.rating || 0) + '☆'.repeat(5 - (S.rating || 0));
  const idea = kind === 'idea';
  modal(`<h2>${rate ? `Obrigado pela nota! ${st}` : idea ? '💡 Dar uma sugestão' : '🐞 Relatar um problema'}</h2>
    <label for="fb-text">${rate ? (S.rating >= 4 ? 'O que você mais gosta? E o que podemos melhorar?' : 'O que podemos melhorar para te ajudar mais?') : idea ? 'O que você gostaria de ver no Chama?' : 'O que aconteceu? Conte o que você estava fazendo e o que apareceu na tela.'}</label>
    <textarea id="fb-text" placeholder="${rate ? 'Ex.: adoro o foguinho, mas queria...' : 'Ex.: toquei em Salvar nos Ajustes e nada aconteceu'}"></textarea>
    <p class="muted">Sua mensagem fica guardada para quem faz o Chama ler. Seus dados do Chama não são enviados, só o que você escrever aqui${kind === 'bug' ? ' e o modelo do aparelho' : ''}.</p>
    <div class="row"><button class="btn soft" data-act="close">Agora não</button><button class="btn primary" data-act="fb-send" data-kind="${kind}">Enviar</button></div>`);
  $('#fb-text').focus();
}
async function sendFeedback(kind) {
  const text = $('#fb-text').value.trim().slice(0, 4000), btn = $('[data-act=fb-send]');
  if (kind !== 'rate' && !text) return toast('Escreva rapidinho a sua mensagem.');
  btn.disabled = true; btn.textContent = 'Enviando…';
  try {
    await Cloud.sendFeedback({ kind, text, stars: kind === 'rate' ? (S.rating || 0) : 0, at: Date.now(), v: CONTACT.version,
      ...(kind === 'bug' ? { device: `${navigator.userAgent} · ${screen.width}x${screen.height}`.slice(0, 300) } : {}) });
    closeModal(); return toast('Obrigado! Sua mensagem ajuda o Chama a melhorar. 💛');
  } catch (e) { btn.disabled = false; btn.textContent = 'Enviar'; }
  // Sem internet ou servidor fora: oferece mandar por e-mail
  if (!CONTACT.email) return toast('Não consegui enviar agora. Confira a internet e tente de novo.');
  const subject = kind === 'rate' ? `Avaliação do Chama: ${S.rating}/5` : kind === 'idea' ? 'Sugestão para o Chama' : 'Problema no Chama';
  const body = `${text}\n\n---\nChama ${CONTACT.version}${kind === 'bug' ? `\nAparelho: ${navigator.userAgent}\nTela: ${screen.width}x${screen.height}` : ''}`;
  location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  closeModal(); toast('Obrigado! Sua mensagem ajuda o Chama a melhorar. 💛');
}
// Painel do administrador (só contas na coleção admins): usuários com conta, ativos, ofensivas e o feedback
async function inbox() {
  modal('<h2>📊 Painel do Chama</h2><p class="muted">Carregando…</p>');
  let list, stats;
  try { [list, stats] = await Promise.all([Cloud.listFeedback(), Cloud.listStats()]); } catch (e) { return modal('<h2>📊 Painel do Chama</h2><p>Não consegui abrir agora. Confira a internet.</p><button class="btn soft" data-act="close">Fechar</button>'); }
  const now = Date.now(), days = (x) => Math.max(0, Math.floor((now - x.since) / L.DAY));
  const act7 = stats.filter((x) => now - x.at < 7 * L.DAY).length, act1 = stats.filter((x) => now - x.at < L.DAY).length;
  const streaks = stats.map(days).sort((a, b) => b - a), avgS = streaks.length ? Math.round(streaks.reduce((a, b) => a + b, 0) / streaks.length) : 0;
  const ago = (t) => { const d = Math.floor((now - t) / L.DAY); return d ? `há ${d} ${d === 1 ? 'dia' : 'dias'}` : 'hoje'; };
  const top = [...stats].sort((a, b) => days(b) - days(a)).slice(0, 50);
  const icon = { rate: '⭐ Avaliação', bug: '🐞 Problema', idea: '💡 Sugestão' };
  const n = (k) => list.filter((x) => x.kind === k).length, rated = list.filter((x) => x.kind === 'rate' && x.stars);
  const avg = rated.length ? (rated.reduce((a, x) => a + x.stars, 0) / rated.length).toFixed(1) : '–';
  modal(`<h2>📊 Painel do Chama</h2>
    <div class="adm-grid">
      <div class="tile"><b class="adm-n">${stats.length}</b><span class="muted">com conta</span></div>
      <div class="tile"><b class="adm-n">${act7}</b><span class="muted">ativos (7 dias)</span></div>
      <div class="tile"><b class="adm-n">${act1}</b><span class="muted">ativos hoje</span></div>
      <div class="tile"><b class="adm-n">${avgS}</b><span class="muted">dias de ofensiva (média)</span></div>
    </div>
    <details class="card sec"><summary>🔥 Ofensivas (${stats.length})</summary><div class="sec-body">
      ${top.length ? top.map((x, i) => `<div class="adm-row"><span>${i + 1}. ${esc((MODULES[x.mod] || { icon: '✨', name: x.mod }).icon)} ${esc((MODULES[x.mod] || { name: x.mod }).name)}${x.n > 1 ? ` +${x.n - 1}` : ''}</span><b>${days(x)} d</b><span class="muted" style="font-size:.75rem">recorde ${Math.max(x.best, days(x))} · ${ago(x.at)}</span></div>`).join('') : '<p class="muted">Ninguém com conta ainda.</p>'}
      <p class="muted">Anônimo: só números, sem e-mail nem anotações. Aparece quem entrou numa conta.</p></div></details>
    <h3 style="margin-top:16px">Mensagens</h3>
    <p class="muted">${list.length} mensagens · ${n('bug')} problemas · ${n('idea')} sugestões · ${n('rate')} avaliações (média ${avg} ★)</p>
    ${list.length ? list.map((x) => `<div class="card fb-item"><b>${icon[x.kind] || esc(x.kind)}</b>${x.stars ? ` ${'★'.repeat(x.stars)}${'☆'.repeat(5 - x.stars)}` : ''}
      <span class="muted"> · ${new Date(x.at).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })} · v${esc(x.v || '')}</span>
      ${x.text ? `<p style="white-space:pre-wrap;margin:8px 0">${esc(x.text)}</p>` : ''}${x.device ? `<p class="muted" style="font-size:.75rem;word-break:break-all">${esc(x.device)}</p>` : ''}
      <button type="button" class="btn soft small" data-act="fb-del" data-id="${esc(x.id)}">Apagar</button></div>`).join('') : '<p>Nenhuma mensagem ainda.</p>'}
    <button class="btn soft" data-act="close">Fechar</button>`);
}
function maybeAskLove() {
  if (tab !== 'home' || !S.onboarded || !$('#modal').hidden) return;
  if (!S.askedRate && Date.now() - Date.parse(S.startedAt) > 7 * L.DAY) { S.askedRate = 1; S.askedRateMin = 1; save(); return askLove('week'); }
  if (!S.askedRateMin && (S.useMs || 0) >= 10 * 60e3) { S.askedRateMin = 1; save(); askLove('min'); }
}
// Conta só o tempo com o app aberto na tela. Grava direto (sem save) para não reagendar notificações a cada 30 s.
setInterval(() => {
  if (document.hidden || !S.onboarded) return;
  S.useMs = (S.useMs || 0) + 30e3;
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* sem armazenamento */ }
  maybeAskLove();
}, 30e3);
function askLove(when) {
  const manual = !when || when === true;
  modal(`<div class="center" style="text-align:center">${mascotSVG('proud', S.mascot.color, S.mascot.acc)}
    <h2>${manual ? 'Avaliar o Chama' : when === 'week' ? 'Uma semana juntos! 🔥' : 'Oi! Posso te perguntar uma coisa? 🔥'}</h2><p>Como está sendo o Chama para você?</p>
    <div class="stars" style="justify-content:center">${[1, 2, 3, 4, 5].map((n) => `<button type="button" data-act="rate" data-v="${n}" aria-label="${n} ${n === 1 ? 'estrela' : 'estrelas'}">★</button>`).join('')}</div>
    <p class="muted" style="margin-top:14px">O Chama é gratuito e sem anúncios. Se ele está te ajudando, você pode contribuir com qualquer valor.</p>
    <button class="btn soft" data-act="pix">💛 Contribuir com Pix</button>
    <button class="btn soft" style="margin-top:8px" data-act="close">Agora não</button>
    ${manual ? '' : `<p class="muted">${when === 'week' ? 'Não vou perguntar de novo.' : 'Só pergunto de novo daqui a uma semana.'} Isso fica sempre no botão 💬 lá em cima.</p>`}</div>`);
}
function pixView() {
  modal(`<div class="center" style="text-align:center"><h2>💛 Contribuir com o Chama</h2>
    <p>O Chama é e sempre vai ser gratuito, sem anúncios. Se ele te ajudou e você quiser, qualquer valor ajuda a manter o projeto vivo.</p>
    ${CONTACT.pix ? `<p class="label">Chave Pix</p><p class="pix">${esc(CONTACT.pix)}</p>
    <button class="btn primary" data-act="pix-copy">Copiar chave Pix</button>
    <p class="muted">Depois é só abrir o app do seu banco, escolher Pix → Pix com chave e colar.</p>` : '<p class="muted">A chave Pix ainda não foi configurada neste app.</p>'}
    <button class="btn soft" style="margin-top:10px" data-act="close">Fechar</button></div>`);
}

function onboard() { modal(onboardingView()); wizard($('#settings'), false); bindSettings(true); }
// Novo vício: o formulário mostra um rascunho; só vira vício de verdade ao concluir (Cancelar não muda nada).
function addHabitFlow() {
  const used = L.habits(S).map((h) => h.module), free = Object.keys(MODULES).find((k) => !used.includes(k) && k !== 'custom') || 'custom';
  const real = S; S = L.addHabit(S, free);
  modal(onboardingView(true)); S = real;
  wizard($('#settings'), true); bindSettings('add');
}
document.getElementById('btn-settings').onclick = () => { tab = tab === 'settings' ? 'home' : 'settings'; render(); }; // tocar de novo na engrenagem também fecha

// Tema: claro (padrão), escuro ou automático (segue o celular).
const darkMQ = matchMedia('(prefers-color-scheme: dark)');
function applyTheme() {
  const dark = S.theme === 'escuro' || (S.theme === 'auto' && darkMQ.matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', dark ? '#0b0b0f' : '#f5f5f7');
}
darkMQ.addEventListener('change', applyTheme);
applyTheme();

// ---------- Login com Google e progresso na conta (cloud.js) ----------
const GOOGLE_G = '<svg viewBox="0 0 48 48" width="18" height="18" aria-hidden="true" style="vertical-align:-3px;margin-right:6px"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';
// Mensagens do Firebase em português (as mais comuns)
const AUTH_ERR = {
  'auth/invalid-email': 'Esse e-mail não parece certo.',
  'auth/missing-password': 'Digite a senha.',
  'auth/weak-password': 'A senha precisa ter pelo menos 8 caracteres, com letra e número.',
  'auth/password-does-not-meet-requirements': 'A senha precisa ter pelo menos 8 caracteres, com letra e número.',
  'auth/email-already-in-use': 'Já existe uma conta com esse e-mail. Toque em "Já tenho conta: entrar".',
  'auth/invalid-credential': 'E-mail ou senha errados.',
  'auth/wrong-password': 'E-mail ou senha errados.',
  'auth/user-not-found': 'Não achei conta com esse e-mail. Toque em "Criar conta".',
  'auth/too-many-requests': 'Muitas tentativas. Espere um pouco e tente de novo.',
  'auth/network-request-failed': 'Sem internet. Confira a conexão e tente de novo.',
  'chama/no-user': 'Não achei esse nome de usuário.',
  'chama/username-taken': 'Esse nome de usuário já está em uso. Escolha outro.',
};
const authMsg = (e) => AUTH_ERR[e?.code] || 'Não consegui agora. Confira a internet e tente de novo.';
const EYE = (on) => on ? '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M2.1 3.5 3.5 2.1l18.4 18.4-1.4 1.4-3.2-3.2A11 11 0 0 1 12 20C6.5 20 2.4 16.2 1 12c.6-1.8 1.8-3.6 3.4-5.1L2.1 3.5zm5.7 5.7A5 5 0 0 0 14.8 16l-1.6-1.6a3 3 0 0 1-3.6-3.6L7.8 9.2zM12 4c5.5 0 9.6 3.8 11 8-.5 1.5-1.4 3-2.6 4.2l-2.9-2.9A5 5 0 0 0 10.7 7.5L8.6 5.4C9.7 4.5 10.8 4 12 4z"/></svg>' : '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path fill="currentColor" d="M12 4c5.5 0 9.6 3.8 11 8-1.4 4.2-5.5 8-11 8S2.4 16.2 1 12c1.4-4.2 5.5-8 11-8zm0 3a5 5 0 1 0 0 10 5 5 0 0 0 0-10zm0 2a3 3 0 1 1 0 6 3 3 0 0 1 0-6z"/></svg>';
// Regras da senha nova (também valem no Firebase: Authentication → Política de senha)
const passProblem = (p) => p.length < 8 ? 'A senha precisa ter pelo menos 8 caracteres.' : !/[A-Za-zÀ-ÿ]/.test(p) || !/\d/.test(p) ? 'A senha precisa ter pelo menos uma letra e um número.' : '';
const pwField = (id, label, ac) => `<label for="${id}">${label}</label><div class="pw"><input id="${id}" type="password" autocomplete="${ac}" maxlength="100"><button type="button" class="eye" data-for="${id}" aria-label="Mostrar senha" aria-pressed="false">${EYE(false)}</button></div>`;
// Tela de login: Google ou e-mail e senha (criar conta / entrar / esqueci a senha)
// ---------- Perfil: nome completo, nascimento e nome de usuário (único) ----------
const profFields = () => `<label for="pf-name">Nome completo</label><input id="pf-name" autocomplete="name" maxlength="80">
  <label for="pf-birth">Data de nascimento</label><input id="pf-birth" type="date" min="1900-01-01" max="${L.dayKey(Date.now())}">
  <label for="pf-user">Nome de usuário (para entrar)</label><input id="pf-user" autocapitalize="none" autocomplete="off" spellcheck="false" maxlength="20" placeholder="ex.: lucas.silva">
  <p class="muted" id="pf-user-st" style="margin:2px 0 0" aria-live="polite">Letras minúsculas, números, ponto ou _ (3 a 20).</p>`;
function readProfile() {
  const name = $('#pf-name').value.trim().replace(/\s+/g, ' '), birth = $('#pf-birth').value, username = Cloud.normUser($('#pf-user').value);
  if (name.length < 3 || !name.includes(' ')) return { bad: 'Digite o nome completo (nome e sobrenome).' };
  if (!birth || birth < '1900-01-01' || birth >= L.dayKey(Date.now())) return { bad: 'Confira a data de nascimento.' };
  if (!/^[a-z0-9._]{3,20}$/.test(username)) return { bad: 'Nome de usuário: 3 a 20 letras minúsculas, números, ponto ou _.' };
  return { p: { name, birth, username } };
}
// Mostra na hora se o nome de usuário está livre
function bindUserCheck() {
  let t = 0; const st = $('#pf-user-st');
  $('#pf-user').oninput = (e) => {
    clearTimeout(t); const u = Cloud.normUser(e.target.value);
    if (e.target.value !== u) e.target.value = u;
    if (!/^[a-z0-9._]{3,20}$/.test(u)) { st.textContent = 'Letras minúsculas, números, ponto ou _ (3 a 20).'; st.style.color = ''; return; }
    st.textContent = 'Verificando…'; st.style.color = '';
    t = setTimeout(() => Cloud.userFree(u).then((ok) => { if (Cloud.normUser($('#pf-user')?.value) !== u) return; st.textContent = ok ? `✓ @${u} está disponível` : `✗ @${u} já está em uso`; st.style.color = ok ? '#1a9b4b' : '#d33'; }).catch(() => { st.textContent = ''; }), 400);
  };
}
// Nome de usuário → e-mail da conta (para entrar com o nome)
async function toEmail(id) {
  if (id.includes('@') && !id.startsWith('@')) return id;
  const e = await Cloud.emailFor(id); if (!e) throw { code: 'chama/no-user' }; return e;
}
// Quem entrou sem perfil (pelo Google, por exemplo) completa uma vez
function profileForm(msg = '') {
  modal(`<div class="login"><h2>Complete seu cadastro</h2><p class="muted">Só você vê esses dados. O nome de usuário serve para entrar no Chama.</p>
    ${profFields()}<p class="err" id="lg-err" role="alert" aria-live="polite">${esc(msg)}</p>
    <button type="button" class="btn primary" id="pf-save">Salvar</button><button type="button" class="link" data-act="logout">Sair da conta</button></div>`);
  bindUserCheck();
  $('#pf-save').onclick = async (e) => {
    const r = readProfile(); if (r.bad) return ($('#lg-err').textContent = r.bad);
    e.currentTarget.disabled = true;
    try { await Cloud.saveProfile(r.p); closeModal(); toast('Cadastro completo ✓'); if (tab === 'settings') render(); }
    catch (er) { if ($('#lg-err')) $('#lg-err').textContent = authMsg(er); } finally { if ($('#pf-save')) $('#pf-save').disabled = false; }
  };
}
// Depois de entrar: se ainda não tem perfil, pede (assim que não houver outra janela aberta)
function ensureProfile() {
  if (!window.Cloud?.user || Cloud.creating) return;
  Cloud.getProfile().then((p) => {
    if (!p) { if ($('#modal').hidden) profileForm(); else needProfile = true; }
    if (tab === 'settings') render();
  }).catch(() => {});
}
// Entrar (quem já tem conta: senha uma vez) e Criar conta (janela própria: senha 2 vezes + regras)
function login(mode = 'in', mail = '') {
  const up = mode === 'up';
  modal(`<div class="login"><h2>${up ? 'Criar conta' : 'Salvar meu progresso'}</h2>
    <p class="muted">${up ? 'Seu progresso fica salvo na sua conta e volta em qualquer celular.' : 'Entre para não perder nada se trocar ou formatar o celular.'} Nome e nascimento só você vê; quem faz o Chama vê apenas números anônimos (como dias de ofensiva).</p>
    <button type="button" class="btn soft google" id="lg-google">${GOOGLE_G} Continuar com Google</button>
    <div class="or"><span>ou com e-mail</span></div>
    ${up ? profFields() : ''}
    <label for="lg-email">${up ? 'E-mail' : 'E-mail ou nome de usuário'}</label><input id="lg-email" type="${up ? 'email' : 'text'}" autocapitalize="none" autocomplete="${up ? 'email' : 'username'}" inputmode="email" maxlength="120" value="${esc(mail)}">
    ${pwField('lg-pass', 'Senha', up ? 'new-password' : 'current-password')}
    ${up ? `${pwField('lg-pass2', 'Repetir a senha', 'new-password')}<p class="muted" style="margin:2px 0 0">Mínimo 8 caracteres, com letra e número.</p>` : ''}
    <p class="err" id="lg-err" role="alert" aria-live="polite"></p>
    <button type="button" class="btn primary" id="lg-go">${up ? 'Criar conta' : 'Entrar'}</button>
    ${up ? '<button type="button" class="link" id="lg-swap">Já tenho conta: entrar</button>'
      : '<button type="button" class="link" id="lg-reset">Esqueci a senha</button><button type="button" class="btn soft" id="lg-swap">Não tem conta? Criar conta</button>'}
    <button type="button" class="link" data-act="close">Agora não</button></div>`);
  const err = (m) => { $('#lg-err').textContent = m; }, email = () => $('#lg-email').value.trim(), pass = () => $('#lg-pass').value;
  const run = async (btn, fn) => {
    err(''); btn.disabled = true;
    try { await fn(); if (!$('#lg-err')) return; closeModal(); } catch (e) { if ($('#lg-err')) err(authMsg(e)); } finally { btn.disabled = false; }
  };
  // Já baixa o Firebase: o botão do Google só libera quando estiver pronto (a janela do Google abre na hora do toque)
  const g = $('#lg-google'), gHtml = g.innerHTML; g.disabled = true; g.textContent = 'Preparando o login…';
  Cloud.init().then(() => { if (g.isConnected) { g.disabled = false; g.innerHTML = gHtml; } }).catch(() => { if (g.isConnected) { g.disabled = false; g.innerHTML = gHtml; err('Sem internet agora. Confira a conexão e tente de novo.'); } });
  g.onclick = () => run(g, () => Cloud.signIn());
  // Olho: mostra/esconde a senha digitada
  $('#modal').querySelectorAll('.eye').forEach((b) => b.onclick = () => {
    const i = $('#' + b.dataset.for), show = i.type === 'password';
    i.type = show ? 'text' : 'password'; b.innerHTML = EYE(show);
    b.setAttribute('aria-pressed', show); b.setAttribute('aria-label', show ? 'Esconder senha' : 'Mostrar senha');
  });
  $('#lg-go').onclick = (e) => {
    if (!up) return run(e.currentTarget, async () => Cloud.signInEmail(await toEmail(email()), pass()));
    const pr = readProfile(); if (pr.bad) return err(pr.bad);
    const bad = passProblem(pass()); if (bad) return err(bad);
    if (pass() !== $('#lg-pass2').value) return err('As duas senhas não são iguais.');
    run(e.currentTarget, async () => {
      if (!(await Cloud.userFree(pr.p.username))) throw { code: 'chama/username-taken' };
      try { await Cloud.signUp(email(), pass(), pr.p); toast(`Conta criada! Bem-vindo, ${esc(pr.p.name.split(' ')[0])} 🔥`); }
      catch (er) { if (er.code === 'chama/username-taken' && Cloud.user) { needProfile = false; return profileForm(authMsg(er)); } throw er; } // conta criada, só o nome foi pego: escolhe outro
    });
  };
  $('#lg-swap').onclick = () => login(up ? 'in' : 'up', email().includes('@') ? email() : ''); // leva o e-mail já digitado
  if (up) bindUserCheck();
  if (!up) $('#lg-reset').onclick = async () => {
    if (!email()) return err('Digite seu e-mail acima e toque de novo em "Esqueci a senha".');
    try { await Cloud.resetPass(await toEmail(email())); err(''); toast('Se houver conta com esse e-mail, chegou um link para criar uma senha nova.'); } catch (e) { err(authMsg(e)); }
  };
  // Enter no teclado do celular = botão principal
  $('#modal').querySelectorAll('input').forEach((i) => i.onkeydown = (e) => { if (e.key === 'Enter') $('#lg-go').click(); });
}
// Usa o progresso da conta neste aparelho (sem mandar de volta para a nuvem)
function useRemote(remote) {
  S = { ...L.defaultState(), ...remote, cloud: 1, theme: S.theme };
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* sem armazenamento */ }
  closeModal(); tab = 'home'; applyTheme(); render(); toast(`Progresso recuperado! Bem-vindo de volta. ${name()} sentiu sua falta 🔥`);
}
Cloud.onUser = async (u) => {
  const was = S.cloud;
  if (!u) { if (was) { S.cloud = 0; save(); toast('Você saiu da conta. O progresso continua neste aparelho.'); } if (tab === 'settings') render(); return; }
  let remote = null;
  try { remote = await Cloud.pull(); } catch (e) { return toast('Entrei na sua conta, mas não consegui ler o progresso salvo. Tente de novo mais tarde.'); }
  if (!remote?.onboarded) { S.cloud = 1; save(); Cloud.push(S, true); if (!was) toast('Conectado! Seu progresso agora é salvo na sua conta ✓'); }
  else if (!S.onboarded) useRemote(remote); // aparelho novo: só recupera
  else if (was) { if ((remote.savedAt || 0) > (S.savedAt || 0)) useRemote(remote); else Cloud.push(S, true); } // mais novo vence
  else ask(`Sua conta já tem um progresso salvo (${L.streakDays(remote, Date.now())} dias de ofensiva). Qual você quer usar?`, 'O da conta', () => useRemote(remote), 'O deste aparelho', () => { S.cloud = 1; save(); Cloud.push(S, true); toast('Pronto: o progresso deste aparelho foi salvo na sua conta ✓'); });
  if (tab === 'settings') render();
  ensureProfile();
};
// Quem já entrou antes: conecta em segundo plano, depois da tela aparecer
// (ou voltando do login do Google pela própria página: o celular saiu do app e voltou)
if (S.cloud || sessionStorage.getItem('chama-auth')) { sessionStorage.removeItem('chama-auth'); setTimeout(() => Cloud.init().catch(() => {}), S.cloud ? 1500 : 0); }

// Arrastar para o lado: a tela acompanha o dedo e desliza para a próxima, na ordem do menu de baixo.
// Só transform (leve). #view tem touch-action: pan-y, então a rolagem vertical continua com o navegador.
(() => {
  const view = $('#view'); let sx = 0, sy = 0, st = 0, ok = false, dir = 0, dx = 0;
  const order = () => [...document.querySelectorAll('#tabbar [data-tab]')];
  const at = (b) => b.findIndex((x) => x.dataset.tab === tab);
  const move = (x, ms = 0) => { view.style.transition = ms ? `transform ${ms}ms cubic-bezier(.2,.8,.2,1)` : 'none'; view.style.transform = x ? `translateX(${x}px)` : ''; };
  view.addEventListener('touchstart', (e) => {
    const t = e.touches[0]; sx = t.clientX; sy = t.clientY; st = Date.now(); dir = 0; dx = 0;
    // fora: o foguinho (tem vento), campos, listas que rolam de lado e as bordas da tela (gesto de voltar do celular)
    ok = e.touches.length === 1 && sx > 24 && sx < innerWidth - 24 && at(order()) >= 0 && !e.target.closest('canvas, input, textarea, select, .habits');
  }, { passive: true });
  view.addEventListener('touchmove', (e) => {
    if (!ok) return;
    const t = e.touches[0], mx = t.clientX - sx, my = t.clientY - sy;
    if (!dir) { if (Math.abs(mx) < 10 && Math.abs(my) < 10) return; dir = Math.abs(mx) > Math.abs(my) * 1.3 ? 1 : -1; }
    if (dir < 0) return;
    const b = order(), i = at(b), edge = (mx > 0 && i === 0) || (mx < 0 && i === b.length - 1);
    dx = edge ? mx * 0.25 : mx; move(dx); // na primeira/última tela, só "estica" um pouco
  }, { passive: true });
  const end = () => {
    if (!ok || dir < 1) return; ok = false;
    const b = order(), next = b[at(b) + (dx < 0 ? 1 : -1)], flick = Math.abs(dx) > 40 && Date.now() - st < 300;
    if (!next || (Math.abs(dx) < innerWidth * 0.28 && !flick)) return move(0, 220); // pouco arrasto: volta
    const out = dx < 0 ? -innerWidth : innerWidth;
    move(out, 180);
    setTimeout(() => { swiped = true; next.click(); move(-out); requestAnimationFrame(() => requestAnimationFrame(() => move(0, 260))); }, 180);
  };
  view.addEventListener('touchend', end, { passive: true });
  view.addEventListener('touchcancel', () => { if (ok && dir > 0) { ok = false; move(0, 220); } }, { passive: true });
})();

render();
if (!S.onboarded) onboard();
// Tocar numa notificação de "vontade" abre direto o SOS.
if (location.hash === '#sos' && S.onboarded) { history.replaceState(null, '', location.pathname); sos(); }
LN?.addListener('localNotificationActionPerformed', (a) => { if (a.notification.extra?.url === '#sos') sos(); });
afterSave();
setInterval(updateCounter, 1000);
setInterval(checkNotifications, 30000); checkNotifications();
// Atualização: o app fica aberto em segundo plano no celular e não recarregava, mostrando a versão antiga.
// Agora procura versão nova ao voltar para a tela e, quando ela assume, recarrega uma vez (sem atrapalhar uma janela aberta).
if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  const hadSW = !!navigator.serviceWorker.controller;
  let pending = false;
  const reloadNow = () => { if ($('#modal').hidden) location.reload(); else pending = true; };
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadSW) reloadNow(); });
  navigator.serviceWorker.register('sw.js').then((reg) => {
    document.addEventListener('visibilitychange', () => { if (document.visibilityState !== 'visible') return; if (pending) return location.reload(); reg.update().catch(() => {}); });
  }).catch(() => {});
}

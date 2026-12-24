// Login com Google (opcional) e cópia do progresso na conta (Firebase). Sem login, tudo continua só no aparelho.
// O Firebase (~300 KB) só é baixado quando a pessoa toca em "Entrar" ou já entrou antes: quem não usa não paga o peso.
// Cada pessoa só lê e grava o próprio documento users/{uid} (regras em firestore.rules).
(() => {
  const CDN = 'https://www.gstatic.com/firebasejs/11.0.2/';
  let ready = null, user = null, timer = 0;
  const load = (f) => new Promise((ok, no) => { const s = document.createElement('script'); s.src = CDN + f; s.onload = ok; s.onerror = () => no(new Error('sem internet')); document.head.append(s); });
  const doc = () => firebase.firestore().collection('users').doc(user.uid);

  function init() {
    if (!FIREBASE.apiKey) return Promise.reject(new Error('O login ainda não foi configurado neste app.'));
    return (ready ||= load('firebase-app-compat.js')
      .then(() => Promise.all([load('firebase-auth-compat.js'), load('firebase-firestore-compat.js')]))
      .then(() => {
        firebase.initializeApp(FIREBASE);
        // O login fica salvo no aparelho (persistência padrão do Firebase): não precisa entrar de novo
        return new Promise((ok) => firebase.auth().onAuthStateChanged((u) => { user = u; loaded = true; if (!u) profile = null; ok(); Cloud.onUser?.(u); }));
      })
      .catch((e) => { ready = null; throw e; }));
  }

  // A janela do Google precisa abrir no mesmo instante do toque: o celular bloqueia (em silêncio) janelas
  // abertas depois de uma espera. Por isso a tela de login já baixa o Firebase (init) e aqui não há await antes do popup.
  let loaded = false;
  async function signIn() {
    if (!loaded) await init();
    const p = new firebase.auth.GoogleAuthProvider(); p.setCustomParameters({ prompt: 'select_account' });
    try { await firebase.auth().signInWithPopup(p); } catch (e) {
      // App instalado no iPhone e navegadores que bloqueiam janelas: entra pela própria página
      if (['auth/popup-blocked', 'auth/operation-not-supported-in-this-environment', 'auth/cancelled-popup-request'].includes(e.code)) { sessionStorage.setItem('chama-auth', '1'); return firebase.auth().signInWithRedirect(p); }
      if (e.code === 'auth/popup-closed-by-user') return;
      throw e;
    }
  }
  // E-mail e senha: criar conta, entrar e recuperar a senha por e-mail
  // Perfil (nome completo, nascimento, nome de usuário): só a própria pessoa lê. Nome de usuário único: usernames/{nome}.
  const db = () => firebase.firestore();
  const normUser = (u) => String(u || '').trim().toLowerCase().replace(/^@/, '');
  const userFree = async (u) => { await init(); return !(await db().collection('usernames').doc(normUser(u)).get()).exists; };
  let profile = null;
  const getProfile = async () => { const d = await db().collection('profiles').doc(user.uid).get(); return (profile = d.exists ? d.data() : null); };
  const saveProfile = async (p) => {
    const b = db().batch(); // perfil e nome juntos: ou grava os dois, ou nenhum (nome já usado = recusado pelas regras)
    b.set(db().collection('profiles').doc(user.uid), p);
    b.set(db().collection('usernames').doc(p.username), { uid: user.uid, email: user.email });
    try { await b.commit(); profile = p; } catch (e) { throw Object.assign(new Error('taken'), { code: e.code === 'permission-denied' ? 'chama/username-taken' : e.code }); }
  };
  const emailFor = async (u) => { await init(); const d = await db().collection('usernames').doc(normUser(u)).get(); return d.exists ? d.data().email : null; };
  // Cadastro: cria a conta e grava o perfil. Se o nome de usuário foi pego no meio do caminho, a conta fica e o app pede outro nome.
  let creating = false;
  const signUp = async (email, pass, prof) => {
    await init(); creating = true;
    try { await firebase.auth().createUserWithEmailAndPassword(email, pass); await saveProfile(prof); } finally { creating = false; }
  };
  const signInEmail = async (email, pass) => { await init(); await firebase.auth().signInWithEmailAndPassword(email, pass); };
  const resetPass = async (email) => { await init(); firebase.auth().languageCode = 'pt-BR'; await firebase.auth().sendPasswordResetEmail(email); };
  const signOut = () => firebase.auth().signOut();
  const pull = async () => { const d = await doc().get(); return d.exists ? JSON.parse(d.data().state) : null; };
  // Grava alguns segundos depois da última mudança (junta vários toques numa gravação só)
  // Resumo anônimo para o painel do administrador (stats/{uid}): só números, sem e-mail, motivo ou anotações
  const statsOf = (s) => ({ since: Date.parse(s.lastUse) || Date.now(), best: L.bestDays(s, Date.now()), mod: String(s.module || '').slice(0, 20), n: L.habits(s).length, at: Date.now() });
  const push = (state, now) => {
    clearTimeout(timer);
    const go = () => { if (!user) return; doc().set({ state: JSON.stringify(state), at: Date.now() }).catch(() => {}); firebase.firestore().collection('stats').doc(user.uid).set(statsOf(state)).catch(() => {}); };
    now ? go() : (timer = setTimeout(go, 2500));
  };
  const remove = () => Promise.all([doc().delete(), db().collection('stats').doc(user.uid).delete(), db().collection('profiles').doc(user.uid).delete(),
    ...(profile?.username ? [db().collection('usernames').doc(profile.username).delete()] : [])]);
  // Avaliações, problemas e sugestões: qualquer pessoa envia (com ou sem conta); só o administrador lê.
  // Quem é administrador fica só no banco (coleção admins, fechada), nunca no código.
  const fb = () => firebase.firestore().collection('feedback');
  const sendFeedback = async (d) => { await init(); await fb().add({ ...d, uid: user ? user.uid : null }); };
  let adminOf = null, admin = false;
  const isAdmin = async () => {
    if (!user) return false;
    if (adminOf === user.uid) return admin;
    try { await fb().limit(1).get(); admin = true; } catch (e) { admin = false; } // sem permissão = não é admin
    adminOf = user.uid; return admin;
  };
  const listFeedback = async () => (await fb().orderBy('at', 'desc').limit(300).get()).docs.map((d) => ({ id: d.id, ...d.data() }));
  const delFeedback = (id) => fb().doc(id).delete();
  const listStats = async () => (await firebase.firestore().collection('stats').limit(5000).get()).docs.map((d) => d.data());

  window.Cloud = { normUser, userFree, getProfile, saveProfile, emailFor, get profile() { return profile; }, get creating() { return creating; }, listStats, sendFeedback, isAdmin, listFeedback, delFeedback, init, signIn, signUp, signInEmail, resetPass, signOut, pull, push, remove, get user() { return user; } };
})();

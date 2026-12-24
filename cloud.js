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
        return new Promise((ok) => firebase.auth().onAuthStateChanged((u) => { user = u; loaded = true; ok(); Cloud.onUser?.(u); }));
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
  const signUp = async (email, pass) => { await init(); await firebase.auth().createUserWithEmailAndPassword(email, pass); };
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
  const remove = () => Promise.all([doc().delete(), firebase.firestore().collection('stats').doc(user.uid).delete()]);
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

  window.Cloud = { listStats, sendFeedback, isAdmin, listFeedback, delFeedback, init, signIn, signUp, signInEmail, resetPass, signOut, pull, push, remove, get user() { return user; } };
})();

// ─────────────────────────────────────────────────────────────
// common.js: 모든 화면이 공통으로 쓰는 것
//  1) Firebase 초기화
//  2) 로그인 상태 관리 (익명 로그인 / 관리자 이메일 로그인)
//  3) 해시 라우팅 (#tv, #mobile, #admin)
//  4) 메시지 표시 도우미
// 다른 파일은 window.App 을 통해서만 이 기능들을 씁니다.
// ─────────────────────────────────────────────────────────────
(function () {
  firebase.initializeApp(window.FIREBASE_CONFIG);
  const auth = firebase.auth();
  const db = firebase.database();

  const state = { user: null, uid: null, isAdmin: false };
  const listeners = [];

  // 메시지 한 줄 출력 (textContent를 쓰므로 HTML이 실행되지 않습니다)
  function showMsg(id, text, isErr) {
    const el = document.getElementById(id);
    if (!el) return;
    el.className = isErr ? "err" : "msg";
    el.textContent = text;
  }

  // 로그인 상태가 바뀔 때 실행할 함수 등록
  function onUserChange(fn) {
    listeners.push(fn);
    if (state.uid) fn(state); // 이미 로그인된 상태면 바로 한 번 실행
  }

  auth.onAuthStateChanged((user) => {
    if (!user) {
      // 아무도 로그인하지 않았으면 익명 로그인 (투표·이름 등록용)
      auth.signInAnonymously().catch((e) => console.error("익명 로그인 실패", e));
      return;
    }
    state.user = user;
    state.uid = user.uid;
    // 이메일 로그인 = 관리자 "후보"일 뿐입니다.
    // 실제 권한은 규칙이 admins 목록으로 판단합니다. 이 값은 화면 표시용입니다.
    state.isAdmin = !user.isAnonymous;
    listeners.forEach((fn) => fn(state));
  });

  // 해시 라우팅: #tv / #mobile / #admin 중 하나만 보이게
  function route() {
    const h = location.hash.slice(1) || "tv";
    document.querySelectorAll(".view").forEach((v) => {
      v.classList.toggle("on", v.id === "view-" + h);
    });
  }
  window.addEventListener("hashchange", route);
  route();

  window.App = { auth, db, state, showMsg, onUserChange };
})();

// ─────────────────────────────────────────────────────────────
// admin.js: 관리자 화면 (#admin)
//  - 이메일 로그인 → 단계(stage) 변경 (transaction으로 동시 클릭도 안전)
//  - 참가자 목록에서 역할 배정 → private/<uid>/role 에 씀 (관리자만 쓸 수 있음)
//  - 화면 숨김은 편의 기능일 뿐이고, 실제 차단은 규칙이 합니다.
// ─────────────────────────────────────────────────────────────
(function () {
  const { db, auth, state, showMsg, onUserChange } = window.App;
  const { MAX_STAGE, ROLES, ROLE_LABEL } = window.GAME;
  const $ = (id) => document.getElementById(id);

  let playersAttached = false;

  onUserChange((st) => {
    const isAdmin = st.isAdmin;
    $("loginBox").style.display = isAdmin ? "none" : "block";
    $("adminBox").style.display = isAdmin ? "block" : "none";
    $("whoami").textContent = isAdmin ? st.user.email : "";
    if (isAdmin && !playersAttached) {
      playersAttached = true;
      loadPlayers();
    }
  });

  $("loginBtn").onclick = () => {
    const email = $("email").value.trim();
    const pw = $("pw").value;
    auth
      .signInWithEmailAndPassword(email, pw)
      .then(() => showMsg("loginErr", ""))
      .catch((e) => showMsg("loginErr", "로그인 실패: " + e.message, true));
  };
  $("logoutBtn").onclick = () => auth.signOut();

  // transaction: 여러 명이 동시에 눌러도 값이 꼬이지 않게 합니다.
  function changeStage(delta) {
    db.ref("game/stage")
      .transaction((cur) => Math.min(MAX_STAGE, Math.max(0, (cur ?? 0) + delta)))
      .then(() => showMsg("adminErr", ""))
      .catch((e) => showMsg("adminErr", "변경 실패(권한 없음?): " + e.message, true));
  }
  $("nextBtn").onclick = () => changeStage(+1);
  $("prevBtn").onclick = () => changeStage(-1);

  // 참가자 목록 + 역할 배정
  function loadPlayers() {
    db.ref("players").on("value", (snap) => {
      const box = $("playerBox");
      box.textContent = ""; // 목록을 비우고 다시 그립니다.
      const players = snap.val() || {};

      Object.entries(players).forEach(([uid, p]) => {
        const row = document.createElement("div");
        row.style.margin = "6px 0";

        // 이름은 textContent로 넣습니다 (innerHTML 사용 금지: 악성 입력 방지)
        const label = document.createElement("span");
        label.textContent = (p.name || "(이름 없음)") + "  ";

        const select = document.createElement("select");
        ROLES.forEach((r) => {
          const opt = document.createElement("option");
          opt.value = r;
          opt.textContent = ROLE_LABEL[r];
          select.appendChild(opt);
        });

        const save = document.createElement("button");
        save.className = "btn-go";
        save.textContent = "역할 저장";
        save.onclick = () => {
          db.ref("private/" + uid + "/role")
            .set(select.value)
            .then(() => showMsg("adminErr", "역할 저장 완료"))
            .catch((e) => showMsg("adminErr", "역할 저장 실패: " + e.message, true));
        };

        row.append(label, select, save);
        box.appendChild(row);
      });
    });
  }
})();

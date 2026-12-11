// ─────────────────────────────────────────────────────────────
// mobile.js: 휴대폰 화면 (#mobile)
//  - 이름 등록 → players/<내uid>/name 에 씀
//  - 투표 → votes/<내uid> 에 씀 (이름이 등록돼 있어야 규칙이 허용)
//  - 내 역할 → private/<내uid>/role 을 읽음 (본인만 읽힘)
// ─────────────────────────────────────────────────────────────
(function () {
  const { db, state, showMsg, onUserChange } = window.App;
  const { NAME_MAX, ROLE_LABEL } = window.GAME;
  const $ = (id) => document.getElementById(id);

  let attachedUid = null; // 같은 uid에 리스너를 두 번 달지 않도록 기억

  db.ref("game/stage").on("value", (s) => {
    $("stageMine").textContent = s.val() ?? 0;
  });

  onUserChange((st) => {
    if (attachedUid === st.uid) return;
    attachedUid = st.uid;

    // 내 역할: 규칙상 본인과 관리자만 읽을 수 있습니다.
    db.ref("private/" + st.uid + "/role").on(
      "value",
      (s) => {
        const role = s.val();
        $("myRole").textContent = role ? ROLE_LABEL[role] : "(아직 배정 안 됨)";
      },
      (e) => showMsg("mobileMsg", "역할 읽기 실패: " + e.message, true)
    );

    // 내 이름 불러오기
    db.ref("players/" + st.uid + "/name").once("value").then((s) => {
      if (s.val()) $("nameInput").value = s.val();
    });
  });

  $("nameSave").onclick = () => {
    const name = $("nameInput").value.trim();
    if (!name || name.length > NAME_MAX) {
      return showMsg("mobileMsg", "이름은 1~" + NAME_MAX + "자로 입력해 주세요.", true);
    }
    db.ref("players/" + state.uid + "/name")
      .set(name)
      .then(() => showMsg("mobileMsg", "이름 저장 완료"))
      .catch((e) => showMsg("mobileMsg", "저장 실패: " + e.message, true));
  };

  $("voteOn").onclick = () => {
    if (!state.uid) return showMsg("mobileMsg", "로그인 중입니다. 잠시 후 다시 눌러 주세요.", true);
    db.ref("game/votes/" + state.uid)
      .set(true)
      .then(() => showMsg("mobileMsg", "투표 완료!"))
      .catch((e) => showMsg("mobileMsg", "투표 실패(이름을 먼저 저장했나요?): " + e.message, true));
  };

  $("voteOff").onclick = () => {
    if (!state.uid) return;
    db.ref("game/votes/" + state.uid)
      .remove()
      .then(() => showMsg("mobileMsg", "투표를 취소했습니다."))
      .catch((e) => showMsg("mobileMsg", "취소 실패: " + e.message, true));
  };
})();

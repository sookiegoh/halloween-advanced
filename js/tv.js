// ─────────────────────────────────────────────────────────────
// tv.js: TV 화면 (#tv)
//  - 공개 데이터만 구독합니다 (stage, votes, players의 name).
//  - 역할(private)은 여기서 읽지 않습니다. 읽으면 규칙에서 막힙니다.
// ─────────────────────────────────────────────────────────────
(function () {
  const { db } = window.App;
  const $ = (id) => document.getElementById(id);

  db.ref("game/stage").on("value", (s) => {
    $("stageNum").textContent = s.val() ?? 0;
  });

  db.ref("game/votes").on("value", (s) => {
    const votes = s.val() || {};
    $("voteCount").textContent = Object.values(votes).filter((x) => x === true).length;
  });

  db.ref("players").on("value", (s) => {
    const players = s.val() || {};
    // textContent로 넣으므로 이름에 어떤 문자가 와도 HTML로 실행되지 않습니다.
    const names = Object.values(players).map((p) => p.name).filter(Boolean);
    $("playerCount").textContent = names.length;
    $("playerList").textContent = names.join(", ");
  });

  // QR은 지금 열려 있는 주소 기준으로 만듭니다. 주소가 바뀌어도 코드 수정이 필요 없습니다.
  const base = location.href.split("#")[0];
  new QRCode($("qr"), { text: base + "#mobile", width: 200, height: 200 });
})();

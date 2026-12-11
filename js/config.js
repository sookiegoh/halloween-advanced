// ─────────────────────────────────────────────────────────────
// 설정 파일: Firebase 연결값과 게임 상수를 한 곳에 모읍니다.
// 이 파일의 값은 공개되어도 괜찮습니다. 데이터 보호는 규칙(database.rules.json)이 합니다.
// ─────────────────────────────────────────────────────────────

window.FIREBASE_CONFIG = {
  apiKey: "AIzaSyCcJsiDqjqNzDhlawrfU3ShKtd9L9gj-uM",
  authDomain: "soo-test-advanced.firebaseapp.com",
  databaseURL: "https://soo-test-advanced-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "soo-test-advanced",
  storageBucket: "soo-test-advanced.firebasestorage.app",
  messagingSenderId: "344605113880",
  appId: "1:344605113880:web:be7ef5bd52feb36f090d6d"
};

// 게임 상수. 규칙 파일(database.rules.json)의 값과 반드시 같아야 합니다.
window.GAME = {
  MAX_STAGE: 9,
  NAME_MAX: 10,
  ROLES: ["human", "ghost", "witch"],
  ROLE_LABEL: { human: "인간", ghost: "유령", witch: "마녀" }
};

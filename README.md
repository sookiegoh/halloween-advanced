# 고급 예제: 보안 강화 + 코드 구조 해설

기초 예제에서 한 단계 올라가서, 아래 두 가지를 다룹니다.
- **보안 강화**: 역할(비밀 정보)을 본인만 읽을 수 있게 하고, 입력 검증과 XSS 방지를 적용
- **코드 구조**: 파일을 역할별로 나누고, 공통 기능과 화면 기능을 분리

---

## 1. 폴더 구조

```
halloween-firebase-advanced/
 ├ index.html          화면 뼈대(마크업)만 있음. 스크립트 순서가 중요
 ├ database.rules.json 보안 규칙 (Firebase에 게시)
 ├ README.md           이 문서
 └ js/
    ├ config.js        설정값과 게임 상수 (고칠 곳이 여기뿐)
    ├ common.js        초기화, 로그인, 라우팅, 메시지 (모든 화면 공통)
    ├ tv.js            TV 화면: 공개 데이터 구독
    ├ mobile.js        휴대폰 화면: 이름, 투표, 본인 역할
    └ admin.js         관리자 화면: 단계 변경, 역할 배정
```

### 스크립트 로드 순서 (index.html 맨 아래)
```
config.js → common.js → tv.js → mobile.js → admin.js
```
- `config.js`가 먼저 있어야 `common.js`가 Firebase를 켤 수 있습니다.
- `common.js`가 `window.App`을 만들고, 화면 파일은 그것만 가져다 씁니다.
- 화면 파일끼리는 서로 모릅니다. 한 화면을 고쳐도 다른 화면이 깨지지 않습니다.

### 한 파일의 역할
| 파일 | 하는 일 | 하지 않는 일 |
|---|---|---|
| config.js | 연결값, 상수 | 로직 |
| common.js | 로그인 상태, 라우팅, `window.App` 제공 | 화면 내용 |
| tv.js | 공개 값 구독, QR 생성 | 비밀 값 읽기 |
| mobile.js | 내 이름·투표·역할 | 다른 사람 역할 읽기 |
| admin.js | 단계 변경, 역할 배정 | 규칙 대신 권한 판단 |

---

## 2. 데이터 구조

```
admins/<uid>: true            관리자 목록 (아무도 읽거나 쓸 수 없음. 콘솔에서만 관리)
game/
  stage: 0~9                  현재 단계 (관리자만 씀, 누구나 읽음)
  votes/<uid>: true           투표 (본인만 씀, 누구나 읽음)
players/<uid>/
  name: "1~10자"              참가자 이름 (본인만 씀, 누구나 읽음)
private/<uid>/
  role: "human|ghost|witch"   역할 = 비밀 (본인과 관리자만 읽음, 관리자만 씀)
```

핵심은 **`private`을 따로 둔 것**입니다. 기초 예제에서는 역할이 공개 데이터에 같이 있었습니다. 소스 보기나 DB 조회로 누구나 볼 수 있었던 것이 문제였습니다.

---

## 3. 보안 규칙 설계

| 데이터 | 읽기 | 쓰기 | 이유 |
|---|---|---|---|
| `admins` | 아무도 못 읽음 | 아무도 못 씀 | 관리자 명단은 콘솔에서만 관리 |
| `game/stage` | 누구나 | 관리자만 | 단계는 공개, 변경은 관리자만 |
| `game/votes/<uid>` | 누구나 | 본인만, 이름 등록 후에만 | 대리 투표 방지 |
| `players/<uid>/name` | 누구나 | 본인만, 1~10자 | 이름 위조·길이 검증 |
| `private/<uid>/role` | 본인과 관리자만 | 관리자만 | 비밀 정보 보호 |

규칙 파일에는 **두 가지 안전장치**가 더 있습니다.
- `"$other": {".validate": "false"}`: 정해진 칸 말고 다른 키를 넣으려 하면 거부합니다. 예를 들어 `players/<uid>/isAdmin: true` 같은 추가 필드가 들어가지 못합니다.
- `.validate`: 값의 종류와 범위를 검사합니다. 단계는 0~9 숫자, 역할은 3개 중 하나, 이름은 1~10자 문자열만 허용합니다.

---

## 4. 보안에서 꼭 알아둘 점

1. **화면 숨김은 편의일 뿐입니다.** `admin.js`가 관리자 화면을 보여 주는지는 `state.isAdmin`으로 정하지만, 실제 차단은 규칙이 합니다. 개발자 도구로 화면을 강제로 열어도 쓰기는 `permission_denied`로 막힙니다.
2. **공개 소스에 비밀을 두지 마세요.** `config.js`의 값은 누구나 볼 수 있습니다. 그래서 이 값들은 비밀이 아닙니다. 비밀은 규칙으로 막은 DB 안(`private`)에만 둡니다.
3. **XSS 방지**: 참가자 이름을 화면에 넣을 때 `innerHTML`을 쓰면, 이름에 `<img onerror=...>` 같은 코드가 들어갔을 때 실행될 수 있습니다. 그래서 `textContent`만 씁니다.
4. **서버 함수(Cloud Functions)는 쓰지 않습니다.** 무료(Spark) 요금제에서는 쓸 수 없고, 이 예제는 규칙과 로그인만으로 보안을 지킵니다.
5. **익명 로그인은 누구나 만들 수 있습니다.** 그래서 "로그인했다"만으로는 권한을 주지 않고, 쓰기 규칙에서 uid를 엄격히 묶습니다.

---

## 5. 배포 전에 할 보안 테스트 (직접 해 보기)

배포 후 브라우저 개발자 도구 콘솔(F12)에서 아래를 실행해 보세요. 전부 **거부**되어야 정상입니다.

```js
// 1) 다른 사람 역할 읽기 → permission_denied
firebase.database().ref('private').once('value').catch(e => console.log('차단됨:', e.message));

// 2) 관리자 명단 읽기 → permission_denied
firebase.database().ref('admins').once('value').catch(e => console.log('차단됨:', e.message));

// 3) 단계를 100으로 바꾸기 (관리자 아님) → permission_denied
firebase.database().ref('game/stage').set(100).catch(e => console.log('차단됨:', e.message));

// 4) 이름에 HTML 넣기 (길이 초과) → permission_denied
firebase.database().ref('players/' + firebase.auth().currentUser.uid + '/name')
  .set('<img src=x onerror=alert(1)>점점점점점점').catch(e => console.log('차단됨:', e.message));
```

3번과 4번은 거부되어야 합니다. 1번도 본인 역할 외에는 거부되어야 정상입니다. 하나라도 성공하면 규칙을 다시 확인해 주세요.

---

## 6. 적용 순서 (다음 단계에서 하나씩 진행)
1. Firebase 콘솔 → Realtime Database → 규칙 탭에 `database.rules.json` 내용을 붙여넣고 게시
2. 이 폴더의 파일을 배포 저장소에 올리기 (기존 `sookiegoh.github.io`에 덮어쓸지, 새 저장소에 둘지 정해야 합니다)
3. 배포 주소에서 기능 테스트: 이름 저장 → 투표 → 관리자 역할 배정 → 휴대폰에서 내 역할 확인
4. 위 5번 테스트 4가지 실행

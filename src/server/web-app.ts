export function renderWebApp(): string {
  return String.raw`<!doctype html>
<html lang="ko">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>korail-auto</title>
    <style>
      :root {
        color-scheme: light;
        --bg: #f7f8fb;
        --panel: #ffffff;
        --text: #16181d;
        --muted: #69707d;
        --line: #d9dee8;
        --brand: #0f6bff;
        --brand-dark: #084dbf;
        --danger: #c7372f;
        --ok: #167c3f;
      }

      * {
        box-sizing: border-box;
      }

      body {
        margin: 0;
        min-height: 100vh;
        background: var(--bg);
        color: var(--text);
        font-family:
          Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      }

      header {
        border-bottom: 1px solid var(--line);
        background: var(--panel);
      }

      .wrap {
        width: min(1120px, calc(100% - 32px));
        margin: 0 auto;
      }

      .topbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        min-height: 64px;
        gap: 16px;
      }

      h1 {
        margin: 0;
        font-size: 22px;
        line-height: 1.2;
      }

      main {
        padding: 24px 0 40px;
      }

      .grid {
        display: grid;
        grid-template-columns: minmax(0, 1.05fr) minmax(320px, 0.95fr);
        gap: 20px;
        align-items: start;
      }

      section {
        background: var(--panel);
        border: 1px solid var(--line);
        border-radius: 8px;
        padding: 18px;
      }

      h2 {
        margin: 0 0 16px;
        font-size: 17px;
      }

      form {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 14px;
      }

      label {
        display: grid;
        gap: 6px;
        color: var(--muted);
        font-size: 13px;
      }

      input,
      select,
      button {
        min-height: 40px;
        border-radius: 6px;
        font: inherit;
      }

      input,
      select {
        width: 100%;
        border: 1px solid var(--line);
        background: #fff;
        color: var(--text);
        padding: 8px 10px;
      }

      button {
        border: 1px solid transparent;
        background: var(--brand);
        color: #fff;
        padding: 0 14px;
        font-weight: 650;
        cursor: pointer;
      }

      button:hover {
        background: var(--brand-dark);
      }

      button.secondary {
        border-color: var(--line);
        background: #fff;
        color: var(--text);
      }

      button.secondary:hover {
        background: #f1f4f9;
      }

      button.danger {
        background: var(--danger);
      }

      .full {
        grid-column: 1 / -1;
      }

      .actions {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        align-items: center;
      }

      .status {
        display: inline-flex;
        align-items: center;
        min-height: 32px;
        border: 1px solid var(--line);
        border-radius: 999px;
        padding: 0 10px;
        color: var(--muted);
        background: #fff;
        font-size: 13px;
      }

      .status.ok {
        color: var(--ok);
      }

      .stack {
        display: grid;
        gap: 14px;
      }

      .item {
        border: 1px solid var(--line);
        border-radius: 8px;
        padding: 12px;
        display: grid;
        gap: 10px;
      }

      .item-head {
        display: flex;
        justify-content: space-between;
        gap: 12px;
        align-items: start;
      }

      .route {
        font-weight: 700;
      }

      .meta {
        color: var(--muted);
        font-size: 13px;
        line-height: 1.5;
      }

      .pill {
        display: inline-flex;
        align-items: center;
        min-height: 24px;
        border-radius: 999px;
        padding: 0 8px;
        background: #eef3ff;
        color: #174ea6;
        font-size: 12px;
        font-weight: 650;
      }

      .empty {
        color: var(--muted);
        border: 1px dashed var(--line);
        border-radius: 8px;
        padding: 18px;
        text-align: center;
      }

      @media (max-width: 820px) {
        .grid,
        form {
          grid-template-columns: 1fr;
        }

        .topbar {
          align-items: flex-start;
          flex-direction: column;
          padding: 14px 0;
        }
      }
    </style>
  </head>
  <body>
    <header>
      <div class="wrap topbar">
        <h1>korail-auto</h1>
        <div class="actions">
          <span id="health" class="status">checking...</span>
          <input id="adminToken" type="password" placeholder="관리자 토큰" autocomplete="current-password" />
          <button id="testTelegram" class="secondary" type="button">텔레그램 테스트</button>
        </div>
      </div>
    </header>

    <main class="wrap grid">
      <section>
        <h2>감시 요청 만들기</h2>
        <form id="watchForm">
          <label>
            사용자 ID
            <input id="userId" inputmode="numeric" value="1001" />
          </label>
          <label>
            좌석
            <select id="seatType">
              <option value="any">상관없음</option>
              <option value="standard">일반실</option>
              <option value="first">특실</option>
            </select>
          </label>
          <label>
            출발역
            <select id="departureStationCode">
              <option value="SEOUL">서울</option>
              <option value="YONGSAN">용산</option>
              <option value="GWANGMYEONG">광명</option>
              <option value="DAEJEON">대전</option>
              <option value="DONGDAEGU">동대구</option>
              <option value="BUSAN">부산</option>
              <option value="GWANGJU_SONGJEONG">광주송정</option>
              <option value="MOKPO">목포</option>
              <option value="GANGNEUNG">강릉</option>
            </select>
          </label>
          <label>
            도착역
            <select id="arrivalStationCode">
              <option value="BUSAN">부산</option>
              <option value="SEOUL">서울</option>
              <option value="YONGSAN">용산</option>
              <option value="GWANGMYEONG">광명</option>
              <option value="DAEJEON">대전</option>
              <option value="DONGDAEGU">동대구</option>
              <option value="GWANGJU_SONGJEONG">광주송정</option>
              <option value="MOKPO">목포</option>
              <option value="GANGNEUNG">강릉</option>
            </select>
          </label>
          <label>
            날짜
            <input id="departureDate" type="date" />
          </label>
          <label>
            인원
            <input id="passengerCount" type="number" min="1" max="9" value="1" />
          </label>
          <label>
            시작 시간
            <input id="timeFrom" type="time" value="09:00" />
          </label>
          <label>
            종료 시간
            <input id="timeTo" type="time" value="12:00" />
          </label>
          <div class="full actions">
            <button type="submit">요청 만들기</button>
            <button id="refresh" class="secondary" type="button">새로고침</button>
            <button id="pollNow" class="secondary" type="button">지금 감시 실행</button>
            <span id="formStatus" class="status">ready</span>
          </div>
        </form>
      </section>

      <div class="stack">
        <section>
          <h2>감시 목록</h2>
          <div id="watchList" class="stack"></div>
        </section>
        <section>
          <h2>알림 로그</h2>
          <div id="notificationList" class="stack"></div>
        </section>
      </div>
    </main>

    <script>
      const base = "/trpc";
      const stationNames = {
        SEOUL: "서울",
        YONGSAN: "용산",
        GWANGMYEONG: "광명",
        DAEJEON: "대전",
        DONGDAEGU: "동대구",
        BUSAN: "부산",
        GWANGJU_SONGJEONG: "광주송정",
        MOKPO: "목포",
        GANGNEUNG: "강릉",
      };

      const today = new Date();
      today.setDate(today.getDate() + 1);
      document.querySelector("#departureDate").value = today.toISOString().slice(0, 10);
      document.querySelector("#adminToken").value = localStorage.getItem("korailAdminToken") || "";

      function userHeaders() {
        const token = document.querySelector("#adminToken").value.trim();
        if (token) localStorage.setItem("korailAdminToken", token);
        return {
          "x-dev-user-id": document.querySelector("#userId").value.trim() || "1001",
          "x-admin-token": token,
        };
      }

      async function trpcQuery(path, input = null) {
        const response = await fetch(base + "/" + path + "?input=" + encodeURIComponent(JSON.stringify({ json: input })), {
          headers: userHeaders(),
        });
        const payload = await response.json();
        if (!response.ok || payload.error) throw new Error(payload.error?.message || response.statusText);
        return payload.result.data.json;
      }

      async function trpcMutation(path, input = null) {
        const response = await fetch(base + "/" + path, {
          method: "POST",
          headers: { ...userHeaders(), "content-type": "application/json" },
          body: JSON.stringify({ json: input }),
        });
        const payload = await response.json();
        if (!response.ok || payload.error) throw new Error(payload.error?.message || response.statusText);
        return payload.result.data.json;
      }

      function setStatus(id, text, ok = false) {
        const node = document.querySelector(id);
        node.textContent = text;
        node.classList.toggle("ok", ok);
      }

      function watchLabel(item) {
        return (stationNames[item.departureStationCode] || item.departureStationCode)
          + " -> "
          + (stationNames[item.arrivalStationCode] || item.arrivalStationCode);
      }

      async function load() {
        const [watches, notifications] = await Promise.all([
          trpcQuery("watch.list"),
          trpcQuery("notifications.list"),
        ]);
        renderWatches(watches);
        renderNotifications(notifications);
      }

      function renderWatches(items) {
        const root = document.querySelector("#watchList");
        root.innerHTML = "";
        if (items.length === 0) {
          root.innerHTML = '<div class="empty">아직 감시 요청이 없습니다.</div>';
          return;
        }
        for (const item of items) {
          const el = document.createElement("div");
          el.className = "item";
          el.innerHTML =
            '<div class="item-head">'
            + '<div>'
            + '<div class="route">' + watchLabel(item) + '</div>'
            + '<div class="meta">' + item.departureDate + ' ' + item.timeFrom + '-' + item.timeTo
            + ' · ' + item.passengerCount + '명 · ' + item.seatType + '</div>'
            + '</div>'
            + '<span class="pill">' + item.status + '</span>'
            + '</div>'
            + '<div class="actions">'
            + '<button class="danger" type="button" ' + (item.status === "cancelled" ? "disabled" : "") + '>취소</button>'
            + '</div>';
          el.querySelector("button").addEventListener("click", async () => {
            await trpcMutation("watch.cancel", { id: item.id });
            await load();
          });
          root.appendChild(el);
        }
      }

      function renderNotifications(items) {
        const root = document.querySelector("#notificationList");
        root.innerHTML = "";
        if (items.length === 0) {
          root.innerHTML = '<div class="empty">아직 알림 로그가 없습니다.</div>';
          return;
        }
        for (const item of items.slice(0, 10)) {
          const el = document.createElement("div");
          el.className = "item";
          el.innerHTML =
            '<div class="item-head">'
            + '<div>'
            + '<div class="route">' + item.title + '</div>'
            + '<div class="meta">' + item.body + '</div>'
            + '</div>'
            + '<span class="pill">' + item.deliveryStatus + '</span>'
            + '</div>';
          root.appendChild(el);
        }
      }

      document.querySelector("#watchForm").addEventListener("submit", async (event) => {
        event.preventDefault();
        setStatus("#formStatus", "creating...");
        const input = {
          departureStationCode: document.querySelector("#departureStationCode").value,
          arrivalStationCode: document.querySelector("#arrivalStationCode").value,
          departureDate: document.querySelector("#departureDate").value,
          timeFrom: document.querySelector("#timeFrom").value,
          timeTo: document.querySelector("#timeTo").value,
          passengerCount: Number(document.querySelector("#passengerCount").value),
          seatType: document.querySelector("#seatType").value,
        };
        try {
          const result = await trpcMutation("watch.create", input);
          setStatus("#formStatus", result.notificationQueued ? "created, alert sent" : "created", true);
          await load();
        } catch (error) {
          setStatus("#formStatus", error.message);
        }
      });

      document.querySelector("#refresh").addEventListener("click", load);
      document.querySelector("#pollNow").addEventListener("click", async () => {
        setStatus("#formStatus", "polling...");
        const result = await trpcMutation("watch.pollNow");
        setStatus(
          "#formStatus",
          "checked " + result.checked + ", notified " + result.notified + ", failed " + result.failed,
          result.failed === 0,
        );
        await load();
      });
      document.querySelector("#testTelegram").addEventListener("click", async () => {
        setStatus("#health", "sending test...");
        const result = await trpcMutation("notifications.test");
        setStatus("#health", "telegram " + result.status, result.status === "sent");
      });

      (async () => {
        try {
          const [health, provider] = await Promise.all([
            trpcQuery("system.health"),
            trpcQuery("system.provider"),
          ]);
          const providerText = provider.availabilityProvider + " · " + provider.pollIntervalSeconds + "s";
          setStatus("#health", health.ok ? "online · " + providerText : "offline", health.ok);
          await load();
        } catch (error) {
          setStatus("#health", error.message);
        }
      })();
    </script>
  </body>
</html>`;
}

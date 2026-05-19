# korail-auto

KTX 취소표 감지 및 예매 보조 서비스입니다.

이 프로젝트는 코레일의 보안 장치나 매크로 탐지를 우회하는 자동 예매 도구가 아닙니다. 사용자가 원하는 열차 조건을 등록하면 서버가 주기적으로 좌석 가능성을 확인하고, 좌석이 발견되면 알림을 보내 공식 코레일 앱/웹에서 직접 예매와 결제를 완료하도록 돕는 반자동 보조 서비스입니다.

## 현재 구현

- Node.js + Express API 서버
- tRPC 기반 API 라우터
- 서버 루트(`/`)에서 바로 사용할 수 있는 웹 관리 화면
- Drizzle ORM 기반 MySQL 저장소와 메모리 저장소
- 감시 요청 생성, 목록 조회, 취소, 즉시 감시 실행
- 백그라운드 감시 스케줄러
- 좌석 발견 이벤트와 알림 로그 저장
- 텔레그램 알림 전송
- mock provider와 코레일 모바일 조회 provider 선택 지원
- 기기 토큰 등록/조회/비활성화 라우터

## 주요 명령

```bash
npm install
npm run dev
npm run typecheck
npm run build
npm run start
npm run db:check
npm run db:generate
npm run db:push
```

로컬에서 DB 없이 API 모양과 웹 화면을 확인하려면 메모리 저장소를 사용할 수 있습니다.

```powershell
$env:REPOSITORY_DRIVER="memory"
$env:HOST="127.0.0.1"
$env:PORT="3000"
npm run dev
```

브라우저에서 `http://127.0.0.1:3000/`을 열면 관리 화면을 사용할 수 있습니다.

## 환경 변수

`.env.example`을 복사해서 `.env`를 만든 뒤 운영 환경에 맞게 수정합니다.

```bash
cp .env.example .env
```

주요 값:

- `PORT`: API 포트. 기본값은 `3000`
- `HOST`: 서버 바인딩 주소. Oracle 서버에서는 `0.0.0.0`
- `PUBLIC_BASE_URL`: 알림 버튼에 들어갈 공개 URL
- `ADMIN_TOKEN`: 웹 관리 화면과 취소 링크 보호용 토큰
- `DATABASE_URL`: MySQL 접속 문자열
- `REPOSITORY_DRIVER`: `mysql` 또는 `memory`
- `WATCH_SCHEDULER_ENABLED`: 백그라운드 감시 실행 여부
- `POLL_INTERVAL_SECONDS`: 감시 주기
- `AVAILABILITY_PROVIDER`: `mock` 또는 `korail-mobile`
- `NOTIFICATION_PROVIDER`: `none` 또는 `telegram`
- `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`: 텔레그램 전송 설정

텔레그램 설정 방법은 [docs/telegram-notifications.md](./docs/telegram-notifications.md)를 참고하세요.

## tRPC 라우터

- `system.health`
- `system.database`
- `system.provider`
- `system.providerTest`
- `stations.list`
- `stations.search`
- `watch.create`
- `watch.list`
- `watch.get`
- `watch.previewAvailability`
- `watch.pollNow`
- `watch.cancel`
- `devices.register`
- `devices.list`
- `devices.disable`
- `notifications.list`
- `notifications.test`

## 배포

Oracle Ubuntu 서버 배포 절차는 [docs/oracle-ubuntu-deploy.md](./docs/oracle-ubuntu-deploy.md)를 참고하세요.

기본 흐름:

```bash
git clone https://github.com/jhong2823/korail-auto.git
cd korail-auto
cp .env.example .env
npm install
npm run db:check
npm run db:push
npm run build
npm start
```

운영 서버에서는 `systemd` 서비스로 실행하는 것을 권장합니다.

## 안전 원칙

- 코레일 ID/PW를 서버에 저장하지 않습니다.
- 자동 로그인, 자동 예매, 자동 결제 기능을 만들지 않습니다.
- 사용자는 알림을 받은 뒤 공식 코레일 서비스에서 직접 결제합니다.
- 실제 코레일 조회 provider는 외부 서비스 응답 변경에 영향을 받을 수 있으므로 `system.providerTest`와 운영 로그로 상태를 확인합니다.

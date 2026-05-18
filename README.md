# korail-auto

KTX 취소표 감지 및 예매 보조 앱의 새 출발점입니다.

## 제품 방향

이 프로젝트는 코레일의 보안 장치나 매크로 탐지를 우회하는 자동 예매 도구가 아닙니다. 사용자가 원하는 열차 조건을 등록하면 서버가 안전한 주기로 좌석 가능성을 확인하고, 좌석이 발견되면 사용자에게 알림을 보내 공식 코레일 앱/웹에서 직접 예매와 결제를 완료하도록 돕는 반자동 보조 서비스입니다.

## MVP 범위

1. 사용자가 출발역, 도착역, 날짜, 시간대, 인원, 좌석 종류를 등록합니다.
2. 서버는 등록된 감시 요청을 저장합니다.
3. 백그라운드 폴러가 좌석 가능성을 조회합니다.
4. 좌석 발견 이벤트와 알림 로그를 저장합니다.
5. 사용자는 알림을 눌러 공식 코레일 서비스에서 직접 결제합니다.

## 현재 구현

- Node.js + Express API 서버
- tRPC 라우터 뼈대
- Drizzle ORM 기반 MySQL 스키마 초안
- 실제 코레일 연동 전 테스트 가능한 mock availability provider
- 감시 요청 생성, 미리 조회, 취소용 `watch` 라우터 초안
- 푸시 토큰 등록, 조회, 비활성화용 `devices` 라우터 초안

## 주요 명령

```bash
npm install
npm run dev
npm run typecheck
npm run build
npm run db:check
npm run db:generate
npm run db:push
```


## GitHub에 먼저 올리기

Oracle 서버에서 `git clone`하려면 먼저 이 로컬 프로젝트를 GitHub 저장소에 push해야 합니다. 현재 `git remote -v`가 비어 있다면 GitHub에 빈 `korail-auto` 저장소를 만든 뒤 아래처럼 연결합니다.

```bash
git remote add origin https://github.com/깃허브아이디/korail-auto.git
git branch -M main
git push -u origin main
```

GitHub를 구글 연동으로 가입했더라도 터미널의 비밀번호 칸에는 구글 비밀번호가 아니라 GitHub Personal Access Token을 넣습니다. 자세한 순서는 [`docs/github-publish.md`](./docs/github-publish.md)를 참고하세요.

## Oracle Ubuntu 서버에서 clone 후 다음 단계

서버에 `git clone`까지 완료했다면, 다음 문서를 따라 MySQL DB 생성, `.env` 작성, 테이블 생성, 서버 실행을 진행합니다.

```bash
cd ~/korail-auto
cp .env.example .env
npm install
npm run db:check
npm run db:push
npm run dev
```

자세한 Oracle Ubuntu 배포 절차는 [`docs-oracle-ubuntu-deploy.md`](./docs/oracle-ubuntu-deploy.md)를 참고하세요.

## 포트와 이름 기준

- 프로젝트 폴더/npm 패키지/DB 이름은 헷갈리지 않도록 `korail-auto`로 맞춥니다. MySQL에서 직접 SQL을 칠 때는 하이픈 때문에 DB 이름을 백틱으로 감싸서 ``CREATE DATABASE IF NOT EXISTS `korail-auto` ...`` 형태로 씁니다.
- `PORT=3000`은 Node.js API 서버 포트입니다. `HOST=0.0.0.0`은 외부 기기에서도 접속할 수 있게 모든 네트워크 인터페이스에 서버를 여는 설정입니다. 휴대폰에서 확인할 주소는 `http://140.245.77.105:3000/health`입니다.
- `3306` 또는 `3106`은 MySQL 포트입니다. MySQL을 `3106`으로 열었다면 `.env`의 `DATABASE_URL`에서만 `3106`으로 바꾸고, `PORT=3000`은 그대로 둡니다.

## 환경 변수

`.env.example`을 복사해 `.env`를 만든 뒤 MySQL 접속 문자열을 넣습니다.

```bash
cp .env.example .env
# .env 안의 DATABASE_URL을 실제 MySQL 정보로 변경
npm run db:check
npm run db:push
```

`REPOSITORY_DRIVER=mysql`이 기본값입니다. DB 없이 API 모양만 테스트하려면 `REPOSITORY_DRIVER=memory`로 바꿀 수 있습니다.


## 연결이 안 될 때 빠른 확인

서버에서 먼저 로컬 접속이 되는지 확인합니다.

```bash
cd ~/korail-auto
npm run dev
# 다른 SSH 창에서
curl http://127.0.0.1:3000/health
```

로컬은 되는데 휴대폰에서 `http://140.245.77.105:3000/health`가 안 열리면 대부분 Oracle Cloud 보안 목록 또는 Ubuntu 방화벽에서 TCP `3000` 포트가 막힌 상태입니다. MySQL 포트 `3106`을 열어도 API 접속에는 도움이 되지 않습니다. API용으로는 `3000`을 열어야 합니다.

## 안전 설계 원칙

- 코레일 ID/PW를 서버에 저장하지 않습니다.
- 무인 자동 로그인, 자동 예매, 자동 결제 기능을 만들지 않습니다.
- 탐지 회피, 프록시 회전, CAPTCHA 우회 같은 기능을 만들지 않습니다.
- API는 제품 기능 중심으로 `watch`를 노출하고, 외부 연동은 서비스 레이어에 숨깁니다.

## 다음에 필요한 사용자 준비물

로컬에서 다음 값을 준비하면 실제 저장소/알림/앱 연동 단계로 넘어갈 수 있습니다.

1. MySQL 접속 정보: `.env`의 `DATABASE_URL`
2. 앱에서 사용할 로그인 방식: 개발용 헤더, 자체 로그인, OAuth 중 선택
3. 푸시 알림 방식: Expo Push Notification 또는 FCM/APNs 직접 연동 중 선택
4. 역 코드 기준: 내부 임시 코드 유지 또는 코레일 공식 표기와 매핑

## 다음 구현 순서

1. MySQL 서버에서 `npm run db:push`로 테이블을 생성합니다.
2. `npm run db:check`와 `system.database`로 연결 상태를 확인합니다.
3. 폴링 워커를 별도 프로세스 또는 cron/queue 기반으로 분리합니다.
4. 알림 발송 provider를 붙이고 `notification_logs`와 연동합니다.
5. Expo 앱에서 watch API와 알림 토큰 등록 API를 호출합니다.

## tRPC 라우터

- `watch.create`, `watch.list`, `watch.get`, `watch.previewAvailability`, `watch.cancel`
- `devices.register`, `devices.list`, `devices.disable`
- `notifications.list`
- `stations.list`, `system.health`, `system.database`

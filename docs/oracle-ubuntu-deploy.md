# Oracle Ubuntu 서버 배포 순서

이 문서는 Oracle Ubuntu 서버에 MySQL만 설치되어 있고, GitHub에서 이 프로젝트를 `git clone`한 직후의 다음 작업을 정리합니다.

## 1. 프로젝트 폴더로 이동

GitHub에서 `korail-auto` 이름으로 clone 했다면 보통 아래 위치 중 하나입니다.

```bash
cd ~/korail-auto
```

현재 위치를 확인하려면 다음을 실행합니다.

```bash
pwd
```

`package.json` 파일이 보여야 프로젝트 루트입니다.

```bash
test -f package.json && echo "OK: project root"
```

## 2. Node.js와 npm 확인

```bash
node -v
npm -v
```

Node.js 20 이상을 권장합니다. 너무 낮은 버전이면 NodeSource 또는 nvm으로 Node.js 20 이상을 설치하세요.

## 포트 구분

이 프로젝트에서 헷갈리기 쉬운 포트는 두 가지입니다.

- `3000`: Node.js 백엔드 API 포트입니다. `HOST=0.0.0.0`으로 실행하면 휴대폰이나 브라우저에서 `http://140.245.77.105:3000/health`로 접속합니다.
- `3306` 또는 `3106`: MySQL 포트입니다. MySQL이 실제로 `3106`으로 열려 있다면 `.env`의 `DATABASE_URL`에서만 `3106`을 사용합니다.

Node.js 서버와 MySQL이 같은 Oracle 서버 안에 있으면 MySQL 포트는 외부에 열 필요가 없습니다. 이 경우 `.env`의 DB 주소는 `127.0.0.1`을 씁니다.

## 3. MySQL 데이터베이스 생성

MySQL 계정이 `myuser`라면 다음처럼 접속합니다.

```bash
mysql -u myuser -p
```

비밀번호를 입력한 뒤 MySQL 프롬프트에서 데이터베이스를 만듭니다.

```sql
CREATE DATABASE IF NOT EXISTS `korail-auto` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
SHOW DATABASES;
EXIT;
```

`myuser`에게 데이터베이스 생성 권한이 없다면 관리자 계정으로 아래를 실행합니다.

```bash
sudo mysql
```

```sql
CREATE DATABASE IF NOT EXISTS `korail-auto` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
GRANT ALL PRIVILEGES ON `korail-auto`.* TO 'myuser'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

## 4. `.env` 파일 만들기

프로젝트 루트에서 예시 파일을 복사합니다.

```bash
cp .env.example .env
nano .env
```

Oracle 서버 안에서 Node.js 서버와 MySQL이 같이 실행된다면 `DATABASE_URL`의 호스트는 공인 IP가 아니라 `127.0.0.1`을 사용합니다.

```env
PORT=3000
HOST=0.0.0.0
DATABASE_URL=mysql://myuser:여기에_MySQL_비밀번호@127.0.0.1:3306/korail-auto
POLL_INTERVAL_SECONDS=45
REPOSITORY_DRIVER=mysql
```

MySQL을 `3106` 포트로 설정했다면 아래처럼 `DATABASE_URL`의 포트만 바꿉니다. `PORT=3000`은 그대로 둡니다.

```env
PORT=3000
HOST=0.0.0.0
DATABASE_URL=mysql://myuser:여기에_MySQL_비밀번호@127.0.0.1:3106/korail-auto
POLL_INTERVAL_SECONDS=45
REPOSITORY_DRIVER=mysql
```

비밀번호에 `@`, `#`, `:`, `/`, `%` 같은 특수문자가 있으면 URL 인코딩이 필요할 수 있습니다. 예를 들어 `@`는 `%40`으로 씁니다.

## 5. 의존성 설치

```bash
npm install
```

## 6. DB 연결 확인

```bash
npm run db:check
```

성공하면 MySQL 연결 성공 메시지가 출력됩니다.

## 7. 테이블 생성

```bash
npm run db:push
```

이 명령은 Drizzle 스키마 기준으로 `users`, `watch_requests`, `watch_jobs`, `seat_availability_events`, `user_devices`, `notification_logs` 테이블을 생성합니다.

## 8. 서버 실행

개발 모드로 먼저 실행합니다.

```bash
npm run dev
```

다른 터미널에서 서버 상태를 확인합니다.

```bash
curl http://127.0.0.1:3000/health
```

정상이면 다음과 비슷한 JSON이 나옵니다.

```json
{"ok":true,"service":"korail-auto","mode":"alert-assistant"}
```

## 9. 연결 안 될 때 진단 순서

외부 접속이 안 되면 아래 순서대로 확인합니다.

### 9-1. 서버 프로세스가 떠 있는지 확인

```bash
cd ~/korail-auto
npm run dev
```

실행 로그에 `korail-auto API listening on http://0.0.0.0:3000`이 보여야 합니다.

### 9-2. 서버 내부에서 먼저 확인

다른 SSH 터미널에서 아래를 실행합니다.

```bash
curl http://127.0.0.1:3000/health
```

여기서 실패하면 Node 서버가 안 떠 있거나 `.env`/의존성 문제가 먼저입니다.

### 9-3. 포트 리슨 상태 확인

```bash
ss -ltnp | grep ':3000'
```

`0.0.0.0:3000` 또는 `*:3000`이 보이면 외부 접속을 받을 준비가 된 상태입니다. `127.0.0.1:3000`만 보이면 외부 접속을 못 받으므로 `.env`에 `HOST=0.0.0.0`을 넣고 서버를 재시작하세요.

### 9-4. Ubuntu 방화벽 확인

```bash
sudo ufw status
sudo ufw allow 3000/tcp
```

### 9-5. Oracle Cloud 보안 목록 확인

Oracle Cloud 콘솔에서 인스턴스가 속한 VCN/Subnet의 Security List 또는 Network Security Group 인바운드 규칙에 TCP `3000`을 추가해야 합니다. MySQL 포트 `3106`은 DB 접속용이고, 휴대폰에서 API를 여는 포트가 아닙니다.

## 10. 휴대폰에서 확인

Oracle Cloud 보안 목록과 Ubuntu 방화벽에서 3000번 포트를 열었다면 휴대폰 브라우저에서 아래 주소를 확인합니다.

```text
http://140.245.77.105:3000/health
```

운영 배포에서는 3000번 포트를 직접 노출하기보다 Nginx와 HTTPS를 앞단에 두는 것을 권장합니다.

## 11. 자주 나는 문제

### `Access denied for user 'myuser'@'localhost'`

- `.env`의 비밀번호가 맞는지 확인합니다.
- MySQL에서 `myuser`가 `localhost`로 접속할 권한이 있는지 확인합니다.
- 필요한 경우 관리자 계정으로 아래 명령을 실행합니다.

```sql
GRANT ALL PRIVILEGES ON `korail-auto`.* TO 'myuser'@'localhost';
FLUSH PRIVILEGES;
```

### `Unknown database 'korail-auto'`

`korail-auto` 데이터베이스가 아직 없습니다. 3단계의 `CREATE DATABASE`를 실행하세요.

### `command not found: node` 또는 Node 버전이 낮음

서버에 Node.js가 설치되어 있지 않거나 버전이 낮습니다. Node.js 20 이상을 설치한 뒤 다시 진행하세요.

### 휴대폰에서 `http://140.245.77.105:3000/health`가 안 열림

- 서버에서 `npm run dev`가 실행 중인지 확인합니다.
- Oracle Cloud 보안 목록에서 TCP 3000 포트를 열었는지 확인합니다.
- Ubuntu 방화벽을 사용 중이면 `sudo ufw allow 3000/tcp`가 필요할 수 있습니다.

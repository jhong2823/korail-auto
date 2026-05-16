# GitHub에 코드 올리기

Oracle 서버에서 `git clone`하려면 먼저 이 프로젝트 코드가 GitHub 저장소에 올라가 있어야 합니다. 현재 로컬 Git 저장소에만 커밋이 있고 GitHub 원격 저장소가 없다면 아래 순서대로 진행합니다.

## 1. 현재 원격 저장소 확인

프로젝트 폴더에서 실행합니다.

```bash
git remote -v
```

아무것도 출력되지 않으면 아직 GitHub 주소가 연결되지 않은 상태입니다.

## 2. GitHub에서 빈 저장소 만들기

GitHub 웹사이트에서 새 저장소를 만듭니다.

- Repository name: `korail-auto`
- Public/Private: 원하는 값 선택
- README, .gitignore, license 자동 생성은 체크하지 않는 것을 권장합니다. 이 프로젝트에는 이미 파일이 있습니다.

저장소를 만들면 아래와 비슷한 주소가 생깁니다.

```text
https://github.com/깃허브아이디/korail-auto.git
```

## 3. 로컬 프로젝트에 GitHub 주소 연결

아래 명령의 `<GITHUB_URL>`을 실제 GitHub 주소로 바꿉니다.

```bash
git remote add origin <GITHUB_URL>
git branch -M main
git push -u origin main
```

예시는 다음과 같습니다.

```bash
git remote add origin https://github.com/깃허브아이디/korail-auto.git
git branch -M main
git push -u origin main
```

이미 `origin`이 있다는 오류가 나면 아래처럼 주소를 바꿉니다.

```bash
git remote set-url origin <GITHUB_URL>
git push -u origin main
```

## 4. GitHub 로그인 방식

GitHub를 구글 연동으로 만들었더라도 터미널에서 push할 때는 보통 아래처럼 입력합니다.

```text
Username: GitHub 아이디
Password: GitHub 비밀번호가 아니라 Personal Access Token
```

비밀번호 칸에 구글 비밀번호를 넣지 마세요. GitHub Personal Access Token을 만들어서 붙여넣어야 합니다.

## 5. Oracle 서버에서 clone

GitHub에 push가 끝난 뒤 Oracle Ubuntu 서버에서 실행합니다.

```bash
cd ~
git clone https://github.com/깃허브아이디/korail-auto.git
cd korail-auto
```

그다음 Oracle Ubuntu 배포 문서의 `.env`, `npm install`, `npm run db:check`, `npm run db:push`, `npm run dev` 순서를 진행합니다.

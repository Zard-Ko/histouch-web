# 히즈터치 검토용 배포

PC에서 Mobile-Preview.html을 열면 모바일 화면을 미리 볼 수 있습니다. 원본 백업 ZIP이나 아임웹 관리자 화면은 저장소에 넣지 마세요.

## GitHub에 처음 올릴 때

Git과 GitHub CLI가 설치된 PC에서 압축을 풀고 build.py가 있는 폴더에서 터미널을 여세요. 먼저 gh auth status로 계정을 확인하고 로그인이 필요하면 gh auth login을 실행하세요. 본인 계정이 맞고 새 비공개 저장소를 만들 때만 아래 명령을 실행하세요.

```sh
git init -b main
git add .
git commit -m "Initial Histouch portfolio"
gh repo create histouch-web --private --source=. --remote=origin --push
```

## Cloudflare Pages 설정

Workers & Pages에서 Pages의 Git 연동을 선택하고 해당 저장소만 연결합니다.

- Production branch는 main
- Framework preset은 None
- Build command는 아래 한 줄
- Build output directory는 site
- Root directory는 기본값 유지

```sh
python build.py && python check.py && node test.cjs && node mobile-test.cjs
```

기본 pages.dev 주소는 공개됩니다. site/_headers는 검색 제외만 요청합니다. 비공개 검토가 필요하면 외부 공개 전 접근 제한을 별도로 구성하세요. 기존 도메인은 검토가 끝날 때까지 변경하지 마세요. 정식 공개할 때는 _headers의 X-Robots-Tag 줄을 삭제하세요. 사진과 영상의 공개 가능 범위, 연락처, 기존 DNS와 이메일 관련 레코드도 확인하세요.

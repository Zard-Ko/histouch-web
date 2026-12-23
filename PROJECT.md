# HISTOUCH
히즈터치 푸드스타일링 · 미술 포트폴리오의 독립 웹사이트입니다.

- 검토용 홈페이지: https://histouch-web.ymage00.workers.dev/
- 관리자 화면: https://histouch-web.ymage00.workers.dev/admin/
- 배포 방법과 관리자 연결/운영 방법: DEPLOY.md

## 개발 구조
- content.json: 카테고리별 사진 및 영상. Home은 포스터, 영상, 사진으로 구분됩니다.
- settings.json: 전화번호, 이메일, 주소, 소개, 모바일 대표 / Photo 이미지 선택입니다.
- build.py, mobile.py, validate.py: 검증 및 공개 페이지 20개와 관리자 미리보기 데이터 생성.
- site/assets: 공개 포트폴리오 사진.
- site/style.css, site/mobile.css, site/app.js, site/mobile.js: 기존 PC·모바일 디자인 및 동작.
- site/admin: 관리자 화면. GitHub의 메모리 내 세분화 토큰으로 공개 콘텐츠에 한정한 단일 커밋을 생성합니다.
- test.cjs, mobile-test.cjs: 슬라이드와 모바일 메뉴 테스트.
- admin-test.cjs: 관리자 편집과 가상 GitHub API 통합 테스트.

빌드: `python3 build.py && python3 check.py && node test.cjs && node mobile-test.cjs`

관리자는 코드 수정 없이 사진/영상, 작품 순서, 연락처, 모바일 대표 사진을 편집할 수 있습니다. 홈페이지 디자인 변경은 AI 또는 개발자가 GitHub의 소스를 수정합니다. 생성 HTML을 직접 수정하면 다음 빌드에서 덮어씁니다.

홈페이지 원본 도메인 연결과 검색 노출 전환은 아직 별도 작업입니다. 아임웹 원본 백업과 개인 자료는 공개 GitHub에 넣지 않습니다.

# HISTOUCH 운영 및 배포
정식 운영 주소: https://histouch.co.kr/
WWW: https://www.histouch.co.kr/
관리자: https://histouch.co.kr/admin/

GitHub 공개 저장소 Zard-Ko/histouch-web의 main 브랜치를 Cloudflare Workers에 연결했습니다. 기존 사진 및 새로 게시한 사진은 공개 저장소에 저장됩니다. 비공개 원본, 아임웹 관리자 백업 또는 개인정보를 업로드하지 마세요.

## 관리자 최초 연결
GitHub 소유자 계정으로 https://github.com/settings/personal-access-tokens/new 에 접속합니다.
- Token name: Histouch Studio Manager
- Expiration: 예: 90일 (만료 후 재발급)
- Resource owner: Zard-Ko
- Repository access: Only select repositories → histouch-web
- Repository permissions: Contents → Read and write (Metadata는 자동 읽기)
- 다른 저장소 또는 권한은 선택하지 않습니다.

생성된 키는 채팅, GitHub 소스, 이메일 등에 올리지 말고 관리자 페이지의 연결 키 입력란에 직접 입력합니다. 키는 JavaScript 실행 메모리에만 유지되며 페이지를 닫거나 새로고침하면 연결이 종료됩니다. GitHub API에만 전송됩니다. 키 분실 또는 유출 시 GitHub 설정에서 폐기하고 재발급하세요. 관리 화면 자체는 공개이며 게시 권한만 GitHub로 제한합니다. 연결 없이 둘러보기 모드로 편집 기능을 테스트할 수 있지만 실제로 저장하지는 않습니다.

## 콘텐츠 운영
홈 포스터/영상/사진, Photo 세부 분류, Video 세부 분류, Drama는 각각 독립적으로 관리합니다. Photo 첫 페이지는 Asian, Video 첫 페이지는 TVC와 같은 목록을 사용합니다. Home 사진의 모바일 대표 및 Photo 선택은 각각 1~4장, 순서는 별도 변경할 수 있습니다.
사진 추가는 여러 장 선택, 압축 (긴 변 최대 1800px, JPEG), 카드 드래그, 순번 직접 입력, 맨 앞으로/맨 뒤로 이동, 작품명 편집, 삭제를 지원합니다. 새 사진 최대 25장/커밋. 지원 포맷은 브라우저에서 읽을 수 있는 이미지입니다. HEIC는 브라우저에 따라 변환 후 업로드가 필요합니다. PNG 투명도는 JPEG 흰색 바탕으로 변환됩니다. 영상은 YouTube URL과 선택적 썸네일을 사용합니다. 원본 영상 업로드는 지원하지 않습니다.
삭제는 해당 분류에서 제거하는 방식이며 다른 분류 및 저장소 원본은 보존합니다. 저장 및 게시 시 해당 변경을 단일 커밋으로 반영합니다. 다른 사용자가 먼저 커밋하면 중단하므로 최신 데이터를 다시 불러와 수정해야 합니다.

## Cloudflare Workers Git 연동
- Production branch: main
- Build command: python3 build.py && python3 check.py && node test.cjs && node mobile-test.cjs
- Deploy command: npx wrangler deploy
- Root directory: 저장소 루트
- wrangler.jsonc: static assets directory ./site, 프로덕션 맞춤 도메인 histouch.co.kr 및 www.histouch.co.kr
- 기존 workers.dev 및 미리보기 URL은 국가별 접근 차단 우회 방지를 위해 비활성화합니다.

관리자 게시 이후 Cloudflare 빌드가 성공하면 새 홈페이지가 반영됩니다. 관리자 상단에서 공개 배포 데이터와 GitHub 저장본을 비교해 반영 완료 여부를 표시합니다. 약 4분까지 확인하고, 이후에는 반영 확인 버튼으로 재확인할 수 있습니다. 여러 작품을 먼저 수정한 뒤 한 번만 게시하면 배포 시간을 줄일 수 있습니다. 실패했을 때 Workers & Pages의 histouch-web 배포 내역을 확인하세요. 별도 유료 백엔드나 이미지 호스팅을 추가하지 않았습니다. Cloudflare·GitHub의 무료 사용량과 저장소 용량 제한은 적용됩니다.

## 개발
content.json, settings.json이 콘텐츠 원본입니다. 빌드 과정에서 site/*.html과 site/admin/data.json을 생성합니다. site의 생성 HTML은 직접 수정하지 말고 build.py와 mobile.py를 수정하세요. admin 코드 수정은 site/admin/index.html, admin.css, admin.js에서 진행합니다. admin-test.cjs는 현재 관리자 기능을 가상 DOM 및 가상 GitHub API로 확인하는 개발용 테스트입니다.

공개 페이지 검색 제외 설정은 제거했습니다. /admin/*의 검색 제외 및 보안 헤더는 유지합니다. 생성 페이지에 대표 주소(canonical)를 포함하며, sitemap.xml은 빌드 시 자동 생성됩니다. 중국 IP 차단은 Cloudflare histouch.co.kr 영역의 사용자 정의 보안 규칙에서 관리합니다. GitHub 공개 저장소는 이 규칙의 적용 대상이 아니므로 사진 원본의 무단 수집을 완전히 막을 수는 없습니다.

# HISTOUCH

압축을 모두 풀고 site 폴더 안의 index.html을 여세요. 로컬에서는 별도 설치가 필요 없습니다.

## 구성과 수정

- site 폴더에 배포할 HTML 20개와 사진, 공통 스타일(style.css), 동작(app.js)이 있습니다. 사진과 영상의 순서는 content.json에서 관리합니다.
- build.py는 Python 3 표준 라이브러리로 HTML을 만듭니다. 공통 메뉴, 연락처, 소개 문구는 이 파일에 있습니다. HTML에 직접 쓴 변경 사항은 다시 생성할 때 덮어씁니다.
- 사진을 site/assets에 넣은 뒤 content.json에서 해당 페이지 목록에 src, width, height를 지정하세요. src는 assets/파일명 형식입니다. 영상은 video에 유튜브 링크도 넣습니다. photo와 asian, video와 tvc는 각각 따로 저장된 페이지입니다.
- 홈 목록은 포스터 20개, 유튜브 11개, 사진 순서입니다. 포스터나 영상 수를 변경할 때는 build.py의 index 분할 위치도 함께 변경하세요. Drama의 포스터 목록은 별도로 관리합니다.
- 수정 후 프로젝트 루트에서 python build.py를 실행합니다. Windows에서는 py build.py도 가능합니다. node test.cjs는 현재 20장 구성을 기준으로 슬라이드 제어 로직을 모의 검사합니다.
- 자동 재생 간격은 site/app.js의 3000(밀리초), 이동 시간은 520입니다. 한 번에 보이는 사진 수는 site/style.css의 --count 값으로 조절합니다.

## 나중에 배포할 때

GitHub에 이 프로젝트 전체를 넣고 Cloudflare Pages의 Git 연동에서 프레임워크 없음, 출력 폴더 site를 지정하세요. 이미 생성된 HTML을 커밋하면 별도 빌드가 필요 없습니다. 자동 재생성하려면 빌드 명령으로 python build.py를 사용하세요. 관리 화면 백업 원본은 저장소에 넣지 마세요.

기존 아임웹 경로를 새 경로로 연결하는 리디렉션과 이메일 DNS 기록은 실제 도메인 전환 전에 확인하세요. 영상은 인터넷에서 YouTube로 열립니다. 홈의 아홉 번째 영상은 썸네일이 없어 문자로 표시됩니다. 문의는 전화와 이메일 앱으로 연결됩니다. 별도 문의 저장이나 발송 서버는 없습니다.

## 모바일 디자인
PC에서 Mobile-Preview.html을 열면 393×852 화면을 미리 볼 수 있습니다. 엔트리 페이지는 site/index.html입니다. 화면 너비가 700px 이하일 때 모바일 레이아웃이 적용됩니다. 모바일 전용 마크업은 mobile.py, 스타일과 동작은 site/mobile.css와 site/mobile.js에 있습니다. 첫 화면 사진은 홈 사진 목록의 순번으로 지정합니다. 홈의 모바일 사진 4컷과 대표 이미지 4컷을 변경하려면 mobile.py를 수정한 뒤 python build.py를 실행하세요. PC 홈에서는 전체 갤러리를 유지합니다.

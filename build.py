from pathlib import Path
from html import escape
import json
from mobile import mobile
root=Path(__file__).resolve().parent
data=json.loads((root/'content.json').read_text(encoding='utf8'))
photos={'asian':'Asian','western':'Western','cafe':'Cafe','original-foods':'Original Foods','product':'Product','behind':'Behind the Scene'}
videos={'tvc':'TVC','cj':'CJ제일제당','dorco':'도루코','emart':'이마트','seoul':'서울시 6구','locknlock':'락앤락','wmf':'WMF','sunjin':'선진포크'}
nav={'index':'Home','about':'About Us','photo':'Photo','video':'Video','drama':'Drama','contact':'Contact'}
labels={**nav,**photos,**videos}
def links(group,active):
 return ''.join(f'<a href="{p}.html"'+(' aria-current="page"' if p==active else '')+'>'+name+'</a>' for p,name in group.items())
def tiles(items,subject,slider=False):
 result=[]
 for i,t in enumerate(items):
  alt=escape(t.get('caption') or f'{subject} {i+1}')
  load='eager' if i<6 or slider else 'lazy'
  im=f'<img src="{t["src"]}" width="{t["width"]}" height="{t["height"]}" loading="{load}" alt="{alt}" draggable="false">' if t['src'] else '<span>HIS TOUCH. &nbsp; TVC</span>'
  if 'video' in t:
   result.append(f'<a class="clip" href="{escape(t["video"])}" target="_blank" rel="noopener" aria-label="{alt} 유튜브에서 보기">{im}</a>')
  else:result.append(f'<button class="shot" aria-label="{alt} 확대">{im}</button>')
 return '\n'.join(result)
def slider(items):
 return f'''<section class="carousel" aria-label="드라마 포스터"><div class="window"><div class="track">{tiles(items,'드라마 포스터',True)}</div></div>
 <div class="controls"><button data-back aria-label="이전 포스터">←</button><output>01 / {len(items)}</output><button data-next aria-label="다음 포스터">→</button><button data-play aria-label="자동 재생 일시 정지">Ⅱ</button></div></section>'''
email='<a href="mailto:histouch00@gmail.com">histouch00@gmail.com</a>'
info=f'''<div class="info"><div><h2>Studio</h2><p>경기도 김포시 김포한강5로 321</p></div><div><h2>Tel</h2><a href="tel:01066340175">010-6634-0175</a></div><div><h2>Email</h2>{email}</div></div>'''
for key,name in labels.items():
 items=data[key]
 group='photo' if key in photos else 'video' if key in videos else key
 header=f'''<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>{name} — HISTOUCH</title><meta name="description" content="히즈터치 미술 · 푸드스타일링 포트폴리오 — {name}"><link rel="stylesheet" href="style.css"><link rel="stylesheet" href="mobile.css"><script src="mobile.js" defer></script><script src="app.js" defer></script></head>
<body class="page-{key}"><header><div class="wrap bar"><a href="index.html"><img class="logo" src="assets/919c15174be0a5dc84c5.jpeg" alt="HISTOUCH"></a><button id="toggle" class="mobile" aria-expanded="false" aria-controls="menu" aria-label="메뉴 열기"></button><nav id="menu" aria-label="주 메뉴">{links(nav,group)}</nav></div></header><main class="wrap">'''
 tabs=photos if group=='photo' else videos if group=='video' else {}
 active={'photo':'asian','video':'tvc'}.get(key,key)
 body='' if key=='index' else f'<div class="heading"><h1>{nav[group]}</h1><nav aria-label="세부 분류">{links(tabs,active)}</nav></div>'
 if key=='index':
  body+=slider(items[:20])+f'''<h2><a href="video.html">Video ↗</a></h2><div class="clips limited">{tiles(items[20:31],"영상")}</div><button class="more">더보기 ＋</button><h2><a href="photo.html">Photo ↗</a></h2><div class="photos home">{tiles(items[31:],"푸드 & 아트")}</div>'''
 elif key=='drama':body+=slider(items)
 elif key=='contact':body+=info+'<img class="map" src="assets/8be01ac62bb81fe4442e.png" alt="히즈터치 위치 안내">'
 elif key=='about':body+='<div class="bio"><img src="assets/b071899641ea571d5e4e.jpeg" alt="HISTOUCH Creative Studio"><p>히즈터치는 TV 광고, 드라마, 지면 광고 등에서<br>미술과 푸드스타일링을 맡는 방송 종합 미술팀입니다.</p></div>'+info
 else:body+='<div class="'+('photos' if group=='photo' else 'clips')+'">'+tiles(items,name)+'</div>'
 footer=f'''</main><footer class="wrap"><span>© 2010 HISTOUCH</span>{email}<span>Korea &nbsp; 342-07-00994</span><a href="#top">TOP ↑</a></footer>
<dialog aria-label="사진 확대"><button class="close" aria-label="닫기">×</button><button class="prev" aria-label="이전 사진">‹</button><img alt=""><button class="next" aria-label="다음 사진">›</button></dialog></body></html>'''
 (root/'site'/(key+'.html')).write_text(header+mobile(key,items)+body+footer,encoding='utf8')

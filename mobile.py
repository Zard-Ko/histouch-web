from html import escape
def mobile(key,items,settings):
 if key!='index':return ''
 pictures={t['src']:t for t in items}
 def image(src):
  t=pictures[src]
  alt=escape(t.get('caption') or '히즈터치 푸드스타일링')
  return f'<img src="{escape(src)}" alt="{alt}" width="{t["width"]}" height="{t["height"]}">'
 cover=settings['cover']
 picks=settings['picks']
 return f'''<section class="cover mobile" aria-label="대표 작업">
 <div class="covers">{''.join(image(src) for src in cover)}</div>
 <h1>Food Styling<br><i>&amp; Art Direction</i></h1>
 <div class="dial"><span>01</span><div><b style="width:{100/len(cover)}%"></b></div>{len(cover):02d}<button aria-label="이전 작품" id="before">←</button><button aria-label="다음 작품" id="after">→</button></div></section>
 <div class="mobile folio"><h2>Photo<a href="photo.html">View all ↗</a></h2><div class="picks">{''.join('<button class="shot" aria-label="사진 확대">'+image(src)+'</button>' for src in picks)}</div></div>
 <h2 class="mobile film">Video<a href="video.html">View all ↗</a></h2>
 <h2 class="mobile drama">Drama<a href="drama.html">View all ↗</a></h2>'''

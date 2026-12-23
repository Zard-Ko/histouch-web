from html import escape
def mobile(key,items):
 if key!='index':return ''
 pictures=items[31:]
 def image(i):
  t=pictures[i]
  return f'<img src="{t["src"]}" alt="히즈터치 푸드스타일링 {i+1}" width="{t["width"]}" height="{t["height"]}">'
 return '''<section class="cover mobile" aria-label="대표 작업">
 <div class="covers">'''+''.join(image(i) for i in [3,6,16,9])+'''</div>
 <h1>Food Styling<br><i>&amp; Art Direction</i></h1>
 <div class="dial"><span>01</span><div><b></b></div>04<button aria-label="이전 작품" id="before">←</button><button aria-label="다음 작품" id="after">→</button></div></section>
 <div class="mobile folio"><h2>Photo<a href="photo.html">View all ↗</a></h2><div class="picks">'''+''.join('<button class="shot">'+image(i)+'</button>' for i in [8,16,34,33])+'''</div></div>
 <h2 class="mobile film">Video<a href="video.html">View all ↗</a></h2>
 <h2 class="mobile drama">Drama<a href="drama.html">View all ↗</a></h2>'''

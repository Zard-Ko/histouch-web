from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit
root=Path(__file__).resolve().parent/'site'
class Links(HTMLParser):
    def handle_starttag(self, tag, attrs):
        for name,value in attrs:
            if name not in ('href','src') or not value: continue
            u=urlsplit(value)
            if u.scheme in ('mailto','tel','https') or not u.path:continue
            dest=(root/u.path).resolve()
            assert root in dest.parents and dest.is_file(),(page,value)
pages=list(root.glob('*.html'))
assert len(pages)==20
for page in pages:
    Links().feed(page.read_text(encoding='utf8'))
files=[p for p in root.rglob('*') if p.is_file()]
assert len(files)<=20000 and max(p.stat().st_size for p in files)<=25*1024**2
print(len(pages),'pages',len(files),'files',sum(p.stat().st_size for p in files),'bytes')

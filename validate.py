from pathlib import Path
import re
PHOTO_KEYS = ('home-posters','home-photos','drama','asian','western','cafe','original-foods','product','behind')
VIDEO_KEYS = ('home-videos','tvc','cj','dorco','emart','seoul','locknlock','wmf','sunjin')
KEYS = PHOTO_KEYS + VIDEO_KEYS
ASSET = re.compile(r'assets/[A-Za-z0-9_-]+\.(?:jpeg|jpg|png|webp|gif)', re.I)
VIDEO = re.compile(r'https://www\.youtube\.com/watch\?v=[A-Za-z0-9_-]{11}')
def validate(data, settings, site):
    assert set(data) == set(KEYS), 'Unknown or missing category'
    assert settings['version'] == 1, 'Unsupported settings version'
    for key, items in data.items():
        assert isinstance(items,list) and len(items)<=1000, key
        if key in ('home-posters','home-photos','drama'): assert items, key
        for item in items:
            assert isinstance(item,dict) and not set(item)-{'src','width','height','caption','video'}, key
            assert isinstance(item.get('caption',''),str) and len(item.get('caption',''))<=300, key
            src=item['src']
            if src:
                assert isinstance(src,str) and ASSET.fullmatch(src) and (site/src).is_file(), (key,src)
            else:
                assert key in VIDEO_KEYS, key
            for dim in ('width','height'):
                assert type(item[dim]) is int and 1<=item[dim]<=20000, (key,dim)
            if key in VIDEO_KEYS:
                assert VIDEO.fullmatch(item['video']), (key,item.get('video'))
            else:
                assert 'video' not in item, key
    allowed={t['src'] for t in data['home-photos']}
    for key in ('cover','picks'):
        v=settings[key]
        assert isinstance(v,list) and len(v)==len(set(v)) and 1<=len(v)<=4 and set(v)<=allowed, key
    assert re.fullmatch(r'[0-9+() -]{7,24}',settings['phone']) and 7<=len(re.sub(r'\D','',settings['phone']))<=15
    assert re.fullmatch(r'[A-Za-z0-9._+%-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}',settings['email'])
    for key,limit in [('about',2000),('address',300)]:
        assert isinstance(settings[key],str) and settings[key].strip() and len(settings[key])<=limit,key

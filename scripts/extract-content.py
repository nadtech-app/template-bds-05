import json, re
from pathlib import Path
from bs4 import BeautifulSoup

ROOT = Path(__file__).resolve().parents[1]
BACKUP = ROOT.parent / '.wp-dump-backup-2026-11-30' / ROOT.name / 'src/data'
pages = json.loads((BACKUP / 'pages.json').read_text())
site = json.loads((BACKUP / 'site.json').read_text())

def clean_html(node):
    soup = BeautifulSoup(str(node), 'html.parser')
    for x in soup.select('script,style,iframe,form, input,button, select,textarea,link'):
        x.decompose()
    for x in soup.select('img[src^="/images/"]'):
        if not (ROOT / 'public' / x['src'].lstrip('/')).exists(): x.decompose()
    for x in soup.find_all(True):
        for a in list(x.attrs):
            if a not in ('href','src','alt','title','colspan','rowspan'):
                del x.attrs[a]
        if x.name == 'a': x['rel'] = 'noopener noreferrer'
    return ''.join(str(x) for x in soup.contents).strip()

def text(x): return re.sub(r'\s+', ' ', x.get_text(' ', strip=True))
def cards(soup):
    out=[]
    for card in soup.select('.post-item, .box-blog-post'):
        a=card.select_one('h1 a,h2 a,h3 a,h4 a,h5 a,.post-title a')
        im=card.select_one('img')
        if not a: continue
        excerpt=card.select_one('.from_the_blog_excerpt,.post-excerpt,.box-text p')
        out.append({'title':text(a),'href':a.get('href','#'),'image':im.get('src') if im else None,'excerpt':text(excerpt) if excerpt else ''})
    return out

def sections(soup):
    out=[]
    roots=soup.select('#content > .section, #content > section, #content > .row, #content > div')
    if not roots: roots=[soup.select_one('#content') or soup]
    seen=set()
    for el in roots:
        if el is None: continue
        heading=el.select_one('h1,h2,h3,h4')
        imgs=[]
        for im in el.select('img'):
            src=im.get('src') or im.get('data-src')
            if src and src.startswith('/images/') and not (ROOT / 'public' / src.lstrip('/')).exists(): continue
            if src and src not in imgs: imgs.append(src)
        paras=[]
        for p in el.select('p'):
            t=text(p)
            if t and t not in seen:
                paras.append(t); seen.add(t)
        title=text(heading) if heading else ''
        if title or paras or imgs:
            out.append({'title':title,'paragraphs':paras[:8],'images':imgs[:8]})
    return out

result={}
for route,p in pages.items():
    soup=BeautifulSoup(p['html'],'html.parser')
    archive=bool(soup.select('.post-item,.box-blog-post')) and ('archive' in p.get('bodyClass','') or route.startswith(('/tag/','/chuyen-muc/')))
    article=bool(route.startswith(('/tin-tuc/','/xay-dung/','/thiet-ke/')))
    row={'title':p['title'].split(' – ')[0], 'description':p.get('description') or '', 'kind':'archive' if archive else ('article' if article else 'page')}
    if archive:
        row['cards']=cards(soup)
        h=soup.select_one('#archive-page-title h1,.page-title h1')
        row['heading']=text(h) if h else row['title']
    elif article:
        # Keep only the detail body, with all theme attributes and non-content elements removed.
        body=soup.select_one('.entry-content') or soup.select_one('article') or soup.select_one('#content') or soup
        row['body']=clean_html(body)
        im=body.select_one('img')
        row['image']=im.get('src') if im else None
    else:
        row['sections']=sections(soup)
    result[route]=row
(ROOT/'src/data/pages.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')

# Header/footer are represented as data, never retained as markup.
menu=[
 {'label':'Trang chủ','href':'/'},
 {'label':'Giới thiệu','href':'/gioi-thieu','children':[{'label':'Đội ngũ của chúng tôi','href':'/doi-ngu-cua-chung-toi'}]},
 {'label':'Thiết kế','href':'/chuyen-muc/thiet-ke','children':[{'label':n,'href':'/chuyen-muc/thiet-ke/'+s} for n,s in [('Học viện','hoc-vien'),('F&B bán lẻ','fb-ban-le'),('Khu phức hợp & văn phòng','khu-phuc-hop-van-phong'),('Trung tâm sức khỏe & sắc đẹp','trung-tam-suc-khoe-sac-dep'),('Căn hộ dân cư & dịch vụ','can-ho-dan-cu-dich-vu') ]]},
 {'label':'Xây dựng','href':'/chuyen-muc/xay-dung'}, {'label':'Tin tức','href':'/chuyen-muc/tin-tuc'}, {'label':'Liên hệ','href':'/lien-he'}]
contact=site['contact']
site_data={'name':'Nội thất Corp','logo':'/images/logo-white.webp','menu':menu,'contact':contact,'footerDescription':'Dịch vụ thiết kế website chuyên nghiệp, giao diện hiện đại, tối ưu tốc độ và chuẩn SEO giúp doanh nghiệp phát triển vượt bậc trên môi trường số.'}
(ROOT/'src/data/site.json').write_text(json.dumps(site_data,ensure_ascii=False,indent=2)+'\n')
print(f'Extracted {len(result)} routes; '+', '.join(f'{k}: {sum(p["kind"]==k for p in result.values())}' for k in ('archive','article','page')))

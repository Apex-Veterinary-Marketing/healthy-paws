"""Healthy Paws: build src/content/blog/*.md from the live Webflow pages (client-docs/live/pages).
Usage (repo root): python -I scripts/migration/import_blog.py
Per post: H1 (name), <title> (titleTag), meta description, hero date (post-date), the date badge on the
thumbnail, the thumbnail (hero background, saved to src/assets/blog/), and the rich text (images saved to
public/images/blog/<slug>/). From the Blog page card: summary. Blog page list order -> listOrder.
"""
import os, re, json, html as H, urllib.request, urllib.parse, datetime
L = "client-docs/live/pages"
def get(u):
    return urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "Mozilla/5.0"}), timeout=60).read()
def safe(n):
    n = urllib.parse.unquote(n)
    n = re.sub(r"^[0-9a-f]{24}_", "", n)
    n = re.sub(r"^[0-9a-f]{24}_", "", n)
    return re.sub(r"[^A-Za-z0-9._-]+", "-", n).strip("-").lower()
idx = open(f"{L}/blog.html", encoding="utf8").read()
cards = {}
order = []
for m in re.finditer(r'<div data-w-id="[^"]*" role="listitem" class="card blog-post w-dyn-item">(.*?)</a></div>', idx, re.S):
    c = m.group(1)
    slug = re.search(r'href="/blog/([^"]+)"', c).group(1)
    summ = re.search(r"<p>(.*?)</p>", c, re.S)
    img = re.search(r'<img alt="[^"]*" src="([^"]+)"', c)
    date = re.search(r'class="blog-post-date">([^<]*)<', c)
    cards[slug] = {"summary": H.unescape(summ.group(1)).strip() if summ else "", "img": img.group(1) if img else None, "date": date.group(1).strip() if date else ""}
    order.append(slug)
os.makedirs("src/content/blog", exist_ok=True); os.makedirs("src/assets/blog", exist_ok=True)
def q(s): return json.dumps(s, ensure_ascii=False)
def pdate(s):
    return datetime.datetime.strptime(s, "%B %d, %Y").date().isoformat() if s else None
report = []
for f in sorted(os.listdir(L)):
    if not f.startswith("blog__"): continue
    slug = f[6:-5]
    s = open(f"{L}/{f}", encoding="utf8").read()
    title = H.unescape(re.search(r"<title>(.*?)</title>", s, re.S).group(1)).strip()
    md = re.search(r'<meta content="([^"]*)" name="description"', s)
    desc = H.unescape(md.group(1)).strip() if md else ""
    h1 = H.unescape(re.sub(r"<[^>]+>", "", re.search(r'<h1[^>]*class="blog-title"[^>]*>(.*?)</h1>', s, re.S).group(1))).strip()
    pd = re.search(r'class="post-date"><div>([^<]*)</div>', s)
    pd = pd.group(1).strip() if pd else ""
    th = re.search(r'class="blog-thumbnail"><div class="blog-post-date">([^<]*)</div>', s) or re.search(r'class="blog-post-date">([^<]*)</div></div></div></div><div class="generic-section', s)
    thd = th.group(1).strip() if th else ""
    bg = re.search(r'style="background-image:url\(&quot;([^&]+)&quot;\)" class="blog-thumbnail"', s)
    i = s.index('class="page-rt w-richtext">') + len('class="page-rt w-richtext">')
    d, k = 1, i
    for m in re.finditer(r"<(/?)div\b[^>]*>", s[i:]):
        d += -1 if m.group(1) else 1
        if d == 0: k = i + m.start(); break
    body = s[i:k]
    # rich-text images -> public/images/blog/<slug>/
    def rimg(m):
        u = H.unescape(m.group(1))
        n = safe(u.rsplit("/", 1)[1])
        os.makedirs(f"public/images/blog/{slug}", exist_ok=True)
        p = f"public/images/blog/{slug}/{n}"
        if not os.path.exists(p): open(p, "wb").write(get(u))
        return f'src="/images/blog/{slug}/{n}"'
    body = re.sub(r'src="(https://cdn\.prod\.website-files\.com/[^"]+)"', rimg, body)
    body = re.sub(r'\s(srcset|sizes|loading)="[^"]*"', "", body)
    body = body.replace('href="https://www.healthypawsinc.com/', 'href="/').replace('href="https://healthypawsinc.com/', 'href="/')
    thumb = None
    src = bg.group(1) if bg else (cards.get(slug) or {}).get("img")
    if src:
        ext = os.path.splitext(urllib.parse.urlparse(src).path)[1].lower() or ".jpg"
        thumb = f"{slug}{ext}"
        p = f"src/assets/blog/{thumb}"
        if not os.path.exists(p): open(p, "wb").write(get(src))
    card = cards.get(slug, {})
    pub = pdate(pd) or pdate(card.get("date")) or pdate(thd)
    fm = ["---", f"name: {q(h1)}", f'pubDate: "{pub}"', f"titleTag: {q(title)}", f"metaDescription: {q(desc)}", f"postSummary: {q(card.get('summary',''))}"]
    if thumb: fm.append(f'postThumbnail: "../../assets/blog/{thumb}"')
    fm.append(f"dateLabel: {q(pd)}")
    fm.append(f"thumbnailDateLabel: {q(thd)}")
    if slug in order: fm.append(f"listOrder: {order.index(slug)}")
    fm.append("---")
    open(f"src/content/blog/{slug}.md", "w", encoding="utf8").write("\n".join(fm) + "\n" + body.strip() + "\n")
    report.append((slug[:40], pd, thd, card.get("date"), bool(card.get("img")) and card.get("img") != src))
for r in report: print(r)
print(len(report), "posts")

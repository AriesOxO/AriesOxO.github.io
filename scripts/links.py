"""Check built pages without making network requests."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit


class Page(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.links = []
        self.ids = set()
        self.feed(path.read_text(encoding="utf8"))

    def handle_starttag(self, tag, attrs):
        data = dict(attrs)
        if "id" in data:
            self.ids.add(data["id"])
        if tag == "a" and "href" in data:
            self.links.append(data["href"])
        if tag == "img":
            self.links.append(data.get("src"))
        if data.get("property") == "og:image":
            self.links.append(data.get("content"))


root = Path("_site")
if not (root / "index.html").is_file():
    raise SystemExit("请先执行 npm run build")
pages = {p: Page(p) for p in root.rglob("*.html") if "admin" not in p.parts}
errors = set()
for source, page in pages.items():
    for href in page.links:
        if not href:
            errors.add((source, "空链接或图片地址"))
            continue
        url = urlsplit(urljoin("/" + str(source.relative_to(root)), href))
        if url.scheme not in ("", "http", "https") or url.netloc.lower() not in ("", "ariesoxo.github.io"):
            continue
        target = root / unquote(url.path).lstrip("/")
        if target.is_dir():
            target /= "index.html"
        if not target.is_file():
            errors.add((source, str(target)))
        elif target in pages and url.fragment and unquote(url.fragment) not in pages[target].ids:
            errors.add((source, str(target) + "#" + url.fragment))
for source, issue in sorted(errors)[:30]:
    print(source, "→", issue)
print(f"已检查 {len(pages)} 个公开页面，{len(errors)} 个站内链接或图片错误")
raise SystemExit(bool(errors))

"""Generate Mintlify pages from the Markdown and navigation served by the portal."""

import argparse
import html
import json
import os
from pathlib import Path
import re
import shutil
import subprocess
import tempfile
from urllib.request import Request, urlopen


ROOT = Path(__file__).resolve().parents[1]
ORIGIN = "https://portal.zerosettle.io"
DOCS = ORIGIN + "/docs"
FENCE = re.compile(r"^( {0,3})(`{3,}|~{3,})([^\n]*)\n", re.MULTILINE)
INLINE_CODE = re.compile(r"(?<!`)(`+)(?!`).*?(?<!`)\1(?!`)", re.DOTALL)


def download(path):
    request = Request(ORIGIN + path, headers={"User-Agent": "ZeroSettleDocs/1.0"})
    with urlopen(request, timeout=45) as response:
        return response.read().decode("utf-8")


def overview_html():
    """Chrome renders the sidebar and guide cards from the portal's own JS."""
    chrome = os.environ.get("CHROME_BIN") or shutil.which("google-chrome") or shutil.which("chromium")
    if not chrome:
        chrome = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
    with tempfile.TemporaryDirectory() as profile:
        html_page = subprocess.run(
            [chrome, "--headless", "--disable-gpu", "--disable-extensions",
             "--user-data-dir=" + profile, "--dump-dom", "--virtual-time-budget=30000", DOCS],
            check=True, capture_output=True, text=True, timeout=90,
        ).stdout
    if '<div class="cards">' not in html_page:
        raise ValueError("Chrome did not render the portal's overview cards")
    return html_page


def portal_slug(title):
    title = re.sub(r"^\d+\.\s*", "", title)
    return re.sub(r"[^a-z0-9]+", "-", title.lower()).strip("-")


def page_path(slug):
    if not re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)*", slug):
        raise ValueError(f"Invalid portal page slug: {slug!r}")
    return f"imessage/{slug}"


def navigation_and_cards(dom):
    sidebar = re.search(r'<nav\b[^>]*\bid="nav"[^>]*>(.*?)</nav>', dom, re.S)
    groups = []
    methods = {}
    for section in sidebar.group(1).split('<div class="navgroup">'):
        label = re.search(r'<div class="navlabel">([^<]+)</div>', section)
        if label:
            pages = []
            for slug, link in re.findall(r'<a href="/docs/([^"#]+)"[^>]*>(.*?)</a>', section, re.S):
                pages.append(page_path(slug))
                badge = re.search(r'<span class="pill [^"]+">([A-Z]+)</span>', link)
                if badge:
                    methods[slug] = badge[1]
            groups.append({"group": html.unescape(label[1]), "pages": pages})
    if not groups:
        raise ValueError("The portal sidebar has no navigation groups")
    groups[0]["pages"].insert(0, "index")

    article = re.search(r'<article\b[^>]*\bid="content"[^>]*>(.*?)</article>', dom, re.S)[1]
    cards = {}
    for slug, body in re.findall(r'<a class="card" href="/docs/([^"]+)">(.*?)</a>', article, re.S):
        title = html.unescape(re.search(r"<b>(.*?)</b>", body, re.S)[1])
        desc = re.search(r'<span class="desc">(.*)</span>$', body, re.S)[1]
        # Endpoint descriptions use a method badge followed by a path, sometimes on two lines.
        desc = desc.replace("</span><code>", " `").replace("</code>", "`").replace("<br>", " · ")
        group = html.unescape(re.search(r'<span class="card-group">([^<]+)</span>', body)[1])
        cards[slug] = (title, group, html.unescape(re.sub(r"<[^>]*>", "", desc)))
    nav_paths = [p for g in groups for p in g["pages"] if p != "index"]
    if not cards or sorted(nav_paths) != sorted(page_path(s) for s in cards):
        raise ValueError("Portal overview cards and sidebar pages disagree")
    return groups, cards, methods


def blocks(markdown):
    """Yield prose or a complete fenced example, preserving the example's bytes."""
    start = 0
    while match := FENCE.search(markdown, start):
        yield False, markdown[start:match.start()]
        mark = match[2]
        closing = re.compile(rf"^ {{0,3}}{mark[0]}{{{len(mark)},}}[ \t]*(?:\n|$)", re.M)
        end = closing.search(markdown, match.end())
        if not end:
            raise ValueError("Unclosed Markdown fence")
        yield True, markdown[match.start():end.end()]
        start = end.end()
    yield False, markdown[start:]


def split_pages(markdown):
    lines = markdown.split("\n", 1)
    if not lines[0].startswith("# "):
        raise ValueError("Expected a title in /docs.md")
    titles = {"": lines[0][2:].strip()}
    bodies = {"": []}
    slug = ""
    for code, block in blocks(lines[1]):
        if code:
            bodies[slug].append(block)
            continue
        for line in block.splitlines(keepends=True):
            if line.startswith("## "):
                title = re.sub(r"^\d+\.\s*", "", line[3:].strip())
                slug = portal_slug(title)
                if slug in titles:
                    raise ValueError(f"Duplicate portal page: {slug}")
                titles[slug] = title
                bodies[slug] = []
            else:
                bodies[slug].append(line)
    return titles, {s: "".join(parts) for s, parts in bodies.items()}


def mirror_link(url):
    if url.startswith(DOCS + "/") or url.startswith(DOCS + "#") or url == DOCS:
        url = url[len(ORIGIN):]
    if url == "/docs":
        return "/"
    if url.startswith("/docs#/"):
        url = url[len("/docs"):]
    if url.startswith(("#/", "/docs/")):
        rest = url[2:] if url.startswith("#/") else url[len("/docs/"):]
        slug, mark, fragment = rest.partition("#")
        if slug.endswith(".md"):
            return DOCS + "/" + rest
        if not slug:
            return "/" + mark + fragment
        return "/" + page_path(slug) + mark + fragment
    if url.startswith("/") and not url.startswith("//"):
        return ORIGIN + url
    return url


def prose_text(text):
    # MDX evaluates braces and tags. Keep literal examples in prose readable.
    text = text.replace("<", "&lt;").replace("{", "&#123;").replace("}", "&#125;")
    text = re.sub(r"(?<!\\)\$", r"\\$", text)
    return re.sub(r"\]\(([^()\s]+)\)", lambda m: "](" + mirror_link(m[1]) + ")", text)


def inline(text):
    parts = []
    start = 0
    for match in INLINE_CODE.finditer(text):
        parts.extend([prose_text(text[start:match.start()]), match[0]])
        start = match.end()
    return "".join(parts) + prose_text(text[start:])


def convert(markdown, slug):
    seen = set()
    output = []
    for code, block in blocks(markdown):
        if code:
            output.append(re.sub(r"^( {0,3})(`+|~+)prompt[ \t]*\n", r"\1\2text Agent prompt\n", block))
            continue
        text = inline(block)

        def heading(match):
            level, title = match.groups()
            base = portal_slug(title)
            anchor = base or "section"
            counter = 2
            while anchor in seen:
                anchor = f"{base}-{counter}"
                counter += 1
            seen.add(anchor)
            return level[1:] + " " + title + " {#" + anchor + "}"

        text = re.sub(r"^(#{3,6}) (.+)$", heading, text, flags=re.M)

        def callout(match):
            kind, lead, rest = match.groups()
            body = lead + re.sub(r"^> ?", "", rest, flags=re.M)
            return f"<{kind}>\n\n{body.rstrip()}\n\n</{kind}>\n"

        text = re.sub(r"^> \*\*(Tip|Warning|Note)\*\* ?([^\n]*\n)((?:>[^\n]*(?:\n|$))*)",
                      callout, text, flags=re.M)
        output.append(text)
    body = "".join(output).strip()
    # The portal links here, but its current passage is a list item rather than a heading.
    if slug == "your-imessage-number" and "new-contact-limits" not in seen:
        body = body.replace("\n- **New contacts are counted per line.**",
                            '\n- <a id="new-contact-limits" />\n\n  **New contacts are counted per line.**', 1)
    return body


def frontmatter(title, overview=False, method=None):
    metadata = "title: " + json.dumps(title, ensure_ascii=False)
    if overview:
        metadata += '\nsidebarTitle: "Overview"'
    if method:
        metadata += "\ntag: " + json.dumps(method)
    return f"---\n{metadata}\n---\n\n"


def generate():
    groups, cards, methods = navigation_and_cards(overview_html())
    titles, bodies = split_pages(download("/docs.md"))
    # The portal loads standalone guides such as FaceTime separately from /docs.md.
    for slug, (title, _, _) in cards.items():
        if slug not in bodies:
            heading, body = download(f"/docs/{slug}.md").split("\n", 1)
            if heading.lstrip("# ") != title:
                raise ValueError(f"Unexpected Markdown title for {slug!r}")
            titles[slug], bodies[slug] = title, body
    if set(titles) - {""} != set(cards) or any(titles[s] != card[0] for s, card in cards.items()):
        raise ValueError("The portal Markdown and overview cards disagree")

    pages = {}
    for slug in cards:
        metadata = frontmatter(titles[slug], method=methods.get(slug))
        pages[ROOT / (page_path(slug) + ".mdx")] = metadata + convert(bodies[slug], slug) + "\n"

    lead, rest = convert(bodies[""], "").split("\n\n", 1)
    overview = frontmatter(titles[""], True) + lead
    overview += f"\n\n[Get a number]({ORIGIN}/imessage) · [Read as markdown]({DOCS}.md)\n\n" + rest
    overview += '\n\n## Browse the docs {#browse}\n\n<CardGroup cols={2}>\n'
    for slug, (title, group, desc) in cards.items():
        overview += f'  <Card title="{html.escape(title, quote=True)}" href="/{page_path(slug)}">\n'
        overview += f"    *{prose_text(group)}*\n\n    {inline(desc)}\n  </Card>\n"
    pages[ROOT / "index.mdx"] = overview + "</CardGroup>\n"
    config_file = ROOT / "docs.json"
    config = json.loads(config_file.read_text())
    config["navigation"] = {"groups": groups}
    pages[config_file] = json.dumps(config, indent=2, ensure_ascii=False) + "\n"
    return pages


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="report drift without editing the checkout")
    args = parser.parse_args()
    pages = generate()
    stale = sorted(set((ROOT / "imessage").glob("*.mdx")) - pages.keys())
    changed = [p for p, body in pages.items() if not p.exists() or p.read_text() != body]
    for path in changed + stale:
        print(path.relative_to(ROOT))
    if not args.check:
        for path in changed:
            path.write_text(pages[path])
        for path in stale:
            path.unlink()
    print(f"{len(pages) - 1} portal pages, {len(changed) + len(stale)} changed files")
    return int(args.check and bool(changed or stale))


if __name__ == "__main__":
    raise SystemExit(main())

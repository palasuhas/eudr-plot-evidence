# PURPOSE
#
#   Turns a Markdown document in this folder into a PDF that reads well on paper and on screen,
#   with working links, a table of contents and page numbers. The Markdown stays the source of
#   truth; the PDF is rebuilt from it, never edited by hand.
#
# SUMMARY
#
#   - Markdown to HTML with python-markdown, styled by the CSS below.
#   - HTML to PDF with headless Chrome (or Edge), which keeps every link clickable.
#   - Page numbers stamped afterwards with PyMuPDF.
#
# THE DETAIL, FOR DEVELOPERS
#
#   usage
#     python build_pdf.py "<doc>.md"   writes "<doc>.pdf" beside it
#   callouts
#     a blockquote whose first words are bold ("> **In plain words:** ...") renders as a shaded note box
#   toc
#     built from the ## headings and inserted before the first one, so the Markdown needs no [TOC] marker
#   needs
#     pip install markdown; PyMuPDF (fitz); Chrome or Edge installed

import pathlib
import shutil
import subprocess
import sys
import tempfile

import fitz
import markdown

CSS = """
@page { size: A4; margin: 18mm 17mm 20mm 17mm; }
body { font-family: "Segoe UI", Arial, sans-serif; font-size: 11pt; line-height: 1.5; color: #1f2933; }
h1 { font-size: 22pt; line-height: 1.2; margin: 0 0 6pt; color: #102a43; }
h2 { font-size: 15pt; margin: 22pt 0 6pt; padding-top: 6pt; border-top: 1px solid #cbd2d9; color: #102a43; break-after: avoid; }
h3 { font-size: 12pt; margin: 14pt 0 4pt; color: #243b53; break-after: avoid; }
p, li { margin: 0 0 5pt; orphans: 3; widows: 3; }
li { break-inside: avoid; }
h2 + p, h3 + p, h3 + ul, h2 + ul { break-before: avoid; }
a { color: #1d4ed8; text-decoration: underline; word-break: break-word; }
table { border-collapse: collapse; width: 100%; margin: 6pt 0 10pt; font-size: 9.5pt; line-height: 1.35; }
th, td { border: 1px solid #cbd2d9; padding: 4pt 5pt; vertical-align: top; text-align: left; }
th { background: #eef2f7; }
tr { break-inside: avoid; }
blockquote { margin: 8pt 0; padding: 7pt 10pt; background: #eef4ff; border: 1px solid #c7d7fe; border-radius: 4pt; break-inside: avoid; }
blockquote p { margin: 0 0 3pt; }
code { font-family: Consolas, monospace; font-size: 9pt; background: #f1f3f5; padding: 0 2pt; }
.toc { margin: 10pt 0 6pt; padding: 8pt 12pt; border: 1px solid #cbd2d9; border-radius: 4pt; break-inside: avoid; }
.toc ul { margin: 4pt 0 0; padding: 0; list-style: none; }
.toc li { margin: 1pt 0; }
.toc a { text-decoration: none; }
"""


def browser():
    for p in (shutil.which("chrome"), shutil.which("msedge"),
              r"C:\Program Files\Google\Chrome\Application\chrome.exe",
              r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"):
        if p and pathlib.Path(p).exists():
            return p
    sys.exit("No Chrome or Edge found")


def main(src: pathlib.Path):
    text = src.read_text(encoding="utf-8")
    md = markdown.Markdown(extensions=["tables", "toc", "attr_list", "sane_lists"],
                           extension_configs={"toc": {"toc_depth": "2-2"}})
    body = md.convert(text)
    # md.toc already comes wrapped in <div class="toc">; wrapping it again drew a box inside a box
    toc = md.toc.replace('<div class="toc">', '<div class="toc"><strong>Contents</strong>', 1)
    i = body.find("<h2")
    body = body[:i] + toc + body[i:] if i >= 0 else body
    title = next((l[2:].strip() for l in text.splitlines() if l.startswith("# ")), src.stem)
    html = (f'<!doctype html><html lang="en"><head><meta charset="utf-8"><title>{title}</title>'
            f"<style>{CSS}</style></head><body>{body}</body></html>")

    out = src.with_suffix(".pdf")
    with tempfile.TemporaryDirectory() as tmp:
        page = pathlib.Path(tmp) / "doc.html"
        page.write_text(html, encoding="utf-8")
        raw = pathlib.Path(tmp) / "raw.pdf"
        subprocess.run([browser(), "--headless=new", "--disable-gpu", "--no-pdf-header-footer",
                        f"--print-to-pdf={raw}", page.as_uri()], check=True, capture_output=True)
        doc = fitz.open(raw)
        n = doc.page_count
        for k, pg in enumerate(doc, 1):
            r = pg.rect
            pg.insert_text((r.width / 2 - 25, r.height - 22), f"Page {k} of {n}",
                           fontsize=8, fontname="helv", color=(0.4, 0.45, 0.5))
        doc.save(out, garbage=3, deflate=True)
        doc.close()  # Windows keeps the file locked, and the temp folder cannot be removed, until it is closed
    print(f"{out} ({n} pages)")


if __name__ == "__main__":
    main(pathlib.Path(sys.argv[1]).resolve())

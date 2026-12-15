"""Run after changing a stylesheet, script or logo to refresh its cache key."""
from hashlib import sha256
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
SITE = ROOT if (ROOT / "index.html").exists() else ROOT / "docs"


def versioned(html):
    for filename in ("mark.svg", "portfolio.css", "portfolio.js", "architecture.js", "waves.js"):
        digest = sha256((SITE / filename).read_bytes()).hexdigest()[:10]
        pattern = f'"{re.escape(filename)}' + r'(?:\?v=[a-f0-9]+)?"'
        html, count = re.subn(pattern, f'"{filename}?v={digest}"', html)
        assert count, f"Missing asset reference for {filename}"
    return html


if __name__ == "__main__":
    page = SITE / "index.html"
    page.write_text(versioned(page.read_text()))

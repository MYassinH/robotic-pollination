#!/usr/bin/env python3
"""Validate publishable assets, links, and editable project configuration."""
from html.parser import HTMLParser
import json
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "docs"


class SiteParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids = set()
        self.anchors = []
        self.files = []

    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        if "id" in attrs:
            assert attrs["id"] not in self.ids, f"Duplicate ID: {attrs['id']}"
            self.ids.add(attrs["id"])
        if tag == "img":
            assert attrs.get("alt"), "Image needs alternative text"
        for key in ("href", "src"):
            value = attrs.get(key, "")
            if value.startswith("#"):
                self.anchors.append(value[1:])
            elif value and not urlsplit(value).scheme:
                self.files.append(urlsplit(value).path)


def main():
    parser = SiteParser()
    parser.feed((DIST / "index.html").read_text())
    for anchor in parser.anchors:
        assert anchor in parser.ids, f"Missing section: {anchor}"
    for name in parser.files:
        assert (DIST / name).is_file(), f"Missing asset: {name}"
    config = json.loads((DIST / "project.json").read_text())
    assert isinstance(config["instructors"], list), "instructors must be an array"
    assert config["members"] and all(m.get("name") for m in config["members"])
    assert isinstance(config["paperPages"], int) and config["paperPages"] > 0
    paper = config["paperUrl"]
    if not urlsplit(paper).scheme:
        assert (DIST / paper).read_bytes().startswith(b"%PDF-"), "Paper is not a PDF"
    video = config.get("videoUrl", "")
    if video and not urlsplit(video).scheme:
        assert (DIST / video).is_file(), f"Configured video is missing: {video}"
    assert (DIST / ".nojekyll").is_file(), "Missing GitHub Pages static-site marker"
    assert "chatgpt.site" not in (DIST / "index.html").read_text()
    print("Site checks passed: anchors, assets, PDF, configuration, and GitHub Pages layout.")


if __name__ == "__main__":
    main()

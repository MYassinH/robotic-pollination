#!/usr/bin/env python3
"""Copy the current compiled manuscript and refresh its cover and page count."""
import json
from pathlib import Path
import re
import shutil
import subprocess

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / "docs/assets"
source = ROOT.parent / "build/main.pdf"
if not source.is_file():
    raise SystemExit("Build the manuscript first: run make pdf in the parent workspace.")
shutil.copy2(source, ASSETS / "project-paper.pdf")
info = subprocess.check_output(["pdfinfo", str(source)], text=True)
pages = int(re.search(r"^Pages:\s+(\d+)", info, re.MULTILINE).group(1))
config_path = ROOT / "docs/project.json"
config = json.loads(config_path.read_text())
config["paperPages"] = pages
config_path.write_text(json.dumps(config, indent=2, ensure_ascii=False) + "\n")
subprocess.run(["pdftoppm", "-f", "1", "-singlefile", "-scale-to", "850", "-jpeg",
                str(source), str(ASSETS / "paper-cover")], check=True)
print(f"Website paper refreshed: {pages} pages. Commit and push the website changes to update GitHub Pages.")

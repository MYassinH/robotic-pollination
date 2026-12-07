.DEFAULT_GOAL := check
.PHONY: check preview refresh-paper
PYTHON ?= python3
NODE ?= ../.website-tools/node-v22.16.0-linux-x64/bin/node

check:
	$(PYTHON) scripts/check_site.py
	$(NODE) --check docs/app.js

preview:
	$(PYTHON) -m http.server 8765 --bind 127.0.0.1 --directory docs

refresh-paper:
	$(MAKE) -C .. pdf
	$(PYTHON) scripts/refresh_paper.py

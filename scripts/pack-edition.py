#!/usr/bin/env python3
"""Pack a checked-out edition into a disposable engine checkout."""
import json
import re
import shutil
import sys
from pathlib import Path
from urllib.parse import urlsplit

engine = Path(__file__).resolve().parents[1]
content = Path(sys.argv[1]).resolve(strict=True)
engine_sha, content_sha = sys.argv[2:]
if not all(re.fullmatch(r"[a-f0-9]{40}", s) for s in (engine_sha, content_sha)):
    raise SystemExit("Expected two commit SHAs")
settings = json.loads((content / "edition.json").read_text())
settings.setdefault("statsId", None)
if set(settings) != {"name", "site", "imports", "runner", "statsId"}:
    raise SystemExit("Unexpected edition settings")
if not isinstance(settings["name"], str) or not re.fullmatch(r"[\w .'’-]{1,60}", settings["name"]):
    raise SystemExit("Invalid display name")
site = urlsplit(settings["site"])
if site.scheme != "https" or not re.fullmatch(r"[a-z0-9.-]+\.kyburz\.dev", site.netloc) or any((site.path, site.query, site.fragment)):
    raise SystemExit("Expected an exact HTTPS cookbook hostname")
if type(settings["imports"]) is not bool or settings["runner"] not in (None, "http://claude-runner:8080", "http://wachter-claude-runner:8080"):
    raise SystemExit("Invalid importer settings")
if settings["imports"] != bool(settings["runner"]):
    raise SystemExit("Importer requires the edition runner URL")
if settings["statsId"] is not None and not (isinstance(settings["statsId"], str) and re.fullmatch(r"[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}", settings["statsId"])):
    raise SystemExit("Expected statsId to be a website ID from Umami or null")
for relative, allowed in (("src/content/recipes", {".md"}), ("public/images/recipes", {".webp", ".jpg", ".jpeg", ".png", ".svg"})):
    source, target = content / relative, engine / relative
    if source.resolve() != source or not source.is_dir():
        raise SystemExit(f"Invalid content directory {relative}")
    for file in sorted(source.iterdir()):
        if file.is_symlink() or not file.is_file():
            raise SystemExit(f"Expected regular content file {file.name}")
        if file.name == ".gitkeep":
            continue
        if file.suffix not in allowed or not re.fullmatch(r"[a-z0-9][a-z0-9._-]*", file.name):
            raise SystemExit(f"Unexpected content file {file.name}")
        shutil.copyfile(file, target / file.name)
(engine / "edition.json").write_text(json.dumps(settings, ensure_ascii=False))
manifest = engine / "public/manifest.json"
data = json.loads(manifest.read_text())
data.update(name=settings["name"], short_name=settings["name"])
manifest.write_text(json.dumps(data, ensure_ascii=False))
if not settings["imports"]:
    for relative in ("src/pages/submit.astro", "src/pages/api/import.ts"):
        (engine / relative).unlink()
(engine / "public/cookbook-release.json").write_text(json.dumps({"engine": engine_sha, "content": content_sha}) + "\n")

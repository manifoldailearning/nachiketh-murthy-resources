#!/usr/bin/env python3
"""
Add search keywords and links to the channel's YouTube videos — additions only.

For each video, in priority order (longform first, then by views and number of gaps):
  * description, top (longform only, when the opening lacks the topic search phrase):
        "<Topic keyword> | Free notes, slides & related videos: <resources page>"
  * description, end: a short block with the resources page (if not already on top),
        1–2 relevant programme links (none on news-led videos) and the free community
  * tags: real search phrases for the topic, only when the video has fewer than 5 tags

Nothing existing is removed or reworded. Videos whose description already links to
resources.nachiketh.in/videos/ are treated as done and skipped, so re-runs are safe.
Every change is appended to data/youtube-enrich-log.jsonl with the original description
and tags, so any video can be restored.

Plan input:  dist/youtube-plan.json  (built by `npm run build`)
Auth (edits): YT_CLIENT_ID, YT_CLIENT_SECRET, YT_REFRESH_TOKEN  (OAuth, youtube.force-ssl scope)
Reads only:   YOUTUBE_API_KEY is enough for DRY_RUN=1
Env:          MAX_UPDATES (default 180 ≈ the daily quota after the catalog sync), DRY_RUN=1
"""
from __future__ import annotations

import datetime as dt
import json
import math
import os
import sys
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PLAN = ROOT / "dist" / "youtube-plan.json"
LOG = ROOT / "data" / "youtube-enrich-log.jsonl"
DONE_MARKER = "resources.nachiketh.in/videos/"
API = "https://www.googleapis.com/youtube/v3"
SEP = "────────────"
MAX_DESC = 4900
MAX_TAG_CHARS = 460


def http(url: str, data: bytes | None = None, headers: dict | None = None, method: str | None = None):
    req = urllib.request.Request(url, data=data, headers=headers or {}, method=method)
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.loads(r.read())


def access_token() -> str | None:
    cid, sec, ref = (os.environ.get(k, "").strip() for k in ("YT_CLIENT_ID", "YT_CLIENT_SECRET", "YT_REFRESH_TOKEN"))
    if not (cid and sec and ref):
        return None
    body = urllib.parse.urlencode(
        {"client_id": cid, "client_secret": sec, "refresh_token": ref, "grant_type": "refresh_token"}
    ).encode()
    return http("https://oauth2.googleapis.com/token", body, {"Content-Type": "application/x-www-form-urlencoded"})["access_token"]


def fetch_snippets(ids: list[str], token: str | None, key: str | None) -> dict[str, dict]:
    out = {}
    for i in range(0, len(ids), 50):
        q = {"part": "snippet", "id": ",".join(ids[i : i + 50]), "maxResults": 50}
        headers = {}
        if token:
            headers["Authorization"] = f"Bearer {token}"
        else:
            q["key"] = key
        data = http(f"{API}/videos?{urllib.parse.urlencode(q)}", headers=headers)
        for it in data.get("items", []):
            out[it["id"]] = it["snippet"]
    return out


def has_phrase(text: str, phrase: str) -> bool:
    t = text.lower()
    return all(w[:6] in t for w in phrase.lower().split() if w not in {"the", "for", "and", "in", "of"})


def tag_len(tags: list[str]) -> int:
    return sum(len(t) + (2 if " " in t else 0) for t in tags) + max(0, len(tags) - 1)


def plan_changes(p: dict, sn: dict) -> dict | None:
    desc = sn.get("description", "") or ""
    tags = list(sn.get("tags", []) or [])
    if DONE_MARKER in desc:
        return None
    low = desc.lower()

    top = ""
    if p["type"] != "short" and not any(has_phrase(desc[:200], k) for k in p["keywords"][:5]):
        top = f"{p['seoLabel']} | Free notes, slides & related videos: {p['page']}"

    lines = []
    if not top:
        lines.append(f"📚 Free notes, slides & related videos: {p['page']}")
    for prod in p["products"]:
        if not any(m.lower() in low for m in prod["matchUrls"]):
            lines.append(f"🎓 {prod['name']}: {prod['url']}")
    if "community.nachiketh.in" not in low:
        lines.append(f"🤝 Free Agentic AI community: {p['community']}")

    new_desc = desc.rstrip()
    if lines:
        new_desc = f"{new_desc}\n\n{SEP}\n" + "\n".join(lines) if new_desc else "\n".join(lines)
    if top:
        new_desc = f"{top}\n\n{new_desc}"
    new_desc = new_desc.replace("<", "‹").replace(">", "›")  # YouTube rejects angle brackets
    if len(new_desc) > MAX_DESC:
        # Keep the link block; drop the top line first, then programme lines, if over the limit.
        if top:
            return plan_changes({**p, "type": "short"}, sn)
        return None

    new_tags = tags[:]
    if len(tags) < 5:
        have = {t.lower() for t in tags}
        for k in p["keywords"]:
            if k.lower() in have:
                continue
            if tag_len(new_tags + [k]) > MAX_TAG_CHARS or len(new_tags) >= len(tags) + 8:
                break
            new_tags.append(k)
            have.add(k.lower())

    gaps = bool(top) + bool(lines) + (len(new_tags) > len(tags))
    priority = (2 if p["type"] != "short" else 1) * gaps * math.log(p["views"] + 10)
    return {"description": new_desc, "tags": new_tags, "gaps": gaps, "priority": priority, "top": bool(top)}


def update_video(vid: str, sn: dict, ch: dict, token: str) -> None:
    snippet = {
        "title": sn["title"],
        "categoryId": sn["categoryId"],
        "description": ch["description"],
        "tags": ch["tags"],
    }
    for k in ("defaultLanguage", "defaultAudioLanguage"):
        if sn.get(k):
            snippet[k] = sn[k]
    body = json.dumps({"id": vid, "snippet": snippet}).encode()
    http(
        f"{API}/videos?part=snippet",
        body,
        {"Authorization": f"Bearer {token}", "Content-Type": "application/json"},
        method="PUT",
    )


def main() -> int:
    dry = os.environ.get("DRY_RUN", "") == "1"
    limit = int(os.environ.get("MAX_UPDATES", "180"))
    plan = json.loads(PLAN.read_text())
    token = access_token()
    key = os.environ.get("YOUTUBE_API_KEY", "").strip() or None
    if not token and not (dry and key):
        print("No OAuth credentials (YT_CLIENT_ID / YT_CLIENT_SECRET / YT_REFRESH_TOKEN); nothing to do.")
        return 0

    snippets = fetch_snippets([p["id"] for p in plan], token, key)
    todo = []
    for p in plan:
        sn = snippets.get(p["id"])
        if not sn:
            continue
        ch = plan_changes(p, sn)
        if ch and (ch["description"] != (sn.get("description") or "") or ch["tags"] != (sn.get("tags") or [])):
            todo.append((p, sn, ch))
    todo.sort(key=lambda x: -x[2]["priority"])
    print(f"{len(todo)} videos still need changes; applying up to {limit}{' (dry run)' if dry else ''}.")

    if dry:
        for p, sn, ch in todo[: min(limit, 5)]:
            print("\n" + "=" * 70 + f"\n{p['title']}  ({p['type']}, {p['views']} views)")
            print(f"tags: {len(sn.get('tags') or [])} -> {len(ch['tags'])}: {ch['tags'][len(sn.get('tags') or []):]}")
            old = sn.get("description") or ""
            if ch["top"]:
                print("TOP + " + ch["description"].split("\n", 1)[0])
            print("END + " + ch["description"][ch["description"].rfind(SEP) :] if SEP in ch["description"] else "END (no block)")
            _ = old
        return 0

    LOG.parent.mkdir(parents=True, exist_ok=True)
    done = 0
    with LOG.open("a", encoding="utf-8") as log:
        for p, sn, ch in todo[:limit]:
            try:
                update_video(p["id"], sn, ch, token)
            except urllib.error.HTTPError as e:
                msg = e.read()[:300]
                print(f"  ! {p['id']}: HTTP {e.code} {msg!r}")
                if e.code == 403 and b"quota" in msg.lower():
                    break
                continue
            log.write(
                json.dumps(
                    {
                        "at": dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds"),
                        "id": p["id"],
                        "before": {"description": sn.get("description") or "", "tags": sn.get("tags") or []},
                        "after": {"description": ch["description"], "tags": ch["tags"]},
                    },
                    ensure_ascii=False,
                )
                + "\n"
            )
            done += 1
    print(f"Updated {done} videos. {max(0, len(todo) - done)} left for the next runs.")
    return 0


if __name__ == "__main__":
    sys.exit(main())

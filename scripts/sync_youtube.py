#!/usr/bin/env python3
"""
Keep src/data/catalog.json in sync with the Manifold AI Learning YouTube channel.

Two modes, both stdlib-only:

1. RSS mode (default, no credentials needed)
   Reads YouTube's public RSS feeds for the channel uploads, long-form, Shorts and
   live playlists, plus every playlist already in the catalog. New uploads are added
   with exact publish dates and full descriptions; existing entries get their
   descriptions / exact dates filled in. Nothing is ever removed in this mode.

2. API mode (set YOUTUBE_API_KEY)
   Uses the official YouTube Data API v3 to refresh *everything*: every upload,
   exact dates, descriptions, tags, durations, view counts and all playlists.
   Videos that are no longer public are dropped.

Slugs are assigned once and never change, so page URLs stay stable even if a
video title is edited on YouTube. Slugs from the curated videos.json win.

Usage:
  python3 scripts/sync_youtube.py            # RSS mode, or API mode if key present
  YOUTUBE_API_KEY=... python3 scripts/sync_youtube.py
"""
from __future__ import annotations

import datetime as dt
import json
import os
import re
import sys
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CATALOG = ROOT / "src" / "data" / "catalog.json"
CURATED = ROOT / "videos.json"

CHANNEL_ID = "UCXGGzUhN8dbySqqs1cdNnbw"
CHANNEL_SUFFIX = CHANNEL_ID[2:]
UPLOADS = "UU" + CHANNEL_SUFFIX
LONGFORM = "UULF" + CHANNEL_SUFFIX
SHORTS = "UUSH" + CHANNEL_SUFFIX
LIVES = "UULV" + CHANNEL_SUFFIX

NS = {
    "a": "http://www.w3.org/2005/Atom",
    "yt": "http://www.youtube.com/xml/schemas/2015",
    "m": "http://search.yahoo.com/mrss/",
}
UA = "Mozilla/5.0 (compatible; resources.nachiketh.in catalog sync)"


# ---------------------------------------------------------------- helpers
def slugify(text: str, max_len: int = 90) -> str:
    s = str(text or "").lower().strip().replace("&", " and ")
    s = re.sub(r"[^a-z0-9]+", "-", s)
    s = re.sub(r"-+", "-", s).strip("-")
    if len(s) > max_len:
        cut = s[:max_len]
        s = cut.rsplit("-", 1)[0] if "-" in cut else cut
    return s or "video"


def http_get(url: str, timeout: int = 30) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()


def iso8601_duration_to_seconds(d: str | None) -> int | None:
    if not d:
        return None
    m = re.fullmatch(r"P(?:(\d+)D)?T?(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?", d)
    if not m:
        return None
    days, h, mi, s = (int(x or 0) for x in m.groups())
    return days * 86400 + h * 3600 + mi * 60 + s


def load_json(path: Path, default):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except FileNotFoundError:
        return default


def assign_slugs(catalog: dict) -> None:
    curated = load_json(CURATED, [])
    curated_slug = {v["youtubeId"]: v["slug"] for v in curated if v.get("youtubeId") and v.get("slug")}
    used = set(curated_slug.values())
    for v in catalog["videos"]:
        if v["id"] in curated_slug:
            v["slug"] = curated_slug[v["id"]]
        elif v.get("slug"):
            used.add(v["slug"])
    for v in catalog["videos"]:
        if v.get("slug"):
            continue
        base = slugify(v["title"])
        slug, i = base, 2
        while slug in used:
            slug = f"{base}-{i}"
            i += 1
        v["slug"] = slug
        used.add(slug)
    for p in catalog["playlists"]:
        if not p.get("slug"):
            p["slug"] = slugify(p["title"], 70)
    # de-duplicate playlist slugs
    seen: dict[str, int] = {}
    for p in catalog["playlists"]:
        if p["slug"] in seen:
            seen[p["slug"]] += 1
            p["slug"] = f'{p["slug"]}-{seen[p["slug"]]}'
        else:
            seen[p["slug"]] = 1


# ---------------------------------------------------------------- RSS mode
def read_feed(playlist_id: str) -> list[dict]:
    url = "https://www.youtube.com/feeds/videos.xml?" + urllib.parse.urlencode({"playlist_id": playlist_id})
    try:
        root = ET.fromstring(http_get(url))
    except Exception as e:  # feed missing / network hiccup: skip it
        print(f"  ! feed {playlist_id}: {e}", file=sys.stderr)
        return []
    out = []
    for en in root.findall("a:entry", NS):
        vid = en.findtext("yt:videoId", namespaces=NS)
        if not vid:
            continue
        link = en.find("a:link", NS)
        desc = en.find("m:group/m:description", NS)
        out.append(
            {
                "id": vid,
                "title": (en.findtext("a:title", namespaces=NS) or "").strip(),
                "published": (en.findtext("a:published", namespaces=NS) or "")[:10] or None,
                "description": (desc.text or "") if desc is not None else "",
                "isShort": bool(link is not None and "/shorts/" in (link.get("href") or "")),
            }
        )
    return out


def sync_rss(catalog: dict) -> tuple[int, int]:
    by_id = {v["id"]: v for v in catalog["videos"]}
    added = updated = 0

    feeds = {
        UPLOADS: None,
        LONGFORM: "video",
        SHORTS: "short",
        LIVES: "live",
    }
    for pid, forced_type in feeds.items():
        for e in read_feed(pid):
            v = by_id.get(e["id"])
            if v is None:
                v = {
                    "id": e["id"],
                    "title": e["title"],
                    "type": forced_type or ("short" if e["isShort"] else "video"),
                    "published": e["published"],
                    "dateApprox": False,
                    "duration": None,
                    "views": None,
                    "description": e["description"],
                }
                catalog["videos"].insert(0, v)
                by_id[e["id"]] = v
                added += 1
                continue
            changed = False
            if forced_type and v.get("type") != forced_type and forced_type != "video":
                v["type"] = forced_type
                changed = True
            if e["published"] and (v.get("dateApprox") or not v.get("published")):
                v["published"], v["dateApprox"] = e["published"], False
                changed = True
            if e["description"] and e["description"] != v.get("description"):
                v["description"] = e["description"]
                changed = True
            if e["title"] and e["title"] != v.get("title"):
                v["title"] = e["title"]
                changed = True
            updated += changed

    for p in catalog["playlists"]:
        entries = read_feed(p["id"])
        if not entries:
            continue
        feed_ids = [e["id"] for e in entries if e["id"] in by_id]
        for e in entries:
            v = by_id.get(e["id"])
            if v and e["description"] and not v.get("description"):
                v["description"] = e["description"]
            if v and e["published"] and (v.get("dateApprox") or not v.get("published")):
                v["published"], v["dateApprox"] = e["published"], False
        p["videoIds"] = feed_ids + [x for x in p["videoIds"] if x not in feed_ids]

    return added, updated


# ---------------------------------------------------------------- API mode
def api(path: str, key: str, **params) -> dict:
    params["key"] = key
    url = f"https://www.googleapis.com/youtube/v3/{path}?" + urllib.parse.urlencode(params)
    return json.loads(http_get(url))


def api_playlist_items(pid: str, key: str) -> list[str]:
    ids, token = [], None
    while True:
        kw = {"part": "contentDetails", "playlistId": pid, "maxResults": 50}
        if token:
            kw["pageToken"] = token
        try:
            data = api("playlistItems", key, **kw)
        except Exception as e:
            print(f"  ! playlist {pid}: {e}", file=sys.stderr)
            return ids
        ids += [it["contentDetails"]["videoId"] for it in data.get("items", [])]
        token = data.get("nextPageToken")
        if not token:
            return ids


def sync_api(catalog: dict, key: str) -> tuple[int, int]:
    old = {v["id"]: v for v in catalog["videos"]}
    upload_ids = api_playlist_items(UPLOADS, key)
    if not upload_ids:
        raise RuntimeError("API returned no uploads; refusing to wipe catalog")
    short_ids = set(api_playlist_items(SHORTS, key))
    live_ids = set(api_playlist_items(LIVES, key))

    videos = []
    for i in range(0, len(upload_ids), 50):
        batch = upload_ids[i : i + 50]
        data = api("videos", key, part="snippet,contentDetails,statistics,status", id=",".join(batch), maxResults=50)
        for it in data.get("items", []):
            if it.get("status", {}).get("privacyStatus") != "public":
                continue
            sn = it["snippet"]
            vid = it["id"]
            prev = old.get(vid, {})
            typ = "short" if vid in short_ids else "live" if vid in live_ids else prev.get("type", "video")
            videos.append(
                {
                    "id": vid,
                    "slug": prev.get("slug"),
                    "title": sn.get("title", "").strip(),
                    "type": typ,
                    "published": (sn.get("publishedAt") or "")[:10] or None,
                    "dateApprox": False,
                    "duration": iso8601_duration_to_seconds(it.get("contentDetails", {}).get("duration")),
                    "views": int(it.get("statistics", {}).get("viewCount", 0) or 0),
                    "description": sn.get("description", ""),
                    "tags": sn.get("tags", [])[:15],
                }
            )
    for v in videos:
        if not v["slug"]:
            del v["slug"]
    added = sum(1 for v in videos if v["id"] not in old)
    videos.sort(key=lambda v: v.get("published") or "0000", reverse=True)
    catalog["videos"] = videos

    playlists, token = [], None
    old_pl = {p["id"]: p for p in catalog["playlists"]}
    valid = {v["id"] for v in videos}
    while True:
        kw = {"part": "snippet", "channelId": CHANNEL_ID, "maxResults": 50}
        if token:
            kw["pageToken"] = token
        data = api("playlists", key, **kw)
        for it in data.get("items", []):
            ids = [x for x in api_playlist_items(it["id"], key) if x in valid]
            if ids:
                playlists.append(
                    {
                        "id": it["id"],
                        "slug": old_pl.get(it["id"], {}).get("slug"),
                        "title": it["snippet"]["title"].strip(),
                        "videoIds": ids,
                    }
                )
        token = data.get("nextPageToken")
        if not token:
            break
    for p in playlists:
        if not p["slug"]:
            del p["slug"]
    catalog["playlists"] = playlists
    return added, len(videos)


# ---------------------------------------------------------------- main
def main() -> int:
    catalog = load_json(
        CATALOG,
        {
            "channel": {
                "id": CHANNEL_ID,
                "name": "Manifold AI Learning",
                "handle": "@manifoldailearning",
                "url": "https://www.youtube.com/@manifoldailearning",
            },
            "playlists": [],
            "videos": [],
        },
    )
    before = json.dumps(catalog, sort_keys=True)

    key = os.environ.get("YOUTUBE_API_KEY", "").strip()
    if key:
        print("Sync mode: YouTube Data API")
        added, total = sync_api(catalog, key)
        print(f"  {total} public uploads, {added} new")
    else:
        print("Sync mode: public RSS feeds")
        added, updated = sync_rss(catalog)
        print(f"  {added} new, {updated} updated")

    assign_slugs(catalog)
    after_body = json.dumps({k: v for k, v in catalog.items() if k != "updated"}, sort_keys=True)
    before_body = json.dumps({k: v for k, v in json.loads(before).items() if k != "updated"}, sort_keys=True)
    if after_body == before_body:
        print("No changes.")
        return 0
    catalog["updated"] = dt.datetime.now(dt.timezone.utc).isoformat(timespec="seconds")
    CATALOG.write_text(json.dumps(catalog, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"Wrote {CATALOG.relative_to(ROOT)} ({len(catalog['videos'])} videos, {len(catalog['playlists'])} playlists)")
    return 0


if __name__ == "__main__":
    sys.exit(main())

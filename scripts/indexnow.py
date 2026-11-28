#!/usr/bin/env python3
"""Submit every URL in the live sitemap to IndexNow (Bing, Yandex, Seznam, Naver...).
Bing's index also powers Copilot and ChatGPT search. Google does not use IndexNow;
it discovers pages through the sitemap registered in Search Console."""
import json, re, sys, urllib.request

HOST = "resources.nachiketh.in"
KEY = "fbfe0b0444c5251898457d4d4c3191d9"

sitemap = urllib.request.urlopen(f"https://{HOST}/sitemap.xml", timeout=30).read().decode()
urls = re.findall(r"<loc>(https://{0}[^<]*)</loc>".format(re.escape(HOST)), sitemap)
if not urls:
    print("No URLs found in sitemap"); sys.exit(1)
body = json.dumps({"host": HOST, "key": KEY, "keyLocation": f"https://{HOST}/{KEY}.txt", "urlList": urls[:10000]}).encode()
req = urllib.request.Request("https://api.indexnow.org/indexnow", data=body, headers={"Content-Type": "application/json; charset=utf-8"})
try:
    with urllib.request.urlopen(req, timeout=60) as r:
        print(f"IndexNow: submitted {len(urls)} URLs -> HTTP {r.status}")
except urllib.error.HTTPError as e:
    print(f"IndexNow: HTTP {e.code} {e.read()[:200]!r}")
    sys.exit(0 if e.code in (200, 202) else 1)

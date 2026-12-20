#!/usr/bin/env python3
"""Live technical SEO audit for every URL published in sitemap.xml."""
import concurrent.futures
import json
import re
import time
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET
from pathlib import Path

BASE = "https://medisondhan.github.io"
SITEMAP = BASE + "/sitemap.xml"
ROBOTS = BASE + "/robots.txt"
TIMEOUT = 25
WORKERS = 8
UA = "MediSondhanTechnicalSEOAudit/1.0 (+https://medisondhan.github.io/)"

def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "text/html,application/xml,text/plain,*/*"})
    for attempt in range(4):
        try:
            with urllib.request.urlopen(req, timeout=TIMEOUT) as response:
                body = response.read(2_500_001)
                return {"status": response.status, "final_url": response.geturl(),
                        "content_type": response.headers.get("Content-Type", ""),
                        "body": body.decode("utf-8", "replace")}
        except urllib.error.HTTPError as e:
            result = {"status": e.code, "final_url": e.geturl(),
                      "content_type": e.headers.get("Content-Type", ""), "body": ""}
            if e.code not in (408, 429, 500, 502, 503, 504) or attempt == 3:
                return result
        except Exception as e:
            result = {"status": 0, "final_url": url, "content_type": "", "body": "", "error": str(e)}
            if attempt == 3:
                return result
        time.sleep(1.5 * (attempt + 1))
    return result

def norm(url):
    return url.strip().rstrip("/") if url.rstrip("/") != BASE else BASE

def main():
    started = time.time()
    robots = get(ROBOTS)
    sm = get(SITEMAP)
    robots_ok = robots["status"] == 200 and re.search(r"(?im)^\s*Sitemap:\s*" + re.escape(SITEMAP) + r"\s*$", robots["body"]) is not None
    if sm["status"] != 200:
        raise SystemExit(f"Sitemap fetch failed: HTTP {sm['status']}")
    try:
        root = ET.fromstring(sm["body"])
        urls = [node.text.strip() for node in root.iter() if node.tag.endswith("}loc") and node.text]
    except Exception as e:
        raise SystemExit(f"Sitemap XML invalid: {e}")
    duplicates = sorted({u for u in urls if urls.count(u) > 1})
    def check(url):
        r = get(url)
        html = r.pop("body")
        m = re.search(r'<link\b(?=[^>]*\brel=[\"\']canonical[\"\'])(?=[^>]*\bhref=[\"\']([^\"\']+))[^>]*>', html, re.I)
        canonical = m.group(1).strip() if m else None
        return {
            "url": url, "status": r["status"], "final_url": r["final_url"],
            "redirect": r["final_url"] != url, "canonical": canonical,
            "canonical_match": canonical is not None and norm(canonical) == norm(url),
            "has_index_follow": bool(re.search(r'<meta\b(?=[^>]*\bname=[\"\']robots[\"\'])(?=[^>]*\bcontent=[\"\']index\s*,\s*follow[\"\'])[^>]*>', html, re.I)),
            "error": r.get("error")
        }
    results=[]
    with concurrent.futures.ThreadPoolExecutor(max_workers=WORKERS) as pool:
        for item in pool.map(check, urls):
            results.append(item)
    bad_status=[x for x in results if x["status"] != 200]
    redirects=[x for x in results if x["redirect"]]
    missing_canonical=[x for x in results if x["canonical"] is None]
    mismatch=[x for x in results if x["canonical"] is not None and not x["canonical_match"]]
    report={
        "site": BASE, "sitemap_http_status": sm["status"], "robots_http_status": robots["status"],
        "robots_allows_and_declares_sitemap": robots_ok, "sitemap_url_count": len(urls),
        "duplicate_sitemap_urls": duplicates, "checked_url_count": len(results),
        "http_status_errors": bad_status, "redirects": redirects,
        "missing_canonical": missing_canonical, "canonical_mismatches": mismatch,
        "missing_index_follow": [x["url"] for x in results if not x["has_index_follow"]],
        "duration_seconds": round(time.time()-started, 1), "results": results
    }
    Path("technical-seo-audit.json").write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    print(json.dumps({k:(len(v) if isinstance(v,list) else v) for k,v in report.items() if k != "results"}, ensure_ascii=False, indent=2))
    if not robots_ok or duplicates or bad_status or redirects or missing_canonical or mismatch:
        raise SystemExit("Technical SEO audit found issues; see technical-seo-audit.json")
if __name__ == "__main__":
    main()

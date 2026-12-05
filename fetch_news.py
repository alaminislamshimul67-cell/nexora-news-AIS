import json, urllib.request, urllib.parse, xml.etree.ElementTree as ET
from pathlib import Path
from email.utils import parsedate_to_datetime

FEEDS = [
    ("Scholarship", "fully funded scholarships international students"),
    ("Scholarship", "DAAD Erasmus Mundus MEXT scholarship application"),
    ("Study Abroad", "study abroad international students university admissions"),
    ("Biotechnology", "biotechnology genetic engineering molecular biology research"),
    ("Discoveries", "new scientific discoveries biology medicine"),
    ("Education", "university education admission research"),
    ("Jobs", "biotechnology research internship jobs"),
    ("World", "world latest news"),
    ("Bangladesh", "Bangladesh education science university news"),
]
items, seen = [], set()
for category, query in FEEDS:
    params = urllib.parse.urlencode({
        "q": query, "hl": "en-US",
        "gl": "BD" if category == "Bangladesh" else "US",
        "ceid": "BD:en" if category == "Bangladesh" else "US:en"
    })
    url = "https://news.google.com/rss/search?" + params
    request = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
    try:
        with urllib.request.urlopen(request, timeout=30) as response:
            root = ET.fromstring(response.read())
        for entry in root.findall("./channel/item"):
            title = (entry.findtext("title") or "").strip()
            link = (entry.findtext("link") or "").strip()
            if not title or not link or link in seen:
                continue
            seen.add(link)
            source_node = entry.find("source")
            items.append({
                "category": category,
                "title": title,
                "link": link,
                "date": entry.findtext("pubDate", ""),
                "source": source_node.text if source_node is not None else "News source",
                "description": ""
            })
    except Exception as error:
        print(f"Could not fetch {category}: {error}")

# Keep priority topics near the top while preserving feed order.
Path("news.json").write_text(json.dumps(items, ensure_ascii=False, indent=2), encoding="utf-8")
print(f"Saved {len(items)} news stories to news.json")
if not items:
    raise SystemExit("No RSS stories were fetched; failing the workflow so the problem is visible.")

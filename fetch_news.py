import json, urllib.request, urllib.parse, xml.etree.ElementTree as ET
from datetime import datetime, timezone
from pathlib import Path

FEEDS = [
 ("Scholarship","fully funded scholarships international students"),
 ("Study Abroad","study abroad international students university"),
 ("Biotechnology","biotechnology genetic engineering molecular biology research"),
 ("Discoveries","science discoveries biology medicine"),
 ("Education","university education admission research"),
 ("Jobs","biotechnology research internship jobs"),
 ("World","world latest news"),
 ("Bangladesh","Bangladesh education science news"),
]
items=[]; seen=set()
for category, query in FEEDS:
    params=urllib.parse.urlencode({"q":query,"hl":"en-US","gl":"BD" if category=="Bangladesh" else "US","ceid":"BD:en" if category=="Bangladesh" else "US:en"})
    url="https://news.google.com/rss/search?"+params
    req=urllib.request.Request(url,headers={"User-Agent":"Mozilla/5.0 NEXORA-News/1.0"})
    try:
        with urllib.request.urlopen(req,timeout=25) as response:
            root=ET.fromstring(response.read())
        for node in root.findall(".//item")[:12]:
            title=(node.findtext("title") or "").strip()
            link=(node.findtext("link") or "").strip()
            if not title or not link or link in seen: continue
            seen.add(link)
            source=node.find("source")
            items.append({"category":category,"title":title,"link":link,"date":node.findtext("pubDate",""),"source":source.text if source is not None else "News source","description":""})
    except Exception as exc:
        print("Feed failed:",category,exc)
Path("news.json").write_text(json.dumps(items,ensure_ascii=False,indent=2),encoding="utf-8")
print("Wrote",len(items),"news items")

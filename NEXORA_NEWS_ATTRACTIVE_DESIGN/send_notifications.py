import json, os, urllib.request
from pathlib import Path
app_id=os.getenv("ONESIGNAL_APP_ID","").strip()
api_key=os.getenv("ONESIGNAL_REST_API_KEY","").strip()
if not app_id or not api_key:
    print("OneSignal secrets missing; news updated but push notifications skipped.")
    raise SystemExit(0)
old=[]
try: old=json.loads(Path("previous-news.json").read_text(encoding="utf-8"))
except Exception: pass
new=json.loads(Path("news.json").read_text(encoding="utf-8"))
known={x.get("link") for x in old}
fresh=[x for x in new if x.get("link") and x["link"] not in known]
if not fresh:
    print("No new stories; no push sent.")
    raise SystemExit(0)
for item in fresh[:5]:
    payload={"app_id":app_id,"included_segments":["Subscribed Users"],"headings":{"en":item.get("category","NEXORA NEWS")},"contents":{"en":item.get("title","New news available")},"url":item.get("link")}
    req=urllib.request.Request("https://api.onesignal.com/notifications",data=json.dumps(payload).encode(),headers={"Content-Type":"application/json","Authorization":"Key "+api_key},method="POST")
    try:
        with urllib.request.urlopen(req,timeout=30) as response: print("Push sent:",response.status)
    except Exception as exc: print("Push failed:",exc)

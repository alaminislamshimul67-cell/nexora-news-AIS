const $=s=>document.querySelector(s);
let stories=[],cat="all",saved=JSON.parse(localStorage.getItem("nexora_saved_v2")||"[]");
const ONESIGNAL_APP_ID="PASTE_ONESIGNAL_APP_ID_HERE";
const bnCache=JSON.parse(localStorage.getItem("nexora_bn_cache_v1")||"{}");
const fallbackFeeds=[
["Scholarship","fully funded scholarships international students"],
["Study Abroad","study abroad international students university"],
["Biotechnology","biotechnology genetic engineering research"],
["Discoveries","science discoveries biology medicine"],
["Education","university education admission research"],
["Jobs","biotechnology research internship jobs"],
["World","world latest news"],
["Bangladesh","Bangladesh education science news"]
];
function esc(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function cleanText(s=""){const d=document.createElement("div");d.innerHTML=s;return (d.textContent||d.innerText||"").trim().slice(0,240);}
async function fetchWithTimeout(url,ms=12000){const c=new AbortController();const t=setTimeout(()=>c.abort(),ms);try{return await fetch(url,{signal:c.signal,cache:"no-store"});}finally{clearTimeout(t);}}
async function readFeed(category,query){
 const rss="https://news.google.com/rss/search?"+new URLSearchParams({q:query,hl:"en-US",gl:category==="Bangladesh"?"BD":"US",ceid:category==="Bangladesh"?"BD:en":"US:en"});
 // Try rss2json first; then a CORS proxy that returns the original RSS.
 try{
  const u="https://api.rss2json.com/v1/api.json?rss_url="+encodeURIComponent(rss);
  const r=await fetchWithTimeout(u,10000);if(r.ok){const j=await r.json();if(Array.isArray(j.items)&&j.items.length)return j.items.slice(0,8).map(x=>({category,title:cleanText(x.title),link:x.link,date:x.pubDate||"",source:cleanText(x.author||"সংবাদমাধ্যম"),description:cleanText(x.description||"")}));}
 }catch(e){console.warn("rss2json failed",category,e);}
 try{
  const u="https://api.allorigins.win/raw?url="+encodeURIComponent(rss);
  const r=await fetchWithTimeout(u,12000);if(r.ok){const xml=new DOMParser().parseFromString(await r.text(),"text/xml");return [...xml.querySelectorAll("item")].slice(0,8).map(n=>({category,title:cleanText(n.querySelector("title")?.textContent||""),link:n.querySelector("link")?.textContent||"",date:n.querySelector("pubDate")?.textContent||"",source:cleanText(n.querySelector("source")?.textContent||"সংবাদমাধ্যম"),description:cleanText(n.querySelector("description")?.textContent||"")})).filter(x=>x.title&&x.link);}
 }catch(e){console.warn("RSS proxy failed",category,e);}
 return [];
}
async function fallback(){
 const results=await Promise.allSettled(fallbackFeeds.map(([c,q])=>readFeed(c,q)));
 const out=[],seen=new Set();
 results.forEach(r=>{if(r.status==="fulfilled")r.value.forEach(x=>{if(x.link&&!seen.has(x.link)){seen.add(x.link);out.push(x);}});});
 stories=out;
}
async function load(){
 $("#status").textContent="সর্বশেষ খবর আনা হচ্ছে…";
 stories=[];
 try{const r=await fetch("./news.json?ts="+Date.now(),{cache:"no-store"});if(r.ok){const j=await r.json();if(Array.isArray(j)&&j.length)stories=j;}}catch(e){console.warn("news.json unavailable",e);}
 if(!stories.length)await fallback();
 render();updateTicker();
 $("#status").textContent=stories.length?`${stories.length}টি খবর পাওয়া গেছে`:"এই মুহূর্তে খবর আনা যাচ্ছে না। ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।";
}
function updateTicker(){
 const titles=stories.slice(0,18).map(x=>`<span>◆ ${esc(x.title)}</span>`);
 const track=$("#tickerTrack");
 track.innerHTML=titles.length?titles.concat(titles).join(""):"<span>এই মুহূর্তে নতুন শিরোনাম পাওয়া যায়নি</span>";
 track.style.animationDuration=`${Math.max(32, track.scrollWidth/2/28)}s`;
}
async function translateToBangla(title){
 const key=String(title||"").trim();if(!key)return "";
 if(bnCache[key])return bnCache[key];
 try{
  const u="https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=bn&dt=t&q="+encodeURIComponent(key);
  const r=await fetchWithTimeout(u,12000);if(!r.ok)throw Error("translation failed");
  const d=await r.json(),v=(d[0]||[]).map(p=>p[0]||"").join("").trim();
  if(v){bnCache[key]=v;localStorage.setItem("nexora_bn_cache_v1",JSON.stringify(bnCache));return v;}
 }catch(e){console.warn("Bangla translation unavailable",e);}
 return "বাংলা অর্থ আনতে সমস্যা হচ্ছে। পরে আবার চেষ্টা করুন।";
}
async function fillBanglaMeanings(items){
 for(const item of items){
  const title=String(item.title||"").trim();if(!title)continue;
  const nodes=[...document.querySelectorAll("[data-bn-title]")].filter(n=>n.dataset.bnTitle===title);
  if(bnCache[title]){nodes.forEach(n=>n.textContent=bnCache[title]);continue;}
  const translated=await translateToBangla(title);
  nodes.forEach(n=>n.textContent=translated);
 }
}
function makeCard(x){
 const title=String(x.title||"খবরের শিরোনাম নেই");
 return `<article class="card"><span class="tag">${esc(x.category||"খবর")}</span><h3>${esc(title)}</h3><div class="bn-meaning"><span>বাংলা অর্থ</span><p data-bn-title="${esc(title)}">${esc(bnCache[title]||"অনুবাদ করা হচ্ছে…")}</p></div><div class="meta">${esc(x.source||"সংবাদমাধ্যম")} · ${esc((x.date||"").slice(0,10))}</div><p class="desc">${esc(x.description||"বিস্তারিত জানতে মূল প্রতিবেদন পড়ুন।")}</p><div class="actions"><a href="${esc(x.link||"#")}" target="_blank" rel="noopener">সম্পূর্ণ খবর ↗</a><button data-save="${encodeURIComponent(x.link||"")}">${saved.some(s=>s.link===x.link)?"★ সংরক্ষিত":"☆ সংরক্ষণ"}</button></div></article>`;
}
function render(){
 const term=$("#q").value.toLowerCase();
 const filtered=stories.filter(x=>(cat==="all"||x.category===cat)&&(`${x.title} ${x.description||""} ${x.category}`).toLowerCase().includes(term));
 $("#list").innerHTML=filtered.length?filtered.map(makeCard).join(""):'<div class="empty">এই বিভাগে এখন কোনো খবর নেই। আবার চেষ্টা করুন।</div>';
 $("#saved").innerHTML=saved.length?saved.map(makeCard).join(""):'<div class="empty">এখনো কোনো খবর সংরক্ষণ করা হয়নি।</div>';
 fillBanglaMeanings(filtered);fillBanglaMeanings(saved);
}
$("#tabs").onclick=e=>{const b=e.target.closest("[data-cat]");if(!b)return;cat=b.dataset.cat;document.querySelectorAll("nav button").forEach(x=>x.classList.toggle("sel",x===b));$("#heading").textContent=b.textContent;render();};
$("#q").oninput=render;$("#go").onclick=render;$("#refresh").onclick=load;
document.body.addEventListener("click",e=>{const b=e.target.closest("[data-save]");if(!b)return;const link=decodeURIComponent(b.dataset.save),x=stories.find(s=>s.link===link);if(!x)return;saved=saved.some(s=>s.link===link)?saved.filter(s=>s.link!==link):[x,...saved];localStorage.setItem("nexora_saved_v2",JSON.stringify(saved));render();});
$("#theme").onclick=()=>document.body.classList.toggle("dark");
async function setupPush(){const btn=$("#notifyBtn");if(!btn)return;if(ONESIGNAL_APP_ID==="PASTE_ONESIGNAL_APP_ID_HERE"){btn.textContent="🔔 নোটিফিকেশন সেটআপ বাকি";return;}try{await OneSignal.init({appId:ONESIGNAL_APP_ID,serviceWorkerPath:"./OneSignalSDKWorker.js",serviceWorkerParam:{scope:"./"}});btn.textContent=OneSignal.User.PushSubscription.optedIn?"🔔 চালু আছে":"🔔 নোটিফিকেশন চালু";btn.onclick=async()=>{await OneSignal.Notifications.requestPermission();await OneSignal.User.PushSubscription.optIn();btn.textContent="🔔 চালু আছে";};}catch(e){console.error(e);btn.textContent="🔔 সেটআপ হয়নি";}}
if("serviceWorker"in navigator)addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
window.OneSignalDeferred=window.OneSignalDeferred||[];window.OneSignalDeferred.push(async OneSignal=>setupPush());
load();

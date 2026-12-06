const $=s=>document.querySelector(s);
const bdSources={
 all:["https://news.google.com/rss/search?q=Bangladesh&hl=bn&gl=BD&ceid=BD:bn","https://news.google.com/rss?hl=bn&gl=BD&ceid=BD:bn"],
 politics:["https://news.google.com/rss/search?q=বাংলাদেশ+রাজনীতি&hl=bn&gl=BD&ceid=BD:bn"],
 economy:["https://news.google.com/rss/search?q=বাংলাদেশ+অর্থনীতি+ব্যবসা&hl=bn&gl=BD&ceid=BD:bn"],
 education:["https://news.google.com/rss/search?q=বাংলাদেশ+শিক্ষা+বিশ্ববিদ্যালয়&hl=bn&gl=BD&ceid=BD:bn"],
 sports:["https://news.google.com/rss/search?q=বাংলাদেশ+খেলাধুলা+ক্রিকেট&hl=bn&gl=BD&ceid=BD:bn"],
 technology:["https://news.google.com/rss/search?q=বাংলাদেশ+প্রযুক্তি+বিজ্ঞান&hl=bn&gl=BD&ceid=BD:bn"],
 world:["https://news.google.com/rss/search?q=বিশ্ব+সংবাদ&hl=bn&gl=BD&ceid=BD:bn"]
};
const focusSources={
 jobs:["job vacancy Bangladesh recruitment latest","চাকরির খবর বাংলাদেশ নিয়োগ বিজ্ঞপ্তি"],
 education:["Bangladesh education university admission exam news","শিক্ষা বিশ্ববিদ্যালয় ভর্তি পরীক্ষা বাংলাদেশ"],
 scholarship:["scholarships fully funded international students 2026","বাংলাদেশি শিক্ষার্থীদের স্কলারশিপ বৃত্তি"],
 discoveries:["science discoveries technology space research latest","বিজ্ঞান আবিষ্কার প্রযুক্তি গবেষণা"]
};
let bdItems=[],focusItems=[],bdTopic="all",focusTopic="all";
const esc=s=>String(s||"").replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function clean(s){let d=document.createElement("div");d.innerHTML=s||"";return (d.textContent||"").replace(/\s+/g," ").trim()}
async function fetchFeed(url){
 const endpoints=[
  "https://api.rss2json.com/v1/api.json?rss_url="+encodeURIComponent(url),
  "https://api.allorigins.win/raw?url="+encodeURIComponent(url)
 ];
 for(const ep of endpoints){try{const r=await fetch(ep,{cache:"no-store"});if(!r.ok)continue;let data=await r.json().catch(()=>null);if(data?.items)return data.items.map(x=>({title:clean(x.title),description:clean(x.description||x.content),link:x.link,source:clean(x.author||x.categories?.[0]||"সংবাদমাধ্যম"),date:x.pubDate}));if(typeof data==="string"){const xml=new DOMParser().parseFromString(data,"text/xml");return [...xml.querySelectorAll("item")].map(x=>({title:clean(x.querySelector("title")?.textContent),description:clean(x.querySelector("description")?.textContent),link:x.querySelector("link")?.textContent,source:clean(x.querySelector("source")?.textContent||"সংবাদমাধ্যম"),date:x.querySelector("pubDate")?.textContent}));}}catch(e){}}
 return [];
}
async function fetchMany(urls){const lists=await Promise.all(urls.map(fetchFeed));const seen=new Set();return lists.flat().filter(x=>x.title&&x.link&&!seen.has(x.link)&&seen.add(x.link)).sort((a,b)=>new Date(b.date)-new Date(a.date))}
function card(x,i){return `<article class="news-card" style="animation-delay:${Math.min(i*45,350)}ms"><div class="meta">${esc(x.source||"NEWS")} · ${dateLabel(x.date)}</div><h3>${esc(x.title)}</h3><p>${esc((x.description||"মূল প্রতিবেদনে বিস্তারিত পড়ুন।").slice(0,290))}${(x.description||"").length>290?"…":""}</p><a class="read-link" href="${esc(x.link)}" target="_blank" rel="noopener">বিস্তারিত পড়ুন <span>↗</span></a></article>`}
function dateLabel(d){let v=new Date(d);return isNaN(v)?"সর্বশেষ":v.toLocaleString("bn-BD",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})}
function renderBD(){let arr=bdTopic==="all"?bdItems:bdItems.filter(x=>x.topic===bdTopic);$("#bdNews").innerHTML=arr.length?arr.slice(0,30).map(card).join(""):`<div class="empty">এই মুহূর্তে এই বিষয়ের খবর পাওয়া যায়নি। পরে আবার আপডেট করুন।</div>`}
function renderFocus(){let arr=focusTopic==="all"?focusItems:focusItems.filter(x=>x.topic===focusTopic);$("#focusNews").innerHTML=arr.length?arr.slice(0,30).map((x,i)=>`<article class="focus-card" style="animation-delay:${Math.min(i*35,300)}ms"><div><div class="meta">${esc(x.topicLabel)} · ${dateLabel(x.date)}</div><h3>${esc(x.bn||x.title)}</h3><p class="english">${esc(x.title)}</p></div><a class="read-link" href="${esc(x.link)}" target="_blank" rel="noopener">Read ↗</a></article>`).join(""):`<div class="empty">এই মুহূর্তে খবর পাওয়া যায়নি। পরে আবার চেষ্টা করুন।</div>`}
async function translateTitle(s){try{let u="https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=bn&dt=t&q="+encodeURIComponent(s);let r=await fetch(u);let j=await r.json();return j[0].map(a=>a[0]).join("")}catch(e){return s}}
async function loadBD(){let topics=Object.keys(bdSources);let all=[];for(const t of topics){let a=await fetchMany(bdSources[t]);all.push(...a.map(x=>({...x,topic:t})));}let seen=new Set();bdItems=all.filter(x=>!seen.has(x.link)&&seen.add(x.link));renderBD();updateTicker()}
async function loadFocus(){let labels={jobs:"চাকরি / JOBS",education:"শিক্ষা / EDUCATION",scholarship:"স্কলারশিপ / SCHOLARSHIPS",discoveries:"আবিষ্কার / DISCOVERIES"};let all=[];for(const [topic,queries] of Object.entries(focusSources)){let urls=queries.map(q=>"https://news.google.com/rss/search?q="+encodeURIComponent(q)+"&hl=en-US&gl=US&ceid=US:en");let a=await fetchMany(urls);all.push(...a.slice(0,12).map(x=>({...x,topic,topicLabel:labels[topic]})));}let seen=new Set();focusItems=all.filter(x=>!seen.has(x.link)&&seen.add(x.link));await Promise.all(focusItems.map(async x=>x.bn=await translateTitle(x.title)));renderFocus();updateTicker()}
function updateTicker(){let items=[...bdItems.slice(0,16),...focusItems.slice(0,12)];$("#breakingTicker").innerHTML=items.length?items.map(x=>`<a href="${esc(x.link)}" target="_blank" rel="noopener">${esc(x.title)}</a>`).join(""):"এই মুহূর্তে লাইভ ফিড পাওয়া যাচ্ছে না—কিছুক্ষণ পর আবার চেষ্টা করুন।"}
$("#bdTabs").addEventListener("click",e=>{let b=e.target.closest("button[data-topic]");if(!b)return;bdTopic=b.dataset.topic;$("#bdTabs").querySelectorAll("button").forEach(x=>x.classList.toggle("active",x===b));renderBD()});
$("#focusTabs").addEventListener("click",e=>{let b=e.target.closest("button[data-topic]");if(!b)return;focusTopic=b.dataset.topic;$("#focusTabs").querySelectorAll("button").forEach(x=>x.classList.toggle("active",x===b));renderFocus()});
$("#refreshBtn").addEventListener("click",()=>{loadBD();loadFocus()});
$("#themeBtn").addEventListener("click",()=>document.body.classList.toggle("light"));
function clock(){let d=new Date();$("#clock").textContent=d.toLocaleDateString("bn-BD",{weekday:"short",day:"numeric",month:"short"})+" · "+d.toLocaleTimeString("bn-BD",{hour:"2-digit",minute:"2-digit"})}
clock();setInterval(clock,30000);loadBD();loadFocus();setInterval(()=>{loadBD();loadFocus()},10*60*1000);
if("serviceWorker"in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));

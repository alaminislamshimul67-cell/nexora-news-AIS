const $=s=>document.querySelector(s);let stories=[],cat="all",saved=JSON.parse(localStorage.getItem("nexora_saved_v2")||"[]");
const ONESIGNAL_APP_ID="PASTE_ONESIGNAL_APP_ID_HERE";
const bnCache=JSON.parse(localStorage.getItem("nexora_bn_cache_v1")||"{}");
const bnPending={};
async function translateToBangla(text){
  const key=String(text||"").trim();
  if(!key)return "";
  if(bnCache[key])return bnCache[key];
  if(bnPending[key])return bnPending[key];
  bnPending[key]=(async()=>{
    // Provider 1: Google Translate endpoint
    try{
      const url="https://translate.googleapis.com/translate_a/single?client=gtx&sl=auto&tl=bn&dt=t&q="+encodeURIComponent(key);
      const response=await fetch(url);
      if(response.ok){
        const data=await response.json();
        const result=(data[0]||[]).map(part=>part[0]||"").join("").trim();
        if(result){bnCache[key]=result;localStorage.setItem("nexora_bn_cache_v1",JSON.stringify(bnCache));return result;}
      }
    }catch(error){console.warn("Google translation unavailable",error);}
    // Provider 2: MyMemory fallback
    try{
      const url="https://api.mymemory.translated.net/get?q="+encodeURIComponent(key)+"&langpair=en|bn";
      const response=await fetch(url);
      if(response.ok){
        const data=await response.json();
        const result=String(data?.responseData?.translatedText||"").trim();
        if(result && !/MYMEMORY WARNING/i.test(result)){
          bnCache[key]=result;localStorage.setItem("nexora_bn_cache_v1",JSON.stringify(bnCache));return result;
        }
      }
    }catch(error){console.warn("MyMemory translation unavailable",error);}
    return "";
  })();
  const result=await bnPending[key];
  delete bnPending[key];
  return result;
}
async function fillBanglaMeanings(items){
  for(const item of items){
    const title=String(item.title||"").trim();
    if(!title)continue;
    const nodes=[...document.querySelectorAll("[data-bn-title]")].filter(node=>node.dataset.bnTitle===title);
    if(bnCache[title]){nodes.forEach(node=>node.textContent=bnCache[title]);continue;}
    nodes.forEach(node=>node.textContent="বাংলা অর্থ আনা হচ্ছে…");
    const translated=await translateToBangla(title);
    // Update only cards still showing this exact headline.
    const current=[...document.querySelectorAll("[data-bn-title]")].filter(node=>node.dataset.bnTitle===title);
    current.forEach(node=>node.textContent=translated||"এই মুহূর্তে বাংলা অর্থ পাওয়া যায়নি। ইন্টারনেট চালু রেখে আবার চেষ্টা করুন।");
  }
}
const fallbackFeeds=[["Scholarship","https://news.google.com/rss/search?q=fully+funded+scholarships+international+students&hl=en-US&gl=US&ceid=US:en"],["Study Abroad","https://news.google.com/rss/search?q=study+abroad+international+students+university&hl=en-US&gl=US&ceid=US:en"],["Biotechnology","https://news.google.com/rss/search?q=biotechnology+genetic+engineering+research&hl=en-US&gl=US&ceid=US:en"],["Discoveries","https://news.google.com/rss/search?q=science+discoveries+biology+medicine&hl=en-US&gl=US&ceid=US:en"],["Education","https://news.google.com/rss/search?q=university+education+admission+research&hl=en-US&gl=US&ceid=US:en"],["Jobs","https://news.google.com/rss/search?q=biotechnology+research+internship+jobs&hl=en-US&gl=US&ceid=US:en"],["World","https://news.google.com/rss/search?q=world+news&hl=en-US&gl=US&ceid=US:en"],["Bangladesh","https://news.google.com/rss/search?q=Bangladesh+education+science&hl=en-US&gl=BD&ceid=BD:en"]];
function esc(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
async function load(){ $("#status").textContent="সর্বশেষ খবর আনা হচ্ছে…";try{let r=await fetch("./news.json?ts="+Date.now(),{cache:"no-store"});if(r.ok){let j=await r.json();if(Array.isArray(j)&&j.length)stories=j;}}catch(e){}if(!stories.length)await fallback();render();updateTicker();$("#status").textContent=stories.length?`${stories.length}টি খবর · সর্বশেষ আপডেট`:"এখনো খবর পাওয়া যায়নি। একটু পরে Refresh দিন।";}
async function fallback(){let out=[];for(let [category,url] of fallbackFeeds){try{let api="https://api.rss2json.com/v1/api.json?rss_url="+encodeURIComponent(url);let r=await fetch(api);let j=await r.json();(j.items||[]).slice(0,6).forEach(x=>out.push({category,title:x.title,link:x.link,date:x.pubDate,source:x.author||"News source",description:(x.description||"").replace(/<[^>]*>/g,"").slice(0,180)}));}catch(e){}}stories=out;}
async function updateTicker(){const track=$("#tickerTrack");if(!track)return;const current=stories.slice(0,12);if(!current.length){track.innerHTML="<span>এখনো জরুরি সংবাদ পাওয়া যায়নি — কিছুক্ষণ পর আবার দেখুন</span>";return;}track.innerHTML=current.map(x=>`<span>◆ ${esc(bnCache[x.title]||"বাংলা অনুবাদ হচ্ছে…")}</span>`).join("");for(let i=0;i<current.length;i++){const x=current[i];let bn=bnCache[x.title]||await translateToBangla(x.title);if(bn){const spans=track.querySelectorAll("span");if(spans[i])spans[i].textContent="◆ "+bn;}}const line=track.innerHTML;track.innerHTML=line+line;}
function makeCard(x){const title=String(x.title||"Untitled news");return `<article class="card"><span class="tag">${esc(x.category||"News")}</span><h3>${esc(title)}</h3><div class="bn-meaning"><span>বাংলা অর্থ</span><p data-bn-title="${esc(title)}">${esc(bnCache[title]||"অনুবাদ করা হচ্ছে…")}</p></div><div class="meta">${esc(x.source||"News source")} · ${esc((x.date||"").slice(0,10))}</div><p class="desc">${esc(x.description||"মূল প্রতিবেদনটি পড়তে লিংকে যান।")}</p><div class="actions"><a href="${esc(x.link||"#")}" target="_blank" rel="noopener">Read full story ↗</a><button data-save="${encodeURIComponent(x.link||"")}">${saved.some(s=>s.link===x.link)?"★ Saved":"☆ Save"}</button></div></article>`}
function render(){let term=$("#q").value.toLowerCase();let filtered=stories.filter(x=>(cat==="all"||x.category===cat)&&(`${x.title} ${x.description||""} ${x.category}`).toLowerCase().includes(term));$("#list").innerHTML=filtered.length?filtered.map(makeCard).join(""):'<div class="empty">এই বিভাগে এখন কোনো খবর নেই। অন্য বিভাগ দেখুন বা Refresh দিন।</div>';$("#saved").innerHTML=saved.length?saved.map(makeCard).join(""):'<div class="empty">এখনো কোনো খবর সেভ করা হয়নি।</div>';fillBanglaMeanings(filtered);fillBanglaMeanings(saved);}
$("#tabs").onclick=e=>{let b=e.target.closest("[data-cat]");if(!b)return;cat=b.dataset.cat;document.querySelectorAll("nav button").forEach(x=>x.classList.toggle("sel",x===b));$("#heading").textContent=b.textContent;render()};$("#q").oninput=render;$("#go").onclick=render;$("#refresh").onclick=async()=>{stories=[];await load()};document.body.addEventListener("click",e=>{let b=e.target.closest("[data-save]");if(!b)return;let link=decodeURIComponent(b.dataset.save),x=stories.find(s=>s.link===link);if(!x)return;saved=saved.some(s=>s.link===link)?saved.filter(s=>s.link!==link):[x,...saved];localStorage.setItem("nexora_saved_v2",JSON.stringify(saved));render()});$("#theme").onclick=()=>document.body.classList.toggle("dark");
async function setupPush(){const btn=$("#notifyBtn");if(!btn)return;if(ONESIGNAL_APP_ID==="PASTE_ONESIGNAL_APP_ID_HERE"){btn.textContent="🔔 নোটিফিকেশন সেটআপ বাকি";btn.title="OneSignal App ID বসানোর পর চালু হবে";return;}try{await OneSignal.init({appId:ONESIGNAL_APP_ID,serviceWorkerPath:"./OneSignalSDKWorker.js",serviceWorkerParam:{scope:"./"}});btn.textContent=OneSignal.User.PushSubscription.optedIn?"🔔 চালু আছে":"🔔 নোটিফিকেশন চালু";btn.onclick=async()=>{try{await OneSignal.Notifications.requestPermission();await OneSignal.User.PushSubscription.optIn();btn.textContent="🔔 চালু আছে";alert("নোটিফিকেশন চালু হয়েছে।");}catch(e){alert("নোটিফিকেশন চালু করা যায়নি: "+e.message);}};}catch(e){console.error("OneSignal setup:",e);btn.textContent="🔔 সেটআপ হয়নি";}}
if("serviceWorker"in navigator)addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));load();window.OneSignalDeferred=window.OneSignalDeferred||[];window.OneSignalDeferred.push(async function(OneSignal){await setupPush();});

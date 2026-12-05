const $=s=>document.querySelector(s);let allNews=[],category="all",saved=JSON.parse(localStorage.getItem("nx_saved")||"[]");
const queries=[
["Scholarship","fully funded scholarship international students 2026"],
["Study Abroad","study abroad university admissions international students"],
["Biotechnology","biotechnology genetic engineering molecular biology research"],
["Discoveries","science discoveries biology medicine technology"],
["Education","university education admissions research"],
["Jobs","research internship jobs biotechnology graduates"],
["World","world latest news"],
["Bangladesh","Bangladesh education science news"]
];
function esc(s=""){return s.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
async function load(){ $("#status").textContent="নতুন খবর আনা হচ্ছে…";let combined=[];for(const [cat,q] of queries){try{let u="https://api.rss2json.com/v1/api.json?rss_url="+encodeURIComponent("https://news.google.com/rss/search?q="+encodeURIComponent(q)+"&hl=en-US&gl=US&ceid=US:en");let r=await fetch(u);let j=await r.json();(j.items||[]).slice(0,8).forEach(x=>combined.push({category:cat,title:x.title,link:x.link,date:x.pubDate,source:x.author||"News source",description:(x.description||"").replace(/<[^>]*>/g,"").slice(0,220)}));}catch(e){}}let seen=new Set();allNews=combined.filter(x=>{let k=x.title.toLowerCase();if(seen.has(k))return false;seen.add(k);return true;});render();$("#status").textContent=allNews.length?`${allNews.length}টি খবর পাওয়া গেছে · উৎস: RSS`:"এই মুহূর্তে খবর আনা যাচ্ছে না। কিছুক্ষণ পর Refresh করুন।";}
function card(x){return `<article class="card"><span class="tag">${esc(x.category)}</span><h3>${esc(x.title)}</h3><div class="meta">${esc(x.source)} · ${esc((x.date||"").slice(0,10))}</div><p>${esc(x.description||"মূল খবরটি পড়তে নিচের লিংকে যান।")}</p><div class="actions"><a href="${esc(x.link)}" target="_blank" rel="noopener">মূল খবর পড়ুন ↗</a><button data-save="${encodeURIComponent(x.link)}">${saved.some(s=>s.link===x.link)?"★ Saved":"☆ Save"}</button></div></article>`}
function render(){let term=$("#search").value.toLowerCase();let items=allNews.filter(x=>(category==="all"||x.category===category)&&(`${x.title} ${x.description} ${x.category}`).toLowerCase().includes(term));$("#news").innerHTML=items.map(card).join("")||"<p>এই বিভাগে এখন কোনো খবর নেই।</p>";$("#bookmarks").innerHTML=saved.map(card).join("")||"<p class='meta'>এখনো কোনো খবর সেভ করা হয়নি।</p>";}
$("#tabs").addEventListener("click",e=>{let b=e.target.closest("button[data-cat]");if(!b)return;category=b.dataset.cat;document.querySelectorAll(".tabs button").forEach(x=>x.classList.toggle("active",x===b));$("#heading").textContent=b.textContent;render()});
$("#search").addEventListener("input",render);$("#searchBtn").onclick=render;$("#refresh").onclick=load;document.body.addEventListener("click",e=>{let b=e.target.closest("[data-save]");if(!b)return;let link=decodeURIComponent(b.dataset.save),item=allNews.find(x=>x.link===link);if(!item)return;saved=saved.some(x=>x.link===link)?saved.filter(x=>x.link!==link):[item,...saved];localStorage.setItem("nx_saved",JSON.stringify(saved));render()});
$("#themeBtn").onclick=()=>document.body.classList.toggle("dark");
if("serviceWorker"in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));load();
const $=s=>document.querySelector(s);
let newsItems=[],activeCategory="all";
let bookmarks=JSON.parse(localStorage.getItem("nexora_bookmarks")||"[]");
const esc=value=>String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
async function loadNews(){
  $("#status").textContent="সর্বশেষ খবর লোড হচ্ছে…";
  try{
    const response=await fetch("./news.json?updated="+Date.now(),{cache:"no-store"});
    if(!response.ok) throw new Error("news.json unavailable");
    const data=await response.json();
    if(!Array.isArray(data)) throw new Error("Invalid news data");
    newsItems=data;
    render();
    $("#status").textContent=newsItems.length?`${newsItems.length}টি খবর · RSS feed · GitHub Actions দ্বারা আপডেট হয়`:"খবরের তালিকা এখনো খালি। GitHub-এর Actions ট্যাব থেকে Update NEXORA news চালাও।";
  }catch(error){
    newsItems=[];render();
    $("#status").textContent="খবর লোড হয়নি। GitHub Actions-এ Update NEXORA news workflow সফল হয়েছে কি না দেখো।";
  }
}
function card(item){
  const saved=bookmarks.some(x=>x.link===item.link);
  return `<article class="news-card"><span class="tag">${esc(item.category||"News")}</span><h3>${esc(item.title||"News")}</h3><div class="meta">${esc(item.source||"News source")} · ${esc((item.date||"").slice(0,16))}</div><p class="description">${esc(item.description||"সম্পূর্ণ খবরটি পড়তে মূল প্রতিবেদনে যাও।")}</p><div class="actions"><a href="${esc(item.link||"#")}" target="_blank" rel="noopener noreferrer">মূল খবর পড়ুন ↗</a><button data-bookmark="${encodeURIComponent(item.link||"")}">${saved?"★ Saved":"☆ Save"}</button></div></article>`;
}
function render(){
  const term=$("#searchInput").value.trim().toLowerCase();
  const filtered=newsItems.filter(item=>(activeCategory==="all"||item.category===activeCategory)&&(`${item.title} ${item.description||""} ${item.category||""}`).toLowerCase().includes(term));
  $("#newsGrid").innerHTML=filtered.length?filtered.map(card).join(""):'<div class="empty">এই বিভাগে এখন কোনো খবর নেই। Refresh করো অথবা অন্য বিভাগ দেখো।</div>';
  $("#savedGrid").innerHTML=bookmarks.length?bookmarks.map(card).join(""):'<div class="empty">এখনো কোনো খবর সেভ করা হয়নি।</div>';
}
$("#categoryTabs").addEventListener("click",event=>{const button=event.target.closest("[data-category]");if(!button)return;activeCategory=button.dataset.category;document.querySelectorAll("#categoryTabs button").forEach(x=>x.classList.toggle("active",x===button));$("#sectionTitle").textContent=button.textContent;render();});
$("#searchInput").addEventListener("input",render);$("#searchBtn").addEventListener("click",render);$("#refreshBtn").addEventListener("click",loadNews);
document.body.addEventListener("click",event=>{const button=event.target.closest("[data-bookmark]");if(!button)return;const link=decodeURIComponent(button.dataset.bookmark);const item=newsItems.find(x=>x.link===link);if(!item)return;bookmarks=bookmarks.some(x=>x.link===link)?bookmarks.filter(x=>x.link!==link):[item,...bookmarks];localStorage.setItem("nexora_bookmarks",JSON.stringify(bookmarks));render();});
$("#themeBtn").addEventListener("click",()=>document.body.classList.toggle("dark"));
loadNews();
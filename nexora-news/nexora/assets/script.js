(function(){
const $=s=>document.querySelector(s);
const API='https://api.rss2json.com/v1/api.json?rss_url=';
const BD=[
 ['https://www.prothomalo.com/feed','প্রথম আলো'],
 ['https://feeds.bbci.co.uk/bengali/rss.xml','BBC বাংলা'],
 ['https://www.thedailystar.net/frontpage/rss.xml','The Daily Star']
];
const CD=[
 ['https://news.google.com/rss/search?q=job+circular+Bangladesh&hl=en','job','Jobs'],
 ['https://feeds.bbci.co.uk/news/education/rss.xml','edu','Education'],
 ['https://news.google.com/rss/search?q=scholarship+fully+funded&hl=en','sch','Scholarship'],
 ['https://www.sciencedaily.com/rss/top/science.xml','sci','Discovery']
];
const LABEL={job:'চাকরি',edu:'শিক্ষা',sch:'স্কলারশিপ',sci:'আবিষ্কার'};
const KW={'রাজনীতি':/রাজনীতি|নির্বাচন|সংসদ|সরকার|মন্ত্রী|politic|election|govern/i,'অর্থনীতি':/অর্থনীতি|টাকা|ব্যাংক|বাজার|দাম|বাণিজ্য|econom|tax|bank|trade|market/i,'শিক্ষা':/শিক্ষা|বিশ্ববিদ্যালয়|স্কুল|পরীক্ষা|ভর্তি|educat|universit|school/i,'খেলাধুলা':/ক্রিকেট|ফুটবল|খেলা|বিপিএল|sport|cricket|football|match/i,'প্রযুক্তি':/প্রযুক্তি|এআই|মোবাইল|ইন্টারনেট|tech|AI\b|digital|cyber/i,'বিশ্ব':/যুক্তরাষ্ট্র|ভারত|চীন|রাশিয়া|ইউক্রেন|গাজা|world|global|US\b|China|Russia/i};
const FALLBACK=[
 {title:'NEXORA NEWS-এ স্বাগতম — লাইভ সংবাদ লোড হচ্ছে',link:'#',description:'ইন্টারনেট সংযোগ থাকলে সর্বশেষ খবর স্বয়ংক্রিয়ভাবে দেখাবে।',src:'NEXORA'},
 {title:'বাংলাদেশ ও বিশ্বের সব খবর এক জায়গায়',link:'#',description:'রাজনীতি, অর্থনীতি, শিক্ষা, খেলাধুলা ও প্রযুক্তির আপডেট।',src:'NEXORA'},
 {title:'চাকরি, স্কলারশিপ ও নতুন আবিষ্কারের খবর পড়ুন',link:'#',description:'প্রতিটি প্রতিবেদনের মূল লিংকে গিয়ে বিস্তারিত পড়ুন।',src:'NEXORA'}
];
let bdItems=[],cdItems=[],ticker=[];

const strip=h=>{const d=document.createElement('div');d.innerHTML=h||'';return (d.textContent||'').trim()};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const ago=d=>{const t=new Date(d.replace(' ','T')+(/Z|\+/.test(d)?'':'Z'));if(isNaN(t))return '';const m=Math.round((Date.now()-t)/6e4);return m<60?m+' মিনিট আগে':m<1440?Math.round(m/60)+' ঘণ্টা আগে':Math.round(m/1440)+' দিন আগে'};

async function feed(url){
 try{const r=await fetch(API+encodeURIComponent(url));const j=await r.json();
  if(j.status!=='ok')return [];
  return j.items.map(i=>({title:strip(i.title),link:i.link,description:strip(i.description).slice(0,180),full:strip(i.content&&strip(i.content).length>strip(i.description).length?i.content:i.description).slice(0,520),img:i.thumbnail||(i.enclosure&&i.enclosure.link)||'',date:i.pubDate,src:j.feed.title||''}));
 }catch(e){return []}
}

function card(i,tag,delay){
 const th=i.img?`style="background-image:url('${esc(i.img)}')"`:'';
 return `<a class="card" href="${esc(i.link)}" target="_blank" rel="noopener" style="animation-delay:${delay*60}ms">
 <div class="thumb" ${th}><span class="tag">${esc(tag)}</span></div>
 <div class="cbody"><h3>${esc(i.title)}</h3><p>${esc(i.description)}</p>
 <div class="meta"><b>${esc(i.src)}</b><span>${i.date?ago(i.date):''}</span></div></div></a>`;
}
function render(el,items,filter,keyFn,tagFn){
 let list=items;
 if(filter!=='all')list=items.filter(i=>keyFn(i,filter));
 el.innerHTML=list.length?list.slice(0,24).map((i,n)=>card(i,tagFn(i),n)).join(''):'<p class="loading">এই বিভাগে এখন কোনো খবর নেই।</p>';
}
const bdKey=(i,f)=>KW[f]&&KW[f].test(i.title+' '+i.description);
const bdTag=i=>{for(const k in KW)if(KW[k].test(i.title))return k;return 'সাধারণ'};
const cdKey=(i,f)=>i.cat===f;
const cdTag=i=>LABEL[i.cat];

function setBreaking(list){
 const a=$('#breakText'),dots=$('#bDots');let n=0;
 dots.innerHTML=list.slice(0,6).map(()=>'<i></i>').join('');
 const show=()=>{
  const it=list[n%Math.min(6,list.length)];
  a.classList.add('swap');
  setTimeout(()=>{a.textContent=it.title;a.href=it.link;a.classList.remove('swap');
   [...dots.children].forEach((d,k)=>d.classList.toggle('on',k===n%dots.children.length));
   tv(it.title);n++;},350);
 };
 show();clearInterval(setBreaking.t);setBreaking.t=setInterval(show,5500);
}
function setDetails(list){
 const box=$('#bDetails');
 let pick=list.filter(i=>(i.full||i.description||'').length>60).slice(0,2);
 if(pick.length<2)pick=list.slice(0,2);
 box.innerHTML=pick.map((i,n)=>`<article class="bd-card" style="animation-delay:${n*150}ms">
  <span class="bd-no">০${n+1}</span>
  <h3>${esc(i.title)}</h3>
  <p>${esc(i.full||i.description)}${(i.full||'').length>=520?'…':''}</p>
  <div class="bd-foot"><b>${esc(i.src||'')}</b><span>${i.date?ago(i.date):''}</span>
  <a href="${esc(i.link)}" target="_blank" rel="noopener">বিস্তারিত পড়ুন →</a></div></article>`).join('');
}
function tv(text){
 const box=$('#tvHeadline'),old=box.firstElementChild;
 const s=document.createElement('span');s.textContent=text;
 if(old){old.classList.add('out');setTimeout(()=>old.remove(),400)}
 box.appendChild(s);
}
function setCrawl(list){
 $('#crawl').innerHTML=list.slice(0,25).map(i=>`<a href="${esc(i.link)}" target="_blank" rel="noopener">${esc(i.title)}</a>`).join('');
}

async function load(){
 $('#refresh').classList.add('spin');
 const [bd,cd]=await Promise.all([
  Promise.all(BD.map(f=>feed(f[0]))),
  Promise.all(CD.map(f=>feed(f[0])))
 ]);
 bdItems=bd.flat().sort((a,b)=>new Date(b.date)-new Date(a.date));
 cdItems=cd.map((arr,k)=>arr.map(i=>({...i,cat:CD[k][1]}))).flat();
 const first=[...bdItems.slice(0,4),...cdItems.slice(0,2)];
 ticker=bdItems.length?bdItems:FALLBACK;
 setBreaking(bdItems.length?bdItems:FALLBACK);
 setDetails(bdItems.length?bdItems:FALLBACK);
 setCrawl([...ticker.slice(0,15),...cdItems.slice(0,10)].length?[...ticker.slice(0,15),...cdItems.slice(0,10)]:FALLBACK);
 render($('#bd'),bdItems,'all',bdKey,bdTag);
 render($('#cd'),cdItems,'all',cdKey,cdTag);
 if(!bdItems.length)$('#bd').innerHTML='<p class="loading">খবর লোড করা যায়নি। ইন্টারনেট দেখে ↻ আপডেট চাপুন।</p>';
 if(!cdItems.length)$('#cd').innerHTML='<p class="loading">খবর লোড করা যায়নি। একটু পরে আবার চেষ্টা করুন।</p>';
 $('#refresh').classList.remove('spin');
}

document.querySelectorAll('.tabs').forEach(t=>t.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 t.querySelectorAll('button').forEach(x=>x.classList.remove('on'));b.classList.add('on');
 const bd=t.dataset.target==='bd';
 render($('#'+t.dataset.target),bd?bdItems:cdItems,b.dataset.f,bd?bdKey:cdKey,bd?bdTag:cdTag);
}));
$('#refresh').addEventListener('click',load);

// clock (Dhaka)
const clk=()=>{$('#clock').textContent=new Date().toLocaleTimeString('bn-BD',{timeZone:'Asia/Dhaka',hour:'2-digit',minute:'2-digit'})};
clk();setInterval(clk,30000);

// stars
const st=$('#stars');for(let i=0;i<60;i++){const s=document.createElement('i');s.style.left=Math.random()*100+'%';s.style.top=Math.random()*100+'%';s.style.animationDelay=Math.random()*3+'s';st.appendChild(s)}

// scroll effects
const nav=$('#nav'),pg=$('#progress');
addEventListener('scroll',()=>{nav.classList.toggle('sm',scrollY>60);pg.style.width=(scrollY/(document.documentElement.scrollHeight-innerHeight)*100)+'%'},{passive:true});
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.15});
document.querySelectorAll('.reveal').forEach(el=>io.observe(el));

setBreaking(FALLBACK);setDetails(FALLBACK);setCrawl(FALLBACK);
load();setInterval(load,10*60*1000);
})();

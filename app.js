(()=>{'use strict';
const C=window.CONTENTAI||{},I=window.I,API=(C.API||'').replace(/\/$/,'');
const PLANS=C.PLANS||{free:{price:0,limit:20},pro:{price:9,limit:500},premium:{price:19,limit:3000}};
const $=(s,r=document)=>r.querySelector(s);
const ls={g(k){try{return localStorage.getItem(k)}catch(e){return null}},s(k,v){try{localStorage.setItem(k,v)}catch(e){}},d(k){try{localStorage.removeItem(k)}catch(e){}}};
let lang=ls.g('cai_lang')||(navigator.language||'en').slice(0,2);if(!I[lang])lang='en';
let token=ls.g('cai_token'),me=null,mode='login';
const t=k=>I[lang][k]||I.en[k]||k;
const esc=s=>{const d=document.createElement('div');d.textContent=s;return d.innerHTML.replace(/'/g,'&#39;').replace(/\u0022/g,'&quot;')};
const P={copy:`<rect x='9' y='9' width='11' height='11' rx='2'/><path d='M5 15V6a2 2 0 0 1 2-2h9'/>`,check:`<path d='M5 12l5 5 9-10'/>`,sparkle:`<path d='M12 3l2.2 5.8L20 11l-5.8 2.2L12 19l-2.2-5.8L4 11l5.8-2.2z'/>`,pen:`<path d='M4 20l4-1 11-11-3-3L5 16z'/>`,megaphone:`<path d='M4 10v4h3l8 4V6L7 10z'/><path d='M18 9a4 4 0 0 1 0 6'/>`,video:`<rect x='3' y='6' width='13' height='12' rx='2'/><path d='M16 10l5-3v10l-5-3z'/>`,camera:`<rect x='3' y='7' width='18' height='13' rx='3'/><circle cx='12' cy='13' r='3.5'/><path d='M8 7l1.5-3h5L16 7'/>`,bag:`<path d='M5 8h14l-1 12H6z'/><path d='M9 8a3 3 0 0 1 6 0'/>`,hash:`<path d='M5 9h14M5 15h14M10 4L8 20M16 4l-2 16'/>`,globe:`<circle cx='12' cy='12' r='9'/><path d='M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18'/>`,refresh:`<path d='M20 11a8 8 0 1 0-2 6'/><path d='M20 5v6h-6'/>`,sun:`<circle cx='12' cy='12' r='4'/><path d='M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2'/>`,moon:`<path d='M20 14A8 8 0 1 1 10 4a6.5 6.5 0 0 0 10 10z'/>`};
const ic=n=>`<svg class='ic' viewBox='0 0 24 24' fill='none' stroke='currentColor' stroke-width='1.8' stroke-linecap='round' stroke-linejoin='round' aria-hidden='true'>${P[n]}</svg>`;
const TOOLS=[{id:'writer',ic:'pen',types:['blog','social','ideas']},{id:'marketing',ic:'megaphone',types:['ad','campaign','email']},{id:'youtube',ic:'video',types:['ytdesc','shorts']},{id:'instagram',ic:'camera',types:['igpost','igcap','tiktok']},{id:'product',ic:'bag'},{id:'hashtags',ic:'hash',f:['topic','audience','olang']},{id:'translate',ic:'globe',f:['topic','olang']},{id:'rewriter',ic:'refresh',f:['topic','tone','olang']}];
const TONES=['friendly','professional','funny','persuasive','inspiring'];
const OL=[['en','English'],['ru','Русский'],['uz','O‘zbek'],['es','Español'],['de','Deutsch'],['fr','Français'],['tr','Türkçe'],['ar','العربية']];
let tm;const toast=m=>{const e=$('#toast');e.textContent=m;e.hidden=false;clearTimeout(tm);tm=setTimeout(()=>e.hidden=true,3800)};
async function api(path,body){
 if(!API){const e=new Error('NO_BACKEND');e.code='NO_BACKEND';throw e}
 const r=await fetch(API+path,{method:body?'POST':'GET',headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:body?JSON.stringify(body):undefined});
 let d={};try{d=await r.json()}catch(e){}
 if(!r.ok){const e=new Error(d.error||('HTTP '+r.status));e.status=r.status;throw e}
 return d}
function fail(e){
 if(e.code==='NO_BACKEND')return toast(t('b_nobackend'));
 if(e.status===401){openAuth();return toast(t('e_login'))}
 if(e.status===429){location.hash='#/pricing';return toast(t('e_limit'))}
 if(e.status===501)return toast(t('e_pay'));
 toast(t('e_generic')+(e.status&&e.message?' ('+e.message+')':''))}
async function loadMe(){if(!token||!API){me=null;return}try{me=await api('/api/me')}catch(e){if(e.status===401){token=null;ls.d('cai_token')}me=null}}
function head(){
 $('#nav').innerHTML=`<a href='#/tools'>${t('nav_tools')}</a>${me?`<a href='#/history'>${t('nav_history')}</a><a href='#/dashboard'>${t('nav_dash')}</a>`:''}<a href='#/pricing'>${t('nav_pricing')}</a>`;
 $('#auth').textContent=me?t('logout'):t('login');
 $('#theme').innerHTML=ic(document.documentElement.dataset.theme==='dark'?'sun':'moon');
 const b=$('#banner');b.hidden=!!API;b.textContent=t('b_nobackend');
 $('#foot').innerHTML=`<a href='privacy.html'>${t('priv')}</a> · <a href='terms.html'>${t('terms')}</a> · © ContentAI. ${t('rights')}`}
const grid=()=>`<div class='grid'>${TOOLS.map(x=>`<a class='card tool' href='#/tool/${x.id}'><span class='ico'>${ic(x.ic)}</span><h3>${t('tl_'+x.id)}</h3><p>${t('td_'+x.id)}</p></a>`).join('')}</div>`;
const home=()=>`<section class='hero'><h1>${t('hero_h')}</h1><p>${t('hero_p')}</p><div class='row c'><a class='btn pri' href='#/tools'>${t('cta1')}</a><a class='btn' href='#/pricing'>${t('cta2')}</a></div></section><h2 class='h2'>${t('tools_h')}</h2>${grid()}`;
function fields(x){
 return (x.f||['topic','type','tone','audience','olang']).map(k=>{
 if(k==='topic')return `<label>${t(x.id==='translate'||x.id==='rewriter'?'f_text':'f_topic')}<textarea id='f_topic' rows='6' maxlength='4000'></textarea></label>`;
 if(k==='type')return x.types?`<label>${t('f_type')}<select id='f_type'>${x.types.map(y=>`<option value='${y}'>${t('ty_'+y)}</option>`).join('')}</select></label>`:'';
 if(k==='tone')return `<label>${t('f_tone')}<select id='f_tone'>${TONES.map(y=>`<option value='${y}'>${t('tn_'+y)}</option>`).join('')}</select></label>`;
 if(k==='audience')return `<label>${t('f_aud')}<input id='f_audience' maxlength='120' placeholder='${esc(t('f_aud_ph'))}'></label>`;
 return `<label>${t(x.id==='translate'?'f_target':'f_olang')}<select id='f_olang'>${x.id==='rewriter'?`<option value='same'>${t('same')}</option>`:''}${OL.map(o=>`<option value='${o[0]}'${o[0]===lang&&x.id!=='rewriter'?' selected':''}>${o[1]}</option>`).join('')}</select></label>`}).join('')}
const toolView=x=>`<a class='back' href='#/tools'>← ${t('nav_tools')}</a><h1 class='h1'>${t('tl_'+x.id)}</h1><p class='sub'>${t('td_'+x.id)}</p><div class='two'><form class='card' id='form'>${fields(x)}<button class='btn pri wide' id='go' type='submit'>${ic('sparkle')} ${t('gen')}</button></form><div class='card'><div class='bar'><b>${t('result')}</b><button class='btn sm' id='cp' type='button' hidden>${ic('copy')} ${t('copy')}</button></div><pre id='res' class='res ph'>${t('res_ph')}</pre></div></div>`;
async function copy(text,btn){
 try{await navigator.clipboard.writeText(text)}catch(e){const a=document.createElement('textarea');a.value=text;document.body.appendChild(a);a.select();try{document.execCommand('copy')}catch(_){}a.remove()}
 const o=btn.innerHTML;btn.innerHTML=`${ic('check')} ${t('copied')}`;setTimeout(()=>btn.innerHTML=o,1500)}
function bindTool(x){
 $('#form').onsubmit=async ev=>{ev.preventDefault();
  const input={topic:$('#f_topic').value.trim()};
  for(const k of['type','tone','audience','olang']){const e=$('#f_'+k);if(e&&e.value.trim())input[k]=e.value.trim()}
  if(!input.topic)return toast(t('e_empty'));
  const b=$('#go'),r=$('#res');b.disabled=true;b.innerHTML=`<span class='spin'></span> ${t('busy')}`;r.className='res ph';r.textContent=t('busy');
  try{const d=await api('/api/generate',{tool:x.id,input,ui:lang});r.className='res';r.textContent=d.text;$('#cp').hidden=false;if(me&&d.used!=null){me.used=d.used;me.limit=d.limit}}
  catch(e){r.textContent=t('res_ph');fail(e)}
  finally{b.disabled=false;b.innerHTML=`${ic('sparkle')} ${t('gen')}`}};
 $('#cp').onclick=()=>copy($('#res').textContent,$('#cp'))}
function needLogin(el,title){el.innerHTML=`<h1 class='h1'>${t(title)}</h1><p class='sub'>${t('h_login')}</p><button class='btn pri' id='lg'>${t('login')}</button>`;$('#lg').onclick=()=>{mode='login';openAuth()}}
async function history(el){
 if(!me)return needLogin(el,'h_title');
 el.innerHTML=`<h1 class='h1'>${t('h_title')}</h1><div class='spin big'></div>`;
 try{const d=await api('/api/history'),it=d.items||[];
  el.innerHTML=`<h1 class='h1'>${t('h_title')}</h1>`+(it.length?it.map((h,i)=>`<details class='card hist'><summary><b>${esc(t('tl_'+h.tool))}</b> <span class='mut'>${esc((h.created||'').slice(0,16).replace('T',' '))}</span><div class='mut cut'>${esc(((h.input&&h.input.topic)||'').slice(0,90))}</div></summary><pre class='res'>${esc(h.output)}</pre><button class='btn sm' data-i='${i}'>${ic('copy')} ${t('copy')}</button></details>`).join(''):`<p class='sub'>${t('h_empty')}</p>`);
  el.querySelectorAll('button[data-i]').forEach(b=>b.onclick=()=>copy(it[b.dataset.i].output,b))}
 catch(e){el.innerHTML=`<h1 class='h1'>${t('h_title')}</h1>`;fail(e)}}
function dash(el){
 if(!me)return needLogin(el,'d_title');
 const pct=me.limit?Math.min(100,Math.round(me.used/me.limit*100)):0;
 el.innerHTML=`<h1 class='h1'>${t('d_title')}</h1><div class='card'><div class='row sp'><div><span class='mut'>${t('d_plan')}</span><h2 class='h2 m0'>${esc(t('p_'+me.plan))}</h2></div><div class='row'><button class='btn pri' id='up'>${t('d_upgrade')}</button><button class='btn' id='mg'>${t('d_manage')}</button></div></div><p class='mut'>${t('d_used')}: ${me.used} / ${me.limit}</p><div class='meter'><i style='width:${pct}%'></i></div></div>`;
 $('#up').onclick=()=>location.hash='#/pricing';
 $('#mg').onclick=()=>api('/api/billing/portal',{}).then(d=>{if(d.url)location.href=d.url}).catch(fail)}
async function choose(p){
 if(!me){mode='register';return openAuth()}
 if(p==='free')return;
 try{const d=await api('/api/billing/checkout',{plan:p});if(d.url)location.href=d.url}catch(e){fail(e)}}
function pricing(el){
 const F={free:['pf_tools','pf_langs','pf_h30'],pro:['pf_tools','pf_langs','pf_h365','pf_long'],premium:['pf_tools','pf_langs','pf_h365','pf_long','pf_best','pf_prio']};
 el.innerHTML=`<h1 class='h1 c'>${t('p_title')}</h1><p class='sub c'>${t('p_sub')}</p><div class='plans'>${Object.keys(PLANS).map(k=>{const p=PLANS[k],cur=me&&me.plan===k;return `<div class='card plan${k==='pro'?' hot':''}'><h3>${t('p_'+k)}</h3><div class='price'>$${p.price}<small>${t('p_mo')}</small></div><p class='mut'>${p.limit} ${t('p_gens')}</p><ul>${F[k].map(f=>`<li>${ic('check')} ${t(f)}</li>`).join('')}</ul><button class='btn ${k==='pro'?'pri':''} wide' data-p='${k}'${cur?' disabled':''}>${cur?t('p_cur'):t('p_choose')}</button></div>`}).join('')}</div><p class='mut c'>${t('p_note')}</p>`;
 el.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>choose(b.dataset.p))}
function openAuth(){renderAuth();$('#modal').hidden=false;$('#a_email').focus()}
function renderAuth(){
 const L=mode==='login';
 $('#modal').innerHTML=`<form class='card dlg' id='af'><button class='x' type='button' id='ax' aria-label='Close'>×</button><h2 class='h2'>${t(L?'a_go_login':'a_go_reg')}</h2><label>${t('a_email')}<input id='a_email' type='email' autocomplete='email' required></label><label>${t('a_pass')}<input id='a_pass' type='password' minlength='8' autocomplete='${L?'current-password':'new-password'}' required></label><button class='btn pri wide' id='as' type='submit'>${t(L?'a_go_login':'a_go_reg')}</button><button class='lnk' type='button' id='asw'>${t(L?'a_to_reg':'a_to_log')}</button></form>`;
 $('#ax').onclick=()=>{$('#modal').hidden=true};
 $('#asw').onclick=()=>{mode=L?'register':'login';renderAuth()};
 $('#af').onsubmit=async ev=>{ev.preventDefault();const b=$('#as');b.disabled=true;
  try{const d=await api('/api/'+mode,{email:$('#a_email').value.trim(),password:$('#a_pass').value});token=d.token;ls.s('cai_token',token);await loadMe();$('#modal').hidden=true;head();route()}
  catch(e){if(e.status&&e.status<500&&e.status!==429)toast(e.message);else fail(e)}
  b.disabled=false}}
function route(){
 const [p,a]=(location.hash||'#/').slice(2).split('/'),v=$('#view'),x=TOOLS.find(z=>z.id===a);
 v.classList.remove('in');void v.offsetWidth;v.classList.add('in');
 let ti='';
 if(p==='tool'&&x){v.innerHTML=toolView(x);bindTool(x);ti=t('tl_'+x.id)}
 else if(p==='tools'){v.innerHTML=`<h1 class='h1'>${t('tools_h')}</h1>${grid()}`;ti=t('nav_tools')}
 else if(p==='history'){history(v);ti=t('nav_history')}
 else if(p==='dashboard'){dash(v);ti=t('nav_dash')}
 else if(p==='pricing'){pricing(v);ti=t('nav_pricing')}
 else v.innerHTML=home();
 document.title=(ti?ti+' | ':'')+'ContentAI';window.scrollTo(0,0)}
function init(){
 const R=document.documentElement;
 R.dataset.theme=ls.g('cai_theme')||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light');R.lang=lang;
 $('#lang').innerHTML=[['en','EN'],['ru','RU'],['uz','UZ']].map(o=>`<option value='${o[0]}'${o[0]===lang?' selected':''}>${o[1]}</option>`).join('');
 $('#lang').onchange=e=>{lang=e.target.value;ls.s('cai_lang',lang);R.lang=lang;head();route()};
 $('#theme').onclick=()=>{const d=R.dataset.theme==='dark'?'light':'dark';R.dataset.theme=d;ls.s('cai_theme',d);head()};
 $('#auth').onclick=()=>{if(me){token=null;me=null;ls.d('cai_token');head();location.hash='#/';route()}else{mode='login';openAuth()}};
 $('#modal').onclick=e=>{if(e.target.id==='modal')e.target.hidden=true};
 addEventListener('hashchange',route);
 head();route();
 loadMe().then(()=>{if(me){head();route()}})}
init();
})();

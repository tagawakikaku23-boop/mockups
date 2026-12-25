const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)], body=document.body;
const keys=catalog.map(row=>row.key), start=new URLSearchParams(location.search).get('ref'), native=body.dataset.page;
const deep=location.hash.slice(1).replace(/(story|focus|data)$/,'');
const initial=keys.includes(native)?native:keys.includes(deep)?deep:keys.includes(start)?start:'';
let ref=initial;
function report(){
 let current=all('section').filter(el=>el.getBoundingClientRect().top<=innerHeight*.34).pop()||$('section');
 if(location.hash==='#form'&&$('#form')?.getBoundingClientRect().top<innerHeight*.5)current=$('#form');
 let key=current.id;
 // Reading consecutive class stories does not constitute a choice.
 if(parent!==window){
  const filters=key==='schedule'?{day:current.dataset.filterDay,age:current.dataset.filterAge,level:current.dataset.filterLevel}:null;
  void 0
 }
}
const toggle=open=>{$('.menu').setAttribute('aria-expanded',open);$('#links').classList.toggle('on',open);$('.menu').textContent=open?'閉じる':'メニュー'};
$('.menu').onclick=()=>{const opening=!$('#links').classList.contains('on');toggle(opening);if(opening)$('#links a').focus()};
document.addEventListener('click',e=>{if(!e.target.closest('.menu'))toggle(false)});
document.addEventListener('focusin',e=>{if(!e.target.closest('header'))toggle(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('#links').classList.contains('on')){toggle(false);$('.menu').focus()}});
const callDialog=$('.demo-call');
all('[data-direct]').forEach(b=>b.onclick=()=>{
 const source=b.closest('.slot-sheet');
 if(source)source.close();
 const lesson=catalog.find(c=>c.key===ref);
 callDialog.querySelector('h2').textContent=b.dataset.direct+'で体験・見学を相談';
 callDialog.querySelector('.call-copy').textContent=lesson?
  '「'+lesson.time+'の'+lesson.name+'を見ました。体験か見学のできる日を教えてください。」':
  '「ダンスは初めてです。どのクラスから始めるのがよいか、相談できますか？」';
 callDialog.showModal()
});
callDialog.querySelector('button').onclick=()=>callDialog.close();
const form=$('form'),pick=$('#pick'),review=$('#review');
function setPick(key,force=false){
 if(key!==''&&!keys.includes(key))return;
 if(!force&&form?.dataset.edited)return;

 ref=key;
 // Only carry the public catalogue identifier. Never serialize replies or form fields.
 for(const a of all('a[href]')){
  const raw=a.getAttribute('href');
  if(raw.startsWith('#')||a.hasAttribute('data-pick')||a.hasAttribute('download'))continue;
  const url=new URL(a.href);
  if(keys.includes(url.hash.slice(1)))continue;
  if(key)url.searchParams.set('ref',key);else url.searchParams.delete('ref');a.href=url.href;
 }
 if(pick){pick.value=key;$('#picked').textContent=pickInfo(key);if(force){form.hidden=false;review.hidden=true}}
}
function pickInfo(key){
 if(!key)return '通える曜日や好きな曲から、ご案内します。';
 const c=catalog[keys.indexOf(key)];
 return c.time?c.time+'（'+c.duration+'分）\n'+c.age+' ／ '+c.level+'　'+c.fee:c.price
}
if(form){
 const amount=$('#amount');
 function updateTarget(){
  const link=$('header .reach');
  if(link)link.setAttribute('href',review.hidden?'#form':'#review')
 }
 form.oninput=()=>{form.dataset.edited='yes'};
 pick.onchange=()=>{setPick(pick.value,true);report()};
 form.onsubmit=e=>{
   e.preventDefault();
   form.hidden=true;review.hidden=false;updateTarget();
   const item=catalog.find(c=>c.key===pick.value);
   const message=$('textarea').value.trim();
   $('#review p').textContent=[item?.name||'クラス選びから相談する',
    item?pickInfo(item.key):'',amount.selectedOptions[0].textContent,message].filter(Boolean).join('\n');
   review.focus({preventScroll:true});review.scrollIntoView({block:'start'});
 };
 $('#review button').onclick=()=>{form.hidden=false;review.hidden=true;updateTarget();pick.focus({preventScroll:true});$('#form').scrollIntoView({block:'start'})};
 new MutationObserver(updateTarget).observe(review,{attributes:true,attributeFilter:['hidden']});
 window.addEventListener('pagehide',()=>{form.reset();form.hidden=false;review.hidden=true;$('#review p').textContent='';delete form.dataset.edited;setPick(initial)})
}
setPick(ref);
document.addEventListener('click',event=>{
 const a=event.target.closest('a[href]');
 if(!a)return;
 const key=a.hash.slice(1).replace(/(story|focus|data)$/,'');
 if(keys.includes(key)){setPick(key);report()}
 if(form&&!review.hidden&&key==='form'&&!a.hasAttribute('data-pick')){
  event.preventDefault();review.scrollIntoView({block:'start'});review.focus({preventScroll:true});
 }
});
all('[data-pick]').forEach(a=>a.onclick=()=>{
 setPick(a.dataset.pick,true);
 a.closest('.slot-sheet')?.close();
 report()
});
function choose(key,user){
 let entry=catalog[keys.indexOf(key)];if(!entry)return;
 all('[data-choice]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.choice===key));
 all('.outcome').forEach(a=>{a.href=entry.href;a.querySelector('span').textContent=entry.name;a.querySelector('small').textContent=entry.time+'　'+entry.fee;a.setAttribute('aria-live','polite')});
 const img=$('.heroart img');
 if(img){
 img.src='../../assets/'+(body.classList.contains('dance')?'dance':'cake')+entry.img+'.webp';img.alt=entry.alt;
 if($('.caption'))$('.caption').textContent=['Fraise','Assortiment','Chocolat'][keys.indexOf(key)]+'　 /　 '+entry.name;
 if(user&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
 img.animate([{opacity:.4,transform:'scale(1.08)'},{opacity:1,transform:'scale(1)'}],{duration:510,easing:'ease-out'});
 $('.disc')?.animate([{rotate:'-65deg'},{rotate:'0deg'}],{duration:570,easing:'ease-out'})
 }}
 if(!form?.dataset.edited)setPick(key,user);report()
}
all('[data-choice]').forEach(b=>b.onclick=()=>choose(b.dataset.choice,true));
if(ref&&$('[data-choice]')&&catalog[keys.indexOf(ref)].href)choose(ref,false);
addEventListener('scroll',report,{passive:true});addEventListener('load',report);addEventListener('hashchange',report);report();

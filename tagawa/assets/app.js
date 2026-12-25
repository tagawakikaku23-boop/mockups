const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const dlg=$('dialog'), panel=$('#panel'),form=$('form'),review=$('#review');
const motionOK=!matchMedia('(prefers-reduced-motion: reduce)').matches;
if($('#blueprint')){
 function mode(on){
   $('figure').classList.toggle('line',on);
   $('#photo').setAttribute('aria-pressed',!on);$('#blueprint').setAttribute('aria-pressed',on);
   $('.real').style.animation='none';
 }
 $('#blueprint').onclick=()=>mode(true);$('#photo').onclick=()=>mode(false)
}
function prefill(key){
 if(!form)return;
 const ref=$('#ref');
 form.hidden=false;review.hidden=true;
 ref.value=[...ref.options].some(o=>o.value===key)?key:'';
 const picks={tile:['sink','wall'],towel:['sink','floor','shelf'],simple:['sink']};
 all('fieldset input').forEach(el=>el.checked=(picks[key]||[key]).includes(el.value));
}
document.addEventListener('click',e=>{
 const trigger=e.target.closest('[data-show]');
 if(trigger){
   panel.replaceChildren($('#info-'+trigger.dataset.show).content.cloneNode(true));
   const message=panel.querySelector('[data-message]');
   const example=trigger.dataset.work||document.body.dataset.interest;
   if(message&&example){
     const selected={
       sink:'洗面台だけを交換したいです。今の床を残せますか？',
       floor:'洗面台の下の床が浮いています。床も張り替える場合の費用と工期を教えてください。',
       shelf:'タオルを置く棚が足りません。洗面台の横に収納を増やせますか？',
       towel:'タオル棚の施工例を見ました。うちでも洗面台と収納を一緒に替えられますか？'
     }[example];
     if(selected)message.textContent=selected;
   }
   if(!dlg.open)dlg.showModal();
   dlg.scrollTop=0;
   $('.close').focus();
 }
 const a=e.target.closest('a');
 if(!a)return;
 if(dlg.open)dlg.close();
 if(a.dataset.ref&&form)prefill(a.dataset.ref);
 if(form&&!review.hidden&&a.getAttribute('href')==='#form'){
   e.preventDefault();review.scrollIntoView({block:'start'});$('#review h3').focus({preventScroll:true});
 }
});
$('.close').onclick=()=>dlg.close();
dlg.onclick=e=>{
 const r=dlg.getBoundingClientRect();
 if(e.target===dlg&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dlg.close()
};
if(form){
 const key=new URLSearchParams(location.search).get('ref');
 if(key)prefill(key);
 $('#ref').onchange=e=>prefill(e.target.value);
 $('#edit').onclick=()=>{form.hidden=false;review.hidden=true;$('#ref').focus()};
 $('#finish').onclick=()=>{form.reset();location.replace('index.html')};
 form.onsubmit=e=>{
   e.preventDefault();
   const dl=$('#review dl');dl.replaceChildren();
   const list=all('fieldset input:checked').map(el=>el.parentNode.textContent.trim());
   const rows=[['参考事例',$('#ref').selectedOptions[0].textContent],['工事の範囲',list.join('、')||'相談して決めたい'],['質問',$('#request').value],['メモ',$('#message').value.trim()||'なし']];
   for(const [name,value] of rows){
     const row=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');
     dt.textContent=name;dd.textContent=value;row.append(dt,dd);dl.append(row);
   }
   form.hidden=true;review.hidden=false;$('#review h3').focus();$('#review').scrollIntoView({block:'start'});
 };
 window.addEventListener('pagehide',()=>{form.reset();$('#review dl').replaceChildren();review.hidden=true;form.hidden=false});
}
if(motionOK&&'IntersectionObserver' in window){
 const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
    if(entry.isIntersecting){entry.target.classList.add('in');observer.unobserve(entry.target)}
 }),{rootMargin:'0px 0px 12px'});
 all('.block').forEach(el=>observer.observe(el));
}
// Keep the selected example when reading a case or returning from its details.
if(document.body.classList.contains('ume')){
 const selected=new URLSearchParams(location.search).get('ref');
 if(['sink','floor','shelf','towel'].includes(selected))document.body.dataset.interest=selected;
 document.addEventListener('click',event=>{
  const source=event.target.closest('[data-work],[data-show],a');
  if(!source)return;
  const ident=source.hash==='#towel'?'towel':source.dataset.work||source.dataset.show;
  if(['sink','floor','shelf','towel'].includes(ident))document.body.dataset.interest=ident;
 });
}
if(window.parent!==window){
 const pieces=all('[data-chapter],[data-topic]');
 let previous='',queued=false;
 function notify(){
    queued=false;
    const current=pieces.filter(x=>x.getBoundingClientRect().top<innerHeight*.38).pop()||pieces[0];
    const chapter=current.dataset.chapter||current.dataset.topic;
    const examples=['towel','simple','tile'];
    const ref=chapter==='budget'?($('[data-pick][aria-pressed=true]')?.dataset.pick||''):
      examples.includes(chapter)?chapter:examples.includes(document.body.dataset.page)?document.body.dataset.page:
      (['sink','floor','shelf'].includes(chapter)?chapter:$('#ref')?.value||document.body.dataset.interest||'');
    const page=document.body.dataset.page;
    const state=chapter+ref+page;
    if(previous!==state){
       previous=state;
       void 0
    }
 }
 function queue(){if(!queued){queued=true;requestAnimationFrame(notify)}}
 for(const event of ['scroll','pageshow','resize','load','change','hashchange','click'])window.addEventListener(event,queue);
 queue();
}

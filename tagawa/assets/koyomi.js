/* Public menu choices can travel between sample pages. No phone, form data, tracking or storage. */
(()=>{
'use strict';
const $=(sel,node=document)=>node.querySelector(sel), all=(sel,node=document)=>[...node.querySelectorAll(sel)];
const body=document.body, page=body.dataset.page, catalog=Object.fromEntries(confectionery.map(s=>[s.key,s]));
const rich=body.classList.contains('matsu'), lite=body.classList.contains('ume');
const url=new URL(location.href), input=url.searchParams;
const getItem=key=>Object.hasOwn(catalog,key)?key:'';
const getNote=key=>rich&&Object.hasOwn(giftNotes,key)?key:'';
const atEntry=getItem(page)||getItem(location.hash.slice(1))||getItem(input.get('ref'));
let ref=atEntry, note=getNote(input.get('card')), preset=note;
const requested=input.get('on')||'';
let when=!lite&&/^\d{4}-\d{2}-\d{2}$/.test(requested)&&Number.isFinite(Date.parse(requested))&&new Date(requested).toISOString().startsWith(requested)?requested:'';
const motion=matchMedia('(prefers-reduced-motion: reduce)');
const displayYen=n=>n.toLocaleString('ja-JP')+'円';
const asset=file=>window.localImage?localImage(file+'.webp'):'../../assets/'+file+'.webp';
function displayImg(node,s){
 node.src=asset(s.image);node.alt=s.alt
}
function play(node,frames,delay=0,duration=600){
 if(motion.matches||!node?.animate)return;
 for(const old of node.getAnimations())if(old.id==='editorial')old.cancel();
 node.animate(frames,{id:'editorial',duration,delay,easing:'cubic-bezier(.2,.7,.2,1)',fill:'backwards'})
}
function pushLink(a,id,card){
 const original=a.getAttribute('href');
 if(!original||original.startsWith('#'))return;
 const target=new URL(a.href);
 if(id)target.searchParams.set('ref',id);else target.searchParams.delete('ref');
 if(card)target.searchParams.set('card',card);else target.searchParams.delete('card');
 if(when)target.searchParams.set('on',when);else target.searchParams.delete('on');
 a.href=target.href
}
function links(){
 for(const a of all('a[href]')){
  const key=getItem(a.hash.slice(1));
  if(a.dataset.pick){pushLink(a,a.dataset.pick,a.dataset.card||'');continue}
  const focus=key||ref||($('.stage')&&a.hash==='#form'?$('.stage').dataset.item:'');
  pushLink(a,focus,key&&key!==ref?'':note)
 }
}
let sent='',reported=false;
function report(){
 reported=false;
 if(parent===window)return;
 const bar=$('header').offsetHeight;
 const sections=all('main>section');
 let active=sections.filter(n=>n.getBoundingClientRect().top<=Math.max(innerHeight*.32,bar+45)).pop()||sections[0];
 if($('#form')&&$('#form').getBoundingClientRect().top<innerHeight*.53&&$('#form').getBoundingClientRect().bottom>bar+20)active=$('#form');
 const chapter=active.id.replace(/(story|focus|data)$/,'');
 const selected=getItem(chapter)||ref;
 const code=[page,chapter,selected,note,when].join('-');
 if(sent!==code){
  sent=code;void 0
 }
}
function reportNext(){if(!reported){reported=true;requestAnimationFrame(report)}}
function select(id,attached='',combo=false){
 if(!getItem(id))return;
 ref=id;note=getNote(attached);
 links();
 if(form){
  if(id!==pick.value||combo)amount.value=combo&&note==='cheers'?'2':'1';
  pick.value=ref;
  if(cardSelect)cardSelect.value=note;
  edit(false);
  refresh()
 }
 report()
}
/* The mobile navigation is a disclosure, with keyboard focus returned on Escape. */
function toggleMenu(on){
 const btn=$('.menu');
 btn.setAttribute('aria-expanded',String(on));
 btn.setAttribute('aria-label',on?'メニューを閉じる':'メニューを開く');
 $('#links').classList.toggle('on',on)
}
$('.menu').addEventListener('click',()=>{
 const open=!$('#links').classList.contains('on');
 toggleMenu(open);
 if(open)$('#links a').focus()
});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&$('#links').classList.contains('on')){
  toggleMenu(false);$('.menu').focus()
 }
});
document.addEventListener('focusin',e=>{if(!e.target.closest('header'))toggleMenu(false)});
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href]');
 if(!e.target.closest('.menu'))toggleMenu(false);
 if(!a)return;
 if(a.hash==='#form'&&form&&!a.dataset.pick){
  if(form.hidden){e.preventDefault();review.scrollIntoView({block:'start'});review.focus({preventScroll:true});return}
  if(!pick.value&&stage&&a.closest('header'))select(stage.dataset.item);
  refresh()
 }
 if(a.dataset.pick){
  select(a.dataset.pick,a.dataset.card||'',!!a.dataset.card);
  a.closest('dialog')?.close()
 }else if(getItem(a.hash.slice(1))){
  const k=a.hash.slice(1);
  select(k,ref===k?note:'')
 }
});
for(const dlg of all('dialog')){
 dlg.addEventListener('click',e=>{
  const r=dlg.getBoundingClientRect();
  if(e.target===dlg&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dlg.close()
 });
 $('button.dismiss, button:not([data-direct])',dlg)?.addEventListener('click',()=>dlg.close())
}
for(const btn of all('[data-direct]'))btn.onclick=()=>{
 const dlg=$('.demo-call');
 const selected=btn.closest('[data-menu-item]')?.dataset.menuItem||ref;
 const item=catalog[selected];
 $('h2',dlg).textContent=btn.dataset.direct+'でお取り置きを相談';
 $('.call-note',dlg).textContent=item
  ?item.name+'　'+item.price+'（税込）\n'+readiness(item)+'。'+item.limit+'に、個数とご来店日時をお知らせください。'
  :'ご希望のお菓子と個数、ご来店日時をお知らせください。\n受付は11時〜18時。火・水曜はお休みです。';
 dlg.showModal()
};
/* The first three stories are the covers. Turning pages is deliberate, never timed. */
const stage=$('.stage'), tabs=all('[data-choice]'),coverKeys=tabs.map(x=>x.dataset.choice);
let position=0;
function turn(idx,user=true,back=false){
 if(!stage||idx<0)return;
 const next=coverKeys[idx], meta=catalog[next];
 if(idx!==position){
  const photos=all('.cover-photo');
  photos.forEach((el,i)=>{
   el.classList.toggle('visible',i===idx);
   el.setAttribute('aria-hidden',String(i!==idx));
   el.getAnimations().forEach(a=>a.cancel())
  });
  if(user&&!motion.matches){
   play(photos[position],[{opacity:1},{opacity:1}],0,710);
   play(photos[idx],[{clipPath:back?'inset(0 0 0 100%)':'inset(0 100% 0 0)'},{clipPath:'inset(0 0 0 0)'}],0,700);
   play($('img',photos[idx]),[{transform:'scale(1.075)'},{transform:'scale(1)'}],0,1300);
   play($('.lettering'),[{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],80,540)
  }
  position=idx
 }
 tabs.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===idx)));
 stage.dataset.item=next;
 $('.lettering .script').textContent=meta.latin;
 $('.lettering h1').textContent=meta.name;
 $('.lettering p span').textContent=meta.serving;
 $('.lettering p span+span').firstChild.textContent=meta.price+' ';
 const cta=$('.quick-order');
 cta.dataset.pick=next;cta.setAttribute('aria-label',meta.name+'を取り置く');
 const timing=$('.feature [data-ready]');
 timing.dataset.ready=next;timing.textContent=readiness(meta);
 $('.outcome').href=meta.href;
 $('.outcome').setAttribute('aria-label',meta.name+'を詳しく見る');
 if(user)select(next);else links()
}
if(stage){
 tabs.forEach((b,i)=>{
  b.onclick=()=>turn(i,true,i<position);
  b.onkeydown=e=>{
   if(!['ArrowRight','ArrowLeft'].includes(e.key))return;
   e.preventDefault();move(e.key==='ArrowRight'?1:-1);tabs[position].focus({preventScroll:true})
  }
 });
 const move=d=>turn((position+d+tabs.length)%tabs.length,true,d<0);
 $('.back').onclick=()=>move(-1);
 $('.forward').onclick=()=>move(1);
 let start;
 stage.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
 stage.addEventListener('touchend',e=>{
  if(!start)return;
  const t=e.changedTouches[0],dx=t.clientX-start.clientX,dy=t.clientY-start.clientY;
  if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.6)move(dx<0?1:-1);
  start=null
 },{passive:true})
}
/* One source of product information serves the catalogue and the pickup form. */
// Dates are derived from the same Japan-time schedule as the form.
// Only a catalogue date is used on links. No personal or free-text data.
const filters=all('[data-group]'),receive=$('#receive-on');
let category='all';
function datesFor(item){return offered(item)}
function dateLabel(id){return (Number(id.slice(5,7)))+'月'+Number(id.slice(-2))+'日'}
function readiness(item,compact=false){
 const options=datesFor(item);
 const requested=options.find(d=>d.id===when);
 if(requested)return (compact?'':'店頭受取　')+requested.text+' '+requested.first+'時〜';
 const first=options[0];
 const lead=compact?'最短 ':'店頭受取は最短 ';
 return lead+first.text+(compact?'〜':' '+first.first+'時〜')
}
function updateReady(){
 for(const field of all('[data-ready]')){
  const item=catalog[field.dataset.ready];
  if(item)field.textContent=readiness(item,!!field.closest('.sweet-caption'))
 }
}
function setWhen(val,fromMenu=false){
 when=val;
 if(receive){
  receive.value=[...receive.options].some(o=>o.value===when)?when:'';
  renderMenu()
 }
 if(fromMenu){
  manualDay=!!when;manualTime=false;
  // Keep a date on the sales page available to Back and Reload.
  const here=new URL(location.href);
  if(when)here.searchParams.set('on',when);else here.searchParams.delete('on');
  if(location.protocol!=='file:')history.replaceState(null,'',here)
 }
 links();updateReady();reportNext()
}
function renderMenu(){
 if(!receive)return;
 const chosen=receive.value;
 const matched=all('.cards li').filter(li=>{
  const product=catalog[li.dataset.key];
  li.hidden=(category!=='all'&&category!==li.dataset.kind)
   ||(!!chosen&&!datesFor(product).some(d=>d.id===chosen));
  return !li.hidden
 });
 filters.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.group===category)));
 $('.count').textContent=matched.length+'品';
 const message=$('.pickup-feedback'),empty=$('.no-sweets');
 message.hidden=!chosen||!matched.length;
 message.textContent=message.hidden?'':dateLabel(chosen)+'の店頭お渡し候補　'+matched.length+'品';
 empty.hidden=!!matched.length;
 if(!matched.length){
  const soonest=all('.cards li').filter(li=>li.dataset.kind===category).map(li=>datesFor(catalog[li.dataset.key])[0].id).sort()[0];
  $('.no-sweets p').textContent=(soonest?'この種類は最短で'+dateLabel(soonest)+'からのお渡しです。':'この日の受付は終了しました。')
 }
 return matched
}
function dateOptions(){
 const clock=japanClock();
 const open=offered(catalog.third,clock);
 if(receive){
  choices(receive,[['日付を指定しない',''],...open.map(o=>[o.text,o.id])]);
  receive.value=open.some(d=>d.id===when)?when:'';
  if(when&&!receive.value&&!form)when='';
  renderMenu()
 }
 updateReady()
}
filters.forEach(b=>b.onclick=()=>{
 category=b.dataset.group;
 renderMenu().forEach((li,i)=>play(li,[{opacity:.15,transform:'translateY(7px)'},{opacity:1,transform:'none'}],i*38,440))
});
if(receive){
 receive.onchange=()=>{setWhen(receive.value,true);if(form)refresh()};
 $('.change-kind').onclick=()=>{filters[0].click();filters[0].focus({preventScroll:true})};
 $('.change-day').onclick=()=>{setWhen('',true);receive.focus({preventScroll:true});if(form)refresh()}
}
for(const btn of all('[data-sweet]')){
 btn.onclick=()=>{
  const s=catalog[btn.dataset.sweet],dlg=$('.sweet-sheet');
  $('i',dlg).textContent=s.latin;$('#sweet-name').textContent=s.name;
  $('.sweet-price',dlg).textContent=s.serving+'　'+s.price+'（税込）';
  $('.taste',dlg).textContent=s.note;
  $('.sweet-ready',dlg).textContent=readiness(s);
  displayImg($('img',dlg),s);
  const list=$('dl',dlg);list.replaceChildren();
  for(const [k,v] of [['お取り置き',s.limit],['保存・日持ち',s.keep],['アレルゲン',s.allergens]]){
   const row=document.createElement('div');
   const left=document.createElement('dt'),right=document.createElement('dd');
   left.textContent=k;right.textContent=v;row.append(left,right);list.append(row)
  }
  const action=$('[data-pick]',dlg);
  if(action){action.dataset.pick=s.key;pushLink(action,s.key,'')}
  if(!form?.dataset.draft){
   ref=s.key;note='';links();
   if(form&&!form.hidden){pick.value=ref;amount.value='1';if(cardSelect)cardSelect.value='';refresh()}
   reportNext()
  }
  dlg.showModal();dlg.scrollTop=0;
  play($('.sheet-inside'),[{transform:'translateY(10px)',opacity:.2},{transform:'none',opacity:1}],0,420)
 }
}
function writeCard(container,key,user){
 const node=$('.paper-card',container);
 node.dataset.note=key;
 $('span',node).textContent=giftNotes[key][0];$('small',node).textContent=giftNotes[key][1];
 if(user)play(node,[{opacity:.1,transform:'translateY(10%) rotate(-12deg)'},{opacity:1,transform:'rotate(-5deg)'}],0,600)
}
function pair(key,user){
 const [en,jp,id,story,line]=giftNotes[key],s=catalog[id],a=$('.pair-link');
 all('[data-situation]').forEach(el=>el.setAttribute('aria-pressed',String(key===el.dataset.situation)));
 const two=key==='cheers';
 $('.pairing h3').textContent=s.name;
 $('.pairing p').textContent=line;
 const pairPrice=$('.pairing small');
 pairPrice.textContent=(two?'2個':s.serving)+'　'+displayYen(s.yen*(two?2:1))+'（税込）';
 let available=$('.pair-ready');
 if(!available){available=document.createElement('span');available.className='pair-ready';pairPrice.after(available)}
 available.dataset.ready=id;available.textContent=readiness(s);
 displayImg($('.pairing img'),s);
 const photo=$('.stationery>img');
 const visual={
  birthday:['koyomi-life0','苺のケーキに灯した誕生日のキャンドル'],
  thanks:['koyomi-work1','生成りのリボンを結んだ小箱'],
  cheers:['koyomi-life1','夕食のあとのふたり分のショコラ']
 }[key];
 displayImg(photo,{image:visual[0],alt:visual[1]});
 if(user)play(photo,[{opacity:.38},{opacity:1}],0,490);
 writeCard($('.stationery'),key,user);
 a.dataset.pick=id;a.dataset.card=key;pushLink(a,id,key);
 if(user)select(id,key,true)
}
all('[data-situation]').forEach(btn=>btn.onclick=()=>pair(btn.dataset.situation,true));

/* Use Japan local time even in a sales meeting on a device set to another zone.
   Date arithmetic below is only on calendar labels, never on real bookings. */
const form=$('.reservation form'),pick=$('#pick'),amount=$('#amount'),cardSelect=$('#card'),day=$('#day'),time=$('#time'),review=$('#review');
function japanClock(now=new Date()){
 const parts=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Tokyo',year:'numeric',month:'numeric',day:'numeric',hour:'numeric',hourCycle:'h23'}).formatToParts(now);
 const n=key=>Number(parts.find(p=>p.type===key).value);
 return {today:Date.UTC(n('year'),n('month')-1,n('day')),hour:n('hour')}
}
function isOpen(date){
 const md=(date.getUTCMonth()+1)*100+date.getUTCDate();
 return ![2,3].includes(date.getUTCDay())&&md<1229&&md>106
}
function offered(s,clock=japanClock()){
 const ms=86400000,list=[];
 let d=clock.today+((clock.hour>=(s.lead?18:12))?ms:0);
 let remaining=s.lead;
 for(let i=0;i<80&&list.length<10;i++,d+=ms){
  const date=new Date(d);
  if(!isOpen(date))continue;
  if(remaining>0){remaining--;continue}
  const label=(date.getUTCMonth()+1)+'月'+date.getUTCDate()+'日（'+'日月火水木金土'[date.getUTCDay()]+'）';
  list.push({id:date.toISOString().slice(0,10),text:label,first:d===clock.today?14:['madeleine','canele'].includes(s.key)?12:11})
 }
 return list
}
function choices(el,options){
 const before=el.value;
 el.replaceChildren(...options.map(([text,val])=>new Option(text,val)));
 if(options.some(row=>row[1]===before))el.value=before
}
let manualDay=!!when,manualTime=false;
function showCalendar(available){
 const holder=$('.dates');
 const from=new Date(available[0].id+'T00:00:00Z');
 const to=new Date(available[available.length-1].id+'T00:00:00Z');
 const first=new Date(from);
 first.setUTCDate(first.getUTCDate()-first.getUTCDay());
 const month=d=>(d.getUTCMonth()+1)+'月';
 const heading=from.getUTCFullYear()+'年 '+month(from)+(month(from)===month(to)?'':' – '+(to.getUTCFullYear()!==from.getUTCFullYear()?to.getUTCFullYear()+'年 ':'')+month(to));
 $('.months').textContent=heading;
 const identity=available.map(a=>a.id).join('|');
 if(holder.dataset.window!==identity){
  holder.replaceChildren();
  holder.dataset.window=identity;
  const keys=new Set(available.map(a=>a.id));
  for(const name of '日月火水木金土'){
   const el=document.createElement('span');el.className='weekday';el.textContent=name;holder.append(el)
  }
  // Render complete weeks. Disabled dates are text, never faux buttons.
  let date=first;
  while(date<=to||date.getUTCDay()!==0){
   const iso=date.toISOString().slice(0,10);
   const text=month(date)+date.getUTCDate()+'日（'+'日月火水木金土'[date.getUTCDay()]+'）';
   const open=keys.has(iso);
   const cell=document.createElement(open?'label':'span');
   if(open){
    const radio=document.createElement('input');
    radio.type='radio';radio.autocomplete='off';radio.name='pickup';radio.value=iso;
    radio.setAttribute('aria-label',text);cell.append(radio)
   }
   const num=document.createElement('span');
   num.textContent=date.getUTCDate()===1?month(date)+'1日':date.getUTCDate();
   if(date.getUTCDate()===1)num.classList.add('month-first');
   if(!isOpen(date)){
    const holiday=document.createElement('small');
    holiday.textContent='休';num.append(holiday)
   }
   cell.append(num);
   holder.append(cell);date.setUTCDate(date.getUTCDate()+1)
  }
 }
 all('input',holder).forEach(radio=>radio.checked=radio.value===day.value);
 $('.chosen-day').textContent=day.selectedOptions[0].textContent
}

function refresh(){
 if(!form)return;
 const s=catalog[pick.value];
 const wrapper=$('.reserve');
 wrapper.classList.toggle('needs-item',!s);
 $('#amount').disabled=!s;
 if(!s){
  day.disabled=time.disabled=true;
  $('.basket-date').textContent=when?dateLabel(when)+'の店頭受取をご希望ですね。お菓子をお選びください。':'お菓子を選ぶと、合計とお渡しの目安が分かります。';
  $('.total b').textContent='—';
  return
 }
 day.disabled=false;
 const available=offered(s);
 const blocked=!!when&&!available.some(d=>d.id===when);
 const adjust=$('.pickup-adjust');
 adjust.hidden=!blocked;
 adjust.textContent=blocked?dateLabel(when)+'はこのお菓子をお渡しできません。別の日をお選びください。':'';
 const list=available.map(d=>[d.text,d.id]);
 if(blocked)list.unshift(['日付を選び直してください','']);
 choices(day,list);
 day.value=blocked?'':when||available[0].id;
 if(rich)showCalendar(available);
 const earliest=available.find(o=>o.id===day.value)?.first||11;
 const slots=Array.from({length:(18-earliest)*2},(_,i)=>(earliest+Math.floor(i/2))+':'+(i%2?'30':'00'));
 time.disabled=blocked;
 const needTime=manualTime&&time.value&&!slots.includes(time.value);
 const times=slots.map(x=>[x,x]);
 if(needTime)times.unshift(['時間を再選択','']);
 choices(time,times);
 if(!manualTime||needTime)time.selectedIndex=0;
 $('.availability').textContent=s.limit+'の受付。最短で'+available[0].text+' '+available[0].first+':00 からのお渡しです。';
 if(cardSelect){
  $('#note-preview').hidden=!cardSelect.value;
  if(cardSelect.value)writeCard($('#note-preview'),cardSelect.value,false)
 }
 $('.basket h3').textContent=s.name;
 $('#picked').textContent=s.serving+'　'+s.price+' × '+amount.value+'点';
 displayImg($('.basket img'),s);
 $('.total b').textContent=displayYen(s.yen*Number(amount.value));
 $('.basket-date').textContent=blocked?adjust.textContent:'店頭受取　'+day.selectedOptions[0].textContent+' '+(time.value||'時間を再選択')
}
function edit(focus){
 review.hidden=true;
 form.hidden=false;
 if(focus){$('#form').scrollIntoView({block:'start'});pick.focus({preventScroll:true})}
}
if(form){
 form.addEventListener('input',()=>{form.dataset.draft='yes'});
 form.addEventListener('change',e=>{
  if(e.target.name==='pickup'){
   day.value=e.target.value;manualDay=true;setWhen(day.value);refresh();return
  }
  if(e.target===time)manualTime=true;
  if(e.target===day){manualDay=true;setWhen(day.value)}
  if(e.target===pick||e.target===cardSelect){
   ref=pick.value;note=cardSelect?.value||'';
   links();report()
  }
  if(e.target.matches('select'))refresh()
 });
 form.onsubmit=e=>{
  e.preventDefault();
  if(!pick.value){pick.focus();return}
  const selectedDate=day.value,selectedTime=time.value;
  refresh();
  if(!day.value||!time.value||selectedDate!==day.value||selectedTime!==time.value){
   $('.availability').textContent='受け取り日時をもう一度お確かめください。';
   const focus=rich?$('.calendar input'):day;focus.focus();focus.scrollIntoView({block:'center'});return
  }
  const s=catalog[pick.value];
  const values=[s.name+'　'+s.price+' × '+amount.value+'点','合計（税込）　'+$('.total b').textContent,
   '店頭受け取り　'+day.selectedOptions[0].textContent+' '+time.value];
  if(cardSelect)values.push('カード　'+cardSelect.selectedOptions[0].textContent);
  const memo=$('textarea',form).value.trim();
  if(memo)values.push('ご要望　'+memo);
  $('p',review).textContent=values.join('\n');
  const noteArea=$('.review-note',review);noteArea.replaceChildren();
  if(cardSelect?.value)noteArea.append($('#note-preview .paper-card').cloneNode(true));
  form.hidden=true;review.hidden=false;
  review.focus({preventScroll:true});review.scrollIntoView({block:'center'});reportNext()
 };
 $('#review button').onclick=()=>edit(true);
 window.addEventListener('pagehide',()=>{
  manualDay=manualTime=false;delete form.dataset.draft;form.reset();review.hidden=true;form.hidden=false;
  $('p',review).textContent='';$('.review-note').replaceChildren()
 });
 window.addEventListener('pageshow',e=>{
  if(e.persisted){
   dateOptions();pick.value=atEntry;
   if(atEntry)select(atEntry,preset,!!preset);else refresh()
  }
 });
 pick.value=ref;
 if(cardSelect)cardSelect.value=note;
 if(note==='cheers'&&ref==='third')amount.value='2';
 refresh()
}
window.exampleSweet=()=>{
 const item=catalog[ref]||catalog[stage?.dataset.item];
 const noteText=note?'「'+giftNotes[note][1]+'」のカードも希望します。':'';
 const count=amount?.value||(note==='cheers'?'2':'1');
 const showDate=item&&when&&offered(item).some(d=>d.id===when);
 const request=showDate?dateLabel(when)+(manualTime&&time?.value?' '+time.value:'')+'の受け取りを希望します。':'取り置きできる日を教えていただけますか？';
 return [item?item.name+'　'+item.price+'（税込）':'お菓子のお取り置き',item?
   item.name+'を'+count+'点お願いしたいです。'+request+noteText:
   '手土産にできる焼き菓子を探しています。日持ちと取り置きの方法を教えてください。',
   (item?readiness(item)+'。':'受付は11〜18時、火・水曜休み。')+'お店からの返信で取り置きが確定します。']
};
dateOptions();
if(stage)turn(Math.max(0,coverKeys.indexOf(ref)),false);
document.addEventListener('visibilitychange',()=>{
 if(document.visibilityState==='visible'){dateOptions();if(form&&!form.hidden)refresh()}
});
if($('.atelier'))pair(note||'birthday',false);
if(ref)links();
if(lite&&ref&&location.hash==='#cases'){
 const activeEntry=$('[data-menu-item="'+ref+'"]');
 if(activeEntry)activeEntry.open=true
}
window.addEventListener('hashchange',()=>{
 const target=getItem(location.hash.slice(1));
 if(target&&target!==ref)select(target);
 reportNext()
});
window.addEventListener('scroll',reportNext,{passive:true});
window.addEventListener('resize',reportNext);
window.addEventListener('load',reportNext);
report();
for(const entry of all('.menu-list details')){
 entry.addEventListener('toggle',()=>{
  if(!entry.open)return;
  select(entry.dataset.menuItem);
  for(const sibling of all('.menu-list details[open]'))if(sibling!==entry)sibling.open=false;
  requestAnimationFrame(()=>{
   const pos=entry.getBoundingClientRect().top;
   if(pos<$('header').offsetHeight||pos>innerHeight*.44)entry.scrollIntoView({block:'start'})
  })
 })
}
if(!motion.matches&&'IntersectionObserver' in window){
 const io=new IntersectionObserver(entries=>{
  for(const entry of entries){
   if(!entry.isIntersecting)continue;
   io.unobserve(entry.target);
   play(entry.target,[{opacity:.3,transform:'translateY(17px)'},{opacity:1,transform:'translateY(0)'}],0,780)
  }
 },{rootMargin:'0px 0px -3% 0px'});
 all('[data-appear]').forEach(el=>io.observe(el))
}
})();

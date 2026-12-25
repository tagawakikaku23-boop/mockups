// Weekly class list: no bookings, storage, or personal data.
(()=>{
 const week=$('#schedule');
 if(!week)return;
 const days=all('.day-filter button'), columns=all('[data-weekday]');
 const age=$('#age-filter'), level=$('#level-filter'), clear=$('.reset-week'), board=$('.week-board');
 const sheet=$('.slot-sheet'), apply=$('.slot-apply'), empty=$('.empty-week');
 const tools=$('.week-tools');
 new ResizeObserver(()=>week.style.setProperty('--tools-height',tools.offsetHeight+'px')).observe(tools);
 const query=new URLSearchParams(location.search);
 let day=days.find(b=>b.dataset.day===query.get('day'))?.dataset.day||'';
 for(const [select,key] of [[age,'age'],[level,'level']]){
  if(select&&[...select.options].some(o=>o.value===query.get(key)))select.value=query.get(key)
 }
 function update(source){
  const selectedAge=age?.value||'', selectedLevel=level?.value||'';
  const filtered=Boolean(day||selectedAge||selectedLevel);
  let count=0, available=0;
  for(const b of days)b.setAttribute('aria-pressed',String(b.dataset.day===day));
  for(const col of columns){
   let n=0;
   for(const li of col.querySelectorAll('li')){
    const match=(!day||col.dataset.weekday===day)
       &&(!selectedAge||li.dataset.age.split(' ').includes(selectedAge))
       &&(!selectedLevel||li.dataset.level===selectedLevel);
    li.hidden=!match;
    if(match)n++;
   }
   col.hidden=n===0;
   count+=n;
   if(n)available++;
  }
  board.dataset.cols=available;
  board.hidden=!count;
  clear.disabled=!filtered;
  empty.hidden=!!count;
  if(!count){
   // Suggest another day, retaining the age and experience requirements.
   const availableDays=columns.filter(col=>[...col.querySelectorAll('li')].some(li=>
      (!selectedAge||li.dataset.age.split(' ').includes(selectedAge))
      &&(!selectedLevel||li.dataset.level===selectedLevel))).map(col=>col.dataset.weekday);
   const alternatives=empty.querySelector('.near-days');
   alternatives.replaceChildren();
   for(const d of availableDays){
    const a=document.createElement('a');
    a.href='#schedule';
    a.textContent=d+'曜を見る';
    a.onclick=event=>{event.preventDefault();day=d;update('near');days.find(b=>b.dataset.day===d).focus({preventScroll:true});week.scrollIntoView({block:'start'})};
    alternatives.append(a)
   }
   empty.querySelector('p').textContent=availableDays.length?
    '同じ条件で通える曜日はこちらです。':'クラスが決まっていなくても相談できます。';
  }
  $('#week-count').textContent=filtered?count+'クラス該当':'全'+count+'クラス';
  if(source){
   // On a small phone the filters stay at the top of the list while scrolling.
   const top=$('.week-tools').getBoundingClientRect().top;
   if(top<=$('header').offsetHeight+2)week.scrollIntoView({block:'start'});
   if(source==='reset')days[0].focus({preventScroll:true});
   const u=new URL(location.href);
   for(const [key,value] of Object.entries({day,age:selectedAge,level:selectedLevel})){
     if(value)u.searchParams.set(key,value);else u.searchParams.delete(key)
   }
   u.hash='schedule';
   if(location.protocol!=='file:')history.replaceState(null,'',u);
  }
  week.dataset.filterDay=day;week.dataset.filterAge=selectedAge;week.dataset.filterLevel=selectedLevel;
  report()
 }
 days.forEach(b=>b.onclick=()=>{day=b.dataset.day;update('day')});
 if(age)age.onchange=level.onchange=()=>update('filter');
 clear.onclick=empty.querySelector('button').onclick=()=>{
   day='';if(age)age.value=level.value='';
   update('reset')
 };
 const classes=new Map(catalog.map(c=>[c.key,c]));
 for(const button of all('[data-lesson]')){
  button.onclick=()=>{
   const c=classes.get(button.dataset.lesson);
   // The fixed contact button follows the most recently inspected class.
   // Leave a form that has already been edited or confirmed alone.
   if(!form?.dataset.edited&&(!review||review.hidden)){
    setPick(c.key);report()
   }
   $('#lesson-title').textContent=c.name;
   $('#lesson-when').textContent=c.time+'（'+c.duration+'分）';
   $('#lesson-who').textContent=c.age+' ／ '+c.level;
   $('#lesson-copy').textContent=c.description;
   $('#lesson-fee').textContent=c.fee+'（税込）';
   if(apply){
    apply.dataset.pick=c.key;
    if(!apply.getAttribute('href').startsWith('#')){
     const url=new URL(apply.href);url.searchParams.set('ref',c.key);apply.href=url.href
    }
   }
   sheet.showModal();sheet.scrollTop=0
  };
 }
 $('.close-sheet').onclick=()=>sheet.close();
 sheet.addEventListener('click',e=>{
  const r=sheet.getBoundingClientRect();
  if(e.target===sheet&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))sheet.close()
 });
 update('');
})();

(()=>{
 const poster=$('.poster-sheet');
 if(!poster)return;
 $('.show-week').onclick=()=>{poster.showModal();poster.scrollTop=0};
 poster.querySelector('button').onclick=()=>poster.close();
 poster.addEventListener('click',e=>{
   const r=poster.getBoundingClientRect();
   if(e.target===poster&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))poster.close();
 });
})();

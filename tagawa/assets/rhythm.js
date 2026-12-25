/* The visitor can rehearse a single phrase, silently and at their own pace. */
(()=>{
 const sheet=document.querySelector('.slot-sheet');
 const peek=sheet?.querySelector('.lesson-peek');
 if(peek){
  for(const button of document.querySelectorAll('button[data-lesson]')){
   button.addEventListener('click',()=>{
    const id=button.dataset.lesson,lesson=catalog.find(s=>s.key===id);
    peek.hidden=!lesson?.href;
    if(!peek.hidden)peek.href=lesson.href.replace('#'+id,'#'+id+'story')
   })
  }
  peek.addEventListener('click',()=>sheet.close())
 }
 let stopLast=null;
 for(const block of document.querySelectorAll('.routine')){
  const keys=[...block.querySelectorAll('.count')];
  const start=block.querySelector('.start-count');
  const number=block.querySelector('.cue span'),detail=block.querySelector('.cue b');
  const duration=60000/72;
  let active=0,running=false,timer=null,epoch;
  function draw(n){
   active=n;
   number.textContent=String(n+1).padStart(2,'0');
   detail.textContent=keys[n].dataset.instruction;
   keys.forEach((key,i)=>key.setAttribute('aria-pressed',String(i===n)));
  }
  function stop(complete=false){
   running=false;
   clearTimeout(timer);timer=null;
   start.textContent=complete?'もう一度再生':'8拍を再生';
   block.classList.remove('playing')
  }
  function tick(){
   const elapsed=performance.now()-epoch;
   const next=Math.max(0,Math.floor(elapsed/duration));
   if(next>=keys.length){stop(true);return}
   if(active!==next)draw(next);
   timer=setTimeout(tick,Math.max(10,(next+1)*duration-elapsed+2))
  }
  start.onclick=()=>{
   if(running){stop();return}
   stopLast?.();stopLast=()=>stop();
   draw(0);running=true;epoch=performance.now();
   block.classList.add('playing');start.textContent='停止';
   tick()
  };
  keys.forEach((key,i)=>{
   key.onclick=()=>{stop();draw(i)};
   key.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();
    const next=keys[(i+(e.key==='ArrowRight'?1:-1)+keys.length)%keys.length];
    next.focus({preventScroll:true});next.click()
   }
  });
  if('IntersectionObserver' in window){
   new IntersectionObserver(entries=>{
    if(running&&!entries[0].isIntersecting)stop()
   }).observe(block)
  }
 }
 addEventListener('pagehide',()=>stopLast?.());
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopLast?.()})
})();

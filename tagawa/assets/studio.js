(()=>{
 const frame=$('.frame');
 if(frame){
  const slider=frame.querySelector('input');
  let seq=0, label='図面';
  const draw=()=>{
   const n=+slider.value;
   frame.style.setProperty('--cut',n+'%');
   slider.setAttribute('aria-valuetext',label+' '+n+'%、工事後 '+(100-n)+'%');
  };
  function sweep(start,end,ms,delay){
    const id=++seq, epoch=performance.now()+delay;
    if(!motionOK){slider.value=end;draw();return}
    function tick(time){
      if(id!==seq)return;
      const t=Math.min(1,Math.max(0,(time-epoch)/ms));
      slider.value=Math.round(end+(start-end)*(1-t)**3);draw();
      if(t<1)requestAnimationFrame(tick);
    }tick(performance.now())
  }
  slider.onpointerdown=()=>seq++;
  slider.oninput=()=>{seq++;draw()};
  const buttons=all('[data-layer]');
  buttons.forEach(button=>button.onclick=()=>{
   const before=button.dataset.layer==='before';
   label=before?'工事前':'図面';
   buttons.forEach(b=>b.setAttribute('aria-pressed',button===b));
   frame.querySelector('.old').hidden=!before;
   frame.querySelector('.elevation').style.display=before?'none':'block';
   slider.setAttribute('aria-label',label+'と工事後を比較');
   sweep(100,before?55:42,730,240);
  });
  sweep(100,42,1130,530);
 }
 const customer={towel:['b','洗面台・床・収納','4日間','48万円'],tile:['a','洗面台と壁','3日間','32万円'],simple:['d','洗面台だけ','1日','16万円']};
 const pick=key=>{
  if(!Object.hasOwn(customer,key))return;
  all('[data-pick]').forEach(el=>el.setAttribute('aria-pressed',el.dataset.pick===key));
  all('[data-value]').forEach(el=>el.hidden=el.dataset.value!==key);
 };
 all('[data-pick]').forEach(el=>el.onclick=()=>pick(el.dataset.pick));
 pick(new URLSearchParams(location.search).get('case'));
 if(form){
  const show=()=>{
    const row=customer[$('#ref').value], target=$('#picked');
    target.hidden=!row;
    if(row)target.innerHTML='<img src="../assets/'+row[0]+'.webp" alt=""><span>'+row[1]+'<br>'+row[2]+' ／ '+row[3]+'（税込例）'+'</span>';
  };
  $('#ref').addEventListener('change',show);
  document.addEventListener('click',e=>{if(e.target.closest('[data-ref]'))show()});
  window.addEventListener('pageshow',show);
  show();
 }
})();
(()=>{
 const cover=$('.casehead .cut');
 if(!cover)return;
 const open=document.createElement('button');
 open.className='magnify';
 open.innerHTML='<svg viewBox="0 0 22 22" stroke="currentColor" stroke-width="1.7" fill="none" aria-hidden="true"><circle cx="9" cy="9" r="7"/><path d="M14 14l6.5 6.5M9 5v8M5 9h8"/></svg> 写真を拡大';
 cover.append(open);
 const photo=cover.querySelector('img');
 const old=$('.cut img[src*="before"]');
 const light=document.createElement('dialog');
 light.className='largeview';light.setAttribute('aria-label','施工写真');
 light.innerHTML='<button class="close" aria-label="写真を閉じる">×</button><img><div class="lightfoot"><span></span></div>';
 document.body.append(light);
 const label=light.querySelector('span'), image=light.querySelector('img'), toggle=document.createElement('button');
 if(old)light.querySelector('.lightfoot').append(toggle);
 function set(src){
   image.src=src.src;image.alt=src.alt;
   label.textContent=(src===old?'工事前':'完成')+'　／　架空の施工例・AI生成';
   toggle.textContent=src===old?'完成を見る':'工事前を見る';
 }
 set(photo);
 toggle.onclick=()=>set(image.src===photo.src?old:photo);
 open.onclick=()=>{set(photo);light.showModal()};
 light.querySelector('button').onclick=()=>light.close();
 light.onclick=e=>{if(e.target===light)light.close()};
})();

// Carry the visible example into the enquiry. Never replace an edited draft.
(()=>{
 const link=$('header a.contact');
 if(!link)return;
 const page=document.body.dataset.page;
 const sections=all('main section[data-chapter]');
 const examples=['towel','tile','simple'];
 let edited=false,queued=false,interested=false;
 function update(){
   queued=false;
   const edge=$('header').getBoundingClientRect().bottom;
   const line=edge+Math.max(0,innerHeight-edge)*.36;
   const current=sections.find(s=>{
     const box=s.getBoundingClientRect();
     return box.top<=line&&box.bottom>line;
   })?.dataset.chapter;
   let key=examples.includes(page)?page:'';
   if(examples.includes(current)||['sink','floor','shelf'].includes(current))key=current;
   if(current==='index'&&interested&&$('.frame'))key='towel';
   if(current==='budget'||(current==='cost'&&interested))key=$('[data-pick][aria-pressed=true]')?.dataset.pick||'';
   if(form){
     link.setAttribute('href',review.hidden?'#form':'#review');
     if(key&&!edited&&review.hidden) link.dataset.ref=key;
     else delete link.dataset.ref;
   }else{
     link.setAttribute('href','contact.html'+(key?'?ref='+key:'')+'#form');
   }
 }
 function schedule(){if(!queued){queued=true;requestAnimationFrame(update)}}
 form?.addEventListener('input',()=>{edited=true;update()});
 form?.addEventListener('change',()=>{edited=true;update()});
 if(review)new MutationObserver(update).observe(review,{attributes:true,attributeFilter:['hidden']});
 for(const event of ['load','pageshow','scroll','resize','hashchange'])window.addEventListener(event,schedule);
 const engage=()=>{interested=true;update()};
 all('[data-pick],[data-layer]').forEach(btn=>btn.addEventListener('click',engage));
 $('.frame input')?.addEventListener('input',engage);
 link.addEventListener('click',update);
 update();
})();

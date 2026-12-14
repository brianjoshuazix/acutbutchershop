// Evaluate regular opening hours in the shop's timezone, regardless of the visitor.
const shopClock=new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',weekday:'short',day:'numeric',hour:'numeric',minute:'numeric',hourCycle:'h23'});
export function regularShopStatus(now=new Date()){
  const parts=Object.fromEntries(shopClock.formatToParts(now).map(part=>[part.type,part.value]));
  const closedDay=parts.weekday==='Mon'||(parts.weekday==='Tue'&&Number(parts.day)<=7);
  const minutes=Number(parts.hour)*60+Number(parts.minute);
  return {shopOpen:!closedDay&&minutes>=600&&minutes<1020,lunchOpen:!closedDay&&minutes>=600&&minutes<960};
}

export function initShopInfo(){
  const update=()=>{
    const {shopOpen,lunchOpen}=regularShopStatus();
    const shop=document.querySelector('[data-shop-status]'),lunch=document.querySelector('[data-lunch-status]');
    shop.textContent=shopOpen?'Open now · until 5 pm':'Closed now · see regular hours';
    lunch.textContent=lunchOpen?'Serving lunch · until 4 pm':'Sandwich counter closed';
    shop.dataset.open=String(shopOpen);lunch.dataset.open=String(lunchOpen);
  };
  update();const timer=setInterval(update,60000);
  document.addEventListener('visibilitychange',update);
  const header=document.querySelector('.header');
  const headerSize=new ResizeObserver(()=>document.documentElement.style.setProperty('--header-height',`${header.offsetHeight}px`));headerSize.observe(header);
  const viewport=document.querySelector('.counter-window'),cards=[...viewport.querySelectorAll('.cut-card')];
  const previous=document.querySelector('[data-cut-prev]'),next=document.querySelector('[data-cut-next]'),position=document.querySelector('[data-cut-position]');
  const sync=()=>{
    const left=viewport.scrollLeft,maximum=viewport.scrollWidth-viewport.clientWidth;
    const step=cards.length>1?cards[1].offsetLeft-cards[0].offsetLeft:1;
    previous.disabled=left<2;next.disabled=left>=maximum-2;
    position.textContent=`${Math.min(cards.length,Math.max(1,Math.round(left/step)+1))} / ${cards.length}`;
  };
  const move=direction=>{
    const step=cards[1].offsetLeft-cards[0].offsetLeft;
    viewport.scrollBy({left:direction*step,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  };
  previous.addEventListener('click',()=>move(-1));next.addEventListener('click',()=>move(1));
  viewport.addEventListener('scroll',sync,{passive:true});
  viewport.addEventListener('keydown',event=>{if(event.target===viewport&&['ArrowLeft','ArrowRight'].includes(event.key)){event.preventDefault();move(event.key==='ArrowLeft'?-1:1);}});
  const cardsSize=new ResizeObserver(sync);cardsSize.observe(viewport);sync();
  window.addEventListener('pagehide',event=>{if(!event.persisted){clearInterval(timer);headerSize.disconnect();cardsSize.disconnect();document.removeEventListener('visibilitychange',update);}});
}

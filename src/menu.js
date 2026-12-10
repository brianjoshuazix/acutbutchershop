import {menuCategories,ORDER_URL,MENU_SOURCE} from './menu-data.js';

export function initMenu(){
  const dialog=document.querySelector('#order-dialog');
  const tabs=dialog.querySelector('.menu-tabs');
  const results=dialog.querySelector('#menu-results');
  const search=dialog.querySelector('#menu-search');
  const count=dialog.querySelector('#menu-count');
  let category='sandwiches';
  const money=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'});
  const render=()=>{
    results.replaceChildren();
    const query=search.value.trim().toLowerCase();
    const groups=query?menuCategories:menuCategories.filter(c=>c.id===category);
    let total=0;
    for(const group of groups){
      const items=group.items.filter(i=>(i.name+' '+(i.note||'')).toLowerCase().includes(query));
      if(!items.length)continue;
      const section=document.createElement('section');section.className='menu-group';
      const heading=document.createElement('h3');heading.textContent=group.label;section.append(heading);
      const list=document.createElement('ul');
      for(const item of items){
        const li=document.createElement('li');
        const text=document.createElement('div');
        const name=document.createElement('h4');name.textContent=item.name;text.append(name);
        if(item.note){const note=document.createElement('p');note.textContent=item.note;text.append(note);}
        const price=document.createElement('span');price.className='menu-price';price.textContent=money.format(item.price);
        li.append(text,price);list.append(li);
      }
      section.append(list);results.append(section);total+=items.length;
    }
    count.textContent=`${total} ${total===1?'item':'items'}${query?' across the menu':''}`;
    if(!total){const p=document.createElement('p');p.className='menu-empty';p.textContent='Nothing by that name. Try “beef”, “sandwich”, or “chips”.';results.append(p);}
    tabs.querySelectorAll('button').forEach(button=>{const selected=!query&&button.dataset.category===category;button.setAttribute('aria-pressed',String(selected));});
  };
  menuCategories.forEach(c=>{
    const button=document.createElement('button');button.type='button';button.dataset.category=c.id;button.textContent=c.label;
    button.addEventListener('click',()=>{category=c.id;search.value='';render();results.scrollTop=0;});tabs.append(button);
  });
  search.addEventListener('input',render);
  document.querySelectorAll('[data-order-link]').forEach(a=>a.href=ORDER_URL);
  dialog.querySelector('#menu-source-date').textContent=`Menu snapshot · ${MENU_SOURCE.checked}. Prices and availability may change. Check Toast for current stock and allergen details.`;
  let opener=null;
  const openMenu=event=>{
    opener=event?.currentTarget||document.activeElement;
    if(dialog.open)return;
    dialog.showModal();document.body.classList.add('modal-open');
  };
  document.querySelectorAll('[data-open-menu]').forEach(button=>button.addEventListener('click',openMenu));
  dialog.querySelector('.dialog-close').addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
  dialog.addEventListener('close',()=>{document.body.classList.remove('modal-open');const returnTo=opener?.getClientRects().length?opener:document.querySelector('.menu-toggle');returnTo?.focus({preventScroll:true});});
  render();
  return openMenu;
}

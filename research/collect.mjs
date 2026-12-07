import fs from 'node:fs/promises';
const pages=['','eddy-shin-bio','menu','gallery','contact-us'];
const all=[];
for(const page of pages){
 const html=await (await fetch('https://www.acabutchershop.com/'+page)).text();
 await fs.writeFile(new URL('./'+(page||'home')+'.html',import.meta.url),html);
 const imgs=[...html.matchAll(/<img\b[^>]*>/g)].map(m=>{const tag=m[0];return {src:tag.match(/\bsrc="([^"]+)"/)?.[1]?.replaceAll('&amp;','&'),alt:tag.match(/\balt="([^"]*)"/)?.[1]||''}}).filter(i=>i.src?.includes('wixstatic.com/media'));
 console.log(page||'home',JSON.stringify(imgs));
 all.push(...imgs.map(i=>({...i,page:page||'home'})));
}
const unique=[...new Map(all.map(i=>[i.src.split('/v1/')[0],i])).entries()];
const manifest=[];
await Promise.all(unique.map(async([src,data],index)=>{
 const name=(index===0?'logo':String(index).padStart(2,'0'))+'.'+(src.match(/\.(jpg|jpeg|png|gif|webp)/i)?.[1]||'jpg');
 const res=await fetch(src); if(!res.ok)throw Error(src);
 await fs.writeFile(new URL('../public/assets/'+name,import.meta.url),Buffer.from(await res.arrayBuffer()));
 manifest.push({...data,original:src,local:'/assets/'+name});
}));
manifest.sort((a,b)=>a.local.localeCompare(b.local));
await fs.writeFile(new URL('./assets.json',import.meta.url),JSON.stringify(manifest,null,2));
console.log('Downloaded',manifest.length,'original assets');

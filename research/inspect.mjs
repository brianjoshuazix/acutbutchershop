import fs from 'node:fs';
for(const p of ['home','gallery']){const h=fs.readFileSync('research/'+p+'.html','utf8'); console.log(p,[...h.matchAll(/.{0,100}(?:Porterhouse|LambChops|Ribeye|75cb71_).{0,200}/g)].slice(0,55).map(x=>x[0]).join('\n'));}
console.log('links',[...fs.readFileSync('research/home.html','utf8').matchAll(/href="([^"]+)"/g)].map(x=>x[1]).filter(x=>/toast|facebook|instagram/.test(x)));

import fs from 'node:fs/promises';
const manifest=JSON.parse(await fs.readFile('research/assets.json','utf8'));
const titles=['USDA prime skirt steak','Fresh cuts for special occasions','Freshly cut steaks','Memorial Day at the shop','Vineyard-raised lamb','From the butcher’s case','House-brined pork','Hand-cut porterhouse','Dry-aged prime rib chop','Lagunitas house-made sausages','USDA prime dry-aged ribeye steak','Low and slow','A Cut Above merchandise','Valentine’s Day favorites','Kurobuta pork shoulder','Aged prosciutto','Father’s Day favorites','From the counter','Pasture-raised cuts','Grass-fed rounds','The butcher’s display case','A look inside the shop','House-made pâté','Pork eye','Come a knock on our door','Lardons','LambChops.jpg','Ribeye, short rib, and New York steaks aging','Porterhouse','Lamb Rack','Porchetta','Steaks.jpg','Quail','Pork Loin','From the heart','Pork eye, another cut','Free-range veal chops','Ribeye_Roast.jpg','Sausages3.jpg','Porterhouse.jpg'];
const photos=manifest.filter(i=>i.page==='gallery'&&i.local.includes('gallery-')).sort((a,b)=>a.local.localeCompare(b.local));
photos.forEach((p,i)=>p.alt=titles[i]||'From the butcher’s block');
manifest.sort((a,b)=>a.local.localeCompare(b.local));
await fs.writeFile('research/assets.json',JSON.stringify(manifest,null,2));
await fs.writeFile('public/assets/manifest.json',JSON.stringify(manifest,null,2));
console.log('Labeled',photos.length,'gallery photographs');

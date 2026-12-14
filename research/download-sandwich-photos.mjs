import fs from 'node:fs/promises';
const photos=[
  ['sandwich-turkey.jpg','Turkey Sandwich','https://d1w7312wesee68.cloudfront.net/TES6MmWgtyR3VZGEzWtTZbf1JsvMh7ebf1efvLNPsEM/resize%3Afit%3A720%3A720/plain/s3%3A/toasttab/menu_service/restaurants/5ae8efe9-d8cb-4aaf-adb8-7628fcc2b2b0/MenuItem/39ebdfc7-3e54-47b1-9f68-c2483e3ef930.jpg'],
  ['sandwich-cubano.jpg','Cubano Sandwich','https://d1w7312wesee68.cloudfront.net/2846sieVmaeDSmrJ0gZFmLzQWuYSFyexGNTiL1rDBR4/resize%3Afit%3A720%3A720/plain/s3%3A/toasttab/menu_service/restaurants/5ae8efe9-d8cb-4aaf-adb8-7628fcc2b2b0/MenuItem/6fd3f97b-0f4e-4cca-aba5-9df20f3768ee.jpg'],
  ['sandwich-beef.jpg','Roast Beef Sandwich','https://d1w7312wesee68.cloudfront.net/7aWmpTlpSFjsCT7awDOkHyTxUOeJFK2bPmhOBU2rO6s/resize%3Afit%3A720%3A720/plain/s3%3A/toasttab/menu_service/restaurants/5ae8efe9-d8cb-4aaf-adb8-7628fcc2b2b0/MenuItem/46d8199b-7441-4e7c-854b-13b7d436c424.jpg'],
];
for(const [file,alt,url] of photos){
  const response=await fetch(url,{signal:AbortSignal.timeout(30000)});
  if(!response.ok||!response.headers.get('content-type')?.startsWith('image/'))throw new Error(`${file}: ${response.status}`);
  const data=Buffer.from(await response.arrayBuffer());await fs.writeFile(`public/assets/${file}`,data);console.log(`${file}: ${data.length} bytes`);
}
await fs.writeFile('public/assets/sandwich-sources.json',JSON.stringify({source:'https://order.toasttab.com/online/a-cut-above-butcher-shop-2453-santa-monica-blvd',checked:'2026-12-14',photos:photos.map(([file,alt,url])=>({local:`/assets/${file}`,alt,source:url}))},null,2));

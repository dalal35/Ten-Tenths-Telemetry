// Refresh product images from the actual built browser workspace, never a mock UI.
import {createServer} from 'node:http';
import {readFile,writeFile} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import {launchBrowser} from './browser.mjs';
const LAP_STEPS=20;
const root=resolve('dist-website');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml'};
const server=createServer(async(req,res)=>{try{const pathname=new URL(req.url,'http://localhost').pathname;const path=resolve(root,'.'+pathname);if(!path.startsWith(root+'/'))throw Error();res.setHeader('Content-Type',types[extname(path)]||'application/octet-stream');res.end(await readFile(path));}catch{res.writeHead(404).end();}});
let browser;
try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 browser=await launchBrowser();
 const origin=`http://127.0.0.1:${server.address().port}`;
 const open=async(path,options,css)=>{const page=await browser.newPage(options);await page.route('https://api.github.com/**',route=>route.abort());await page.goto(origin+path);await page.addStyleTag({content:css});await page.evaluate(()=>document.fonts.ready);return page;};
 // Encodes a screenshot in the browser, so no image library is needed.
 const save=async(page,name,options={},width)=>{
  const png=await page.screenshot({animations:'disabled',...options}),type=name.endsWith('.jpg')?'image/jpeg':'image/webp';
  const data=await page.evaluate(async({data,type,width})=>{const image=new Image();image.src=data;await image.decode();const canvas=document.createElement('canvas'),scale=width?width/image.width:1;canvas.width=Math.round(image.width*scale);canvas.height=Math.round(image.height*scale);const context=canvas.getContext('2d');context.imageSmoothingQuality='high';context.drawImage(image,0,0,canvas.width,canvas.height);return canvas.toDataURL(type,.84).split(',')[1];},{data:`data:image/png;base64,${png.toString('base64')}`,type,width});
  await writeFile(`website/assets/${name}`,Buffer.from(data,'base64'));
 };
 // The tiles on the page are 16:11.
 const tile=async(locator,left=0,top=0)=>{const box=await locator.boundingBox(),w=box.width-left*2;return {clip:{x:box.x+left,y:box.y+top,width:w,height:w*11/16}};};
 const settle=page=>page.waitForTimeout(700); // canvases resize after their container
 const workspace=async(name,options)=>{const page=await open('/demo/index.html',{colorScheme:'dark',...options},'.demo-disclosure{display:none!important}');await page.locator('.plot-row').first().waitFor();await page.getByRole('button',{name,exact:true}).click();await settle(page);return page;};

 let page=await workspace('Telemetry',{viewport:{width:1440,height:900},deviceScaleFactor:2});
 // Rest the shared cursor partway along the east straight.
 await page.getByRole('slider',{name:'Synchronized telemetry cursor'}).focus();
 for(let i=0;i<LAP_STEPS;i++)await page.keyboard.press('ArrowRight');
 await page.evaluate(()=>document.activeElement.blur());
 await settle(page);
 await save(page,'telemetry.webp');
 await page.close();

 page=await workspace('Advanced',{viewport:{width:1440,height:1000},deviceScaleFactor:2});
 await save(page,'grip.webp',await tile(page.locator('.analysis-surface').first(),20),960);
 await page.close();

 page=await workspace('Telemetry',{viewport:{width:1440,height:900},deviceScaleFactor:4});
 await page.locator('.segment-card',{hasText:'Turn 4'}).first().evaluate(card=>card.scrollIntoView({block:'start'}));
 await settle(page);
 await save(page,'sections.webp',await tile(page.locator('.segment-card',{hasText:'Turn 4'}).first(),-14,2),960);
 await page.close();

 page=await workspace('Video',{viewport:{width:900,height:1000},deviceScaleFactor:2});
 await save(page,'video.webp',await tile(page.locator('.demo-video-stage')),960);
 await page.close();

 // The hero as a still, for visitors without JavaScript and for link previews.
 page=await open('/index.html',{viewport:{width:1440,height:900},reducedMotion:'reduce'},'.site-header,.hero h1,.hero-foot{visibility:hidden}');
 await settle(page);
 await save(page,'hero.webp',{clip:{x:0,y:0,width:1440,height:900}});
 await page.close();
 page=await open('/index.html',{viewport:{width:1200,height:740},reducedMotion:'reduce'},'.nav-links,.header-download,.hero-foot{visibility:hidden}');
 await settle(page);
 await save(page,'social.jpg',{clip:{x:0,y:0,width:1200,height:630}});
 console.log('Captured the workspace previews and hero stills, all with generated demo data.');
}finally{await browser?.close();await new Promise(r=>server.close(r));}

// Refresh product images from the actual built browser workspace, never a mock UI.
import {createServer} from 'node:http';
import {readFile,writeFile} from 'node:fs/promises';
import {resolve,extname} from 'node:path';
import {launchBrowser} from './browser.mjs';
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
 const save=async(page,name,options={})=>{
  const png=await page.screenshot({animations:'disabled',...options}),type=name.endsWith('.jpg')?'image/jpeg':'image/webp';
  const data=await page.evaluate(async({data,type})=>{const image=new Image();image.src=data;await image.decode();const canvas=document.createElement('canvas');canvas.width=image.width;canvas.height=image.height;canvas.getContext('2d').drawImage(image,0,0);return canvas.toDataURL(type,.84).split(',')[1];},{data:`data:image/png;base64,${png.toString('base64')}`,type});
  await writeFile(`website/assets/${name}`,Buffer.from(data,'base64'));
 };
 const settle=page=>page.waitForTimeout(700); // canvases resize after their container

 // The app on plain black, so on the page it sits on the same ground as everything around it.
 // Only its backdrop is changed: the panels, plots and data are what the app draws.
 let page=await open('/demo/index.html',{viewport:{width:1440,height:900},deviceScaleFactor:2,colorScheme:'dark'},`
  .demo-disclosure{display:none!important}
  html,body,#root>div,.app,.app::before,.app::after{background:#000!important}
  .titlebar,.explorer-slot,.chart-workspace,.inspector,.segment-section,.track-map-frame,.plot-row,.plot-row+*,.workspace-graphs [class*=scrub],.workspace-graphs [class*=cursor-control]{background:#000!important;box-shadow:none!important}
 `);
 await page.locator('.plot-row').first().waitFor();
 // Rest the shared cursor on the east straight.
 await page.getByRole('slider',{name:'Synchronized telemetry cursor'}).focus();
 for(let i=0;i<20;i++)await page.keyboard.press('ArrowRight');
 await page.evaluate(()=>document.activeElement.blur());
 await settle(page);
 await save(page,'workspace.webp');
 await page.close();

 // The hero as a still, for visitors without JavaScript and for link previews.
 page=await open('/index.html',{viewport:{width:1440,height:900},reducedMotion:'reduce'},'.site-header,.hero-copy,.hero-foot{visibility:hidden}');
 await settle(page);
 await save(page,'hero.webp',{clip:{x:0,y:0,width:1440,height:900}});
 await page.close();
 page=await open('/index.html',{viewport:{width:1200,height:740},reducedMotion:'reduce'},'.nav-links,.header-download,.hero-copy .actions,.hero-foot{visibility:hidden}');
 await settle(page);
 await save(page,'social.jpg',{clip:{x:0,y:0,width:1200,height:630}});
 console.log('Captured the workspace picture and hero stills, all with generated demo data.');
}finally{await browser?.close();await new Promise(r=>server.close(r));}

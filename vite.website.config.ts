import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import {fileURLToPath} from 'node:url';
const fromRoot=(path:string)=>fileURLToPath(new URL(path,import.meta.url));
export default defineConfig({
 root:fromRoot('./website'),base:'./',publicDir:false,
 // The desktop serves public/ from /. Bundle those files for project-path hosting.
 resolve:{alias:[{find:/^\/(brand|fonts)\//,replacement:fromRoot('./public')+'/$1/'}]},
 plugins:[{
  name:'browser-demo-adapters',enforce:'pre',
  resolveId(source,importer){
   if(importer?.includes('/src/')){
    if(source==='./bridge'||source==='../bridge')return fromRoot('./website/demo/bridge.ts');
    if(source==='./Plots'&&importer.endsWith('/src/App.tsx'))return fromRoot('./website/demo/Plots.tsx');
    if(source==='./video/VideoWorkspace')return fromRoot('./website/demo/VideoWorkspace.tsx');
   }
   return null;
  }
 },react()],
 build:{outDir:fromRoot('./dist-website'),emptyOutDir:true,rollupOptions:{input:{home:fromRoot('./website/index.html'),demo:fromRoot('./website/demo/index.html')}}},
 server:{host:'127.0.0.1',port:4173,fs:{allow:[fromRoot('.')]}}
});

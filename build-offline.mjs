/** Make a portable single-page game with the local scripts, images and fonts. */
import {readFileSync,writeFileSync} from "node:fs";
import {resolve,dirname,extname} from "node:path";
import {fileURLToPath} from "node:url";
const root=dirname(fileURLToPath(import.meta.url)), dir=resolve(root,"dist");
const read=p=>readFileSync(resolve(dir,p),"utf8");
const encode=(type,bytes)=>'data:'+type+';base64,'+Buffer.from(bytes).toString('base64');
const types={'.svg':'image/svg+xml','.webp':'image/webp','.woff2':'font/woff2'};
const embed=path=>encode(types[extname(path)],readFileSync(resolve(dir,path)));
const map=new Map();
function bundle(path){
  if(map.has(path))return map.get(path);
  const code=read(path).replace(/(\bfrom\s*)['"](\.\.?\/[^'"]+\.js)['"]/g,(_match,pre,sub)=>{
    const target=resolve(dirname(resolve(dir,path)),sub);
    return pre+JSON.stringify(bundle(target));
  });
  const url=encode('text/javascript',code);
  map.set(path,url);
  return url;
}
let html=read('index.html').replace(/<link rel="preload"[^>]+>\s*/g,'')
 .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+read('style.css')+'</style>')
 .replace(/assets\/[\w-]+\.(?:webp|svg|woff2)/g,embed);
const main=read("app.js").replace(/(\bfrom\s*)['"](\.\/[^'"]+\.js)['"]/g,(_match,pre,sub)=>pre+JSON.stringify(bundle(resolve(dir,sub))));
html=html.replace('<script type="module" src="app.js"></script>',()=>'<script type="module">'+main+'</script>');
if(!html.includes(main)||html.includes('src="assets/'))throw Error("Check offline template");
writeFileSync(resolve(root,'Play.html'),html);
console.log("Play.html is ready.");

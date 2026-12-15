// Package the same production app as a local, self-contained HTML preview.
import { build } from "vite";
import fs from "node:fs";
import path from "node:path";

const files=new Set();
const images="public/photos";
const output=path.resolve(process.argv[2]||"outputs/AnYan.html");
const results=await build({
  configFile:"vite.github-pages.config.ts",
  base:"./",
  build:{
    write:false,copyPublicDir:false,assetsInlineLimit:1000000,
    rolldownOptions:{output:{codeSplitting:false}}
  },
  plugins:[{
    name:"offline-portfolio",
    enforce:"pre",
    transform(source,id){
      if(!id.includes("/app/")||!id.match(/\.tsx?$/))return;
      // Original images and gallery material links share the same local blob URL.
      let s=source.replace('"./photos/evidence/" + file','window.ayAsset("evidence/"+file)');
      for(const m of s.matchAll(/\bphoto\("([^"]+)"\)/g))files.add("evidence/"+m[1]);
      for(const m of s.matchAll(/src:'([^']+\.(?:jpg|jpeg|webp|png))'/g))files.add(m[1]);
      s=s.replace(/src=\{`\.\/photos\/\$\{([^}]+)\}`\}/g,"src={window.ayAsset($1)}");
      return s.replace(/(src=)?"\.\/photos\/([^"]+)"/g,(_,attr,file)=>{
        files.add(file);
        const expr='window.ayAsset('+JSON.stringify(file)+')';
        return attr?"src={"+expr+"}":expr;
      });
    }
  }]
});
const chunks=results.output.filter(item=>item.type==="chunk");
if(chunks.length!==1)throw Error("Expected one entrypoint");
const css=results.output.filter(it=>it.fileName.endsWith(".css")).map(it=>it.source).join("\n");
const assets={};
for(const file of files)assets[file]=fs.readFileSync(path.join(images,file)).toString("base64");
const icon=fs.readFileSync("public/favicon.svg").toString("base64");
let html=fs.readFileSync("github-pages/index.html","utf8")
  .replace(/<link rel="preload".+\/>/,"").replace("./favicon.svg","data:image/svg+xml;base64,"+icon)
  .replace("</head>",()=>"<style>"+css+"</style></head>");
const boot=`const files=${JSON.stringify(assets)},cache=new Map();
window.ayAsset=(name)=>{
  if(!cache.has(name)){
    const bytes=Uint8Array.from(atob(files[name]),c=>c.charCodeAt(0));
    const type="image/"+name.split(".").pop().replace("jpg","jpeg");
    cache.set(name,URL.createObjectURL(new Blob([bytes],{type})));
  }
  return cache.get(name);
};`;
const licenses=["react","react-dom","three"].map(pkg=>fs.readFileSync("node_modules/"+pkg+"/LICENSE","utf8")).join("\n");
html=html.replace(/<script type="module" src="\/main.tsx"><\/script>/,()=>'<script type="module">\n/*'+licenses+'*/\n'+boot+'\n{\n'+chunks[0].code.replace(/<\/script/gi,"<\\/script")+'\n}\n</script>');
fs.mkdirSync(path.dirname(output),{recursive:true});
fs.writeFileSync(output,html);
console.log("Embedded",files.size,"images in",output);

import {rmSync,mkdirSync,cpSync} from 'node:fs';
rmSync('dist',{recursive:true,force:true});mkdirSync('dist');
for(const name of ['index.html','style.css','main.js','particles.js','fox-sway.js','favicon.ico','assets','robots.txt','sitemap.xml'])cpSync(name,`dist/${name}`,{recursive:true});
console.log('Static website built in dist/');

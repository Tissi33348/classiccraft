'use strict';
// Render static build. Ship only public files, and download the exact published binary.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const {execFileSync} = require('node:child_process');
const base=__dirname, out=path.join(base,'dist');
const android=require('./android.cjs');
const source=path.join(base,'downloads','SHA256SUMS.txt');
const [sha,exe]=fs.readFileSync(source,'utf8').trim().split(/\s+/);
const version=/^ClassicCraft-(\d+\.\d+\.\d+)-Setup\.exe$/.exec(exe)?.[1];
if(!version||!/^[0-9a-f]{64}$/.test(sha))throw Error('Invalid release metadata');
const link='https://github.com/Tissi33348/classiccraft/releases/download/v'+version+'/'+exe;
fs.mkdirSync(path.join(out,'downloads'),{recursive:true});
android.stage(out);
const copy=(name)=>fs.cpSync(path.join(base,name),path.join(out,name),{recursive:true});
for(const name of ['index.html','guide.html','multiplayer.html','android.html','style.css','app.js','assets','robots.txt','sitemap.xml','downloads/SHA256SUMS.txt','downloads/ClassicCraft-'+version+'-guide.md','downloads/联机手册.md'])copy(name);
for(const name of fs.readdirSync(base))if(/^[a-f0-9]{32}\.txt$/.test(name))copy(name);
// Changes to critical assets must get fresh URLs even on a previously cached page.
const fingerprint=new Map();
for(const name of ['app.js','style.css','assets/dusk-sm.webp']){
  const blob=fs.readFileSync(path.join(base,name));
  const hash=crypto.createHash('sha256').update(blob).digest('hex').slice(0,12);
  const versioned=name.replace(/(\.[^.]+)$/,'.'+hash+'$1');
  fs.writeFileSync(path.join(out,versioned),blob);
  fingerprint.set(name,versioned);
}
const sitemap=fs.readFileSync(path.join(out,'sitemap.xml'),'utf8');
const pageDates=new Map(Array.from(sitemap.matchAll(/<loc>([^<]+)<\/loc>\s*<lastmod>(\d{4}-\d{2}-\d{2})<\/lastmod>/g),m=>[m[1],m[2]]));
for(const page of ['index.html','guide.html','multiplayer.html','android.html']){
  const file=path.join(out,page);
  let html=android.render(fs.readFileSync(file,'utf8'),page);
  for(const [name,versioned] of fingerprint)html=html.replaceAll(name,versioned);
  const url=html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  const when=pageDates.get(url);
  const name=html.match(/<title>([^<]+)<\/title>/)?.[1];
  const description=html.match(/<meta name="description" content="([^"]+)"/)?.[1];
  if(!when || !name || !description || url!=='https://classiccraft.onrender.com/'+(page==='index.html'?'':page)){
    throw Error('Check canonical, title, description and sitemap dates for '+page);
  }
  const tags=['<meta name="dateUpdate" content="'+when+'">'];
  if(page!=='index.html'){
    const info={
      '@context':'https://schema.org','@type':'WebPage','@id':url+'#page',
      name,url,description,dateModified:when,inLanguage:'zh-CN',
      isPartOf:{'@id':'https://classiccraft.onrender.com/#site'},
      about:{'@id':page==='android.html'?url+'#app':'https://classiccraft.onrender.com/#app'}
    };
    tags.push('<script type="application/ld+json">'+JSON.stringify(info).replaceAll('<','\\u003c')+'</script>');
    tags.push('<meta property="og:title" content="'+name+'">',
      '<meta property="og:description" content="'+description+'">',
      '<meta property="og:url" content="'+url+'">',
      '<meta property="og:type" content="article">',
      '<meta property="og:image" content="https://classiccraft.onrender.com/assets/share.jpg">');
  }
  html=html.replace('</head>',()=>tags.join('\n')+'\n</head>');
  fs.writeFileSync(file,html);
}
fs.copyFileSync(path.join(base,'assets','icon.ico'),path.join(out,'favicon.ico'));
const dest=path.join(out,'downloads',exe);
if(fs.existsSync(path.join(base,'downloads',exe)))copy('downloads/'+exe);
else execFileSync('curl',['-fsSL','--retry','3','--connect-timeout','15','--max-time','300','--output',dest,link],{stdio:'inherit'});
const bytes=fs.readFileSync(dest);
if(crypto.createHash('sha256').update(bytes).digest('hex')!==sha)throw Error('Installer checksum mismatch. Deployment stopped.');
const pageSource=fs.readFileSync(path.join(out,'index.html'),'utf8');
const product=JSON.parse(pageSource.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'].find(i=>i['@type']==='SoftwareApplication');
if(product.softwareVersion!==version||product.fileSize!==bytes.length+' bytes'||!product.downloadUrl.endsWith('/downloads/'+exe)||
   !pageSource.includes('id="hash">'+sha+'</code>')||!pageSource.includes('href="'+link+'"')||
   !pageSource.includes('href="downloads/'+exe+'"')||!fs.readFileSync(path.join(base,'app.js'),'utf8').includes('file.size!=='+bytes.length)){
  throw Error('Download links, version, size, or checksum no longer match the release. Check index.html and app.js.');
}
console.log(exe,bytes.length,'bytes, SHA-256 verified.');
for(const [slug,part] of Object.entries({android:'android.html','download':'#download',downloads:'#download',classiccraft:'',launcher:'',guide:'guide.html',help:'#help',updates:'#updates','classiccraft启动器':'','ClassicCraft启动器':'','classiccraft 启动器':'','ClassicCraft 启动器':'','classiccraft-启动器':'','classiccraft-launcher':'','下载':'#download'})){
  const folder=path.join(out,slug);
  fs.mkdirSync(folder,{recursive:true});
  fs.writeFileSync(path.join(folder,'index.html'),'<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="robots" content="noindex"><link rel="canonical" href="https://classiccraft.onrender.com/'+part.split('#')[0]+'"><meta http-equiv="refresh" content="0;url=../'+part+'"><title>ClassicCraft 启动器</title><a href="../'+part+'">前往 ClassicCraft 启动器网站</a></html>');
}

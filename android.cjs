'use strict';
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const {execFileSync} = require('node:child_process');
const linkRoot='https://github.com/Tissi33348/classiccraft/releases/download/';
const homepage='https://classiccraft.onrender.com/';
const meta=JSON.parse(fs.readFileSync(path.join(__dirname,'downloads/android.json'),'utf8'));
const {version,code,tag,published,distribution,apk,source,certificateSha256}=meta;
const stem='ClassicCraft-Android-'+version;
const full=linkRoot+tag+'/';
if(!/^\d+\.\d+\.\d+$/.test(version)||tag!=='android-v'+version||!Number.isInteger(code)||code<4000||
   !/^\d{4}-\d\d-\d\d$/.test(published)||meta.package!=='org.classiccraft.mobile'||
   apk.file!==stem+'.apk'||source.file!==stem+'-source.zip'||!['github','website'].includes(distribution)||
   !/^[a-f0-9]{64}$/.test(certificateSha256))throw Error('Invalid Android release metadata');
const sums=[apk,source].map(a=>{
 if(!/^[a-f0-9]{64}$/.test(a.sha256)||!Number.isSafeInteger(a.bytes)||a.bytes<10000000)throw Error('Invalid Android release asset');
 return a.sha256+'  '+a.file;
}).join('\n');
if(fs.readFileSync(path.join(__dirname,'downloads/Android-SHA256SUMS.txt'),'utf8').trim().replaceAll('\r\n','\n')!==sums)
 throw Error('Stale Android checksum file');
const androidDownload=distribution==='website'?'downloads/'+apk.file:full+apk.file;
const fallback=full+apk.file;
const absolute=new URL(androidDownload,homepage).href;
const substitutions={
 version,code:String(code),date:published,link:androidDownload,absolute,mirror:fallback,source:full+source.file,
 file:apk.file,bytes:String(apk.bytes),size:(apk.bytes/1048576).toFixed(1)+' MiB',
 hash:apk.sha256,sourceHash:source.sha256,certificate:certificateSha256.toUpperCase().match(/.{2}/g).join(':'),
 release:'https://github.com/Tissi33348/classiccraft/releases/tag/'+tag,
 alt:distribution==='website'?'<a href="'+fallback+'">GitHub 备用下载 ↗</a>':'<a href="https://github.com/Tissi33348/classiccraft/releases/tag/'+tag+'">查看发布记录 ↗</a>'
};
function render(html,page){
 html=html.replace(/\{\{android\.([a-zA-Z]+)\}\}/g,(_,k)=>{
   if(!Object.hasOwn(substitutions,k))throw Error('Unknown Android release field '+k);
   return substitutions[k];
 });
 if(['index.html','android.html'].includes(page)){
   if(!html.includes('href="'+androidDownload+'"')||!html.includes('download="'+apk.file+'"')||html.includes('尚未开放下载'))throw Error('Android button missing on '+page);
   if(page==='android.html'){
     if(!html.includes('href="'+full+source.file+'"')||!html.includes(apk.sha256))throw Error('Android source or digest is missing');
     const card={'@context':'https://schema.org','@type':'SoftwareApplication','@id':homepage+'android.html#app',
       name:'ClassicCraft 安卓版',operatingSystem:'Android 8.0+',applicationCategory:'GameApplication',
       softwareVersion:version,datePublished:published,url:homepage+'android.html',downloadUrl:absolute,
       fileSize:apk.bytes+' bytes',inLanguage:'zh-CN',license:'https://www.gnu.org/licenses/gpl-3.0.html',
       offers:{'@type':'Offer',price:'0',priceCurrency:'CNY'}};
     html=html.replace('</head>',()=>'<script type="application/ld+json">'+JSON.stringify(card)+'</script>\n</head>');
   }
 }
 return html;
}
function stage(out){
 for(const name of ['android.json','Android-SHA256SUMS.txt']){
   fs.copyFileSync(path.join(__dirname,'downloads',name),path.join(out,'downloads',name));
 }
 if(distribution==='website'){
   const local=path.join(__dirname,'downloads',apk.file), dest=path.join(out,'downloads',apk.file);
   if(fs.existsSync(local))fs.copyFileSync(local,dest);
   else execFileSync('curl',['-fsSL','--retry','3','--connect-timeout','20','--max-time','450','--output',dest,fallback],{stdio:'inherit'});
   const hash=crypto.createHash('sha256'), buf=Buffer.alloc(1024*1024), fd=fs.openSync(dest,'r');
   try{let n;while((n=fs.readSync(fd,buf,0,buf.length,null))>0)hash.update(buf.subarray(0,n));}finally{fs.closeSync(fd)}
   if(fs.statSync(dest).size!==apk.bytes || hash.digest('hex')!==apk.sha256)throw Error('Android installer checksum mismatch');
 }
 console.log(apk.file,apk.bytes,'bytes, release metadata verified.',distribution);
}
module.exports={render,stage};

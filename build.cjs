'use strict';
// Render static build. Ship only public files, and download the exact published binary.
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const {execFileSync} = require('node:child_process');
const base=__dirname, out=path.join(base,'dist');
const source=path.join(base,'downloads','SHA256SUMS.txt');
const [sha,exe]=fs.readFileSync(source,'utf8').trim().split(/\s+/);
const version=/^ClassicCraft-(\d+\.\d+\.\d+)-Setup\.exe$/.exec(exe)?.[1];
if(!version||!/^[0-9a-f]{64}$/.test(sha))throw Error('Invalid release metadata');
const link='https://github.com/Tissi33348/classiccraft/releases/download/v'+version+'/'+exe;
fs.mkdirSync(path.join(out,'downloads'),{recursive:true});
const copy=(name)=>fs.cpSync(path.join(base,name),path.join(out,name),{recursive:true});
for(const name of ['index.html','guide.html','multiplayer.html','style.css','app.js','assets','robots.txt','sitemap.xml','downloads/SHA256SUMS.txt','downloads/ClassicCraft-'+version+'-guide.md','downloads/联机手册.md'])copy(name);
for(const name of fs.readdirSync(base))if(/^[a-f0-9]{32}\.txt$/.test(name))copy(name);
const dest=path.join(out,'downloads',exe);
if(fs.existsSync(path.join(base,'downloads',exe)))copy('downloads/'+exe);
else execFileSync('curl',['-fsSL','--retry','3','--connect-timeout','15','--max-time','300','--output',dest,link],{stdio:'inherit'});
const bytes=fs.readFileSync(dest);
if(crypto.createHash('sha256').update(bytes).digest('hex')!==sha)throw Error('Installer checksum mismatch. Deployment stopped.');
console.log(exe,bytes.length,'bytes, SHA-256 verified.');
for(const [slug,part] of Object.entries({'download':'#download',downloads:'#download',classiccraft:'',launcher:'',guide:'guide.html',help:'#help',updates:'#updates','classiccraft启动器':'','ClassicCraft启动器':'','下载':'#download'})){
  const folder=path.join(out,slug);
  fs.mkdirSync(folder,{recursive:true});
  fs.writeFileSync(path.join(folder,'index.html'),'<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="robots" content="noindex"><link rel="canonical" href="https://classiccraft.onrender.com/'+part.split('#')[0]+'"><meta http-equiv="refresh" content="0;url=../'+part+'"><title>ClassicCraft 启动器</title><a href="../'+part+'">前往 ClassicCraft 启动器网站</a></html>');
}

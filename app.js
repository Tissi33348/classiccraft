'use strict';
(() => {
  const $ = (s, root=document) => root.querySelector(s);
  const $$ = (s, root=document) => [...root.querySelectorAll(s)];
  const icon = (button, id) => $('use',button).setAttribute('href','#i-'+id);
  const feedback = $('#feedback');
  let feedbackTimer;
  function inform(text) {
    feedback.textContent=text;
    feedback.hidden=false;
    clearTimeout(feedbackTimer);
    feedbackTimer=setTimeout(()=>{feedback.hidden=true;},3800);
  }
  const nav=$('#navigation'), toggle=$('.menu-toggle');
  function menu(on) {
    nav.classList.toggle('open',on);
    toggle.setAttribute('aria-expanded',String(on));
    toggle.setAttribute('aria-label',on?'关闭导航':'打开导航');
    icon(toggle,on?'close':'menu');
  }
  toggle.onclick = () => menu(!nav.classList.contains('open'));
  nav.addEventListener('click',()=>menu(false));
  document.addEventListener('click',e=>{if(nav.classList.contains('open')&&!e.target.closest('#header'))menu(false);});
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && nav.classList.contains('open')){menu(false);toggle.focus();}
  });
  matchMedia('(max-width:700px)').addEventListener('change',()=>menu(false));
  const lights = $('#fireflies');
  for(let n=0;n<28;n++) {
    const mote=document.createElement('i');
    mote.style.cssText='left:'+(33+((n*157)%660)/10)+'%;top:'+(34+((n*109)%604)/10)+'%;--sz:'+(2+n%3)+'px;--dx:'+(-12+n%10*3)+'px;--duration:'+(3.3+n%9*.6)+'s;--delay:-'+(n*.79)+'s';
    lights.append(mote);
  }
  const day=$('#daytime'),land=$('#daylight'),hero=$('.hero');
  day.onclick=async()=>{
    const on=!hero.classList.contains('is-day');
    if(on && !land.classList.contains('ready')) {
      day.disabled=true;
      try {
        $$('[data-srcset]',land).forEach(el=>el.srcset=el.dataset.srcset);
        const img=$('img',land); img.src=img.dataset.src;
        await img.decode();
        land.classList.add('ready');
      } catch {inform('白天场景暂时无法加载，请稍后重试。');return;}
      finally {day.disabled=false;}
    }
    hero.classList.toggle('is-day',on);
    day.setAttribute('aria-pressed',String(on));
    day.title=on?'切换到黄昏':'切换到白天';day.setAttribute('aria-label',day.title);
    icon(day,on?'moon':'sun');
  };
  const audio=$('#soundtrack'), music=$('#music'), film=$('#film'), video=$('#video');
  audio.volume=.43;
  function audioState(){
    const playing=!audio.paused;
    music.setAttribute('aria-pressed',String(playing));
    music.title=playing?'暂停配乐《溪畔》':'播放配乐《溪畔》';music.setAttribute('aria-label',music.title);
    $('.music-track').hidden=!playing;
    icon(music,playing?'sound':'mute');
  }
  audio.onplay=audio.onpause=audioState;
  music.onclick=()=>audio.paused?audio.play().catch(error=>{
    if(error.name!=='AbortError')inform('配乐暂时无法播放，请重试。');
  }):audio.pause();
  let resumeAudio=false;
  $('#watch').onclick=e=>{
    if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||!film.showModal)return;
    e.preventDefault();resumeAudio=!audio.paused;audio.pause();
    film.showModal();video.play().catch(()=>{});
  };
  film.onclose=()=>{video.pause();if(resumeAudio)audio.play().catch(()=>{});resumeAudio=false;};
  for(const d of $$('dialog')){
    $('[data-close]',d).onclick=()=>d.close();
    d.addEventListener('click',e=>{
      if(e.target!==d)return;
      const box=d.getBoundingClientRect();
      if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)d.close();
    });
  }
  const gallery=$('#gallery'),shot=$('#screen'), zoom=$('#zoom'), buttons=$$('.feat');
  const mobileNote=document.createElement('p');mobileNote.className='mobile-caption';
  $('.feature-list').append(mobileNote);
  let index=0;
  function select(i) {
    index=(i+buttons.length)%buttons.length;
    const b=buttons[index];
    buttons.forEach((el,k)=>{el.classList.toggle('selected',k===index);el.setAttribute('aria-pressed',String(k===index));});
    const label=b.dataset.caption, file='assets/screens/'+b.dataset.image+'.webp';
    if(shot.getAttribute('src')!==file)shot.src=file;
    shot.alt='ClassicCraft '+label;
    $('#caption').textContent=label+' · 示例数据';
    mobileNote.textContent=$('span > span',b).textContent;
    $('#enlarge').setAttribute('aria-label','放大查看'+label);
    $('#shot-title').textContent=label;
    $('#slide-no').textContent=$('#zoom-no').textContent=String(index+1).padStart(2,'0')+' / '+String(buttons.length).padStart(2,'0');
    if(gallery.open){zoom.src=file;zoom.alt=shot.alt;}
  }
  buttons.forEach((el,k)=>{el.onclick=()=>select(k);});
  $$('[data-shift]').forEach(b=>b.onclick=()=>select(index+Number(b.dataset.shift)));
  $('.feature-list').addEventListener('keydown',e=>{
    if(!['ArrowDown','ArrowUp','ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
    e.preventDefault();
    const at=buttons.indexOf(e.target);
    const next=e.key==='Home'?0:e.key==='End'?buttons.length-1:at+(['ArrowDown','ArrowRight'].includes(e.key)?1:-1);
    select(next);buttons[index].focus();
  });
  $('#enlarge').onclick=()=>{zoom.src=shot.src;zoom.alt=shot.alt;gallery.showModal();};
  gallery.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();select(index+(e.key==='ArrowRight'?1:-1));}});
  select(0);
  const expected=$('#hash').textContent.trim().toLowerCase(),fileInput=$('#file'),verifyResult=$('#verify-result');
  const copyLink=$('#copy-link');
  copyLink.hidden=false;
  copyLink.onclick=async()=>{
    const address=$('link[rel="canonical"]').href;
    try {await navigator.clipboard.writeText(address);inform('已复制 ClassicCraft 官网链接。');}
    catch {
      const fallback=$('#copy-fallback');
      fallback.hidden=false;
      const range=document.createRange();
      range.selectNodeContents(fallback);
      const sel=getSelection();sel.removeAllRanges();sel.addRange(range);
      inform('已选中官网地址，请使用系统复制操作。');
    }
  };
  function result(value,state='') {verifyResult.dataset.state=state;verifyResult.textContent=value;}
  $('#copy').onclick=async()=>{
    try {await navigator.clipboard.writeText(expected);inform('已复制 SHA-256 校验值。');}
    catch { const range=document.createRange();range.selectNodeContents($('#hash'));const sel=getSelection();sel.removeAllRanges();sel.addRange(range);inform('已选中校验值，请使用系统复制操作。'); }
  };
  if(!window.crypto?.subtle){$('#choose').hidden=true;result('当前浏览器不支持本地校验。请下载校验文件，在 PowerShell 中使用 Get-FileHash 核对。');}
  fileInput.onchange=async()=>{
    const file=fileInput.files[0];if(!file)return;
    fileInput.disabled=true;
    try {
      if(file.size!==125562045){result('大小不符。请确认你选择的是完整的 0.3.15 安装包。','bad');return;}
      result('正在本机计算 SHA-256，请稍候…');
      const digest=await crypto.subtle.digest('SHA-256',await file.arrayBuffer());
      const value=Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('');
      if(value===expected)result('校验通过。文件内容与发布的 ClassicCraft 0.3.15 安装包一致。','good');
      else result('校验未通过。文件和发布版本不一致，请重新下载。','bad');
    } catch { result('无法读取这个文件。请重试，或使用 PowerShell 校验。','bad'); }
    finally {fileInput.value='';fileInput.disabled=false;}
  };
  if(location.hash==='#verify')$('#verify').open=true;
})();

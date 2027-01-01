(()=>{
  const root=document.querySelector('.nav-radio');
  const power=root.querySelector('.radio-power'),settings=root.querySelector('.radio-settings');
  const volume=document.getElementById('radio-volume'),output=document.getElementById('radio-volume-value');
  const select=document.getElementById('radio-station'),feedback=root.querySelector('.radio-feedback');
  const stationName=root.querySelector('.radio-station-name'),stationLink=settings.querySelector('a');
  const stations={
    'heavy-metal':{name:'Heavy Metal',page:'heavy-metal'},
    'rock-antenne-hard-rock':{name:'Hard Rock',page:'hard-rock'},
    'classic-perlen':{name:'Classic Rock',page:'classic-rock'}
  };
  let audio=document.getElementById('nav-radio-audio'),wanted=false,generation=0,retries=0,target=.35;
  let retryTimer,watchdog,stableTimer,fadeTimer;
  function message(text){feedback.textContent=text;feedback.hidden=!text;}
  function state(value){
    root.dataset.state=value;root.dataset.active=String(wanted);
    power.setAttribute('aria-pressed',String(wanted));
    const label=wanted?'Остановить радио':'Включить '+stations[select.value].name;
    power.setAttribute('aria-label',label);power.title=label;
  }
  function cancelTimers(){clearTimeout(retryTimer);retryTimer=null;clearTimeout(watchdog);clearTimeout(stableTimer);clearInterval(fadeTimer);}
  function release(){audio.pause();audio.removeAttribute('src');audio.load();}
  function ramp(to,done){
    clearInterval(fadeTimer);
    const current=audio,from=current.volume,start=Date.now();
    fadeTimer=setInterval(()=>{
      const t=Math.min(1,(Date.now()-start)/700);
      try{current.volume=from+(to-from)*t;}catch{}
      if(t===1){clearInterval(fadeTimer);if(done)done();}
    },25);
  }
  function stop(text='',smooth=true){
    wanted=false;generation++;cancelTimers();message(text);
    if(smooth&&!audio.paused){state('stopping');ramp(0,()=>{release();state('stopped');});}
    else{release();state('stopped');}
  }
  function retry(){
    if(!wanted||retryTimer)return;
    generation++;cancelTimers();release();
    if(retries>=3){stop('Нет связи со станцией. Нажми ▶, чтобы повторить.',false);return;}
    const delay=[2000,4000,8000][retries++];
    state('retrying');message('Восстанавливаем связь · '+retries+'/3');
    retryTimer=setTimeout(()=>{retryTimer=null;if(wanted)connect();},delay);
  }
  function connect(){
    if(!wanted)return;
    const token=++generation;cancelTimers();release();
    const next=document.createElement('audio');next.id='nav-radio-audio';next.preload='none';
    audio.replaceWith(next);audio=next;audio.volume=0;audio.muted=target===0;
    const valid=()=>wanted&&token===generation;
    function watch(){clearTimeout(watchdog);watchdog=setTimeout(()=>{if(valid())retry();},15000);}
    audio.addEventListener('playing',()=>{
      if(!valid())return;
      clearTimeout(watchdog);clearTimeout(stableTimer);state('playing');message('');ramp(target);
      stableTimer=setTimeout(()=>{if(valid())retries=0;},20000);
    });
    audio.addEventListener('waiting',()=>{if(valid()){clearTimeout(stableTimer);state('loading');message('Буферизация…');watch();}});
    for(const event of ['error','ended'])audio.addEventListener(event,()=>{if(valid())retry();});
    audio.addEventListener('pause',()=>{if(valid())stop('',false);});
    state('loading');message('Подключаем '+stations[select.value].name+'…');
    audio.src='https://stream.rockantenne.de/'+select.value+'/stream/mp3';watch();
    audio.play().catch(error=>{
      if(!valid())return;
      if(error.name==='NotAllowedError')stop('Нажми ▶ для запуска радио.',false);else retry();
    });
  }
  function setVolume(value){
    const v=Math.max(0,Math.min(100,value));target=v/100;
    volume.value=String(v);output.value=v+'%';audio.muted=v===0;
    if(root.dataset.state==='playing')ramp(target);
  }
  function updateStation(){
    stationName.textContent='ROCK ANTENNE · '+stations[select.value].name;
    root.querySelector('.radio-now').textContent=stations[select.value].name;
    stationLink.href='https://www.rockantenne.de/rockhoeren/streams/'+stations[select.value].page;
  }
  try{
    const saved=localStorage.getItem('ezik.radio.volume');
    if(saved!==null&&Number.isFinite(Number(saved)))target=Math.max(0,Math.min(100,Number(saved)))/100;
    const station=localStorage.getItem('ezik.radio.station');if(Object.hasOwn(stations,station))select.value=station;
  }catch{}
  setVolume(target*100);updateStation();
  volume.addEventListener('input',()=>{setVolume(Number(volume.value));try{localStorage.setItem('ezik.radio.volume',volume.value);}catch{}});
  select.addEventListener('change',()=>{
    if(!Object.hasOwn(stations,select.value))select.value='heavy-metal';
    updateStation();try{localStorage.setItem('ezik.radio.station',select.value);}catch{}
    if(wanted){retries=0;generation++;cancelTimers();ramp(0,connect);}else state('stopped');
  });
  power.addEventListener('click',()=>{if(wanted)stop();else{wanted=true;retries=0;connect();}});
  window.addEventListener('offline',()=>{if(wanted)retry();});
  window.addEventListener('pagehide',()=>stop('',false));
  document.addEventListener('click',event=>{if(!settings.contains(event.target))settings.open=false;});
  document.addEventListener('keydown',event=>{if(event.key==='Escape'&&settings.open){settings.open=false;settings.querySelector('summary').focus();}});
  state('stopped');root.hidden=false;
})();

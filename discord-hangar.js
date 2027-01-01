(()=>{
  const online=document.querySelector('.hangar-online'),channels=document.querySelector('.hangar-channels');
  const status=document.querySelector('.hangar-status');
  const guild='1184241362514747513';
  let busy=false,lastAttempt=0,hasData=false,visible=false;
  function render(data){
    if(data.id!==guild||!Number.isInteger(data.presence_count)||data.presence_count<0||!Array.isArray(data.channels))throw new Error('Invalid response');
    const list=data.channels.filter(c=>/^\d+$/.test(c.id)&&typeof c.name==='string').sort((a,b)=>(a.position||0)-(b.position||0));
    const fragment=document.createDocumentFragment();
    const groups=new Map();
    list.forEach(channel=>{
      const label=/взвод/i.test(channel.name)?'Взводы':/вылаз/i.test(channel.name)?'Вылазки':/afk|морфе/i.test(channel.name)?'AFK':'Другие';
      if(!groups.has(label))groups.set(label,[]);
      groups.get(label).push(channel);
    });
    groups.forEach((items,label)=>{
      const group=document.createElement('li'),title=document.createElement('span'),links=document.createElement('ul');
      group.className='channel-group';title.className='channel-group-label';title.textContent=label;
      links.setAttribute('aria-label',label);
      items.forEach(channel=>{
      const item=document.createElement('li'),link=document.createElement('a');link.textContent=channel.name;
      link.href=`https://discord.com/channels/${guild}/${channel.id}`;link.target='_blank';link.rel='noopener noreferrer';item.append(link);links.append(item);
    });
      group.append(title,links);fragment.append(group);
    });
    channels.replaceChildren(fragment);
    document.querySelector(".radio-body").classList.toggle("radio-dense",list.length>8);
    online.textContent=`Онлайн: ${data.presence_count}`;online.dataset.state='ready';
    if(list.length)status.replaceChildren();else fallback();hasData=true;
  }
  function fallback(){
    const link=document.createElement('a');link.href='https://discord.gg/uJzgZFFNmC';link.target='_blank';link.rel='noopener noreferrer';link.textContent='Открыть каналы в Discord';
    status.replaceChildren(link);
  }
  async function refresh(){
    if(busy||!visible||document.hidden||Date.now()-lastAttempt<300000)return;
    busy=true;lastAttempt=Date.now();const controller=new AbortController();const timeout=setTimeout(()=>controller.abort(),12000);
    try{
      const response=await fetch(`https://discord.com/api/guilds/${guild}/widget.json`,{signal:controller.signal,credentials:'omit'});
      if(!response.ok)throw new Error('Unavailable');render(await response.json());
    }catch{
      online.dataset.state='unavailable';
      if(hasData){online.textContent='Данные не обновлены';status.textContent='Показаны последние полученные данные.';}
      else{online.textContent='Онлайн недоступен';fallback();}
    }finally{clearTimeout(timeout);busy=false;}
  }
  // Fetch near the panel, then refresh only while it is visible.
  if('IntersectionObserver' in window){
    new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh();},{rootMargin:'240px'}).observe(document.querySelector('.comms-dock'));
  }else{visible=true;refresh();}
  setInterval(refresh,300000);document.addEventListener('visibilitychange',refresh);
})();

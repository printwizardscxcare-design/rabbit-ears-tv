/* TV-only presentation. The hosted player owns scheduling, compatibility, captions and recovery. */
(() => {
 'use strict';
 if(window.top!==window||location.protocol!=='https:'||!['rabbit-ears.stream','www.rabbit-ears.stream'].includes(location.hostname)||window.RabbitTV)return;
 let attempts=0;
 function start(){
  if(!window.REUI||typeof channels!=='function'||typeof captionUI==='undefined')return false;
  const $=id=>document.getElementById(id),body=document.body;
  body.classList.add('rabbit-tv-app');
  $('welcome').hidden=true;store.set('re_welcomed',true);
  const cachedFavorites=store.get('re_tv_favorites',[]);
  let favorites=(Array.isArray(cachedFavorites)?cachedFavorites:[]).filter(Number.isInteger),layerMode='',lastChannel=store.get('re_tv_channel',null),idle,numberTimer,digits='',suspended=false;
  const layer=document.createElement('section');layer.id='re-tv-layer';layer.hidden=true;layer.setAttribute('role','dialog');layer.setAttribute('aria-label','TV menu');body.append(layer);
  const transport=document.createElement('section');transport.id='re-tv-controls';transport.hidden=true;transport.setAttribute('aria-label','Playback controls');body.append(transport);
  const banner=document.createElement('p');banner.id='re-tv-banner';banner.hidden=true;banner.setAttribute('role','status');body.append(banner);
  // Reuse the website's actual VCR material and geometry rules, scoped to our remote bank.
  const hardwareStyle=document.createElement('style');hardwareStyle.id='re-tv-hardware-style';
  const ids=['down','up','surf','back','pause','fwd','mute','cc','full','popoutTv'];
  const scoped=[];for(const sheet of document.styleSheets){try{for(const rule of sheet.cssRules){let text=rule.cssText;if(!text.includes('#tvView .tv-transport'))continue;text=text.replaceAll('#tvView .tv-transport','#re-tv-controls .re-tv-hardware');for(const id of ids)text=text.replace(new RegExp('#'+id+'(?![a-zA-Z0-9_-])','g'),'[data-tv-source="'+id+'"]');scoped.push(text);}}catch{}}
  hardwareStyle.textContent=scoped.join('\n');document.head.append(hardwareStyle);
  function hardware(button,label,source,svgSource){button.dataset.tvSource=source;let icon=$(svgSource||source)?.querySelector('svg')?.cloneNode(true);if(source==='favorite'){icon=document.createElementNS('http://www.w3.org/2000/svg','svg');icon.setAttribute('viewBox','0 0 24 24');icon.setAttribute('fill','none');icon.setAttribute('stroke','currentColor');icon.setAttribute('stroke-width','1.7');const path=document.createElementNS('http://www.w3.org/2000/svg','path');path.setAttribute('d','M12 3l2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3 6.4 20.2l1.1-6.2L3 9.6l6.2-.9z');icon.append(path);}button.replaceChildren();if(icon)button.append(icon);button.append(make('span',label,'re-tv-label'));button.setAttribute('aria-label',label);return button;}
  const names=[['retro','Retro Cabinet'],['theatre','Movie Theatre'],['stadium','Stadium Seat'],['modern','Silver Screen'],['cozy','Cozy Den'],['metal','Midnight Metal'],['ivory','Ivory Console'],['pixel','Pixel Deck'],['gutter','Gutter Signal']];
  const langs=[['en','English'],['es','Español'],['fr','Français'],['pt','Português'],['zh','中文'],['hi','हिन्दी'],['ar','العربية'],['bn','বাংলা'],['id','Indonesia'],['ur','اردو']];
  const make=(tag,text,cls)=>Object.assign(document.createElement(tag),{textContent:text||'',className:cls||''});
  function button(text,fn,cls='btn'){const b=make('button',text,cls);b.type='button';b.onclick=fn;return b;}
  function notify(text){banner.textContent=text;banner.hidden=false;clearTimeout(banner.timer);banner.timer=setTimeout(()=>banner.hidden=true,2200);}
  const activeChannel=()=>channels()[cur];
  function focusFirst(node){node.querySelector('button:not(:disabled),input,select')?.focus({preventScroll:true});}
  function hideControls(){transport.hidden=true;body.classList.remove('tv-controls-visible');if(transport.contains(document.activeElement))document.activeElement.blur();}
  function panel(title){clearTimeout(idle);hideControls();layer.hidden=false;layer.replaceChildren();const head=make('header');head.append(make('h1',title),button('Back',()=>{if(layerMode==='guide'||layerMode==='favorites'){if(lastChannel===null)tuneChannel(cur);else closePanel();}else back();}));layer.append(head);return layer;}
  function closePanel(){layer.hidden=true;layerMode='';showControls();}
  function fullscreen(){const enabled=!body.classList.contains('tv-picture-full');body.classList.toggle('tv-picture-full',enabled);store.set('re_tv_fullscreen',enabled);showControls();}
  function tuneChannel(index){
   const list=channels();if(!list.length)return;
   const safe=((index%list.length)+list.length)%list.length;
   layer.hidden=true;layerMode='';captionUI.closeMenu(false);
   window.REUI.openChannel(safe);lastChannel=list[safe].no;store.set('re_tv_channel',lastChannel);
   $('power')?.click();setMuted(false);showControls();
  }
  function guide(onlyFavorites=false){
   layerMode=onlyFavorites?'favorites':'guide';panel(onlyFavorites?'Favorite channels':'Channel guide');
   const nav=make('nav','', 're-tv-menu');nav.append(button('All channels',()=>guide()),button('Favorites',()=>guide(true)),button('Themes',themes),button('Captions',captions),button('Help',help),button('Support',support),button('Exit app',()=>{location.href='rabbitearstv://exit';}));layer.append(nav);
   const grid=make('div','','re-tv-grid');layer.append(grid);
   for(const [index,ch]of channels().entries()){
    if(onlyFavorites&&!favorites.includes(ch.no))continue;
    const b=button('',()=>tuneChannel(index),'re-tv-channel');b.dataset.channel=String(ch.no);b.setAttribute('aria-pressed',String(ch.no===lastChannel));
    b.append(make('strong',`${favorites.includes(ch.no)?'★ ':''}${String(ch.no).padStart(2,'0')} · ${ch.name}`));
    const row=typeof rows!=='undefined'?rows.find(r=>r.ch.no===ch.no):null;
    const airing=row?.el.querySelector('.blk.live b,.blk b,.block b,.slot b,.program b');
    const logo=row?.el.querySelector('img.channel-logo');if(logo)b.prepend(logo.cloneNode(true));
    const subtitle=make('span',airing?.textContent||ch.desc||'Watch the shared live broadcast');b.append(subtitle);b.addEventListener('focus',()=>{if(typeof catalog!=='undefined'&&catalog&&typeof lineup==='function')lineup(ch,Date.now()/1000,1).then(ps=>{if(b.isConnected&&ps[0])subtitle.textContent='Now: '+ps[0].m.title;}).catch(()=>{});});
    grid.append(b);
   }
   if(!grid.children.length)grid.append(make('p','No favorites yet. Watch a channel, press OK, then choose Add favorite.'));
   const saved=grid.querySelector(`[data-channel="${lastChannel}"]`);(saved||grid.querySelector('button')||nav.querySelector('button')).focus({preventScroll:true});
   saved?.scrollIntoView({block:'nearest'});
  }
  function apply(values){for(const [key,value]of Object.entries(values))store.set(key,value);window.REUI.applyPreferences(values);}
  function themes(){layerMode='themes';panel('Choose a theme');const grid=make('div','','re-tv-grid re-tv-themes');for(const [skin,name]of names){const b=button(name,()=>{apply({re_skin:skin});themes();const chosen=layer.querySelector(`[data-skin-choice="${skin}"]`);chosen?.focus();});b.dataset.skinChoice=skin;b.setAttribute('aria-pressed',String(body.dataset.skin===skin));grid.append(b);}layer.append(grid);focusFirst(grid);}
  function captions(){
   layerMode='captions';panel('Captions');layer.append(make('p',$('cc').title||'Captions follow the current show.'));
   const colors=make('div','','re-tv-menu');for(const [value,label]of [['none','Off'],['white','White captions'],['yellow','Yellow captions']]){const b=button(label,()=>{apply({re_caption_style:value,re_captions:value!=='none'});captions();});b.setAttribute('aria-pressed',String(store.get('re_caption_style','none')===value));colors.append(b);}layer.append(colors);
   layer.append(button(store.get('re_caption_backing',false)?'Black backing: On':'Black backing: Off',()=>{apply({re_caption_backing:!store.get('re_caption_backing',false)});captions();}));
   layer.append(make('h2','Subtitle language'));const grid=make('div','','re-tv-grid');for(const [code,label]of langs){const b=button(label,()=>{apply({re_language_mode:'manual',re_caption_language:code});captions();});b.setAttribute('aria-pressed',String(store.get('re_caption_language','en')===code));grid.append(b);}layer.append(grid,make('p','Embedded captions are part of the picture. Translated tracks appear when available; the original track is retained while a translation is pending.'));focusFirst(colors);
  }
  function support(){
   layerMode='support';panel('Support Rabbit Ears');
   layer.append(make('p','Open a large QR code, then scan it with your phone.'));
   const choices=make('div','','re-tv-menu');choices.append(button('Buy the team a beer',()=>donation('team')),button('Donate to the Internet Archive',()=>donation('archive')));layer.append(choices);focusFirst(choices);
  }
  function donation(target){
   const team=target==='team',policy=target==='privacy',url=policy?'https://rabbit-ears.stream/privacy/#tv-apps':team?'https://ko-fi.com/rabbitears':'https://archive.org/donate';
   layerMode=policy?'privacy-code':'donation';panel(policy?'Full privacy policy':team?'Buy the team a beer':'Support the Internet Archive');
   const content=make('div','','re-tv-donation');const code=window.RabbitTVBuild?.donationQR?.[policy?'privacy':team?'team':'archive'];
   if(code){const image=document.createElement('img');image.src=code;image.alt='Scan to open '+url;content.append(image);}
   const words=make('div');words.append(make('h2','Scan with your phone'),make('p',policy?'Read our complete privacy policy on your phone.':team?'Support the Rabbit Ears team on Ko-fi.':'Help the Internet Archive preserve and share its collections.'),make('p',url,'re-tv-donation-url'),make('p',policy?'Press Back to return to privacy information.':'Complete your donation on your phone. Press Back to return to the TV.'));content.append(words);layer.append(content);focusFirst(layer);
  }
  function privacy(){
   layerMode='privacy';panel('Privacy');
   layer.append(make('p','Favorites, theme, captions and the last channel are stored on this TV. Clear app data or uninstall to remove them.'),make('p','The hosted player sends anonymous presence, visit, usage and error information described in our policy. Streaming and hosting providers receive network requests. This TV version has no Discord sign-in and asks for no camera, microphone or location permission.'),make('p','Donation checkout happens on your phone. Contact: rabbitearsemail@gmail.com.'),button('Full privacy policy',()=>donation('privacy')));focusFirst(layer);
  }
  function help(){layerMode='help';panel('rabbit-ears.stream tv');if(window.RabbitTVBuild)layer.append(make('p',RabbitTVBuild.distribution+' · '+RabbitTVBuild.version));layer.append(make('p','Up / Down: change channel · OK: show controls / select · Menu: guide · Back: return · Channel + / −: change channel · Left / Right during playback: skip 15 seconds.'));
   layer.append(make('p','Your favorites, theme and caption choices are saved on this TV. The app follows the same live broadcast as the website.'));
   layer.append(make('p','Updates and downloads: github.com/printwizardscxcare-design/rabbit-ears-tv/releases'));
   layer.append(make('p','Internet Archive streams may become temporarily unavailable. The player retries automatically; choose Retry live playback if needed.'));
   layer.append(button('Retry live playback',()=>{layer.hidden=true;layerMode='';tuneChannel(cur);}),button('Reload app',()=>location.reload()),button('Privacy policy',privacy),button('Buy the team a beer',()=>donation('team')),button('Donate to the Internet Archive',()=>donation('archive')));focusFirst(layer);
  }
  function showControls(){
   if(!layer.hidden)return;
   clearTimeout(idle);transport.hidden=false;body.classList.add('tv-controls-visible');transport.replaceChildren();
   const ch=activeChannel();transport.append(make('h2',ch?`${ch.no} · ${ch.name}`:'rabbit-ears.stream tv'),make('p',$('title').textContent));
   const bar=make('div','','re-tv-menu');
   bar.append(button('Guide',()=>guide()),button('CH −',()=>tuneChannel(cur-1)),button('CH +',()=>tuneChannel(cur+1)),button(vid.paused?'Play':'Pause',()=>{$('pause').click();showControls();}),button('−15 sec',()=>{$('back').click();showControls();}),button('+15 sec',()=>{$('fwd').click();showControls();}),button('CC',captions),button(ch&&favorites.includes(ch.no)?'★ Saved':'☆ Add favorite',()=>{if(!ch)return;favorites=favorites.includes(ch.no)?favorites.filter(n=>n!==ch.no):[...favorites,ch.no];store.set('re_tv_favorites',favorites);showControls();}),button('Themes',themes),button('Fullscreen',fullscreen));
   bar.classList.add('re-tv-hardware');const labels=['Guide','CH −','CH +',vid.paused?'Play':'Pause','Replay','Skip','CC',ch&&favorites.includes(ch.no)?'★ Saved':'Favorite','Themes',body.classList.contains('tv-picture-full')?'Exit full':'Fullscreen'];const sources=['guide','down','up','pause','back','fwd','cc','favorite','themes','full'];for(const [i,b]of [...bar.children].entries())hardware(b,labels[i],sources[i],i===0?'tabTv':i===7?'mute':i===8?'openSettings':sources[i]);bar.children[7].setAttribute('aria-pressed',String(!!ch&&favorites.includes(ch.no)));transport.append(bar);bar.children[3].focus({preventScroll:true});
   idle=setTimeout(hideControls,5000);
  }
  function back(){if(!layer.hidden){if(layerMode==='guide')return false;if(layerMode==='donation')support();else if(layerMode==='privacy-code')privacy();else guide();return true;}if(!transport.hidden){hideControls();return true;}if(body.classList.contains('tv-picture-full')){fullscreen();return true;}guide();return true;}
  function visibleButtons(){const parent=!layer.hidden?layer:transport;return [...parent.querySelectorAll('button:not(:disabled),input,select')].filter(e=>e.getClientRects().length&&!e.closest('[hidden]'));}
  function move(direction){
   const all=visibleButtons();if(!all.length)return;
   const current=all.includes(document.activeElement)?document.activeElement:all[0],a=current.getBoundingClientRect(),x=a.x+a.width/2,y=a.y+a.height/2;
   const horizontal=direction==='left'||direction==='right',sign=(direction==='right'||direction==='down')?1:-1;
   let best=null,score=Infinity;for(const b of all){if(b===current)continue;const r=b.getBoundingClientRect(),dx=r.x+r.width/2-x,dy=r.y+r.height/2-y,along=horizontal?dx:dy,across=horizontal?dy:dx;if(along*sign<4)continue;const s=Math.abs(along)+Math.abs(across)*3;if(s<score){score=s;best=b;}}
   (best||current).focus({preventScroll:true});(best||current).scrollIntoView({block:'nearest',inline:'nearest'});
  }
  function key(action){
   if(action.startsWith('digit')){digits=(digits+action.slice(5)).slice(-3);notify(`Channel ${digits}`);clearTimeout(numberTimer);numberTimer=setTimeout(()=>{const i=channels().findIndex(ch=>ch.no===Number(digits));digits='';if(i>=0)tuneChannel(i);else notify('Channel not found');},900);return true;}
   if(action==='menu'){guide();return true;}
   if(action==='channelup'||action==='channeldown'){tuneChannel(cur+(action==='channelup'?1:-1));return true;}
   if(action==='playpause'||action==='pause'||action==='play'){if(action==='playpause'||(action==='pause'&&!vid.paused)||(action==='play'&&vid.paused))$('pause').click();if(layer.hidden)showControls();return true;}
   if(action==='rewind'||action==='forward'){$(action==='rewind'?'back':'fwd').click();showControls();return true;}
   if(layer.hidden&&transport.hidden){if(action==='up'||action==='down')tuneChannel(cur+(action==='up'?1:-1));else if(action==='left'||action==='right'){$(action==='left'?'back':'fwd').click();showControls();}else showControls();return true;}
   if(action==='ok'){const focused=document.activeElement;if(visibleButtons().includes(focused))focused.click();else focusFirst(!layer.hidden?layer:transport);}
   else if(['left','right','up','down'].includes(action)){move(action);if(layer.hidden){clearTimeout(idle);idle=setTimeout(hideControls,5000);}}
   return true;
  }
  // Browser keyboard support also makes the TV interface testable with an ordinary remote/keyboard.
  addEventListener('keydown',e=>{const keys={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',Enter:'ok',Escape:'back',Backspace:'back',ContextMenu:'menu'};const action=keys[e.key];if(action){e.preventDefault();e.stopImmediatePropagation();action==='back'?back():key(action);}},true);
  new MutationObserver(()=>{const label=transport.querySelector('p');if(label)label.textContent=$('title').textContent;}).observe($('title'),{childList:true,characterData:true,subtree:true});
  const resume=()=>{if(!suspended)return;suspended=false;automaticPlaybackRecovery?.wake();};
  window.RabbitTV={key,back,guide,themes,captions,showControls,get ready(){return true;},suspend(){suspended=true;vid.pause();},resume};
  body.classList.toggle('tv-picture-full',store.get('re_tv_fullscreen',false)===true);
  if(lastChannel!==null){const i=channels().findIndex(ch=>ch.no===lastChannel);if(i>=0)tuneChannel(i);else guide();}else guide();
  return true;
 }
 const timer=setInterval(()=>{if(start())clearInterval(timer);else if(++attempts>=300){clearInterval(timer);const p=document.createElement('button');p.textContent='TV player could not start. Press OK to retry.';p.style.cssText='position:fixed;inset:20%;z-index:99999;font-size:28px';p.onclick=()=>location.reload();document.body.append(p);p.focus();}},100);
 if(start())clearInterval(timer);
})();

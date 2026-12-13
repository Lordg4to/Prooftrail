/* Screen reader friendly, on-device guide. Runs with the browser and offline builds. */
(function (root) {
  'use strict';
  let host, chat, tour, panel, ctx, step=0, restoreFocus, previousHint;
  const q=s=>document.querySelector(s);
  const t=(a,b)=>host.spanish()?b:a;
  const owl='<span class="pico-art" aria-hidden="true"></span>';
  const symbol=(name,size=18)=>host.icon(name,size);
  function node(tag,cls,txt) {
    const n=document.createElement(tag);
    n.className=cls;
    if(txt!==undefined)n.textContent=txt;
    return n;
  }
  function button(label,cls,fn) {
    const b=node('button',cls,label);
    b.type='button';b.addEventListener('click',fn);
    return b;
  }
  function closeControl(d) {
    const b=button('','iconbtn pico-close',()=>d.close());
    b.setAttribute('aria-label',t('Close guide','Cerrar guía'));
    b.innerHTML=symbol('close',20);return b;
  }
  const label=key=>{
    const [action,id]=key.split(':');
    if(action==='role'&&id)return host.roleName(id);
    if(action==='budget')return t('Set ','Usar ')+id+' min';
    if(action==='go')return t('Practice ','Practicar ')+ctx.skills[id].name;
    return {
      start:t('How do I start?','¿Cómo empiezo?'),
      tour:t('Show me around','Guíame paso a paso'),
      cv:t('How do I add my résumé?','¿Cómo añado mi CV?'),
      profile:t('Edit résumé','Editar CV'),
      role:t('Which role fits me?','¿Qué puesto elijo?'),
      progress:t('How am I doing?','¿Cómo voy?'),
      next:t('What should I practice?','¿Qué debo practicar?'),
      report:t('How do I export?','¿Cómo exporto?'),
      plan:t('Plan my session','Planifica mi práctica'),
      lab:t('Open practice lab','Abrir práctica'),
      hint:t('Give me a hint','Dame una pista'),
      nextHint:t('Walk me through the method','Explícame el método'),
      more:t('Another hint','Otra pista'),
      privacy:t('Where is my data?','¿Dónde están mis datos?'),
      language:t('Switch to Spanish','Cambiar a inglés'),
      file:t('View evidence','Ver evidencias'),
      resume:ctx.profile?t('Back to résumé','Volver al CV'):t('Back to the exercise','Volver al ejercicio'),
      reset:t('How do I start over?','¿Cómo empiezo de cero?')
    }[action];
  };

  function message(text,fromUser=false){
    const block=node('div',fromUser?'pico-message user-line':'pico-message');
    if(!fromUser){const face=node('div','pico-face');face.innerHTML=owl;block.append(face);}
    const bubble=node('div','pico-bubble',text);
    block.append(bubble);panel.append(block);return block;
  }
  function reply(request) {
    const response=Pico.answer(request,ctx);
    let keys=[...new Set(response.actions)];
    if(request.kind==='hint'){
      previousHint=request.skill||ctx.active||ctx.left[0]?.id;
    }
    if(request.kind==='skill')previousHint=null;
    if(ctx.active||ctx.profile){
      keys=keys.filter(k=>!['go','tour','profile','file','language','lab'].includes(k.split(':')[0])&&!k.includes('role:')&&!k.includes('budget:'));
      if(!keys.includes('resume'))keys.push('resume');
    }
    const row=message(response.message);
    const options=node('div','pico-options');
    for(const key of keys) {
      const b=button(label(key),'pico-choice',()=>choose(key));
      if(key==='tour'||key.startsWith('go:')||key==='resume'||key==='hint')b.classList.add('featured');
      options.append(b);
    }
    if(panel.querySelector('.pico-options'))panel.querySelector('.pico-options').remove();
    panel.append(options);
    while(panel.children.length>31)panel.firstElementChild.remove();
    panel.scrollTop=panel.scrollHeight;
    if(row.offsetHeight+options.offsetHeight+28>panel.clientHeight)panel.scrollTop=Math.max(0,row.offsetTop-13);
  }
  function choose(key) {
    const [act,id]=key.split(':');
    if(act==='resume'){chat.close();return;}
    if(act==='tour'){chat.close();beginTour();return;}
    if(['go','profile','lab','file','language','budget'].includes(act)||(act==='role'&&id)){
      chat.close();host.navigate(act,id);return;
    }
    message(label(key),true);
    reply(act==='more'||act==='nextHint'?{kind:'hint',skill:id||ctx.active,step:1}:{kind:act,skill:id});
    q('#pico-input').focus({preventScroll:true});
  }
  function openChat() {
    if(chat.open||tour.open)return;
    ctx=host.snapshot();previousHint=null;
    chat.innerHTML=`<div class="pico-header">
      <div class="pico-portrait">${owl}</div>
      <div><h2 id="pico-title">Pico</h2><p>${t('Your learning guide','Tu guía de aprendizaje')}</p></div>
    </div>
    <div class="pico-log" role="log" aria-live="polite" aria-label="${t('Guide messages','Mensajes de la guía')}"></div>
    <div class="pico-compose">
      <form id="pico-form">
        <input id="pico-input" autocomplete="off" maxlength="320" placeholder="${t('Ask about your path…','Pregunta sobre tu ruta…')}" aria-label="${t('Message for Pico','Mensaje para Pico')}">
        <button type="submit" aria-label="${t('Send question','Enviar pregunta')}">
          <svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M21 3 9 15m12-12-7 18-5-6-6-5Z"/></svg>
        </button>
      </form>
      <div class="pico-privacy">${symbol('lock',13)} ${t('Offline guide. Chats disappear on close.','Guía local. El chat se borra al cerrar.')}</div>
    </div>`;
    chat.querySelector('.pico-header').append(closeControl(chat));
    panel=chat.querySelector('.pico-log');
    chat.querySelector('form').addEventListener('submit',e=>{
      e.preventDefault();e.stopPropagation();
      const el=q('#pico-input'), str=el.value.trim();
      if(!str)return;
      el.value='';
      const request=Pico.intent(str);
      if(ctx.active&&request.kind==='start')request.kind='hint';
      if(ctx.profile&&request.kind==='start')request.kind='cv';
      if(request.kind==='hint'&&previousHint&&!request.skill) {
        request.skill=previousHint;request.step=1;
      }
      message(str,true);reply(request);el.focus({preventScroll:true});
    });
    chat.showModal();reply({kind:'welcome'});
  }

  const steps=()=>[
    ['.chooser .select',t('Choose your target role','Elige tu puesto'),
      t('Each role has six skills. Switch roles at any time. Shared skills keep their results.','Cada puesto tiene seis habilidades. Si cambias de puesto, conservas el avance en las habilidades que ambos comparten.')],
    q('.hero .primary')?.dataset.act==='file'
      ?['.hero .primary',t('Review your path','Revisa tu ruta'),
        t('You’ve finished this role. Open Evidence to review your work or switch roles to try another skill.','Terminaste esta ruta. Abre Evidencias para revisar los resultados o cambia de puesto para practicar otra habilidad.')]
      :['.hero .primary',t('Try a challenge','Prueba un reto'),
      t('Choose a method and calculate a number from the table. If you get stuck, ask Pico for a hint.','Elige un método y calcula un resultado con la tabla. Si te atoras, pídele una pista a Pico.')],
    ['.map .heading',t('Make the path yours','Personaliza tu ruta'),
      t('Add one experience per line. Check the suggested skills before you save. Your completed exercises stay in your report.','Escribe una experiencia por línea. Revisa las sugerencias antes de guardar. Tus resultados se conservan al editar el CV.')],
    ['.plan .heading',t('Set your practice time','Elige cuánto practicar'),
      t('Select a time budget. Your plan will adjust as you complete exercises. You can review each result in Evidence.','Elige los minutos disponibles. El plan se ajustará cuando completes los retos. En Evidencias podrás revisar cada resultado.')]
  ];
  function beginTour() {
    if(host.snapshot().view!=='home')host.navigate('home');
    step=0;restoreFocus=q('.hero-guide');
    tour.showModal();drawTour();
  }
  function drawTour() {
    const [anchor,title,text]=steps()[step];
    const target=q(anchor);
    if(!target){tour.close();return;}
    const box=node('div','tour-card');
    box.innerHTML=`<div class="tour-head">${owl}<strong>Pico · ${step+1} / 4</strong></div>
      <h2 id="tour-title">${title}</h2><p>${text}</p>`;
    box.querySelector('.tour-head').append(closeControl(tour));
    const nav=node('div','tour-actions');
    if(step>0)nav.append(button(t('Back','Atrás'),'link',()=>{step--;drawTour()}));
    const next=button(step===3?t('Finish tour','Terminar recorrido'):t('Next','Siguiente'),'primary',()=>{
      if(step<3){step++;drawTour()}else tour.close();
    });
    nav.append(next);box.append(nav);
    const marker=node('div','tour-marker');
    tour.replaceChildren(marker,box);
    target.scrollIntoView({behavior:'instant',block:'center'});
    next.focus({preventScroll:true});
    positionTour();
  }
  function positionTour(){
    if(!tour.open)return;
    const box=tour.querySelector('.tour-card'),target=q(steps()[step][0]);
    if(!box||!target)return;
    const r=target.getBoundingClientRect(),w=box.offsetWidth,h=box.offsetHeight;
    const vw=tour.clientWidth,vh=tour.clientHeight;
    const marker=tour.querySelector('.tour-marker');
    Object.assign(marker.style,{top:(r.top-6)+'px',left:(r.left-6)+'px',width:(r.width+12)+'px',height:(r.height+12)+'px'});
    let y=r.bottom+19;
    if(y+h+10>vh)y=r.top-h-19;
    let x=r.left+(r.width-w)/2;
    if(y<10 && (r.left>w+35||vw-r.right>w+35)){
      x=r.left>w+35?r.left-w-20:r.right+20;y=(vh-h)/2;
    }
    Object.assign(box.style,{
      top:Math.max(9,Math.min(y,vh-h-9))+'px',
      left:Math.max(10,Math.min(vw-w-10,x))+'px'
    });
  }

  function mount() {
    const hero=q('.hero');
    const dock=q('#pico-launch');

    dock.innerHTML=owl+'<span>'+t('Ask Pico','Pregúntale a Pico')+'</span>';
    dock.setAttribute('aria-label',t('Ask Pico','Pregúntale a Pico'));
    dock.hidden=!!hero;
    if(!hero)return;
    const guide=button('','hero-guide',openChat);
    guide.setAttribute('aria-haspopup','dialog');
    guide.setAttribute('aria-label',t('Ask Pico','Pregúntale a Pico'));
    guide.innerHTML=`<span class="guide-bubble"><strong>${t('Hi, I’m Pico!','¡Hola, soy Pico!')}</strong><span>${t('Need a hand?','¿Te ayudo?')}</span></span>${owl}`;
    hero.append(guide);
    syncDock();
  }
  // The launcher is a fallback when the hero has scrolled out of view.
  // Keep it out of the layout while its in-page counterpart is visible.
  function syncDock(){
    const dock=q('#pico-launch'), hero=q('.hero-guide');
    const hide=!!hero && hero.getBoundingClientRect().bottom>0;
    if(dock.hidden!==hide)dock.hidden=hide;
  }
  function duringExercise(){
    const header=q('#modal .mhead');
    if(!header||(!q('#challenge')&&!q('#cv')))return;
    const b=button('','in-task-guide',openChat);
    b.innerHTML=owl+'<span>'+t('Ask Pico','Pregúntale a Pico')+'</span>';
    b.setAttribute('aria-label',t('Ask Pico','Pregúntale a Pico'));
    b.setAttribute('aria-haspopup','dialog');
    header.insertBefore(b,header.lastElementChild);
  }
  function install(callbacks){
    host=callbacks;
    const dock=button('','pico-launch',openChat);dock.id='pico-launch';dock.setAttribute('aria-haspopup','dialog');
    chat=node('dialog','pico-chat');chat.setAttribute('aria-labelledby','pico-title');
    tour=node('dialog','pico-tour');tour.setAttribute('aria-labelledby','tour-title');
    document.body.append(dock,chat,tour);
    chat.addEventListener('close',()=>{if(chat.open)return;chat.replaceChildren();panel=null;ctx=null;previousHint=null;});
    chat.addEventListener('click',e=>{
      const r=chat.getBoundingClientRect();
      if(e.target===chat&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))chat.close();
    });
    tour.addEventListener('close',()=>{tour.replaceChildren();restoreFocus?.focus();window.scrollTo({top:0,behavior:'instant'});});
    window.addEventListener('resize',syncDock);
    window.addEventListener('scroll',syncDock,{passive:true});
    window.addEventListener('resize',positionTour);
    window.addEventListener('scroll',positionTour,{passive:true});
  }
  root.PicoUI={install,mount,duringExercise};
})(globalThis);

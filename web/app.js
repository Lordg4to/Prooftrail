'use strict';
const $=s=>document.querySelector(s), modal=$('#modal'), key='prooftrail:personal:1';
const esc=s=>String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const svg={
 moon:'M20.8 14a9 9 0 0 1-11-11A9.1 9.1 0 1 0 20.8 14ZM17 2v6m-3-3h6',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 2v2m0 16v2M2 12h2m16 0h2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4',
 path:'M7 5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M22 19a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0M7 5h10a3.5 3.5 0 0 1 0 7H7a3.5 3.5 0 0 0 0 7h10',
 arrow:'M4 12h16m-6-6 6 6-6 6',retry:'M3 4v6h6M3 10a9 9 0 1 1 2 8',
 list:'M8 6h13M8 12h13M8 18h13M3 6h.2M3 12h.2M3 18h.2',
 pen:'M15 4 20 9M4 15 16 3a2 2 0 0 1 3 0l2 2a2 2 0 0 1 0 3L9 20H4zM4 15l5 5M13 20h8',
 award:'M19 9a7 7 0 1 1-14 0 7 7 0 1 1 14 0M8 15 6 22 12 19 18 22 16 15M9 9l2 2 4-4',
 route:'M4 20h16M3 16l5-9 3 5 3-6 7 10H3zM14 6V1l5 2-5 1',
 calendar:'M3 5h18v16H3zM7 3v4m10-4v4M3 10h18M8 15l3 3 5-5',
 play:'M7 4l12 8-12 8z',
 book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
 work:'M3 7h18v13H3zM8 7V4h8v3M3 11l9 3 9-3M12 12v4',
 home:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 lab:'M8 3h8 M10 3v6L3 19q-1 2 2 2h14q3 0 2-2L14 9V3 M7 14h10',
 file:'M5 3h10l4 4v14H5z M14 3v5h5 M9 12h6 M9 16h4',
 check:'m5 12 4 4 10-10',circle:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M8 12l3 3 5-6',
 down:'m6 9 6 6 6-6',right:'m9 6 6 6-6 6',close:'m6 6 12 12 M18 6 6 18',clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M12 7v5l3 2',
 bolt:'M13 2 4 14h7l-1 8 10-13h-8z',
 spark:'M10 3c1 6 2 7 8 8-6 1-7 2-8 9-1-7-2-8-8-9 6-1 7-2 8-8zM19 2v5M16.5 4.5h5M19 15v6M16 18h6',
 sql:'M4 6a8 3 0 1 0 16 0 8 3 0 1 0-16 0v12a8 3 0 0 0 16 0V6M4 12a8 3 0 0 0 16 0',
 stats:'M3 20h18M4 16C12 16 8 4 12 4s0 12 8 12M12 19v-2M12 13v-2',
 clean:'M4 18 17 5l4 4L8 22H4zM13 9l4 4M5 3v6M2 6h6M18 16v5M15.5 18.5h5',
 sheets:'M3 4h18v16H3zM3 9h18M3 14h18M9 9v11M15 9v11',
 viz:'M4 20v-7h3v7zM11 20V4h3v16zM18 20V9h3v11z',
 metrics:'M3 19V4M3 20h18M6 15l4-6 4 3 6-8M15 4h5v5',
 funnel:'M3 4h18l-7 9v6l-4 2v-8z', ab:'M3 19l4-14 4 14M4 15h6M15 5h3q6 3 0 7h-3V5v14h3q6-3 0-7',
 edit:'M4 16 16 4q2-2 4 0t0 4L8 20l-5 1zM14 6l4 4',
 globe:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M3 12h18M12 3q8 9 0 18-8-9 0-18z',
 download:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
 profile:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 20c0-8 16-8 16 0',
 lock:'M5 11h14v10H5zM8 11V7a4 4 0 1 1 8 0v4M12 15v2',
 info:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M12 11v5 M12 7v.2',
 peak:'M2 19 10 4l5 9 3-5 5 11zM7 10l3 2 2-3',target:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
};
const icon=(name,n=19)=>`<svg aria-hidden="true" width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${svg[name]}"/></svg>`;
const seed=()=>crypto.getRandomValues(new Uint32Array(1))[0]%1000000;
function initialProfile(){
 return {role:'data',budget:10,cv:'',edits:{},misses:{},passes:{},seeds:{}};
}
let state=initialProfile(),es=false,view='home',filter='all',attempt=null,ephemeral=false;
try {
 const data=JSON.parse(localStorage.getItem(key));
 if(data?.state && Object.hasOwn(PT.roles,data.state.role) && typeof data.state.cv==='string'){
  state={...initialProfile(),...data.state};
  if(typeof data.es==='boolean') es=data.es;
 }
}catch{ephemeral=true;}
function save(){
 try{localStorage.setItem(key,JSON.stringify({state,es}));ephemeral=false;}
 catch{ephemeral=true;}
}
const L=(a,b)=>es?b:a;
const roleName=id=>({data:L('Data Analyst','Analista de datos'),business:L('Business Analyst','Analista de negocios'),product:L('Product Analyst','Analista de producto')})[id];
function info(id){
 const data={
 sql:['SQL joins','Cruces SQL','Match orders to customers','Cruza pedidos con clientes','Use a SQL join to find orders with missing customer records.','Usa SQL para detectar pedidos sin un cliente registrado.'],
 clean:['Data cleaning','Limpieza de datos','Clean a sales export','Depura un registro de ventas','Find duplicate orders and recover the correct total.','Identifica pedidos repetidos y recupera el total correcto.'],
 sheets:['Spreadsheets','Hojas de cálculo','Sum sales by city','Suma ventas por ciudad','Choose a formula that returns units for one team.','Elige la fórmula para calcular las unidades de un equipo.'],
 viz:['Data visualization','Visualización','Plot a weekly trend','Grafica una tendencia semanal','Choose a chart and measure the increase in visitors.','Elige un gráfico y calcula el aumento de visitas.'],
 stats:['Statistics','Estadística','Find a typical delivery time','Estima el tiempo de entrega','Summarize delivery times when an outlier skews the mean.','Resume tiempos de entrega con un valor atípico.'],
 metrics:['Business metrics','Métricas de negocio','Measure revenue growth','Calcula el crecimiento','Calculate the change in monthly revenue as a percentage.','Calcula la variación porcentual del ingreso mensual.'],
 ab:['A/B testing','Pruebas A/B','Compare two checkouts','Compara dos formas de pago','Compare conversion rates and design a fair experiment.','Compara las tasas de compra y diseña una prueba justa.'],
 funnel:['Conversion funnels','Embudos de conversión','Find the biggest drop','Identifica la mayor pérdida','Trace the losses from first visit to purchase.','Sigue las pérdidas desde la visita hasta la compra.']
 }[id];return {name:data[+es],title:data[2+Number(es)],desc:data[4+Number(es)]};
}
const btn=(act,html,cls='',extra='')=>`<button type="button" class="${cls}" data-act="${act}" ${extra}>${html}</button>`;
const field=(id,title,opts,current)=>`<div class="select">${icon('down',16)}<select id="${id}" aria-label="${title}">${opts.map(([k,v])=>`<option value="${k}" ${k==current?'selected':''}>${v}</option>`).join('')}</select></div>`;
const roleSelect=()=>'<div class="role-picker">'+icon('work',18)+field('role',L('Target role','Puesto objetivo'),Object.keys(PT.roles).map(k=>[k,roleName(k)]),state.role)+'</div>';
// All settings here affect presentation only.
let selectedSkill=null;
function preference(name,fallback){
  try{return localStorage.getItem('prooftrail:ui:'+name)||fallback;}catch{return fallback;}
}
function remember(name,value){
  try{localStorage.setItem('prooftrail:ui:'+name,value);}catch{/* optional */}
}
let night=preference('theme','day')==='night';
let mapMode=preference('map','trail')==='list'?'list':'trail';
function themeButton(){
  const label=night?L('Switch to light mode','Activar modo claro'):L('Switch to dark mode','Activar modo oscuro');
  return btn('theme',icon(night?'sun':'moon',19),'theme-btn',`aria-label="${label}" title="${label}"`);
}
function scenery(){
  // Decorative map features stay behind the six accessible HTML buttons.
  const trees=[[10,48,.8],[28,54,1.15],[43,48,.73],[189,203,.55],[204,204,.93],[219,198,.7],
    [365,216,1.2],[380,222,.68],[524,23,.78],[537,24,.62],[623,181,.9],[641,182,1.3],[658,176,.85]];
  return `<svg class="terrain" viewBox="0 0 670 240" preserveAspectRatio="none" aria-hidden="true">
    <defs><g id="spruce"><path d="M0 -28 -8 -14 -5 -14 -11 -4 11 -4 5 -14 8 -14Z"/><path d="M0 -28 8 -14 5 -14 11 -4 0 -4Z" fill="#342872" opacity=".22"/><rect x="-1.5" y="-4" width="3" height="5" rx="1"/></g></defs>
    <g class="contours" fill="none">${Array.from({length:7},(_,j)=>`<path transform="translate(${-5*j} ${-9*j})" d="M-8 115C40 105 56 121 88 71 S135 36 143 -8 M197 -34 Q260 108 333 13 T451 -44"/><path transform="translate(${j*2} ${j*9})" d="M30 215 Q114 175 175 194 T265 215 Q346 168 413 184 T535 222 C609 248 582 122 681 137"/>`).join('')}</g>
    <path class="valley" d="M0 202 Q90 270 199 208 T385 235 Q473 278 530 232 T680 167V250H0Z"/>
    <path class="valley" d="M0 231 Q93 204 153 225 T275 222 Q320 189 402 214 T531 237 Q590 229 627 206 T680 201V250H0Z"/>
    <g class="forest">${trees.map(([x,y,z])=>`<use href="#spruce" transform="translate(${x} ${y}) scale(${z})"/>`).join('')}</g>
    <g class="birds" stroke-width="1.6" stroke-linecap="round" fill="none">
      <path d="M268 44q5 0 7 4 3-4 7-4m8-9q3 0 5 3 2-3 5-3m-49 26q4 0 6 3 3-3 6-3"/>
    </g></svg>`;
}
function paths(layout,done){
  const lines=Trail.links(layout);
  return `<svg class="links ${layout}-path" aria-hidden="true" viewBox="0 0 100 100" preserveAspectRatio="none">
    ${lines.map((d,i)=>`<path vector-effect="non-scaling-stroke" d="${d}" class="base-path"/><path vector-effect="non-scaling-stroke" d="${d}" class="${i+1<done?'cleared':i+1===done?'incoming':'future'}"/>`).join('')}
  </svg>`;
}
function trailFooter(item,p){
  const id=item.id,desc=info(id),[cls,label]=status(item);
  const next=p.left[0]?.id===id;
  return `<div class="stop-text">${tile(id)}<div>
   <span class="stop-meta">${next?L('Up next','Siguiente'):label} <i>·</i> ${item.minutes} min</span>
   <strong>${desc.title}</strong></div></div>
   <div class="stop-actions">${!item.passed?btn('detail:'+id,icon('info',19),'iconbtn',`aria-label="${L('Details','Detalles')} · ${desc.name}" title="${L('Details','Detalles')}"`):''}
   ${btn((item.passed?'detail:':'go:')+id,(item.passed?L('Review','Revisar'):item.retry?L('Retry','Reintentar'):L('Practice','Practicar'))+icon('arrow',17),'outline')}</div>`;
}
function trailArea(p){
  const steps=Trail.route(p),next=p.left[0]?.id;
  const picked=steps.find(x=>x.id===selectedSkill)||steps.find(x=>x.id===next)||steps[steps.length-1];
  const head=`<div class="heading">
     <h2>${icon('route',22)}${L('Skill map','Mapa de habilidades')}</h2>
     <div class="map-tools"><div class="segmented" role="group" aria-label="${L('Map view','Vista de habilidades')}">
       ${[['trail','path',L('Trail','Ruta')],['list','list',L('List','Lista')]].map(([key,glyph,name])=>btn('layout:'+key,icon(glyph,17)+'<span>'+name+'</span>','map-mode',`aria-label="${name}" aria-pressed="${mapMode===key}" title="${name}"`)).join('')}
     </div>${btn('profile',icon('edit',16)+L('Edit résumé','Editar CV'),'link')}</div>
  </div>`;
  if(mapMode==='list')return head+`<div class="skill-list">${p.order.map(v=>row(v,true)).join('')}</div>`;
  return head+`<div class="trailmap" role="group" aria-label="${L('Select a skill to inspect it','Selecciona una habilidad para explorarla')}">
   ${scenery()}${paths('wide',p.done)}${paths('small',p.done)}
   ${steps.map((x,i)=>{
     const id=x.id,[cls,text]=status(x);
     const [a,b]=Trail.layouts.wide[i],[c,d]=Trail.layouts.small[i];
     const flag=next===id, badge=x.passed?'check':flag?'play':x.retry?'retry':'';
     const caption=`${i+1} / 6 · ${info(id).name} · ${flag?L('Up next','Siguiente')+' · ':''}${text}`;
     return btn('select:'+id,`<span class="pin">${icon(id,23)}${badge?'<i>'+icon(badge,12)+'</i>':''}</span>
       <span class="pin-name">${info(id).name}</span>`,
       `waypoint is-${cls}${flag?' is-next':''}`,
       `aria-label="${caption}" aria-pressed="${id===picked.id}" aria-controls="stop-panel" style="--x:${a}%;--y:${b}%;--mx:${c}%;--my:${d}%"`);
   }).join('')}
   </div><div id="stop-panel" class="stop-panel" aria-live="polite" aria-atomic="true">${trailFooter(picked,p)}</div>`;
}
function selectStop(id,p){
  const item=p.order.find(x=>x.id===id);
  if(!item||!$('#stop-panel'))return;
  selectedSkill=id;
  for(const b of document.querySelectorAll('.waypoint')){
    b.setAttribute('aria-pressed',String(b.dataset.act==='select:'+id));
  }
  $('#stop-panel').innerHTML=trailFooter(item,p);
}
function planMeter(p){
  const total=p.today.reduce((v,t)=>v+t.minutes,0);
  if(!total)return '';
  return `<div class="plan-meter"><div class="meter-text"><span>${L('Planned time','Tiempo previsto')}</span><b>${total} / ${state.budget} min</b></div><div class="meter-strip" aria-hidden="true">
    ${p.today.map((t,i)=>`<span style="width:${100*t.minutes/state.budget}%;--j:${i}"></span>`).join('')}
  </div></div>`;
}

function showReason(p){
  const x=p.left[0];
  if(!x)return;
  const f=Trail.factors(state,x), items=Trail.presets(p);
  const sampleLabel=k=>k==='none'?L('Negation','Negación'):info(k).name;
  show(L('Why this challenge?','¿Por qué este reto?'),`<div class="explain-grid">
    <section class="reason-pane">
     <div class="micro-label">${icon('target',17)}${L('Your current path','Tu ruta actual')}</div>
     <h3>${info(x.id).title}</h3>
     ${x.claimed?`<p class="note">${x.claimed.manual?L('You added this skill.','Añadiste esta habilidad.'):L('The model found','El modelo detectó')+' “'+esc(x.claimed.text)+'”'}</p>`:`<p>${L('This skill has the highest remaining priority for your role.','Esta habilidad tiene la mayor prioridad pendiente para tu puesto.')}</p>`}
     <div class="factor-box">${[[L('Role priority','Prioridad del puesto'),f.role],[L('Résumé mention','Mención en el CV'),f.mention],[L('Retry','Reintento'),f.retry]].map(([name,n])=>`<div class="factor"><span>${name}</span><b>+${n}</b></div>`).join('')}
     <div class="factor sum"><span>${L('Total priority','Prioridad total')}</span><b>${x.priority}</b></div></div>
     <p class="mini">${L('Priority sets the practice order. Only a correct method and calculation add evidence.','La prioridad ordena los retos. Para sumar una evidencia tienes que acertar el método y el cálculo.')}</p>
     ${btn('go:'+x.id,icon('play',16)+L('Start challenge','Iniciar reto'),'primary')}
    </section>
    <section class="sandbox">
      <div class="micro-label">${icon('lab',16)}${L('Live preview','Análisis en vivo')}</div>
      <h3>${L('Compare skill priorities','Compara prioridades')}</h3>
      <label for="trial-line">${L('Change the sentence to see how your practice order would change.','Edita la frase y observa cómo cambia el orden de los retos.')}</label>
      <div class="sample-options">${items.map(k=>btn('sample:'+k,sampleLabel(k),'sample-btn','aria-pressed="false"')).join('')}</div>
      <textarea id="trial-line" rows="2" maxlength="240" autocomplete="off" spellcheck="false">${esc(Trail.sample(items[0],es))}</textarea>
      <div id="trial-out" role="status" aria-live="polite"></div>
    </section>
  </div>`,true);
  previewLine();
}
function previewLine(){
  const text=$('#trial-line').value,trial=Trail.comparison(state,text);
  for(const b of document.querySelectorAll('.sample-btn')){
    b.setAttribute('aria-pressed',String(Trail.sample(b.dataset.act.split(':')[1],es)===text));
  }
  const skills=trial.detected.map(id=>info(id).name).join(', ');
  const excluded=trial.detected.length&&!trial.ranking.some(x=>x.claimed);
  $('#trial-out').innerHTML=`<div class="detected">${icon(skills?'spark':'info',16)}
    ${skills?L('Detected · ','Detectado · ')+skills:L('No skill detected','Sin habilidades detectadas')}</div>
    <div class="rank-label">${L('Practice order','Orden de práctica')} <span>${L('Priority','Prioridad')}</span></div>
    ${trial.ranking.slice(0,3).map((r,i)=>`<div class="rank-line"><b>${info(r.id).name}</b>
       <span class="rank-track"><i style="width:${100*r.priority/17}%"></i></span><strong>${r.priority}</strong></div>`).join('')}
    <div class="trial-detail">${excluded?L('The detected skills are complete or outside this role.','Las habilidades detectadas ya están completas o son de otra ruta.'):L('The preview uses this line alone. Completed skills and retries stay in place.','Este análisis usa solo esa frase. Tu CV y tu avance se mantienen intactos.')}</div>`;
}
function taskRows(t){
  const prompt=L('Mark rows as you work','Marca filas mientras calculas');
  return `<div class="marks"><span>${icon('pen',16)}${prompt}</span>${btn('unmark',L('Clear','Limpiar'),'link','disabled')}</div>
    <table class="markable"><thead><tr><th scope="col"><span class="sr">${L('Mark','Marcar')}</span></th>
    ${t.headers.map(h=>`<th scope="col">${esc(h)}</th>`).join('')}</tr></thead>
    <tbody>${t.rows.map((r,i)=>`<tr><td><input type="checkbox" class="rowmark" aria-label="${L('Mark row ','Marcar fila ')+String(i+1)}"></td>${r.map(v=>`<td>${esc(v)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}
function successCard(id,progress,t,method,value,previousDone){
  const next=progress.left[0],gain=progress.done>previousDone;
  return `<div class="result-scene">
     <div class="burst" aria-hidden="true">${Array.from({length:12},(_,i)=>`<i style="--turn:${i*30}deg"></i>`).join('')}</div>
     <div class="medal">${icon('award',38)}</div>
     <h3>${info(id).name}</h3>
     <div class="result-steps" aria-hidden="true">${progress.order.map((_,i)=>`<i class="${i<previousDone?'won':i<progress.done?'latest':''}"></i>`).join('')}</div>
     <strong>${gain?previousDone+'/6 → ':''}${progress.done}/6 · ${L('skills completed','habilidades completadas')}</strong>
    </div>
    <p>${esc(t.why)}</p><p class="note">${icon('circle',18)} ${esc(t.options[method])} · ${value}</p>
    <p>${next?L('Next challenge','Siguiente reto')+' · '+info(next.id).title:L('Path complete','Ruta completada')}</p>
    <div class="actions">${btn('home',L('See updated path','Ver ruta actualizada'),'primary')}${btn('file',L('View evidence','Ver evidencias'),'link')}</div>`;
}


function nav(){
 const items=[['home',L('Overview','Inicio')],['lab',L('Practice lab','Práctica')],['file',L('Evidence','Evidencias')]];
 return `<div class="wrap top">${btn('home','<img src="assets/mark.svg" width="37" alt="">Prooftrail','brand')}<nav>${items.map(([k,v])=>btn(k,icon(k)+v,'navitem',k===view?'aria-current="page"':'')).join('')}</nav><div class="tools">${themeButton()}${btn('lang',icon('globe',18)+(es?'ES':'EN'),'lang',`aria-label="${es?'Switch to English':'Cambiar a español'}"`)}<i></i>${btn('profile',`<span class="avatar">${icon('profile',19)}</span><span>${L('My profile','Mi perfil')}</span>${icon('down',15)}` ,'person',`aria-label="${L('My profile','Mi perfil')}"`)}</div></div>`;
}
function status(x){
 if(x.passed)return ['pass',L('Completed','Completada')];
 if(x.retry)return ['try',L('Try again','Reintentar')];
 if(x.claimed)return ['claim',L('In résumé','En CV')];
 return ['open',L('To explore','Por explorar')];
}
const tile=id=>`<span class="tile ${id}">${icon(id,21)}</span>`;
const time=x=>`<span class="time">${icon('clock',16)}${x.minutes} min</span>`;
function row(x,detail=false){
 const id=x.id,[cls,label]=status(x);
 return btn('detail:'+id,`${tile(id)}<span class="rowname">${info(id).name}${detail?`<small>${info(id).title}</small>`:''}</span><span class="tag ${cls}">${cls==='pass'?icon('circle',15):'<i></i>'}${label}</span>${icon('right',17)}`,'skill');
}
function home(p){
 const x=p.left[0],{done,order}=p,claimed=p.left.filter(x=>x.claimed&&!x.retry).length;
 const hero=x?`<div class="hero-labels"><div class="kicker">${icon('spark',17)} ${x.claimed&&!x.claimed.manual?L('AI recommendation','Recomendación de IA'):L('Next challenge','Siguiente reto')}</div>${time(x)}</div><h2>${info(x.id).title}</h2><p>${info(x.id).desc}</p><div class="actions">${btn('go:'+x.id,icon('play',17)+L('Start challenge','Iniciar reto'),'primary')}${btn('why',icon('info',17)+L('Why this?','¿Por qué?'),'why')}</div>`:`<div class="kicker">${icon('circle')} ${L('Path complete','Ruta completada')}</div><h2>${L('All six skills completed','Seis habilidades completadas')}</h2><p>${L('Review your work or try another role.','Revisa tus resultados o prueba otro puesto.')}</p>${btn('file',L('Review evidence','Ver evidencias'),'primary')}`;
 return `<div class="pageTitle"><h1>${L('Your learning path','Tu ruta de aprendizaje')}</h1><div class="chooser"><span>${L('Target role','Puesto objetivo')}</span>${roleSelect()}</div></div>
 <section class="hero"><span class="skylight" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>${hero}</section>
 <div class="grid"><section class="card map">${trailArea(p)}</section><aside>
 <section class="card progress"><div class="heading"><h2>${icon('target',22)}${L('Path progress','Tu avance')}</h2>${btn('about',icon('info',19),'iconbtn',`aria-label="${L('How it works','Cómo funciona')}"`)}</div>
 <div class="donutrow"><div class="donut" style="--pct:${done/6*100}%;--mentioned:${(done+claimed)/6*100}%"><div><strong>${Math.round(done/6*100)}%</strong><small>${done} / 6 ${L('skills','habilidades')}</small></div></div><div class="legend">
 ${[[done,L('Completed','Completadas'),'pass'],[claimed,L('In résumé','En CV'),'claim'],[6-done-claimed,L('To practice','Por practicar'),'open']].map(([n,l,c])=>`<div><i class="${c}"></i>${l}<b>${n}</b></div>`).join('')}</div></div>
 ${btn('file',icon('file',17)+L('View evidence','Ver evidencias'),'outline wide')}</section>
 <section class="card plan"><div class="heading"><h2>${icon('calendar',21)}${L('Today’s plan','Plan de hoy')}</h2>${field('budget',L('Time available','Tiempo disponible'),[5,10,15,20,25,30].map(n=>[n,n+' min']),state.budget)}</div>
 ${planMeter(p)}${p.today.map(v=>btn('go:'+v.id,`<i></i>${info(v.id).name}${time(v)}`,'todo')).join('')||`<p>${L('All done for this role.','Completaste esta ruta.')}</p>`}</section></aside></div>`;
}
function lab(p){
 const options=[['all',L('All skills','Todas')],['todo',L('To practice','Por practicar')],['done',L('Completed','Completadas')]];
 const list=[...p.left,...p.order.filter(x=>x.passed)].filter(x=>filter==='all'||(filter==='done'?x.passed:!x.passed));
 return `<div class="pageTitle"><h1>${L('Practice lab','Laboratorio de práctica')}</h1>${roleSelect()}</div><div class="filters">${options.map(([k,l])=>btn('filter:'+k,l,filter===k?'chosen':'')).join('')}</div><div class="labgrid">${list.map(x=>`<section class="card lab"><div class="heading">${tile(x.id)}<span class="tag ${status(x)[0]}">${status(x)[1]}</span>${time(x)}</div><small>${info(x.id).name}</small><h2>${info(x.id).title}</h2><p>${info(x.id).desc}</p>${btn('go:'+x.id,x.passed?L('Practice again','Volver a practicar'):L('Start challenge','Iniciar reto'),'outline wide')}</section>`).join('')||`<p>${L('No skills in this group.','No hay habilidades en este grupo.')}</p>`}</div>`;
}
function evidence(p){
 return `<div class="pageTitle"><h1>${L('Evidence report','Informe de evidencias')}</h1><div class="actions">${btn('download',icon('download',17)+' JSON','outline')}${btn('print',L('Print / PDF','Imprimir / PDF'),'primary')}</div></div>
 <section class="card report"><div class="heading"><h2>${roleName(state.role)} · ${p.done}/6</h2>${roleSelect()}</div>
 <p>${L('Each result records one exercise with a correct method and a correct numerical answer. This practice log carries no certification.','Cada resultado registra un ejercicio con método y respuesta correctos. Es un registro de práctica sin validez de certificación.')}</p>
 ${p.order.filter(x=>x.passed).map(x=>{const a=x.passed,t=PT.challenge(x.id,a.seed,es);return `<article>${tile(x.id)}<div><b>${info(x.id).title}</b><small>${new Date(a.at).toLocaleDateString(es?'es-PE':'en-GB')} · ${info(x.id).name} · #${a.seed}</small><p>${esc(t.options[t.correct])} · ${t.answer}</p></div>${btn('detail:'+x.id,L('Review','Revisar'),'link')}</article>`}).join('')||`<p>${L('Complete a challenge to add your first result.','Resuelve un reto para registrar tu primer resultado.')}</p>${btn('go:'+p.left[0].id,icon('play',16)+L('Start challenge','Iniciar reto'),'primary')}`}
 <h3>${L('Next practice','Siguiente práctica')}</h3><p>${p.left.map(x=>info(x.id).name).join(' · ')||L('Complete','Completado')}</p></section>`;
}
function render(scroll=false){
 document.documentElement.lang=es?'es':'en';
 document.title='Prooftrail · '+L('Career practice','Práctica profesional');
 document.documentElement.dataset.theme=night?'night':'day';
 const p=PT.plan(state);$('#header').innerHTML=nav();
 $('#app').innerHTML=`<div class="wrap">${view==='home'?home(p):view==='lab'?lab(p):evidence(p)}
 <footer>${icon('lock',15)}${ephemeral?L('Storage unavailable. Session only.','Sin almacenamiento. Solo esta sesión.'):L('Saved on this device','Guardado en este dispositivo')} ${btn('about',L('How it works','Cómo funciona'),'link')}${btn('reset',L('Reset data','Borrar datos'),'link')}</footer></div>`;
 if(scroll)window.scrollTo(0,0);
 PicoUI.mount();
}
function show(title,html,wide=false){
 modal.className=wide?'big':'';
 modal.innerHTML=`<div class="mhead"><h2 id="modalTitle">${title}</h2>${btn('close',icon('close',22),'iconbtn',`aria-label="${L('Close','Cerrar')}"`)}</div><div class="body">${html}</div>`;
 PicoUI.duringExercise();
 if(!modal.open)modal.showModal(); modal.scrollTop=0;
}
function table(t){return `<table><thead><tr>${t.headers.map(v=>`<th>${v}</th>`).join('')}</tr></thead><tbody>${t.rows.map(r=>`<tr>${r.map(v=>`<td>${v}</td>`).join('')}</tr>`).join('')}</tbody></table>`}
function profile(){
 show(L('My profile','Mi perfil'),`<p>${L('Paste relevant experience in English or Spanish. Use one skill per line and leave out personal details.','Pega tu experiencia en inglés o español. Usa una habilidad por línea y omite datos personales.')}</p>
 <textarea id="cv" maxlength="3500" rows="6" aria-label="${L('Résumé text','Texto del CV')}" placeholder="${L('I built reports in Excel…','Preparé reportes en Excel…')}">${esc(state.cv)}</textarea>
 <div class="heading"><b>${L('Skills in your résumé','Habilidades en tu CV')}</b><small id="count"></small></div>
 <p class="mini">${L('Check the AI suggestions and correct any errors.','Revisa las sugerencias de la IA y corrige cualquier error.')}</p><div id="chips"></div>
 <div class="actions">${btn('save',L('Save profile','Guardar perfil'),'primary')}${btn('clearcv',L('Clear text','Limpiar texto'),'link')}</div>
 <p class="mini">${icon('lock',14)} ${ephemeral?L('Storage unavailable. Changes last only for this session.','Sin almacenamiento. Los cambios solo durarán esta sesión.'):L('Stored in this browser. Clear it with Reset data.','Se guarda en este navegador. Puedes borrar los datos al pie de la página.')}</p>`);
 updateChips(true);
}
function updateChips(keep=false){
 const cv=$('#cv').value, raw=PT.analyze(cv);
 const chosen=keep?PT.plan(state).signals:raw;
 $('#count').textContent=cv.length+' / 3500';
 $('#chips').innerHTML=Object.keys(PT.minutes).map(id=>`<label><input type="checkbox" value="${id}" ${chosen[id]?'checked':''}>${info(id).name}${raw[id]?icon('spark',14):''}</label>`).join('');
}
function start(id){
 if(!state.seeds[id])state.seeds[id]=seed()||1;
 save();
 const t=PT.challenge(id,state.seeds[id],es);attempt={t,id,seed:state.seeds[id]};
 show(info(id).title,`<div class="task"><div><div class="kicker">${info(id).name} · ${PT.minutes[id]} min</div><p>${t.task}</p>${taskRows(t)}<small>${L('Synthetic data','Datos sintéticos')} · #${attempt.seed}</small></div>
 <form id="challenge"><fieldset><legend>${L('Choose the method','Elige el método')}</legend>${t.options.map((s,i)=>`<label class="choice"><input type="radio" name="method" value="${i}" required>${esc(s)}</label>`).join('')}</fieldset>
 <label for="number"><b>${t.q}</b></label><input type="number" id="number" inputmode="numeric" required step="1" min="0" placeholder="${L('Your answer','Tu respuesta')}">
 <div id="feedback" role="status"></div><div class="actions"><button type="submit" class="primary">${L('Check answer','Comprobar')}</button>${btn('hint',L('Hint','Pista'),'link')}</div></form></div>`,true);
}
function submit(){
 const {t,id,seed:s}=attempt, method=Number($('input[name="method"]:checked').value),value=Number($('#number').value);
 const grade=PT.grade(t,method,value),previousDone=PT.plan(state).done;
 if(!grade.passed){
  state.misses[id]=(state.misses[id]||0)+1;save();render();
  $('#feedback').innerHTML=`<p class="note">${grade.method?L('Method correct. Recheck the number.','Método correcto. Revisa la cifra.'):grade.result?L('Number correct. Recheck the method.','Cifra correcta. Revisa el método.'):L('Review both answers.','Revisa ambas respuestas.')} ${t.hint}</p>`;return;
 }
 state.passes[id]={at:new Date().toISOString(),seed:s,method,value,tries:1+(state.misses[id]||0)};
 delete state.misses[id];delete state.seeds[id];save();render();
 selectedSkill=null;
 show(L('Challenge complete','Reto completado'),successCard(id,PT.plan(state),t,method,value,previousDone));
}
function details(x){
 const {id,passed,claimed}=x,t=passed&&PT.challenge(id,passed.seed,es);
 show(info(id).name,`<b>${info(id).title}</b><p>${info(id).desc}</p>
 ${claimed?`<p class="note">${claimed.manual?L('You marked this skill manually.','Marcaste esta habilidad manualmente.'):L('Résumé excerpt','Fragmento del CV')+' · “'+esc(claimed.text)+'”'}</p>`:''}
 ${t?`<p>${t.task}</p>${table(t)}<b>${t.q}</b><p>${esc(t.options[t.correct])} · ${t.answer}</p><p>${t.why}</p><p class="mini">${L('Attempts','Intentos')+' · '+passed.tries} · #${passed.seed}</p>`:`<p>${L('Pass both parts to add this exercise to your evidence report.','Resuelve ambas partes para registrar el resultado en tu informe.')}</p>`}
 ${btn('go:'+id,passed?L('Practice again','Volver a practicar'):L('Start challenge','Iniciar reto'),'primary')}`);
}
function download(p){
 const output={app:'Prooftrail 1.0',role:roleName(state.role),skills:p.order.filter(x=>x.passed).map(({passed:a,id})=>{
 const t=PT.challenge(id,a.seed,es);return {skill:id,...a,scenario:t.task,columns:t.headers,rows:t.rows,question:t.q,answer:t.answer,selectedMethod:t.options[t.correct]};}),plan:p.today.map(x=>x.id)};
 const url=URL.createObjectURL(new Blob([JSON.stringify(output,null,2)],{type:'application/json'}));
 const a=document.createElement('a');a.href=url;a.download='prooftrail.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
document.addEventListener('input',e=>{
 if(e.target.id==='cv')updateChips();
 if(e.target.id==='trial-line')previewLine();
 if(e.target.matches('.rowmark'))$('.marks button').disabled=!$('.rowmark:checked');
});
document.addEventListener('click',e=>{
 const tr=e.target.closest('.markable tbody tr');
 if(tr&&!e.target.matches('input')&&!window.getSelection()?.toString())tr.querySelector('input').click();
});
document.addEventListener('change',e=>{if(['role','budget'].includes(e.target.id)){if(e.target.id==='role')selectedSkill=null;state[e.target.id]=e.target.id==='role'?e.target.value:+e.target.value;filter='all';save();render();$('#'+e.target.id)?.focus({preventScroll:true});}});
document.addEventListener('submit',e=>{e.preventDefault();if(e.target.id==='challenge')submit()});
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-act]'); if(!b)return;
 const [act,id]=b.dataset.act.split(':'),p=PT.plan(state);
 switch(act){
 case 'theme':night=!night;remember('theme',night?'night':'day');
  document.documentElement.dataset.theme=night?'night':'day';
  b.outerHTML=themeButton();$('.theme-btn').focus({preventScroll:true});break;
 case 'layout':
  mapMode=id;remember('map',id);$('.map').innerHTML=trailArea(p);
  $('[data-act="layout:'+id+'"]').focus({preventScroll:true});break;
 case 'select':selectStop(id,p);break;
 case 'sample':$('#trial-line').value=Trail.sample(id,es);previewLine();break;
 case 'unmark':for(const mark of document.querySelectorAll('.rowmark'))mark.checked=false;
  b.disabled=true;$('.rowmark')?.focus({preventScroll:true});break;
 case 'home':case 'lab':case 'file': modal.close();view=act;filter='all';render(true);break;
 case 'lang':es=!es;save();render();$('.lang').focus({preventScroll:true});break;
 case 'profile':profile();break;
 case 'clearcv':$('#cv').value='';updateChips();$('#cv').focus();break;
 case 'save':{selectedSkill=null;
  const cv=$('#cv').value,raw=PT.analyze(cv),edits={};
  document.querySelectorAll('#chips input').forEach(c=>{if(!!raw[c.value]!==c.checked)edits[c.value]=c.checked});
  Object.assign(state,{cv,edits});save();modal.close();view='home';render(true);break;}
 case 'filter':filter=id;render();break;
 case 'go':start(id);break;
 case 'detail':details(p.order.find(v=>v.id===id));break;
 case 'close':modal.close();break;
 case 'hint':$('#feedback').innerHTML=`<p class="note">${attempt.t.hint}</p>`;break;
 case 'download':download(p);break;
 case 'print':window.print();break;
 case 'why':showReason(p);break;
 case 'about':show(L('How Prooftrail works','Cómo funciona Prooftrail'),`<p>${L('Choose a target role. A bilingual model scans short résumé excerpts on your device for eight analytics skills. Edit the suggestions if the model misses context.','Elige tu puesto. Un modelo bilingüe analiza fragmentos del CV en tu dispositivo y reconoce ocho habilidades. Revisa las sugerencias y corrígelas si es necesario.')}</p><p>${L('Each role has six exercises. A mention changes the order but earns no credit. Pick a method and calculate the answer to record a result.','Cada puesto tiene seis ejercicios. Mencionar una habilidad cambia el orden sin dar puntos. Elige un método y calcula la respuesta para registrar el resultado.')}</p><p>${L('Progress counts completed exercises. It cannot predict hiring outcomes.','El progreso cuenta ejercicios resueltos. No predice resultados laborales.')}</p>${btn('profile',L('Edit résumé','Editar CV'),'primary')}`);break;
 case 'reset':show(L('Reset data?','¿Borrar datos?'),`<p>${L('This will erase your résumé and practice history on this device. This cannot be undone.','Se borrarán tu CV y tus resultados en este dispositivo. Esta acción es irreversible.')}</p><div class="actions">${btn('close',L('Cancel','Cancelar'),'outline')}${btn('empty',L('Erase data','Borrar datos'),'primary')}</div>`);break;
 case 'empty':selectedSkill=null;state=initialProfile();attempt=null;view='home';filter='all';save();modal.close();render(true);break;

 }
});

// Guide adapter. The CV, answer key and submitted form fields stay outside the guide.
PicoUI.install({
 icon, roleName, spanish:()=>es,
 snapshot(){
   const p=PT.plan(state);
   const clean=x=>({id:x.id, name:info(x.id).name, title:info(x.id).title,
     minutes:x.minutes, mentioned:!!x.claimed, retry:!!x.retry});
   const skills=Object.fromEntries(Object.keys(PT.minutes).map(id=>[id,{
     name:info(id).name,
     available:PT.roles[state.role].includes(id),
     roles:Object.keys(PT.roles).filter(r=>PT.roles[r].includes(id))
   }]));
   return {es, view,  budget:state.budget, roleName:roleName(state.role),
     done:p.done, left:p.left.map(clean), today:p.today.map(clean),
     active:modal.open&&$('#challenge')?attempt.id:null,
     profile:!!(modal.open&&$('#cv')), skills,
     preview:minutes=>PT.plan({...state,budget:minutes}).today.map(clean)};
 },
 navigate(action,id){
   if(modal.open)return;
   if(action==='go'&&PT.roles[state.role].includes(id)){start(id);return;}
   if(action==='profile'){profile();return;}
   if(action==='language'){$('[data-act="lang"]').click();return;}
   if(['lab','home','file'].includes(action)){$('nav [data-act="'+action+'"]').click();return;}
   if(action==='role'||action==='budget'){
     if(action==='budget'&&view!=='home')$('nav [data-act="home"]').click();
     const input=$('#'+action);
     if(input&&Array.from(input.options).some(o=>o.value===id)){
       input.value=id;
       input.dispatchEvent(new Event('change',{bubbles:true}));
       $('#'+action)?.scrollIntoView({block:'nearest'});
     }
   }
 }
});
render();

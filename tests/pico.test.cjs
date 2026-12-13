const {test}=require('node:test');
const assert=require('node:assert/strict');
require('../web/classifier.js');
require('../web/engine.js');
require('../web/pico.js');

function context(es=false,role='data') {
  const state={role,cv:'SQL joins\nExcel\nData cleaning\nStatistics',budget:10,
    passes:{clean:{},sheets:{}},edits:{},misses:{}};
  const skills=Object.fromEntries(Object.keys(PT.minutes).map(id=>[id,{
    name:id,available:PT.roles[role].includes(id),
    roles:Object.keys(PT.roles).filter(r=>PT.roles[r].includes(id))
  }]));
  function items(xs) {
    return xs.map(x=>({id:x.id,name:x.id,title:x.id,minutes:x.minutes,
      retry:!!x.retry,mentioned:!!x.claimed}));
  }
  const p=PT.plan(state);
  return {es,roleName:role,view:'home',budget:10,done:p.done,
    left:items(p.left),today:items(p.today),skills,
    preview:budget=>items(PT.plan({...state,budget}).today)};
}
test('Pico recognizes common first-visit questions in both languages',()=>{
  const examples={
    start:['¿Quién eres?', '¿Me ayudas?', 'Hola Pico', 'How do I start?', 'What can you do?'],
    tour:['Show me around','Guíame paso a paso'],
    cv:['¿Cómo añado mi CV?', 'How do I add my résumé?'],
    progress:['¿Qué me falta?', 'How am I doing?'],
    next:['¿Qué debo practicar?', 'What should I practice?'],
    role:['¿Qué puesto elijo?', 'Which role fits me?'],
    model:['¿Cómo funciona la IA?', 'How are skills detected?'],
    report:['¿Cómo exporto?', 'Print PDF'],
    language:['Español', 'Switch to English'],
    reset:['¿Cómo empiezo de cero?', 'Start over'],
    privacy:['¿Dónde se guarda mi CV?', 'Where is my data?'],
    hint:['Ayúdame con el reto','Give me a hint','Dame la respuesta'],
    lab:['Ver retos', 'Practice lab'],
    unknown:['', '  ', '¿Cuánto es 3x4?', 'other unrelated xyz', 'otro tema']
  };
  for(const [kind,phrases] of Object.entries(examples)){
    for(const q of phrases)assert.equal(Pico.intent(q).kind,kind,q);
  }
});
test('Pico understands numerical and spoken time requests and handles short sessions',()=>{
  const c=context(true);
  for(const q of ['Tengo 5 minutos','I have five minutes','cinco minutos','5 min']){
    const req=Pico.intent(q);
    assert.deepEqual(req,{kind:'plan',limit:5});
    const answer=Pico.answer(req,c);
    assert.equal(answer.actions[0],'go:sql');
    assert.ok(answer.actions.includes('budget:5'));
    assert.match(answer.message,/5 minutos/);
  }
  assert.ok(Pico.answer({kind:'plan',limit:3},c).actions.includes('go:viz'));
  assert.match(Pico.answer({kind:'plan',limit:1},c).message,/más corto/);
  assert.match(Pico.answer({kind:'plan',limit:50},c).message,/1 y 30/);
  assert.equal(c.budget,10);
});
test('Pico only suggests plans that fit the requested minutes and current role',()=>{
  for(const role of Object.keys(PT.roles)){
    const c=context(false,role);
    for(let limit=1;limit<=30;limit++) {
      const answer=Pico.answer({kind:'plan',limit},c);
      const list=Array.from(answer.message.matchAll(/• (\w+) · (\d+) min/g));
      assert.ok(list.reduce((s,x)=>s+Number(x[2]),0)<=limit);
      assert.equal(list.length>0,c.left.some(x=>x.minutes<=limit));
      if(list.length)assert.equal(answer.actions[0],'go:'+list[0][1]);
      assert.ok(list.every(x=>c.left.some(i=>i.id===x[1])));
      for(const a of answer.actions.filter(a=>a.startsWith('budget:'))) {
        assert.equal(limit%5,0);
        assert.equal(a,'budget:'+limit);
      }
    }
  }
});
test('All eight concepts and two hints per language are available without a solution key',()=>{
  const names={sql:'SQL',sheets:'Excel',viz:'gráficos',clean:'limpieza',ab:'A/B',
    funnel:'embudo',metrics:'métricas',stats:'estadística'};
  assert.deepEqual(Object.keys(names).sort(),Object.keys(PT.minutes).sort());
  for(const [id,term] of Object.entries(names)) {
    const role=Object.keys(PT.roles).find(r=>PT.roles[r].includes(id));
    for(const es of [false,true]) {
      const c=context(es,role);c.active=id;
      const info=Pico.answer(Pico.intent(term),c);
      assert.ok(info.actions.includes('hint:'+id));
      const a=Pico.answer({kind:'hint'},c),b=Pico.answer({kind:'hint',step:1},c);
      assert.ok(a.actions.includes('more:'+id));
      assert.deepEqual(b.actions,['resume']);
      assert.notEqual(a.message,b.message);
      for(const r of [a,b,info]) {
        assert.ok(r.message.length>30);
        assert.doesNotMatch(r.message,/\b85\b|LEFT JOIN|SUMIF\(|undefined/i);
      }
    }
    assert.notEqual(Pico.hint(id,0,true),Pico.hint(id,0,false));
  }
});
test('Pico keeps the role and progress intact for requests that require an explicit choice',()=>{
  const c=context(true), before=JSON.stringify(c);
  const third=Pico.answer(Pico.intent('embudo'),c);
  assert.deepEqual(third.actions,['role:product','role:business']);
  assert.deepEqual(Pico.answer({kind:'reset'},c).actions,['file']);
  assert.match(Pico.answer({kind:'progress'},c).message,/2 de 6.+33%/);
  assert.equal(JSON.stringify(c),before);
});
test('Pico handles a completed path and missing exercise without inventing a task',()=>{
  const c={...context(),done:6,left:[],today:[]};
  for(const kind of ['plan','welcome','next','hint','progress']){
    const a=Pico.answer({kind},c);
    assert.ok(a.actions.every(s=>!s.startsWith('go:')));
    assert.doesNotMatch(a.message,/undefined|NaN/);
  }
  assert.match(Pico.answer({kind:'progress'},c).message,/100%/);
});
test('Pico offers appropriate actions on each screen and does not quote raw user input',()=>{
  const c=context(true);
  for(const [view,action] of [['home','tour'],['lab','plan'],['file','report']]){
    assert.ok(Pico.answer({kind:'welcome'},{...c,view}).actions.includes(action));
  }
  assert.ok(Pico.answer({kind:'welcome'},{...c,profile:true}).actions.includes('resume'));
  assert.match(Pico.answer({kind:'cv'},c).message,/habilidades sugeridas/);
  assert.doesNotMatch(Pico.answer(Pico.intent('<b>qwwxyz</b>'),c).message,/qwwxyz/);
});

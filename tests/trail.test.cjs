const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
require('../web/classifier.js');
require('../web/engine.js');
require('../web/trail.js');
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8').replace(/\r\n?/g,'\n');
const profileForTest=()=>({
  role:'data',cv:'I joined customer and order tables with SQL.\nI built pivot tables in Excel.\nRemoved duplicate customer records.\nCalculated the median and mean.',
  edits:{},passes:{clean:{},sheets:{}},misses:{},budget:10
});
test('The recommendation responds to mentions and negation in both languages',()=>{
  const s=profileForTest(),before=JSON.stringify(s);
  assert.equal(PT.plan(s).done,2);
  assert.deepEqual(Trail.presets(PT.plan(s)),['sql','viz','none']);
  for(const es of [true,false]){
    const simulate=id=>Trail.comparison(s,Trail.sample(id,es));
    assert.equal(simulate('sql').first,'sql');
    assert.equal(simulate('sql').ranking[0].priority,10);
    assert.equal(simulate('viz').first,'viz');
    assert.deepEqual(simulate('viz').ranking.slice(0,2).map(x=>x.priority),[7,6]);
    assert.deepEqual(simulate('none').detected,[]);
    assert.equal(simulate('none').first,'sql');
    assert.equal(simulate('none').ranking[0].priority,6);
    assert.equal(simulate('none').done,2);
  }
  assert.equal(JSON.stringify(s),before);
});
test('Bilingual trial lines trigger each intended skill with the original model',()=>{
  for(const id of Object.keys(PT.minutes))for(const es of [false,true]){
    assert.deepEqual(Trail.comparison(profileForTest(),Trail.sample(id,es)).detected,[id]);
  }
});
test('The simulation ignores manual résumé edits, keeps retries and preserves the base profile',()=>{
  const s=profileForTest();s.edits={sql:true,viz:false};s.misses={metrics:1};
  const before=JSON.stringify(s),trial=Trail.comparison(s,Trail.sample('viz',true));
  assert.equal(trial.first,'metrics');
  assert.equal(trial.ranking[0].priority,8);
  assert.deepEqual(trial.detected,['viz']);
  assert.equal(trial.ranking.find(x=>x.id==='sql').priority,6);
  assert.equal(JSON.stringify(s),before);
});
test('All masks and roles put completed skills first and the recommended task next',()=>{
  for(const [role,ids] of Object.entries(PT.roles))for(let bits=0;bits<64;bits++){
    const passes=Object.fromEntries(ids.filter((_,i)=>bits&(1<<i)).map(id=>[id,{}]));
    const s={...profileForTest(),role,passes},p=PT.plan(s),steps=Trail.route(p);
    assert.equal(new Set(steps.map(x=>x.id)).size,6);
    assert.ok(steps.slice(0,p.done).every(x=>x.passed));
    assert.equal(steps[p.done]?.id,p.left[0]?.id);
    assert.deepEqual(steps.slice(p.done),p.left);
    for(const t of p.order){
      const f=Trail.factors(s,t);
      assert.equal(f.role+f.mention+f.retry,t.priority);
    }
    for(const k of Trail.presets(p))assert.ok(Trail.sample(k,true));
  }
});
test('Each responsive trail joins the same six stops',()=>{
  for(const layout of ['wide','small']){
    const points=Trail.layouts[layout],segments=Trail.links(layout);
    assert.equal(points.length,6);
    assert.equal(segments.length,5);
    segments.forEach((d,i)=>{
      assert.ok(d.startsWith('M '+points[i].join(' ')+' C'));
      assert.ok(d.endsWith(' '+points[i+1].join(' ')));
    });
  }
});

test('Standalone app starts fresh and has no preset progress',()=>{
 const app=read('web/app.js');
 const initial=app.match(/function initialProfile\(\)\{([\s\S]*?)\n\}/)[1];
 const state=Function(initial)();
 assert.equal(state.cv,'');assert.equal(PT.plan(state).done,0);assert.deepEqual(state.seeds,{});
 assert.equal(PT.plan(state).left.length,6);
 assert.deepEqual(Object.keys(PT.plan(state).signals),[]);
});
test('The offline bundle includes the full app, local images and verified script hashes', () => {
  const os = require('node:os');
  const { execFileSync } = require('node:child_process');
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'prooftrail-'));
  try {
    const output = path.join(temp, 'Mi página.html');
    execFileSync(process.execPath,[path.join(__dirname,'../tools/offline.cjs'),output]);
    const page = fs.readFileSync(output,'utf8');
    assert.ok(page.includes('Mi perfil') && page.includes('My profile'));
    assert.doesNotMatch(page, /<iframe|<script [^>]*src=|url\(assets\/|src="assets\/|<link rel="stylesheet"/i);
    assert.ok(page.includes("connect-src 'none'"));
    assert.ok(page.includes('data:image/png;base64,'));
    const scripts = Array.from(page.matchAll(/<script>([\s\S]*?)<\/script>/g));
    assert.equal(scripts.length,6);
    for (const [,source] of scripts) {
      const hash = crypto.createHash('sha256').update(source).digest('base64');
      assert.ok(page.includes("'sha256-"+hash+"'"));
    }
  } finally {
    fs.rmSync(temp, {recursive:true,force:true});
  }
});
test('All HTML and CSS files point to local resources that are present', () => {
  const html=read('web/index.html');
  const files=[...html.matchAll(/(?:href|src)="([^"]+)"/g)].map(m=>m[1]);
  const styles=files.filter(name=>name.endsWith('.css'));
  assert.equal(styles.length,2);
  assert.equal(files.filter(name=>name.endsWith('.js')).length,6);
  for (const sheet of styles) {
    for (const match of read('web/'+sheet).matchAll(/url\((assets\/[^)]+)\)/g)) files.push(match[1]);
  }
  for (const file of files) {
    assert.ok(fs.statSync(path.join(__dirname,'../web',file)).isFile(),file);
  }
});

test('First visit uses English, and a language choice survives a reload', () => {
  const vm = require('node:vm');
  const store = new Map();
  const html = read('web/index.html');
  assert.match(html, /<html lang="en">/);
  function openApp() {
    const events = [];
    const elements = {'#app': {}, '#header': {}, '#modal': {}, '.lang': {focus(){}}};
    const document = {
      documentElement: {lang:'en',dataset:{}},
      querySelector: id => elements[id],
      addEventListener: (name, listener) => { if(name==='click') events.push(listener); }
    };
    const localStorage = {
      getItem: k => store.get(k) ?? null,
      setItem: (k, v) => store.set(k,v)
    };
    const PicoUI = {install(api) {this.api=api;}, mount(){}};
    vm.runInNewContext(read('web/app.js'),{document,PT,Trail,localStorage,PicoUI});
    return {
      toggle() {
        const target={closest:q=>q==='button[data-act]' ? {dataset:{act:'lang'}} : null};
        for (const fn of events) fn({target});
      },
      check(es) {
        assert.equal(document.documentElement.lang, es?'es':'en');
        assert.equal(PicoUI.api.spanish(), es);
        assert.equal(document.title, es?'Prooftrail · Práctica profesional':'Prooftrail · Career practice');
        assert.ok(elements['#app'].innerHTML.includes(es?'Tu ruta de aprendizaje':'Your learning path'));
        assert.ok(elements['#header'].innerHTML.includes(es?'Mi perfil':'My profile'));
      }
    };
  }
  const first=openApp();
  first.check(false);
  first.toggle();
  first.check(true);
  const returning=openApp();
  returning.check(true);
  returning.toggle();
  openApp().check(false);
  const key='prooftrail:personal:1';
  const saved=JSON.parse(store.get(key));
  delete saved.es;
  store.set(key,JSON.stringify(saved));
  openApp().check(false);
});

const {test}=require('node:test');
const assert=require('node:assert/strict');
require('../web/classifier');require('../web/engine');
const {analyze,classify,plan,challenge,grade,roles,minutes}=PT;
const profile=()=>({role:'data',cv:'SQL joins\nExcel\nData cleaning\nStatistics',edits:{},passes:{clean:{},sheets:{}},misses:{},budget:10});
test('11 sklearn scores agree with JS to 1e-6',()=>{
 for(const {phrase,top_label,top_score} of require('../ml/parity.json')){
  const pred=classify(phrase);
  assert.ok(Math.abs(pred.score-top_score)<1e-6,phrase);
  assert.equal(pred.raw,top_label,phrase);
 }
});
test('negation, aspirations and unknown strings are suppressed',()=>{
 for(const x of ['No sé SQL y Excel','never used SQL','I am learning Excel','nunca usé Tableau','I want to learn SQL','','zzz1234','constructor'])assert.deepEqual(analyze(x),{},x);
});
test('multilingual lists, repeated mentions and full source excerpts',()=>{
 const out=analyze('SQL y Excel. SQL joins. Medí la varianza. Power BI');
 assert.deepEqual(Object.keys(out).sort(),['sheets','sql','stats','viz']);
 assert.equal(analyze('I joined customer and order tables with SQL.').sql.text,'I joined customer and order tables with SQL');
});
test('guard against accidental data leakage and evaluation drift',()=>{
 const r=require('../ml/evaluate.cjs'), published=require('../ml/results.json');
 assert.deepEqual(r,published);assert.equal(r.training,188);assert.equal(r.holdout.n,54);
});
test('SQL grading checks the method and the amount separately',()=>{
 const p=profile(), t=challenge('sql',42);
 assert.equal(plan(p).done,2);assert.equal(plan(p).left[0].id,'sql');
 assert.equal(t.options[t.correct],'LEFT JOIN on customer ID');
 assert.equal(t.answer,85);assert.ok(!grade(t,t.correct,65).passed);
 assert.ok(!grade(t,(t.correct+1)%3,85).passed);assert.ok(grade(t,t.correct,85).passed);
 p.passes.sql={seed:42};assert.equal(plan(p).done,3);assert.equal(plan(p).left[0].id,'stats');
});
test('manual corrections affect recommendations only',()=>{
 const p=profile();p.edits={sql:false,stats:false,viz:true};
 assert.equal(plan(p).left[0].id,'viz');assert.equal(plan(p).done,2);
 p.misses.metrics=1;assert.equal(plan(p).left[0].id,'metrics');
});
test('repeated mentions and role switching never multiply credit',()=>{
 const p=profile();p.cv='SQL. '.repeat(100);
 assert.equal(plan(p).done,2);p.role='product';assert.equal(plan(p).done,0);
 p.role='business';assert.equal(plan(p).done,2);
});
test('1,152 combinations of role, completion mask and time budget',()=>{
 for(const [role,ids] of Object.entries(roles))for(let mask=0;mask<64;mask++)for(const budget of [5,10,15,20,25,30]){
  let p={...profile(),role,budget,passes:{}};
  ids.forEach((id,i)=>{if(mask&(1<<i))p.passes[id]={}});
  const {today,left,done}=plan(p);
  assert.equal(left.length+done,6);assert.ok(today.reduce((s,x)=>s+x.minutes,0)<=budget);
  assert.ok(today.every(x=>!p.passes[x.id]));assert.equal(today[0],left[0]);
  const best=(i,t)=>i===left.length?0:Math.max(best(i+1,t),t>=left[i].minutes?left[i].priority+best(i+1,t-left[i].minutes):0);
  if(left.length)assert.equal(today.reduce((s,x)=>s+x.priority,0),left[0].priority+best(1,budget-left[0].minutes));
 }
});
const sum=arr=>arr.reduce((a,b)=>a+b,0);
const oracle={
 sql:r=>sum(r.filter(x=>!['C11','C12','C13'].includes(x[1])).map(x=>x[2])),
 clean:r=>sum([...new Map(r.map(x=>[x[0],x[2]])).values()]),
 sheets:r=>sum(r.map(x=>x[1]==='Lima'?x[2]:0)),
 stats:r=>r.map(x=>x[1]).sort((a,b)=>a-b)[2],
 viz:r=>r.at(-1)[1]-r[0][1],
 ab:r=>Math.round(100*(r[1][2]/r[1][1]-r[0][2]/r[0][1])),
 metrics:r=>Math.round(100*r[1][1]/r[0][1]-100),
 funnel:r=>Math.round(r[2][1]*100/r[0][1])
};
for(const id of Object.keys(minutes))test(id+' • 100 seeds in English and Spanish',()=>{
 const choices=new Set();
 for(let n=0;n<100;n++){
  const t=challenge(id,n*9781),es=challenge(id,n*9781,true);
  assert.equal(t.answer,oracle[id](t.rows));assert.equal(t.answer,es.answer);assert.equal(t.correct,es.correct);
  assert.equal(t.options.length,3);assert.ok(grade(t,t.correct,t.answer).passed);
  assert.ok(!grade(t,t.correct,'').passed);assert.ok(!grade(t,t.correct,t.answer+1).passed);
  choices.add(t.correct);
 }
 assert.equal(choices.size,3);
});

const fs=require('node:fs'),path=require('node:path');
require('../web/classifier');require('../web/engine');
function read(name){
 let label;
 const cases=[];
 for(const row of fs.readFileSync(path.join(__dirname,name+'.txt'),'utf8').split(/\r?\n/)){
  if(row.startsWith('['))label=row.slice(1,-1);else if(row)cases.push({text:row,label});
 }
 return cases;
}
const keys={sql:/\bsql\b/i,clean:/clean|limpi|duplic/i,sheets:/excel|sheets|spreadsheet/i,viz:/tableau|power bi|dashboard|gr[aá]fic|charts?/i,stats:/media[n ]|median|statistic|estad[ií]stic/i,metrics:/kpi|revenue|ingreso/i,ab:/a\/b|exper[ií]ment/i,funnel:/funnel|embudo|conversi[oó]n/i};
const baseline=s=>Object.keys(keys).find(k=>keys[k].test(s))||'other';
const run=(cases,fn)=>{
 const result=cases.map(c=>({...c,guess:fn(c.text)}));
 const errors=result.filter(r=>r.label!==r.guess);
 const counts=PT_MODEL.labels.map(k=>{
  const tp=result.filter(r=>r.label===k&&r.guess===k).length;
  const n=result.filter(r=>r.label===k).length,p=result.filter(r=>r.guess===k).length;
  return {class:k,correct:tp,actual:n,predicted:p,f1:(2*tp/(n+p))};
 });
 const right=cases.length-errors.length;
 return {n:cases.length,correct:right,accuracy:right/cases.length,macroF1:counts.reduce((a,c)=>a+c.f1,0)/counts.length,counts,errors};
};
const holdout=read('challenge'),corpus=read('corpus');
if (holdout.some(x=>corpus.some(y=>y.text.toLowerCase()===x.text.toLowerCase()))) throw Error('Duplicate across sets');
const report={training:corpus.length,holdout:run(holdout,s=>PT.classify(s).label),keywordBaseline:run(holdout,baseline)};
if(require.main===module)console.log(JSON.stringify(report,null,2));
module.exports=report;

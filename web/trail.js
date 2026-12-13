/* Derivations for the interactive trail. Reuse the actual planner for previews. */
(function(root){
  'use strict';
  const samples={
    sql:['I joined customer and order tables with SQL.','Crucé tablas de clientes y pedidos con SQL.'],
    viz:['I built charts in Power BI.','Creé gráficos en Power BI.'],
    stats:['I calculated the median.','Calculé la mediana.'],
    metrics:['I tracked monthly revenue growth.','Calculé el crecimiento de los ingresos.'],
    ab:['I ran an A/B test.','Realicé una prueba A/B.'],
    funnel:['I analyzed conversion funnels.','Comparé las tasas de conversión.'],
    sheets:['I built pivot tables in Excel.','Creé tablas dinámicas en Excel.'],
    clean:['Removed duplicate customer records.','Eliminé registros duplicados.'],
    none:['I have never used SQL.','No sé SQL.']
  };
  const route=p=>[...p.order.filter(x=>x.passed),...p.left];
  function comparison(state,line){
    // A one-line résumé replaces all mentions for this preview only.
    const copy={...state,cv:String(line).slice(0,240),edits:{}};
    const p=PT.plan(copy);
    return {first:p.left[0]?.id||null,detected:Object.keys(p.signals),done:p.done,
      ranking:p.left.map(x=>({id:x.id,priority:x.priority,claimed:!!x.claimed,retry:!!x.retry}))};
  }
  function factors(state,item){
    return {role:6-PT.roles[state.role].indexOf(item.id),mention:item.claimed?4:0,retry:item.retry?7:0};
  }
  function presets(p){
    const ids=p.left.map(x=>x.id);
    const alternate=ids.find(x=>x==='viz'&&x!==ids[0])||ids[1];
    return [ids[0],alternate,'none'].filter(Boolean);
  }
  // Both layouts visit the same exercises in the same keyboard order.
  const layouts={
    wide:[[10,58],[26,25],[42,52],[58,22],[74,54],[90,24]],
    small:[[17,18],[50,26],[83,16],[83,65],[50,74],[17,63]]
  };
  function links(layout){
    return layouts[layout].slice(1).map(([x,y],i)=>{
      const [a,b]=layouts[layout][i],mid=(x+a)/2;
      return a===x?`M ${a} ${b} C 102 ${b}, 102 ${y}, ${x} ${y}`:
        `M ${a} ${b} C ${mid} ${b}, ${mid} ${y}, ${x} ${y}`;
    });
  }
  root.Trail={route,comparison,presets,factors,layouts,links,sample:(id,es)=>samples[id][es?1:0]};
})(globalThis);


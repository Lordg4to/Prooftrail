/* Browser + Node. No network, tracking, eval or remote model. */
(function(){
'use strict';
const M=globalThis.PT_MODEL;
const roles={
  data:['sql','clean','sheets','viz','stats','metrics'],
  product:['funnel','ab','sql','metrics','stats','viz'],
  business:['metrics','sheets','viz','clean','funnel','sql']
};
const minutes={sql:5,clean:3,sheets:4,viz:3,stats:4,metrics:4,funnel:5,ab:4};
const flat=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^\x00-\x7F]/g,'');
const skip=new Set('a an and for from the with by my in i on of at to de del con el un una los las la en y por para al mi'.split(' '));
function classify(s) {
 const words=(flat(s).match(/[a-z0-9]+/g)||[]).filter(x=>!skip.has(x)), terms=words.slice();
 for (let w of words) if(w.length>=4) for(let i=0;i<w.length;i++) terms.push('~'+('$'+w+'$').slice(i,i+3));
 const vec=new Map();
 for(const t of terms)if(Object.hasOwn(M.terms,t))vec.set(t,(vec.get(t)||0)+M.terms[t][0]);
 const norm=Math.sqrt([...vec.values()].reduce((s,x)=>s+x*x,0));
 const logits=M.bias.slice();
 for(const [t,f] of vec) for(let i=0;i<logits.length;i++) logits[i]+=f/norm*M.terms[t][i+1];
 const z=logits.reduce((s,x)=>s+Math.exp(x),0);
 const rank=logits.map((x,i)=>({id:M.labels[i],score:Math.exp(x)/z})).sort((a,b)=>b.score-a.score);
 const {score,id}=rank[0];
 const negative=/\b(no|not|never|without|cannot|don't|haven't|sin|nunca|aprender|learning|learn|aprendiendo|beginner)\b/.test(flat(s));
 const reject=!norm||score<.29||score-rank[1].score<.075||negative;
 return {label:reject?'other':id,score,negative,raw:id};
}
function analyze(text){
 const found={};
 for(const line of text.slice(0,3500).split(/[.;,|\n•]+|\s+(?:but|pero)\s+/i)){
   if(!line.trim())continue;
   const whole=classify(line);
   if(whole.negative)continue;
   const parts=line.split(/\s+(?:and|y)\s+/i);
   const matches=parts.length===1?[whole]:parts.map(classify);
   if(!matches.some(x=>x.label!=='other'))matches.push(whole);
   for(const {label,score} of matches){
     if(label!=='other' && (!found[label]||found[label].score<score)) found[label]={text:line.trim(),score};
   }
 }
 return found;
}
function plan(state){
 const ids=roles[state.role],signals=analyze(state.cv);
 for(const [id,v] of Object.entries(state.edits||{}))if(v)signals[id]={manual:true};else delete signals[id];
 const order=ids.map((id,i)=>{
   const passed=state.passes[id], claimed=signals[id], retry=state.misses[id]&&!passed;
   return {id,passed,claimed,retry,minutes:minutes[id],priority:(6-i)+(claimed?4:0)+(retry?7:0)};
 });
 const left=order.filter(x=>!x.passed).sort((a,b)=>b.priority-a.priority);
 // Exact subset search. Keep the highest priority next exercise, then maximize the remaining value.
 const budget=state.budget||10;
 let today=[],best=-1;
 for(let m=1;m<(1<<left.length);m+=2){
   const subset=left.filter((_,i)=>m&(1<<i));
   if(subset.reduce((s,x)=>s+x.minutes,0)>budget)continue;
   const total=subset.reduce((s,x)=>s+x.priority,0);
   if(total>best){best=total;today=subset;}
 }
 return {order,left,today,done:order.length-left.length,signals};
}
const add=a=>a.reduce((s,v)=>s+v,0);
// Numeric responses are recomputed from each generated dataset. Both decisions must match.
function challenge(id,seed,es=false){
 let z=(seed|0)+5321;
 function rnd(n){z=(Math.imul(z,1664525)+1013904223)>>>0;return Math.floor((z/4294967296)*n)}
 const L=(a,b)=>es?b:a;
 let headers, rows, q, options, answer, why, hint,task;
 const cost=()=>10+rnd(16)*5;
 if(id==='sql'){
   const c=[1,2,3,4,5].map(x=>'C'+(10+x+rnd(1)));
   const keys=[0,3,1,4,rnd(3),rnd(2)];
   rows=keys.map((v,i)=>[101+i,c[v],cost()]); headers=[L('Order','Pedido'),L('Customer','Cliente'),L('Amount','Importe')];
   const valid=c.filter((_,i)=>i!==3&&i!==4);
   task=L('The customer directory contains only ','El directorio de clientes solo contiene ')+valid.join(', ')+L('. Orders are the left table. Keep every order, even if the customer is missing.','. Pedidos es la tabla izquierda. Conserva cada pedido, incluso si falta el cliente.');
   q=L('What is the total amount of orders with no match?','¿Cuánto suman los pedidos sin coincidencia?');
   options=[L('LEFT JOIN on customer ID','LEFT JOIN por cliente'),L('INNER JOIN on customer ID','INNER JOIN por cliente'),L('CROSS JOIN on all rows','CROSS JOIN con todas las filas')];
   const misses=rows.filter(r=>!valid.includes(r[1]));answer=add(misses.map(r=>r[2]));
   why=L('A LEFT JOIN preserves unmatched orders. Sum the amounts for ','LEFT JOIN conserva los pedidos sin cliente. Suma los importes de ')+misses.map(r=>r[1]).join(' + ')+'.';
   hint=L('Look for IDs absent from the directory. Inner joins drop those rows.','Busca los códigos ausentes del directorio. INNER JOIN elimina esas filas.');
 } else if(id==='clean'){
   headers=['ID',L('Store','Tienda'),L('Amount','Importe')];
   rows=[['A1','Sol',cost()],['A2','Luna',cost()],['A3','Sol',cost()],['A4','Río',cost()]];
   const kept=rows.slice(); rows.splice(3,0,rows[rnd(3)]); rows.push(kept[rnd(2)+2]);
   task=L('The export ran twice. Each order ID identifies a single sale. Two stores may have the same amount.','La exportación se repitió. Cada ID identifica una sola venta. Dos tiendas pueden tener el mismo importe.');
   q=L('What is the total after removing duplicates?','¿Cuál es el total sin duplicados?');
   options=[L('Keep one row per ID','Conservar una fila por ID'),L('Remove repeated amounts','Eliminar importes repetidos'),L('Keep one row per store','Una fila por tienda')];
   answer=add(kept.map(r=>r[2]));why=L('Count A1 through A4 once each.','Cuenta una vez cada ID de A1 a A4.');hint=L('The ID is the unique key.','El ID es la clave única.');
 } else if(id==='sheets'){
   headers=['#',L('A · Team','A · Equipo'),L('B · Units','B · Unidades')]; rows=['Lima','Cusco','Lima','Lima','Cusco'].map((x,i)=>[i+2,x,cost()]);
   task=L('Your workbook contains units sold by each team. Find the total for Lima only.','Tu hoja contiene las unidades vendidas por equipo. Calcula el total solo para Lima.');
   q=L('How many units did Lima sell?','¿Cuántas unidades vendió Lima?');
   options=['SUMIF(A2:A6,"Lima",B2:B6)','SUM(B2:B6)','COUNTIF(A2:A6,"Lima")'];
   answer=add(rows.filter(r=>r[1]==='Lima').map(r=>r[2]));why=L('SUMIF adds units in rows 2, 4 and 5.','SUMIF (SUMAR.SI) suma las unidades de las filas 2, 4 y 5.');hint=L('Use a conditional sum. Use the city as the condition.','Usa una suma condicional según la ciudad.');
 } else if(id==='viz'){
   headers=[L('Week','Semana'),L('Visitors','Visitantes')];rows=Array.from({length:5},(_,i)=>[i+1,(i+1)*100+cost()]);
   task=L('Show the trend of weekly visitors over time. Pick the clearest chart for a continuous sequence.','Muestra la tendencia de visitas semanales a lo largo del tiempo. Elige un gráfico para una serie continua.');
   q=L('How many more visitors came in week 5 than week 1?','¿Cuántas visitas más hubo en la semana 5 que en la 1?');
   options=[L('Line chart','Gráfico de líneas'),L('Pie chart','Gráfico circular'),L('Single total','Total único')];
   answer=rows[4][1]-rows[0][1];why=L('A line connects time points. Subtract week 1 from week 5.','Las líneas conectan los puntos en el tiempo. Resta la semana 1 de la 5.');hint=L('Compare the first and last values.','Compara el primer y el último valor.');
 } else if(id==='stats'){
   headers=[L('Parcel','Paquete'),L('Minutes','Minutos')];rows=[18+rnd(4),10+rnd(4),200+rnd(30),24+rnd(5),14+rnd(4)].map((x,i)=>[i+1,x]);
   task=L('A delayed parcel skews delivery times. Use the middle observation to describe a typical delivery.','Un retraso altera el promedio. Usa la observación central para describir una entrega típica.');
   options=[L('Median','Mediana'),L('Mean','Media'),L('Range','Rango')];q=L('What is the typical time in minutes?','¿Cuál es el tiempo típico en minutos?');
   const a=rows.map(r=>r[1]).sort((a,b)=>a-b);answer=a[2];why=L('The median is the third value when sorted. ','La mediana es el tercer valor en orden. ')+a.join(', ')+'.';hint=L('Sort the five times before choosing the middle.','Ordena los cinco tiempos antes de elegir el central.');
 } else if(id==='metrics'){
   headers=[L('Month','Mes'),L('Revenue','Ingresos')]; const n=2+rnd(12),d=2+rnd(9);rows=[['01',n*100],['02',n*(100+5*d)]];
   task=L('Report revenue growth from month 1 to month 2 as a percentage of the original revenue.','Calcula el crecimiento del mes 1 al 2 como porcentaje del ingreso inicial.');
   q=L('What is the percentage growth? Enter 25 for 25%.','¿Cuál es el crecimiento porcentual? Escribe 25 para 25 %.');
   options=[L('Change ÷ initial × 100','Cambio ÷ inicial × 100'),L('Change ÷ final × 100','Cambio ÷ final × 100'),L('Final ÷ initial × 100','Final ÷ inicial × 100')];
   answer=5*d;why=L('Divide the difference by month 1 and multiply by 100.','Divide la diferencia entre el mes 1 y multiplica por 100.');hint=L('Start with month 1 as the baseline.','El mes 1 es la referencia.');
 } else if(id==='ab'){
   headers=[L('Group','Grupo'),L('Users','Usuarios'),L('Sales','Ventas')];const a=5+rnd(10),b=a+1+rnd(6);rows=[['A',200,2*a],['B',300,3*b]];
   task=L('A and B used different checkouts. Measure the gap between purchase rates. Choose a fair way to assign users in the next test.','A y B usaron pagos distintos. Compara tasas de compra y elige un reparto justo para la próxima prueba.');
   q=L('By how many percentage points does B exceed A?','¿En cuántos puntos porcentuales supera B a A?');
   options=[L('Random assignment','Asignación aleatoria'),L('Only VIPs in B','Solo clientes VIP en B'),L('Weekends in A','Solo fines de semana en A')];answer=b-a;
   why=L('Randomize to limit selection bias. Subtract rates, not counts. ','Aleatoriza para limitar el sesgo. Resta las tasas. ')+b+'% − '+a+'%.';hint=L('Divide sales by users for each group.','Divide las ventas entre los usuarios de cada grupo.');
 } else if(id==='funnel'){
   headers=[L('Stage','Etapa'),L('Users','Usuarios')];const n=1+rnd(5);rows=[[L('Visits','Visitas'),100*n],[L('Cart','Carrito'),(24+rnd(12))*n],[L('Purchase','Compra'),(4+rnd(12))*n]];
   task=L('Track the full path from visit to purchase. Pick the transition with the largest loss in people.','Analiza el recorrido de visitas a compras. Elige la transición que pierde más personas.');
   q=L('What percent of visitors purchased? Enter 10 for 10%.','¿Qué porcentaje de visitantes compró? Escribe 10 para 10 %.');
   options=[L('Visits to cart','Visitas a carrito'),L('Cart to purchase','Carrito a compra'),L('Equal losses','Pérdidas iguales')];answer=rows[2][1]/n;
   why=L('Visits to cart loses the most people. Divide purchases by visits and multiply by 100.','La mayor pérdida es antes del carrito. Divide compras entre visitas y multiplica por 100.');hint=L('Compare absolute losses. Use visits as the denominator.','Compara las pérdidas absolutas. Usa las visitas como denominador.');
 } else throw new Error('Unknown exercise');
 const correct=rnd(3);options.unshift(...options.splice(3-correct,correct));
 return {headers,rows,task,q,options,answer,correct,why,hint};
}
function grade(t,opt,number){
 const method=opt===t.correct;
 const result=String(number).trim()!==''&&Number(number)===t.answer;
 return {method,result,passed:method&&result};
}
globalThis.PT={roles,minutes,classify,analyze,plan,challenge,grade};
})();

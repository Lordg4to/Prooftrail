/* Pico's offline help index. No requests or chat storage.
   Intent retrieval is separate from the original résumé classifier and grader. */
(function (root) {
  'use strict';

  const examples = {
    start: [
      'hi hello help', 'hola buenos dias', 'hola pico', 'ayuda', 'what can you do',
      'que puedo hacer aqui', 'que es prooftrail', 'ayudame a empezar',
      'primera vez', 'soy nuevo', 'no se por donde empezar', 'como empiezo',
      'como funciona', 'how do i start', 'where do i begin', 'first time here',
      'introduccion', 'estoy perdido', 'new here', 'how does it work'
    ],
    tour: [
      'show me around', 'guided tour', 'take a tour', 'walk me through the app',
      'guiame paso a paso', 'recorrido guiado', 'ver tutorial', 'muestrame la aplicacion'
    ],
    cv: [
      'curriculum', 'curriculo', 'hoja de vida', 'editar mi cv', 'como subo mi cv',
      'cargar perfil', 'crear mi perfil', 'mi experiencia', 'sin experiencia laboral',
      'no tengo cv', 'como agrego mis habilidades', 'como personalizo mi perfil',
      'my profile', 'edit my resume', 'upload resume', 'change my skills', 'add cv',
      'no work experience', 'how to personalize', 'my profile', 'mi perfil'
    ],
    role: [
      'change role', 'career path', 'which role should i choose', 'pick a role',
      'analyst roles', 'target role', 'career options', 'cambiar el puesto', 'carrera',
      'que puesto elijo', 'quiero otro rol', 'como elijo mi objetivo', 'elegir perfil profesional'
    ],
    plan: [
      'plan', 'mi plan de hoy', 'cuanto tiempo tengo', 'cuanto dura', 'practica de hoy',
      'tengo poco tiempo', 'minutos', 'tiempo disponible', 'today plan', 'schedule',
      'how long does it take', 'my study plan', 'minutes', 'time budget'
    ],
    next: [
      'siguiente', 'que me recomiendas', 'que sigue', 'reto recomendado', 'siguiente reto',
      'que hago ahora', 'que debo practicar', 'what next', 'next challenge', 'recommend',
      'what should i practice', 'next step', 'why this', 'por que este reto', 'recomendacion'
    ],
    progress: [
      'como voy', 'mi progreso', 'avance', 'porcentaje', 'mi puntaje', 'como mejoro',
      'que me falta', 'cuantas habilidades complete', 'cuantos complete', 'mis resultados',
      'how am i doing', 'progress', 'my results', 'how is my score calculated', 'what is left', 'score'
    ],
    report: [
      'evidencias', 'informe', 'descargar', 'exportar', 'imprimir', 'pdf', 'json',
      'certificado', 'download report', 'my evidence', 'print', 'export', 'certificate'
    ],
    hint: [
      'dame una pista', 'no entiendo este ejercicio', 'no se resolverlo', 'otra pista',
      'me equivoque', 'dame la respuesta', 'solucion', 'estoy atascado', 'no entiendo',
      'give me a hint', 'another hint', 'help with this exercise', 'stuck', 'what is the answer'
    ],
    privacy: [
      'datos personales', 'donde se guarda mi cv', 'privacidad', 'es seguro', 'necesito internet',
      'sin conexion', 'offline', 'privacy', 'safe', 'where is my information stored', 'is my resume private'
    ],
    reset: [
      'borrar datos', 'borrar mi perfil', 'volver a empezar', 'reiniciar', 'desde cero',
      'start over', 'clear my profile', 'erase data', 'reset'
    ],
    language: [
      'idioma', 'en espanol', 'cambiar a ingles', 'language', 'english', 'spanish', 'switch language'
    ],
    lab: [
      'practicar', 'ejercicios', 'ver retos', 'laboratorio de practica', 'ver las habilidades',
      'challenges', 'exercises', 'practice lab', 'practice again', 'explore skills'
    ],
    model: [
      'inteligencia artificial', 'modelo', 'como detecta habilidades', 'como funciona la ia',
      'machine learning', 'algorithm', 'ai model', 'how are skills detected'
    ]
  };

  function flat(s) {
    return s.slice(0, 320).toLowerCase().normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  }

  // Cosine retrieval with higher weights on rarer words. Character trigrams
  // help with spelling variants in both languages.
  const stop = new Set('de a el la los las en un una me mi te que con por y i how my a to do is you the can please favor'.split(' '));
  function features(text) {
    const words = flat(text).split(' ').filter(t => t && !stop.has(t));
    const tf = new Map();
    for (const w of words) {
      tf.set(w, 2);
      if (w.length < 4) continue;
      const pad = '^' + w + '$';
      for (let i = 0; i < w.length; i++) tf.set('~' + pad.slice(i,i+3), 0.65);
    }
    return tf;
  }
  const docs = Object.entries(examples).flatMap(([intent, lines]) =>
    lines.map(line => ({intent, terms:features(line)})));
  const df = new Map();
  for (const {terms} of docs)
    for (const t of terms.keys()) df.set(t, (df.get(t)||0)+1);
  function weights(terms) {
    let sum = 0;
    for (const [t,count] of terms) {
      const v=count*(1+Math.log((1+docs.length)/(1+(df.get(t)||0))));
      terms.set(t,v);
      sum+=v*v;
    }
    for (const [t,v] of terms) terms.set(t,v/Math.sqrt(sum));
    return terms;
  }
  docs.forEach(d => weights(d.terms));

  const skills = {
    sql:/\b(sql|joins?|cruces|postgresql|mysql)\b/,
    sheets:/\b(excel|sheets|spreadsheets?|hojas? de calculo|sumif|sumar si)\b/,
    stats:/\b(estadistica[s]?|statistics|mediana?|median|promedio|mean|outlier)\b/,
    clean:/\b(duplicados|duplicates|cleaning|limpieza|depurar|deduplication)\b/,
    metrics:/\b(metrics|metricas|kpi|kpis|ingresos|growth|crecimiento)\b/,
    ab:/\b(a b|experimento|experiments?|variantes|randomization)\b/,
    viz:/\b(power bi|tableau|graficos?|visualization|visualizacion|charts?|dashboards?)\b/,
    funnel:/\b(funnel[s]?|conversion|embudo[s]?|retencion|carrito)\b/
  };

  function intent(question) {
    const q=flat(question);
    if (!q) return {kind:'unknown'};
    if (/\b\d+\s*[x]\s*\d+\b/.test(q)) return {kind:'unknown'};
    const words={un:1,one:1,dos:2,two:2,tres:3,three:3,cuatro:4,four:4,cinco:5,five:5,
      diez:10,ten:10,quince:15,fifteen:15,veinte:20,twenty:20,veinticinco:25,treinta:30,thirty:30};
    const spoken=q.match(/\b([a-z]+) (?:minutos?|minutes?)\b/);
    if(spoken&&Object.hasOwn(words,spoken[1]))return {kind:'plan',limit:words[spoken[1]]};
    const limit=q.match(/\b(\d{1,3})\s*(?:m|min|mins|minutos?|minutes?)\b/);
    if (limit) return {kind:'plan',limit:Number(limit[1])};
    if (/\b(borrar|reinicia\w*|reset|delete|restore|restaurar|desde cero|volver a empezar|start over|de cero)\b/.test(q)) return {kind:'reset'};
    if (/\b(seguro|privado|privada|privacidad|guardan?|private|privacy|safe|stored|saved|mis datos|datos personales|my data|sin conexion|offline|internet)\b/.test(q)) return {kind:'privacy'};
    if (/\b(evidencias?|evidence|report|pdf|json|informe|export\w*|descarg\w*|imprim\w*|certific\w*)\b/.test(q)) return {kind:'report'};
    if (/\b(paso a paso|ayuda\w*|como resuelvo|help)\b.*\b(este reto|el reto|este ejercicio|el ejercicio|this exercise|this challenge)\b/.test(q))return {kind:'hint'};
    if (/\b(recorrido|tour|guiame|tutorial|paso a paso)\b/.test(q)) return {kind:'tour'};
    if (/\b(idioma|english|spanish|ingles|espanol)\b/.test(q)) return {kind:'language'};
    if (/\b(cv|curriculo|curriculum|resume|perfil|profile|hoja de vida)\b/.test(q)) return {kind:'cv'};
    if (/\b(data analyst|analista de datos|business analyst|analista de negocios|product analyst|analista de producto|puesto|roles?|rol)\b/.test(q)) return {kind:'role'};
    const skill=Object.keys(skills).find(id=>skills[id].test(q));
    if (/\b(pista[s]?|hints?|respuesta[s]?|answer|solucion|stuck|atascado|atascada|equivoque)\b/.test(q)) return {kind:'hint',skill};
    if (skill) return {kind:'skill',skill};
    if (/\b(progreso|avance|progress|score|puntaje|me falta|como voy)\b/.test(q)) return {kind:'progress'};
    if (/\b(ia|inteligencia artificial|algoritmo|ai|modelo|machine learning)\b/.test(q)) return {kind:'model'};
    if (/\b(recom\w*|siguiente|next|why this|por que este|que sigue)\b/.test(q)) return {kind:'next'};
    if (/\b(plan|tiempo|minutes?|minutos?|time)\b/.test(q)) return {kind:'plan'};
    if (/\b(que hago ahora|que debo practicar|what should i practice)\b/.test(q)) return {kind:'next'};
    if (/\b(que es esto|que tengo que hacer|quiero aprender|como aprendo a usar|ayuda con la app)\b/.test(q))return {kind:'start'};
    if (/\b(hola|hello|hi|ayuda|ayudas|ayudame|quien eres|como se usa|como puedo usar|no se que hacer|soy nuev[oa]|iniciar|empezar|empiezo|como funciona|que hago|who are you|how do i start|how to start)\b/.test(q)) return {kind:'start'};
    const query=weights(features(q));
    let best=0.50,kind='unknown';
    for (const doc of docs) {
      let score=0;
      for (const [t,w] of doc.terms) score+=w*(query.get(t)||0);
      if (score>best) {best=score;kind=doc.intent;}
    }
    return {kind};
  }

  const concepts={
    sql:['SQL joins link rows from two tables using a common key, such as a customer ID.',
         'Un cruce SQL relaciona filas de dos tablas mediante una clave común, como el código de cliente.'],
    clean:['Data cleaning catches errors such as sales recorded more than once.',
           'La limpieza de datos permite detectar errores, como ventas registradas varias veces.'],
    sheets:['Spreadsheets organize information in cells. Formulas can work on just the rows that meet a condition.',
            'Las hojas de cálculo organizan la información en celdas. Una fórmula puede operar solo sobre las filas que cumplen una condición.'],
    stats:['Statistics can describe a typical value in a set of observations. A single extreme value can affect some measures more than others.',
           'La estadística ayuda a describir un valor típico. Un dato extremo afecta a algunas medidas más que a otras.'],
    metrics:['Business metrics measure performance. A relative change compares a difference to its starting point.',
             'Las métricas de negocio miden el rendimiento. Un cambio relativo compara una diferencia con su punto de partida.'],
    ab:['An A/B test compares two versions under similar conditions to see how each affects an outcome.',
        'Una prueba A/B compara dos versiones en condiciones similares para ver cómo afecta cada una al resultado.'],
    viz:['Data visualization uses charts to reveal patterns, changes or differences in a dataset.',
         'La visualización de datos usa gráficos para mostrar patrones, cambios o diferencias.'],
    funnel:['A conversion funnel tracks how many people move from one step to the next, from the first visit to a purchase.',
            'Un embudo de conversión muestra cuántas personas pasan de una etapa a la siguiente, desde la primera visita hasta la compra.']
  };
  // Give a conceptual hint and a second, practical step. No answer key is passed here.
  const hints={
    sql:[
      ['Put a tick beside each order whose customer appears in the directory. Which rows are left?',
       'Marca cada pedido cuyo cliente aparece en el directorio. ¿Qué filas quedan sin marcar?'],
      ['Add the amounts from the unmarked rows only. Pick the join that keeps the full orders table.',
       'Suma solo los importes de las filas sin marcar. Elige el cruce que conserva todos los pedidos.']
    ],
    clean:[
      ['Compare order IDs. A repeated store name can still mean two different sales.',
       'Compara los códigos de pedido. Una misma tienda puede tener varias ventas.'],
      ['Cover each occurrence after the first for the same ID. Add the amounts still visible.',
       'Tapa las repeticiones de cada código después de su primera aparición. Suma los importes visibles.']
    ],
    sheets:[
      ['Which column tells you which rows belong to Lima? Which column contains the quantities?',
       '¿Qué columna identifica las filas de Lima? ¿Cuál contiene las cantidades?'],
      ['You need a sum with a condition. Use the team as the condition and units as the values.',
       'Necesitas una suma con una condición. Usa el equipo como condición y las unidades como valores.']
    ],
    stats:[
      ['Sort the delivery times from shortest to longest. One long delay can distort the average.',
       'Ordena los tiempos de menor a mayor. Un tiempo muy largo puede alterar el promedio.'],
      ['Cross out the smallest and largest value in pairs until one time remains.',
       'Tacha por parejas el valor más bajo y el más alto hasta que quede solo un tiempo.']
    ],
    metrics:[
      ['Find the amount that changed between the two months. Which month is the starting point?',
       'Halla la diferencia entre los dos meses. ¿Cuál es tu punto de partida?'],
      ['Divide the difference by the starting amount and express that fraction as a percentage.',
       'Divide la diferencia entre el importe inicial y expresa esa fracción como porcentaje.']
    ],
    ab:[
      ['The groups have different sizes. Calculate the fraction of users who bought in each group.',
       'Los grupos tienen tamaños distintos. Halla qué fracción de usuarios compró en cada grupo.'],
      ['Subtract the two percentages. For the next test, avoid assigning people by status or day.',
       'Resta los dos porcentajes. Para la próxima prueba evita separar a las personas por categoría o día.']
    ],
    viz:[
      ['Think about which chart keeps the weeks in order and makes change easy to follow.',
       'Piensa en qué gráfico conserva el orden de las semanas y deja ver la evolución.'],
      ['Look at the endpoints. Subtract the first week’s visits from the final week’s visits.',
       'Mira los extremos. Resta las visitas de la primera semana de las de la última.']
    ],
    funnel:[
      ['Compare the absolute number of people lost between each pair of consecutive steps.',
       'Compara cuántas personas se pierden entre cada par de etapas consecutivas.'],
      ['For overall conversion, divide purchases by visits and convert the fraction to a percentage.',
       'Para la conversión total, divide compras entre visitas y expresa la fracción como porcentaje.']
    ]
  };
  function hint(id, step, es) {
    if (!Object.hasOwn(hints,id)) return '';
    return hints[id][step>0?1:0][es?1:0];
  }

  // Read a sanitized snapshot from the app. Never read résumé text, submitted
  // answers or chat history. Only explicit button presses can launch an action.
  function answer(request, ctx) {
    const {es, left, today, done, roleName, budget, active, view, skills}=ctx;
    const l=(a,b)=>es?b:a;
    const first=left[0];
    const actions=(...keys)=>keys.filter(Boolean);
    const result=(message,...keys)=>({message,actions:actions(...keys)});
    const next=first?'go:'+first.id:'file';
    const completion=l('All six exercises are complete for ','Ya tienes seis ejercicios completados de ')+roleName+'.';
    const lets=l('You can review the results or try a different role.','Puedes revisar los resultados o probar otro puesto.');
    const quick=active?['hint','nextHint','resume']:['tour','next','cv','plan'];
    switch(request.kind) {
      case 'welcome':
        if(active) return result(l('Working on ','Estás practicando ')+skills[active].name+l('? I can help you reason through it without giving away the answer.','. Te ayudo a razonar el ejercicio sin revelar la respuesta.'),...quick);
        if(ctx.profile) return result(l('Use short statements about your projects or classes. You can ask me how to write your first one.','Usa frases cortas sobre tus proyectos o cursos. Puedes preguntarme cómo escribir la primera.'),'cv','privacy','resume');
        if(view==='file') return result(l('I can help you interpret your results or save a copy to share.','Puedo ayudarte a interpretar tus resultados o guardar una copia para compartir.'),'progress','report','next');
        if(view==='lab')return result(l('Pick a skill or tell me how many minutes you have. I can help you choose an exercise.','Elige una habilidad o dime cuántos minutos tienes. Te ayudo a elegir un ejercicio.'),'plan','next','progress');
        if(!first) return result(completion+' '+lets,'file','role');
        if(!done&&!first.retry&&!first.mentioned)return result(l('Hi! I’m Pico. Choose a role to get started, or add your résumé to personalize your path.','¡Hola! Soy Pico. Elige un puesto para empezar o añade tu CV para personalizar tu ruta.'),...quick);
        return result(l('Your next challenge is “','Tu próximo reto es «')+first.title+l('”. Would you like a hint?','». ¿Quieres una pista?'),next,'hint','plan','tour');
      case 'start':
        return result(l('Choose a role and try the recommended exercise. Select a method and calculate the result. Add a résumé whenever you want to personalize the order.','Elige un puesto y prueba el reto recomendado. Selecciona un método y calcula el resultado. Puedes añadir tu CV cuando quieras para personalizar el orden.'),'tour',next,'cv');
      case 'tour': return result(l('I’ll walk you through the main controls in four steps.','Te mostraré los controles principales en cuatro pasos.'),'tour');
      case 'next': {
        if(!first)return result(completion+' '+lets,'file','role');
        const reason=first.retry?l('You have an unfinished attempt. You can pick up the same exercise again.','Tienes un intento pendiente. Puedes retomar el mismo ejercicio.'):
          first.mentioned?l('Your profile mentions this skill. Completing the exercise adds a result to your record.','Tu perfil menciona esta habilidad. Al completar el ejercicio añadirás un resultado a tus evidencias.'):
          l('It has the highest remaining priority for your target role.','Es la habilidad pendiente con mayor prioridad para tu puesto.');
        return result(first.title+' · '+first.minutes+' min. '+reason,next,'plan');
      }
      case 'progress':
        return result(l('You’ve completed ','Completaste ')+done+l(' of 6 exercises for ',' de 6 ejercicios de ')+roleName+' ('+Math.round(done/6*100)+'%).'+
          (left.length?l(' You can still practice ',' Te queda practicar ')+left.map(x=>x.name).join(', ')+'.':''),'file',first&&next);
      case 'plan': {
        if(!first)return result(completion+' '+lets,'file','role');
        const n=request.limit??budget;
        if(n<1||n>30)return result(l('Try an estimate between 1 and 30 minutes. The main planner uses five-minute increments.','Prueba con un tiempo entre 1 y 30 minutos. El plan principal usa intervalos de cinco minutos.'),'plan');
        let tasks=today;
        if(n!==budget) {
          // A temporary plan may be shorter than the top exercise.
          tasks=ctx.preview(n);
          if(!tasks.length) tasks=left.filter(t=>t.minutes<=n).slice(0,1);
        }
        if(!tasks.length)return result(l('Your shortest remaining exercise takes ','Tu ejercicio pendiente más corto dura ')+Math.min(...left.map(t=>t.minutes))+l(' min. You can review earlier work in the meantime.',' min. Mientras tanto, puedes repasar tus evidencias.'),'file','lab');
        const used=tasks.reduce((s,t)=>s+t.minutes,0);
        return result(l('I suggest ','Te propongo ')+used+l(' minutes of practice.',' minutos de práctica.')+'\n'+tasks.map(t=>'• '+t.name+' · '+t.minutes+' min').join('\n'),
          'go:'+tasks[0].id, n!==budget && n%5===0 && 'budget:'+n,'lab');
      }
      case 'skill':
      case 'hint': {
        const id=request.skill||active||first?.id;
        if(!id)return result(completion+' '+lets,'lab');
        const item=skills[id];
        if(!item)return result(l('Choose a skill from your current path.','Elige una habilidad de tu ruta actual.'),'lab');
        const intro=request.kind==='skill'?concepts[id][es?1:0]+' ':'';
        if(!item.available)return result(intro+item.name+l(' belongs to another path. Choose one of these roles to practice it.',' pertenece a otra ruta. Elige uno de estos puestos para practicarla.'),...item.roles.map(x=>'role:'+x));
        if(intro)return result(intro.trim(),'hint:'+id,active===id?'resume':'go:'+id);
        return result(item.name+' · '+hint(id,request.step,es),!request.step&&'more:'+id,active===id?'resume':'go:'+id);
      }
      case 'cv': return result(l('Paste one experience per line in Edit résumé. Class projects count too. For example, “I built pivot tables in Excel.” Review the suggested skills before saving.','Pega una experiencia por línea en Editar CV. También cuentan los proyectos de clase. Por ejemplo, «Creé tablas dinámicas en Excel». Revisa las habilidades sugeridas antes de guardar.'),
        ctx.profile?'resume':'profile','privacy');
      case 'role': return result(l('Choose Data Analyst for queries and data quality, Product Analyst for conversion and experiments, or Business Analyst for revenue and reporting. Shared skills retain their results.','Elige Analista de datos para consultas y limpieza, de producto para conversión y experimentos, o de negocios para ingresos e informes. Las habilidades compartidas conservan sus resultados.'),'role:data','role:product','role:business');
      case 'privacy':return result(l('The model works locally. Your profile and progress stay in this browser when storage is available. Avoid personal details on shared computers. Pico clears this chat when you close it.','El modelo funciona de forma local. El perfil y el progreso se guardan en este navegador si hay espacio disponible. Evita datos personales en equipos compartidos. Pico borra el chat al cerrarlo.'),'cv','reset');
      case 'report':return result(l('Open Evidence to review each result. Choose Print / PDF to save a document, or JSON for the data. The export omits résumé text and serves as a practice log.','Abre Evidencias para revisar cada resultado. Elige Imprimir / PDF para guardar un documento o JSON para los datos. El informe omite el texto del CV y registra tu práctica.'),'file','progress');
      case 'lab':return result(l('The practice lab lists the six skills for your role. Filter by progress, try a new task or repeat a completed one with new data.','En Práctica verás las seis habilidades de tu puesto. Filtra por avance, intenta un reto o repite uno con datos nuevos.'),'lab',next);
      case 'model':return result(l('A bilingual classifier looks for eight skills in résumé excerpts. The planner ranks exercises by role, skill mentions and retries. A completed task needs both a correct method and result.','Un clasificador bilingüe reconoce ocho habilidades en el CV. El plan prioriza los retos según el puesto, las menciones y los reintentos. Para completar un reto debes acertar el método y el resultado.'),'next','cv');
      case 'reset':return result(l('Reset data at the bottom of the page clears your résumé and practice history. You can export your results from Evidence first.','La opción Borrar datos al pie de la página elimina tu CV y todo tu avance. Antes puedes exportar tus resultados desde Evidencias.'),'file');
      case 'language':return result(l('Use the globe in the top bar to switch to Spanish. Your progress stays the same.','Usa el globo de la barra superior para cambiar a inglés. Tu avance se conserva.'),'language');
      default: return result(l('I can help with Prooftrail. Try “I have 5 minutes”, “How do I add a résumé?” or the name of a skill like SQL.','Puedo ayudarte con Prooftrail. Prueba «Tengo 5 minutos», «¿Cómo añado mi CV?» o el nombre de una habilidad como SQL.'),...quick);
    }
  }
  root.Pico={intent,answer,hint};
})(globalThis);

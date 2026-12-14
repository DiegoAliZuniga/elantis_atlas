/* Elantris · juegos originales del atlas. No modifican el avance ni la nube. */
const gameCatalog=[
 ['quiz','Desafío del atlas','✦','Pon a prueba lo que sabes de los mapas y los capítulos leídos.'],
 ['memory','Memoria de Elantris','◇','Encuentra parejas de ilustraciones entre cartas ocultas.'],
 ['puzzle','Rompecabezas','▦','Reconstruye una ilustración intercambiando sus piezas.'],
 ['who','¿Quién es?','◉','Identifica personajes por sus retratos y pistas.'],
 ['search','Sopa de letras','⌗','Busca topónimos, personajes y términos conocidos entre las letras.'],
 ['crypto','Criptogramas','⌘','Descifra mensajes originales mediante la sustitución de letras.']
];
let gameMode='menu',gameSession=null,gameOwner='',gameProgress=null;
function gameShuffle(items){const a=items.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function gameArtPool(p=progress){
 const a=arts.filter(x=>x[1]<=p).map(x=>({src:image(x[0]),name:x[2],at:x[1]}));
 const b=newArt.filter(x=>x[1]<=p).map(x=>({src:'art/'+x[0],name:x[2],at:x[1]}));
 return [...a,...b];
}
function gameKnown(p=progress){return portraits.filter(x=>x[1]<=p)}
function gameQuestions(p=progress){
 const result=[];
 const maps=mapData.map(m=>m.name);
 for(const m of mapData){
  for(const pin of m.pins){
   if(mapData.filter(x=>x.pins.some(y=>y[0]===pin[0])).length===1)result.push({prompt:'¿En cuál de los tres mapas del atlas aparece «'+pin[0]+'»?',options:maps,answer:m.name,detail:pin[3],at:-1});
  }
 }
 for(const m of mapData)result.push({prompt:'¿Qué mapa estás viendo?',picture:image(m.p),options:maps,answer:m.name,detail:'Mapa de '+m.name+' · cartografía de la edición ilustrada.',at:-1});
 const known=gameKnown(p), names=known.map(x=>x[0]);
 for(const person of known)if(names.length>=2)result.push({prompt:'¿A quién corresponde esta descripción del atlas?',clue:person[2],options:[person[0],...gameShuffle(names.filter(n=>n!==person[0])).slice(0,3)],answer:person[0],detail:person[2],at:person[1]});
 const read=chapters.filter(c=>c.n<=p), voices=[...new Set(read.map(c=>c.pov))], places=[...new Set(read.map(c=>c.place))];
 for(const c of read){
  if(voices.length>=2)result.push({prompt:'¿De quién es la perspectiva del capítulo '+c.n+'?',options:voices,answer:c.pov,detail:'Ficha del capítulo '+c.n+': '+c.title+'.',at:c.n});
  if(places.length>=2)result.push({prompt:'¿Dónde sitúa el atlas la ficha del capítulo '+c.n+'?',options:[c.place,...gameShuffle(places.filter(n=>n!==c.place)).slice(0,3)],answer:c.place,detail:'Entorno de referencia: '+c.place+'.',at:c.n});
 }
 const extra=[[0,'¿Cómo se llama la transformación de los elantrinos?','Shaod',['Reod','Shaod'],'La Shaod afecta a los elantrinos.'],[0,'¿Cómo se llama el cambio que alteró la ciudad?','Reod',['Shaod','Reod'],'El Reod es el nombre del cambio de la ciudad.'],[3,'¿Qué cargo religioso desempeña Hrathen?','Gyorn',['Arteth','Gyorn'],'Es un gyorn de Shu-Dereth.'],[7,'¿Cómo se llama un signo asociado a la magia?','Aon',['Seón','Aon'],'Un aon es un signo.']];
 for(const [at,prompt,answer,options,detail] of extra)if(at<=p)result.push({at,prompt,answer,options,detail});
 return result;
}
function gameWhoQuestions(p=progress){
 const known=gameKnown(p), names=known.map(x=>x[0]);
 if(names.length<2)return [];
 return known.map(person=>{
  const art=newArt.find(a=>a[4]==='Personajes'&&a[2]===person[0]&&a[1]<=p);
  return {prompt:art?'¿A quién representa este retrato interpretativo?':'¿A quién corresponde esta pista?',picture:art?'art/'+art[0]:null,clue:art?null:person[2],options:[person[0],...gameShuffle(names.filter(n=>n!==person[0])).slice(0,3)],answer:person[0],detail:person[2],at:person[1]};
 });
}
function gameRecords(){const v=readStore(profileKey('game-records'),{});return v&&typeof v==='object'&&!Array.isArray(v)?v:{}}
function gameRecord(id,value,low=false){
 const r=gameRecords(),old=r[id],best=old&&Number.isFinite(old.best)?(low?Math.min(old.best,value):Math.max(old.best,value)):value;
 r[id]={played:(Number(old?.played)||0)+1,best};saveStore(profileKey('game-records'),r);
}
function gameRecordText(id){
 const r=gameRecords();
 if(id==='quiz'||id==='who')return r[id]?'Mejor resultado: '+r[id].best+'% · '+r[id].played+' partidas':'Sin partidas completadas';
 if(id==='search'||id==='crypto'){
  const keys=id==='search'?[10,12,14]:[1,2,3];
  const best=keys.filter(n=>r[id+'-'+n]).map(n=>(id==='search'?n+' × '+n:['','Fácil','Media','Difícil'][n])+': '+r[id+'-'+n].best+(id==='search'?' intentos':' pistas'));
  return best.length?'Récord: '+best.join(' · '):'Sin partidas completadas';
 }
 const keys=id==='memory'?[4,6,8]:[3,4];
 const best=keys.filter(n=>r[id+'-'+n]).map(n=>(id==='memory'?n+' parejas':n+' × '+n)+': '+r[id+'-'+n].best+' movimientos');
 return best.length?'Récord: '+best.join(' · '):'Sin partidas completadas';
}
function gameGuard(){
 if(gameOwner!==profile||gameProgress!==progress){gameOwner=profile;gameProgress=progress;gameSession=null;if(gameMode==='who'&&progress<1)gameMode='menu'}
}
function gameNew(mode=gameMode,settings={}){
 gameGuard();gameMode=mode;
 if(mode==='menu'){gameSession=null;return}
 const base={mode,owner:profile,progress,done:false};
 if(mode==='quiz'||mode==='who'){
  const all=mode==='who'?gameWhoQuestions():gameQuestions();
  const count=Math.min(5,all.length);
  let chosen=gameShuffle(all).slice(0,count);
  if(mode==='quiz'&&progress>=1){const read=all.filter(q=>q.at>=0);if(read.length){const study=gameShuffle(read).slice(0,Math.min(3,read.length,count));chosen=gameShuffle([...study,...gameShuffle(all.filter(q=>!study.includes(q))).slice(0,count-study.length)])}}
  gameSession={...base,questions:chosen.map(q=>({...q,options:gameShuffle(q.options)})),round:0,correct:0,chosen:null};
 }else if(mode==='memory'){
  const pool=gameArtPool(),pairs=Math.min(settings.pairs||4,pool.length),imgs=gameShuffle(pool).slice(0,pairs);
  gameSession={...base,pairs,cards:gameShuffle(imgs.flatMap((a,i)=>[{...a,pair:i},{...a,pair:i}])),flipped:[],found:[],moves:0,pending:false};
 }else if(mode==='puzzle'){
  const pool=gameArtPool(),art=pool.find(x=>x.src===settings.src)||pool.find(x=>x.src==='art/arelon-v22.jpg')||pool[0],size=settings.size===4?4:3;
  let tiles=gameShuffle(Array.from({length:size*size},(_,i)=>i));
  if(tiles.every((n,i)=>n===i))[tiles[0],tiles[1]]=[tiles[1],tiles[0]];
  gameSession={...base,size,art,tiles,selected:null,moves:0,hint:false};
 }else if(mode==='search'){gameSession=searchNew(base,settings)}else if(mode==='crypto'){gameSession=cryptoNew(base,settings)}
}
function gameHeader(title,description){return '<div class="game-top"><button class="outline" data-game-back>← Todos los juegos</button><span class="small">Perfil: '+esc(profiles[profile].name)+'</span></div><h1>'+esc(title)+'</h1><p class="muted">'+esc(description)+'</p>'}
function gameView(){
 gameGuard();
 if(gameMode==='menu')return '<span class="eyebrow">Tiempo de juego</span><h1>Juegos del atlas</h1><p class="muted">Explora, memoriza y pon a prueba tus conocimientos sin adelantarte a tu lectura. Tus resultados son independientes de los del otro perfil.</p><div class="game-menu">'+gameCatalog.map(([id,name,icon,desc])=>{const locked=id==='who'&&progress<1;return '<article class="card game-menu-card"><span class="game-menu-icon" aria-hidden="true">'+icon+'</span><div><h2>'+esc(name)+'</h2><p>'+esc(desc)+'</p><p class="small">'+esc(locked?'Se desbloquea al completar el capítulo 1.':gameRecordText(id))+'</p></div><button data-game-mode="'+id+'" '+(locked?'disabled':'')+'>'+(locked?'Bloqueado':'Jugar')+'</button></article>'}).join('')+'</div><p class="small">Los juegos no cambian tu avance de lectura. Los récords se guardan en este dispositivo, por perfil.</p>';
 if(!gameSession||gameSession.mode!==gameMode)gameNew(gameMode);
 const s=gameSession,info=gameCatalog.find(g=>g[0]===gameMode);
 return gameHeader(info[1],info[3])+(gameMode==='quiz'||gameMode==='who'?gameQuizView(s):gameMode==='memory'?gameMemoryView(s):gameMode==='search'?searchView(s):gameMode==='crypto'?cryptoView(s):gamePuzzleView(s));
}
function gameResult(title,detail){return '<div class="game-result" role="status"><span aria-hidden="true">✦</span><h2>'+esc(title)+'</h2><p>'+esc(detail)+'</p><div class="actions"><button data-game-restart>Jugar otra vez</button><button class="outline" data-game-back>Volver al menú</button></div></div>'}
function gameQuizView(s){
 if(!s.questions.length)return '<div class="mutedbox">Aún no hay suficientes personajes desbloqueados.</div>';
 if(s.done)return '<section class="card cardpad">'+gameResult(s.correct===s.questions.length?'¡Perfecto!':'¡Desafío completado!',s.correct+' de '+s.questions.length+' respuestas correctas · '+Math.round(s.correct/s.questions.length*100)+'%')+'</section>';
 const q=s.questions[s.round], answered=s.chosen!==null;
 return '<section class="card game-play"><div class="game-status"><span>Pregunta '+(s.round+1)+' / '+s.questions.length+'</span><span>Aciertos: '+s.correct+'</span></div><div class="game-meter" aria-hidden="true"><i style="width:'+((s.round+(answered?1:0))/s.questions.length*100)+'%"></i></div><h2>'+esc(q.prompt)+'</h2>'+(q.picture?'<img class="game-question-img" src="'+esc(q.picture)+'" alt="Ilustración de la pregunta">':'')+(q.clue?'<div class="game-clue">'+esc(q.clue)+'</div>':'')+'<div class="game-options">'+q.options.map((o,i)=>'<button class="outline game-option '+(answered?(o===q.answer?'is-correct':o===s.chosen?'is-wrong':''):'')+'" data-game-answer="'+i+'" '+(answered?'disabled':'')+'><span aria-hidden="true">'+String.fromCharCode(65+i)+'</span>'+esc(o)+(answered&&o===q.answer?'<b aria-label="Correcta">✓</b>':'')+'</button>').join('')+'</div>'+(answered?'<div class="game-feedback" role="status"><strong>'+(s.chosen===q.answer?'¡Correcto!':'Respuesta correcta: '+esc(q.answer))+'</strong><p>'+esc(q.detail)+'</p><button data-game-next>'+(s.round+1===s.questions.length?'Ver resultado':'Siguiente pregunta')+'</button></div>':'')+'</section><div class="actions"><button class="outline" data-game-restart>Reiniciar ronda</button></div>';
}
function gameMemoryView(s){
 const options=[4,6,8].filter(n=>n<=gameArtPool().length);
 return '<div class="game-settings"><label for="gamePairs">Dificultad</label><select id="gamePairs">'+options.map(n=>'<option value="'+n+'" '+(n===s.pairs?'selected':'')+'>'+n+' parejas</option>').join('')+'</select><button class="outline" data-game-restart>Nueva partida</button></div><section class="card game-play"><div class="game-status" role="status"><span>Parejas: '+s.found.length/2+' / '+s.pairs+'</span><span>Intentos: '+s.moves+'</span></div><div class="memory-board">'+s.cards.map((a,i)=>{const found=s.found.includes(i),shown=found||s.flipped.includes(i);return '<button class="memory-card '+(shown?'revealed':'')+(found?' matched':'')+'" data-memory-card="'+i+'" aria-label="'+(shown?esc(a.name)+(found?' · pareja encontrada':' · descubierta'):'Carta '+(i+1)+' · oculta')+'" aria-pressed="'+shown+'" '+(found?'aria-disabled="true"':'')+'>'+(shown?'<img src="'+esc(a.src)+'" alt=""><span>'+esc(a.name)+'</span>':'<span class="memory-back">◇</span>')+'</button>'}).join('')+'</div>'+(s.done?gameResult('¡Todas las parejas!',s.moves+' intentos para encontrar '+s.pairs+' parejas.'): '<p class="small">Toca dos cartas. Si coinciden, se quedan descubiertas.</p>')+'</section>';
}
function gamePuzzleView(s){
 const pool=gameArtPool();
 return '<div class="game-settings"><label for="gamePuzzleArt">Ilustración</label><select id="gamePuzzleArt">'+pool.map(a=>'<option value="'+esc(a.src)+'" '+(a.src===s.art.src?'selected':'')+'>'+esc(a.name)+'</option>').join('')+'</select><label for="gamePuzzleSize">Nivel</label><select id="gamePuzzleSize"><option value="3" '+(s.size===3?'selected':'')+'>3 × 3</option><option value="4" '+(s.size===4?'selected':'')+'>4 × 4</option></select><button class="outline" data-game-restart>Mezclar</button></div><section class="card game-play"><div class="game-status" role="status"><span>Piezas colocadas: '+s.tiles.filter((n,i)=>n===i).length+' / '+s.tiles.length+'</span><span>Movimientos: '+s.moves+'</span></div><div class="puzzle-wrap"><div class="puzzle-board" style="--tiles:'+s.size+'">'+s.tiles.map((tile,i)=>{const x=tile%s.size/(s.size-1)*100,y=Math.floor(tile/s.size)/(s.size-1)*100;return '<button class="puzzle-tile '+(s.selected===i?'selected':'')+'" data-puzzle-tile="'+i+'" aria-label="Pieza '+(tile+1)+', posición '+(i+1)+'" aria-pressed="'+(s.selected===i)+'" style="background-image:url(\''+esc(s.art.src)+'\');background-size:'+(s.size*100)+'% '+(s.size*100)+'%;background-position:'+x+'% '+y+'%" '+(s.done?'disabled':'')+'></button>'}).join('')+'</div><div class="puzzle-preview"><button class="outline" data-puzzle-hint aria-expanded="'+s.hint+'">'+(s.hint?'Ocultar referencia':'Ver referencia')+'</button>'+(s.hint?'<img src="'+esc(s.art.src)+'" alt="'+esc(s.art.name)+'">':'')+'<p class="small">Selecciona una pieza y luego otra para intercambiar sus posiciones.</p></div></div>'+(s.done?gameResult('¡Ilustración reconstruida!',s.moves+' intercambios · '+s.size+' × '+s.size):'')+'</section>';
}
function gameRefresh(selector){render();if(selector){const e=$('main').querySelector(selector);if(e&&!e.disabled)e.focus({preventScroll:true})}}
function gameClickMemory(s,i){
 if(s.done||s.pending||s.found.includes(i)||s.flipped.includes(i))return;
 s.flipped.push(i);
 if(s.flipped.length===2){
  s.moves++;const [a,b]=s.flipped;
  if(s.cards[a].pair===s.cards[b].pair){
   s.found.push(a,b);s.flipped=[];
   if(s.found.length===s.cards.length){s.done=true;gameRecord('memory-'+s.pairs,s.moves,true)}
  }else{
   s.pending=true;
   setTimeout(()=>{if(gameSession!==s||s.owner!==profile||s.progress!==progress)return;s.flipped=[];s.pending=false;if(active==='juegos')gameRefresh('[data-memory-card="'+i+'"]')},950);
  }
 }
 gameRefresh('[data-memory-card="'+i+'"]');
}
function gameClickPuzzle(s,i){
 if(s.done)return;
 if(s.selected===null)s.selected=i;
 else if(s.selected===i)s.selected=null;
 else{const a=s.selected;[s.tiles[a],s.tiles[i]]=[s.tiles[i],s.tiles[a]];s.selected=null;s.moves++;if(s.tiles.every((n,j)=>n===j)){s.done=true;gameRecord('puzzle-'+s.size,s.moves,true)}}
 gameRefresh('[data-puzzle-tile="'+i+'"]');
}
function bindGames(){
 if(active!=='juegos')return;
 const main=$('main');
 const bind=(sel,cb)=>main.querySelectorAll(sel).forEach(b=>b.onclick=()=>cb(b));
 bind('[data-game-mode]',b=>{gameNew(b.dataset.gameMode);gameRefresh()});
 bind('[data-game-back]',()=>{gameNew('menu');gameRefresh()});
 bind('[data-game-restart]',()=>{const s=gameSession;gameNew(gameMode,{pairs:s?.pairs,size:s?.size,src:s?.art?.src,level:s?.level,last:s?.original});gameRefresh()});
 const s=gameSession;
 if(!s)return;
 bindWordGames(s,bind);
 bind('[data-game-answer]',b=>{if(s.chosen!==null||s.done)return;const q=s.questions[s.round];s.chosen=q.options[Number(b.dataset.gameAnswer)];if(s.chosen===q.answer)s.correct++;gameRefresh('[data-game-next]')});
 bind('[data-game-next]',()=>{if(s.chosen===null||s.done)return;if(s.round+1>=s.questions.length){s.done=true;gameRecord(s.mode,Math.round(s.correct/s.questions.length*100))}else{s.round++;s.chosen=null}gameRefresh(s.done?'[data-game-restart]':'[data-game-answer="0"]')});
 bind('[data-memory-card]',b=>gameClickMemory(s,Number(b.dataset.memoryCard)));
 bind('[data-puzzle-tile]',b=>gameClickPuzzle(s,Number(b.dataset.puzzleTile)));
 bind('[data-puzzle-hint]',()=>{s.hint=!s.hint;gameRefresh('[data-puzzle-hint]')});
 if($('gamePairs'))$('gamePairs').onchange=()=>{gameNew('memory',{pairs:Number($('gamePairs').value)});gameRefresh('#gamePairs')};
 if($('gamePuzzleArt'))$('gamePuzzleArt').onchange=()=>{gameNew('puzzle',{src:$('gamePuzzleArt').value,size:s.size});gameRefresh('#gamePuzzleArt')};
 if($('gamePuzzleSize'))$('gamePuzzleSize').onchange=()=>{gameNew('puzzle',{src:s.art.src,size:Number($('gamePuzzleSize').value)});gameRefresh('#gamePuzzleSize')};
}

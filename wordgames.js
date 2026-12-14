/* Juegos de palabras del atlas. Contenido desbloqueado por avance de lectura. */
const wordAlphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
function wordNormal(s){return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toUpperCase()}
function wordPool(p=progress){
 const items=[];
 for(const m of mapData)for(const pin of m.pins)items.push({text:pin[0],at:-1});
 for(const w of ['Sycla','Opelon','mapa','costa','ciudad','torres','río','lago','muralla','puerta','atlas'])items.push({text:w,at:-1});
 for(const person of portraits)if(person[1]<=p)items.push({text:person[0],at:person[1]});
 for(const [at,text] of [[0,'Shaod'],[0,'Reod'],[1,'Elantrino'],[1,'Seón'],[3,'Gyorn'],[3,'Arteth'],[3,'Shu-Dereth'],[7,'Aon'],[17,'Esgrima'],[28,'AonDor']])if(at<=p)items.push({text,at});
 const unique=new Map();
 for(const item of items){const word=wordNormal(item.text).replace(/[^A-Z]/g,'');if(word.length>=3&&!unique.has(word))unique.set(word,{...item,word})}
 return [...unique.values()];
}
function searchNew(base,settings){
 const level=[10,12,14].includes(settings.level)?settings.level:10,n=level,count=n===10?6:n===12?8:10;
 let pool=wordPool().filter(w=>w.word.length<=n);
 // Incluir palabras recién desbloqueadas, cuando existen; el resto son cartografía.
 const recent=gameShuffle(pool.filter(w=>w.at>=0)).slice(0,Math.floor(count/2));
 const chosen=[...recent,...gameShuffle(pool.filter(w=>!recent.includes(w))).slice(0,count-recent.length)].sort((a,b)=>b.word.length-a.word.length);
 const dirs=n===10?[[0,1],[1,0]]:n===12?[[0,1],[1,0],[1,1],[-1,1],[0,-1],[-1,0]]:[[0,1],[1,0],[1,1],[-1,1],[0,-1],[-1,0],[-1,-1],[1,-1]];
 for(let trial=0;trial<100;trial++){
  const grid=Array(n*n).fill(''),placed=[];
  for(const item of chosen){
   let candidates=[];
   for(let rr=0;rr<n;rr++)for(let cc=0;cc<n;cc++)for(const [dr,dc] of dirs){
    const er=rr+dr*(item.word.length-1),ec=cc+dc*(item.word.length-1);
    if(er<0||er>=n||ec<0||ec>=n)continue;
    const path=[...item.word].map((_,i)=>(rr+dr*i)*n+cc+dc*i);
    if(path.every((k,i)=>!grid[k]||grid[k]===item.word[i]))candidates.push(path);
   }
   if(!candidates.length)break;
   const path=candidates[Math.floor(Math.random()*candidates.length)];
   path.forEach((k,i)=>grid[k]=item.word[i]);placed.push({...item,path});
  }
  if(placed.length===chosen.length){
   grid.forEach((v,i)=>{if(!v)grid[i]=wordAlphabet[Math.floor(Math.random()*26)]});
   return {...base,level,grid,words:gameShuffle(placed),found:[],foundCells:[],start:null,attempts:0,message:'Selecciona la primera y la última letra de una palabra.'};
  }
 }
 // Garantía de tablero válido incluso si todas las distribuciones aleatorias fallaran.
 const grid=Array.from({length:n*n},()=>wordAlphabet[Math.floor(Math.random()*26)]);
 const words=chosen.map((w,r)=>{const c=Math.floor(Math.random()*(n-w.word.length+1)),path=[...w.word].map((_,i)=>r*n+c+i);path.forEach((k,i)=>grid[k]=w.word[i]);return {...w,path}});
 return {...base,level,grid,words:gameShuffle(words),found:[],foundCells:[],start:null,attempts:0,message:'Selecciona la primera y la última letra de una palabra.'};
}
function searchPath(n,a,b){
 const ar=Math.floor(a/n),ac=a%n,br=Math.floor(b/n),bc=b%n,dr=br-ar,dc=bc-ac;
 if(a===b||!(dr===0||dc===0||Math.abs(dr)===Math.abs(dc)))return [];
 const k=Math.max(Math.abs(dr),Math.abs(dc));return Array.from({length:k+1},(_,i)=>(ar+Math.sign(dr)*i)*n+ac+Math.sign(dc)*i);
}
function searchClick(s,i){
 if(s.done||i<0||i>=s.grid.length)return;
 if(s.start===null){s.start=i;s.message='Ahora selecciona la letra del otro extremo.'}
 else if(s.start===i){s.start=null;s.message='Selección cancelada.'}
 else{
  const path=searchPath(s.level,s.start,i),str=path.map(k=>s.grid[k]).join(''),rev=[...str].reverse().join('');
  const w=s.words.find(w=>!s.found.includes(w.word)&&(w.word===str||w.word===rev));
  s.attempts++;s.start=null;
  if(w){s.found.push(w.word);s.foundCells=[...new Set([...s.foundCells,...path])];s.message='¡Encontraste '+w.text+'!';
   if(s.found.length===s.words.length){s.done=true;gameRecord('search-'+s.level,s.attempts,true)}}
  else s.message=path.length?'No es una palabra pendiente. Intenta otra vez.':'Selecciona una línea recta: horizontal, vertical o diagonal.';
 }
 gameRefresh(s.done?'[data-game-restart]':'[data-search-cell="'+i+'"]');
}
function searchView(s){
 const n=s.level,found=s.found.length;
 return '<div class="game-settings"><label for="searchLevel">Dificultad</label><select id="searchLevel">'+[[10,'Fácil · 10 × 10'],[12,'Media · 12 × 12'],[14,'Difícil · 14 × 14']].map(([v,t])=>'<option value="'+v+'" '+(v===n?'selected':'')+'>'+t+'</option>').join('')+'</select><button class="outline" data-game-restart>Nueva sopa</button></div><section class="card game-play word-play"><div class="game-status" role="status"><span>Encontradas: '+found+' / '+s.words.length+'</span><span>Intentos: '+s.attempts+'</span></div><div class="search-layout"><div class="search-grid" style="--word-size:'+n+'" role="group" aria-label="Sopa de letras">'+s.grid.map((ch,i)=>'<button class="search-cell '+(s.foundCells.includes(i)?'word-found ':'')+(s.start===i?'word-selected':'')+'" data-search-cell="'+i+'" aria-label="'+ch+', fila '+(Math.floor(i/n)+1)+', columna '+(i%n+1)+(s.foundCells.includes(i)?', encontrada':'')+'" aria-pressed="'+(s.start===i)+'" '+(s.done?'disabled':'')+'>'+ch+'</button>').join('')+'</div><div class="search-list"><h2>Palabras</h2><div class="search-words">'+s.words.map(w=>'<span class="'+(s.found.includes(w.word)?'word-done':'')+'">'+(s.found.includes(w.word)?'✓ ':'')+esc(w.word)+'</span>').join('')+'</div><p class="small">Sin espacios ni tildes. '+(n===10?'En horizontal o vertical.':'También pueden aparecer en diagonal o al revés.')+'</p></div></div><p class="word-status" role="status">'+esc(s.message)+'</p>'+(s.done?gameResult('¡Sopa resuelta!',s.words.length+' palabras en '+s.attempts+' intentos.'): '<button class="outline" data-search-cancel '+(s.start===null?'disabled':'')+'>Cancelar selección</button>')+'</section>';
}
// Mensajes creados para el atlas, no citas de la novela.
const cryptoMessages=[
 [-1,1,'Explora el mapa de Arelon.'],[-1,1,'Elantris y Kae son ciudades vecinas.'],[-1,1,'El río Aredel cruza el mapa.'],[-1,1,'Las murallas guardan la ciudad.'],[-1,1,'Teod aparece en el mapa de Opelon.'],
 [-1,2,'Antes de iniciar la lectura, recorre los mapas del atlas.'],[-1,2,'Un buen explorador observa los ríos, las costas y las ciudades.'],[-1,2,'El mapa de Arelon permite imaginar el paisaje entre las montañas.'],[-1,2,'Cada ilustración del atlas abre una ventana a un mundo fantástico.'],
 [-1,3,'Sigue con cuidado las rutas del mapa y encuentra los nombres ocultos entre las montañas y los ríos.'],[-1,3,'El mundo del atlas puede explorarse desde distintas perspectivas: sus ciudades, sus regiones y sus paisajes.'],[-1,3,'Observa la diferencia entre el trazado circular de Kae y el trazado cuadrangular de la ciudad de Elantris.'],
 [0,1,'Shaod y Reod son términos distintos.'],[0,2,'La ficha del prólogo contrasta la antigua ciudad luminosa con su estado presente.'],
 [1,1,'Galladon acompaña a Raoden.'],[1,2,'Explora las calles de Elantris con las fichas de Raoden y Galladon.'],[1,3,'El atlas reúne los retratos de los personajes conocidos para que puedas recordar sus nombres durante la lectura.'],
 [2,1,'Sarene llega a Arelon.'],[2,2,'La princesa de Teod tiene un seón llamado Ashe.'],
 [3,1,'Hrathen es un gyorn.'],[3,2,'La armadura escarlata distingue al gyorn Hrathen en sus ilustraciones.'],
 [4,2,'Las calles de Elantris se dividen entre distintos grupos.'],
 [5,1,'Kiin es el tío de Sarene.'],[5,3,'En las fichas de la corte puedes recordar las relaciones familiares de Sarene y los personajes que ha conocido.'],
 [7,1,'Los aones son signos de magia.'],[7,2,'Los trazos de los aones son un detalle visual que puedes recordar mientras lees.'],
 [11,2,'El atlas permite distinguir a los participantes en las reuniones de la nobleza.'],
 [17,1,'Una sala de esgrima sirve para practicar.'],
 [28,2,'La biblioteca es un espacio para estudiar el AonDor.'],
 [49,3,'Las fichas de experimentación permiten distinguir los trazos ensayados y recordar lo observado en cada prueba.']
];
function cryptoPool(p=progress,level=1){return cryptoMessages.filter(x=>x[0]<=p&&x[1]===level)}
function cryptoNew(base,settings){
 const level=[1,2,3].includes(settings.level)?settings.level:1;
 let pool=cryptoPool(progress,level),last=settings.last;
 if(pool.length>1)pool=pool.filter(x=>x[2]!==last);
 const recently=pool.filter(x=>x[0]>=0);
 const source=recently.length&&Math.random()<.6?recently:pool;
 const [at,,original]=source[Math.floor(Math.random()*source.length)];
 const plain=wordNormal(original);
 let letters=gameShuffle([...wordAlphabet]);
 // Permutación sin letras que se cifren como ellas mismas.
 for(let i=0;i<26;i++)if(letters[i]===wordAlphabet[i]){let j=(i+1)%26;[letters[i],letters[j]]=[letters[j],letters[i]]}
 const enc=Object.fromEntries([...wordAlphabet].map((c,i)=>[c,letters[i]]));
 const solution=Object.fromEntries([...wordAlphabet].map((c,i)=>[letters[i],c]));
 const coded=[...plain].map(c=>enc[c]||c).join(''),used=[...new Set([...coded].filter(c=>wordAlphabet.includes(c)))];
 return {...base,level,at,original,plain,coded,used,solution,guesses:{},locked:[],selected:used[0],hints:0,checks:0,message:'Selecciona una letra cifrada y asigna su posible equivalente.'};
}
function cryptoAssign(s,c,plain){
 if(s.done||!s.used.includes(c)||s.locked.includes(c)||!wordAlphabet.includes(plain)||Object.entries(s.guesses).some(([k,v])=>k!==c&&v===plain&&s.locked.includes(k)))return false;
 for(const k of Object.keys(s.guesses))if(k!==c&&s.guesses[k]===plain)delete s.guesses[k];
 s.guesses[c]=plain;return true;
}
function cryptoFinish(s){
 if(s.used.every(c=>s.guesses[c]===s.solution[c])){
  s.done=true;s.message='¡Has descifrado el mensaje!';gameRecord('crypto-'+s.level,s.hints,true);return true;
 }
 return false;
}
function cryptoChoose(s,letter){
 if(!cryptoAssign(s,s.selected,letter))return;
 s.message='Asignación actualizada.';if(!cryptoFinish(s)){
  const i=s.used.indexOf(s.selected);
  s.selected=s.used.slice(i+1).concat(s.used.slice(0,i+1)).find(c=>!s.guesses[c]&&!s.locked.includes(c))||s.selected;
 }
 gameRefresh(s.done?'[data-game-restart]':'[data-crypto-key="'+letter+'"]');
}
function cryptoHint(s){
 if(s.done)return;
 const c=s.used.includes(s.selected)&&s.guesses[s.selected]!==s.solution[s.selected]?s.selected:s.used.find(c=>s.guesses[c]!==s.solution[c]);
 if(!c)return;
 cryptoAssign(s,c,s.solution[c]);s.locked.push(c);s.hints++;s.message='Pista: '+c+' corresponde a '+s.solution[c]+'.';
 if(!cryptoFinish(s))s.selected=s.used.find(k=>!s.guesses[k]&&!s.locked.includes(k))||s.used.find(k=>!s.locked.includes(k))||c;
 gameRefresh(s.done?'[data-game-restart]':'[data-crypto-hint]');
}
function cryptoView(s){
 const assigned=s.used.filter(c=>s.guesses[c]).length;
 const rows=s.coded.split(' ').map(word=>'<span class="crypto-word">'+[...word].map(c=>wordAlphabet.includes(c)?'<button class="crypto-cell '+(s.selected===c?'crypto-selected ':'')+(s.locked.includes(c)?'crypto-revealed':'')+'" data-crypto-letter="'+c+'" aria-label="Cifrada '+c+', '+(s.guesses[c]?'respuesta '+s.guesses[c]:'sin respuesta')+(s.locked.includes(c)?', revelada':'')+'" aria-pressed="'+(s.selected===c)+'" '+(s.done?'disabled':'')+'><span class="crypto-guess">'+(s.guesses[c]||'·')+'</span><span class="crypto-code">'+c+'</span></button>':'<span class="crypto-punctuation">'+esc(c)+'</span>').join('')+'</span>').join('');
 const canAssign=!s.done&&!s.locked.includes(s.selected);
 return '<div class="game-settings"><label for="cryptoLevel">Dificultad</label><select id="cryptoLevel">'+[[1,'Fácil · corto'],[2,'Media'],[3,'Difícil · largo']].map(([n,t])=>'<option value="'+n+'" '+(s.level===n?'selected':'')+'>'+t+'</option>').join('')+'</select><button class="outline" data-game-restart>Nuevo mensaje</button></div><section class="card game-play word-play"><div class="game-status" role="status"><span>Letras asignadas: '+assigned+' / '+s.used.length+'</span><span>Pistas: '+s.hints+'</span></div><p class="small">Cada letra cifrada representa siempre la misma letra real. Los espacios y la puntuación permanecen; no hay tildes.</p><div class="crypto-message" role="group" aria-label="Mensaje cifrado">'+rows+'</div>'+(s.done?gameResult('¡Mensaje descifrado!',s.original+' · '+s.hints+' pistas utilizadas.'):'<div class="crypto-entry"><div class="crypto-entry-head"><strong>Letra cifrada: '+s.selected+'</strong><span class="small">'+(s.locked.includes(s.selected)?'Letra revelada':s.guesses[s.selected]?'Asignada a '+s.guesses[s.selected]:'Elige su equivalente')+'</span></div><div class="crypto-keyboard" role="group" aria-label="Alfabeto de respuesta">'+[...wordAlphabet].map(l=>{const owner=Object.keys(s.guesses).find(k=>s.guesses[k]===l),disabled=!canAssign||(owner&&s.locked.includes(owner)&&owner!==s.selected);return '<button class="outline crypto-key '+(owner?'key-used':'')+(s.guesses[s.selected]===l?'key-current':'')+'" data-crypto-key="'+l+'" aria-label="Asignar '+l+(owner?', usada para '+owner:'')+'" '+(disabled?'disabled':'')+'>'+l+'</button>'}).join('')+'</div><div class="actions"><button class="outline" data-crypto-clear '+(!canAssign||!s.guesses[s.selected]?'disabled':'')+'>Borrar letra</button><button class="outline" data-crypto-check>Comprobar</button><button class="outline" data-crypto-hint>Revelar una letra</button></div><p class="word-status" role="status">'+esc(s.message)+'</p></div>')+'<p class="small">Mensaje original elaborado para el atlas, no una cita del libro.</p></section>';
}
function bindWordGames(s,bind){
 if(s.mode==='search'){
  bind('[data-search-cell]',b=>searchClick(s,Number(b.dataset.searchCell)));
  bind('[data-search-cancel]',()=>{s.start=null;s.message='Selección cancelada.';gameRefresh()});
  if($('searchLevel'))$('searchLevel').onchange=()=>{gameNew('search',{level:Number($('searchLevel').value)});gameRefresh('#searchLevel')};
 }else if(s.mode==='crypto'){
  bind('[data-crypto-letter]',b=>{if(s.done)return;s.selected=b.dataset.cryptoLetter;s.message='Elige el equivalente de '+s.selected+'.';gameRefresh('[data-crypto-letter="'+s.selected+'"]')});
  bind('[data-crypto-key]',b=>cryptoChoose(s,b.dataset.cryptoKey));
  bind('[data-crypto-clear]',()=>{if(s.done||s.locked.includes(s.selected))return;delete s.guesses[s.selected];s.message='Asignación eliminada.';gameRefresh()});
  bind('[data-crypto-check]',()=>{if(s.done)return;s.checks++;const count=s.used.filter(c=>s.guesses[c]===s.solution[c]).length;s.message=count+' de '+s.used.length+' letras distintas son correctas.';cryptoFinish(s);gameRefresh(s.done?'[data-game-restart]':'[data-crypto-check]')});
  bind('[data-crypto-hint]',()=>cryptoHint(s));
  if($('cryptoLevel'))$('cryptoLevel').onchange=()=>{gameNew('crypto',{level:Number($('cryptoLevel').value)});gameRefresh('#cryptoLevel')};
 }
}

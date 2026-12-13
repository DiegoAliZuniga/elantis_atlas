/* Herramientas visuales del atlas 2.0. Todos los nodos respetan el avance. */
const mapData=[
 {p:14,name:'Sycla y Opelon',pins:[['Teod',18,37,'Región y ciudad marcadas en el mapa de Opelon.'],['Arelon',12,65,'Región donde se encuentran Elantris y Kae.'],['Elantris',15,57,'Ciudad indicada en la costa de Arelon.'],['Duladel',18,71,'Región al sur de Arelon.'],['JinDo',18,80,'Región meridional del mapa.'],['Fjorden',55,64,'Gran región central del mapa.'],['Svorden',80,50,'Región al noreste.'],['Hraggen',64,73,'Región al sureste de Fjorden.'],['Jaador',47,80,'Región meridional.'],['Hrovell',78,83,'Región al sureste.']]},
 {p:15,name:'Arelon',pins:[['Elantris',77,25,'En la costa oriental, junto al río Aredel.'],['Iald',40,24,'Población costera.'],['Kondebon',60,37,'Población señalada cerca de las montañas.'],['Lago Alonoe',50,49,'Lago en el interior de Arelon.'],['Kaltii',60,77,'Población al sur del lago.'],['Fellavoo',88,79,'Población en el sureste.'],['Río Kalomo',49,91,'Curso de agua al sur de Arelon.']]},
 {p:16,name:'Elantris y Kae',pins:[['Elantris',24,40,'Ciudad amurallada de trazado cuadrangular.'],['Kae',79,43,'Ciudad vecina de trazado circular.'],['Puerta sur',25,70,'Acceso representado al sur de la ciudad.'],['Muralla',41,40,'Franja amurallada al este de Elantris.'],['Río Aredel',57,24,'Curso de agua entre los entornos urbanos.']]}
];
let mapIndex=0, mapPin=-1, graphFocus='Todos',timelinePov='Todos',galleryFilter='Todas';
function mapView(){const m=mapData[mapIndex];return '<div class="eyebrow">Cartografía</div><h1>Mapa interactivo</h1><p class="muted">Selecciona un punto del mapa oficial. Las ubicaciones son orientativas y no anticipan acontecimientos.</p><div class="atlas-tabs">'+mapData.map((x,i)=>'<button class="'+(i===mapIndex?'':'outline')+'" data-map="'+i+'">'+x.name+'</button>').join('')+'</div><div class="map-layout"><section class="map-board"><img src="'+image(m.p)+'" alt="Mapa oficial de '+m.name+'">'+m.pins.map((x,i)=>'<button class="map-pin '+(mapPin===i?'chosen':'')+'" style="left:'+x[1]+'%;top:'+x[2]+'%" data-pin="'+i+'" aria-label="'+esc(x[0])+'" title="'+esc(x[0])+'">'+(i+1)+'</button>').join('')+'</section><aside class="map-info card cardpad"><h2>'+m.name+'</h2>'+m.pins.map((x,i)=>'<button class="map-option '+(mapPin===i?'chosen':'')+'" data-pin="'+i+'"><span>'+ (i+1)+'</span>'+esc(x[0])+'</button>').join('')+'<div class="map-detail">'+(mapPin>=0?'<h3>'+esc(m.pins[mapPin][0])+'</h3><p>'+esc(m.pins[mapPin][3])+'</p>':'<p class="muted">Toca un punto para ver sus detalles.</p>')+'</div><button class="outline" data-art="'+m.p+'">Ampliar mapa original</button><p class="small">Isaac Stewart · edición ilustrada.</p></aside></div>'}
function knownEdges(){const available=new Set(portraits.filter(p=>p[1]<=progress).map(p=>p[0]));let out=[];for(const [a,r,bs,n] of rels){if(n>progress||!available.has(a))continue;for(const b of bs.split(' y '))if(available.has(b))out.push({a,b,r,n})}
for(const c of chapters.filter(c=>c.n<=progress)){for(const b of c.people){if(b===c.pov||!available.has(b)||!available.has(c.pov)||out.some(e=>e.a===b&&e.b===c.pov||e.a===c.pov&&e.b===b))continue;out.push({a:c.pov,b,r:'Coinciden en la ficha',n:c.n})}}return out}
function graphView(){const ps=portraits.filter(p=>p[1]<=progress);const opts=['Todos',...ps.map(p=>p[0])];if(!opts.includes(graphFocus))graphFocus='Todos';const edges=knownEdges(), es=graphFocus==='Todos'?edges:edges.filter(e=>e.a===graphFocus||e.b===graphFocus);const ids=graphFocus==='Todos'?ps.map(p=>p[0]):[graphFocus,...new Set(es.map(e=>e.a===graphFocus?e.b:e.a))];const nodes=ps.filter(p=>ids.includes(p[0]));return '<div class="eyebrow">Elenco progresivo</div><h1>Red de personajes</h1><p class="muted">Explora vínculos explícitos y coincidencias en fichas ya desbloqueadas. Las líneas punteadas no implican amistad, alianza ni parentesco.</p>'+(!ps.length?'<div class="mutedbox">La red se habilita al completar el capítulo 1.</div>':'<label for="graphFocus">Centrar la red</label><select id="graphFocus">'+opts.map(n=>'<option '+(n===graphFocus?'selected':'')+'>'+esc(n)+'</option>').join('')+'</select><div class="graph-box" id="graphBox"><canvas id="graphCanvas" aria-hidden="true"></canvas><div id="graphNodes" class="graph-nodes">'+nodes.map(p=>'<button class="graph-node '+(p[0]===graphFocus?'selected':'')+'" data-node="'+esc(p[0])+'" data-group="'+esc(p[3])+'">'+esc(p[0])+'</button>').join('')+'</div></div><div class="graph-legend"><span>● Elantris</span><span>● Corte</span><span>● Religión</span></div><h2>Vínculos de '+(graphFocus==='Todos'?'la red':esc(graphFocus))+'</h2><div class="relations">'+(es.map(e=>'<div class="relation"><button class="textlink" data-node="'+esc(e.a)+'">'+esc(e.a)+'</button><span>'+esc(e.r)+' · cap. '+e.n+'</span><button class="textlink" data-node="'+esc(e.b)+'">'+esc(e.b)+'</button></div>').join('')||'<p class="muted">No hay vínculos registrados.</p>')+'</div>'+(graphFocus==='Todos'?'':'<h2>Ficha</h2>'+portrait(ps.find(p=>p[0]===graphFocus))))}
let graphObserver;
function drawGraph(){const box=$('graphBox'),canvas=$('graphCanvas');if(!box||!canvas)return;const w=box.clientWidth,h=box.clientHeight,d=Math.min(window.devicePixelRatio||1,2);canvas.width=w*d;canvas.height=h*d;const ctx=canvas.getContext('2d');ctx.scale(d,d);const bounds=box.getBoundingClientRect(),coords={};box.querySelectorAll('[data-node]').forEach(b=>{let r=b.getBoundingClientRect();coords[b.dataset.node]=[r.left-bounds.left+r.width/2,r.top-bounds.top+r.height/2]});for(const e of knownEdges()){let a=coords[e.a],b=coords[e.b];if(!a||!b)continue;ctx.strokeStyle=e.r==='Coinciden en la ficha'?'#6d849080':'#d7b780b0';ctx.lineWidth=e.r==='Coinciden en la ficha'?1:2;ctx.setLineDash(e.r==='Coinciden en la ficha'?[3,5]:[]);ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.stroke()}}
const newArt=[
 [
  "city-v2.jpg",
  0,
  "La ciudad silenciosa",
  "Interpretación de la atmósfera del prólogo.",
  "Escenarios"
 ],
 [
  "port-v2.jpg",
  2,
  "Puerto de Arelon",
  "Interpretación del entorno urbano de las primeras páginas de Sarene.",
  "Escenarios"
 ],
 [
  "chapel-v2.jpg",
  3,
  "El espacio religioso",
  "Interpretación ambiental, sin representar un acontecimiento literal.",
  "Escenarios"
 ],
 [
  "library-v2.jpg",
  28,
  "Biblioteca de piedra",
  "Interpretación visual de un lugar de estudio.",
  "Escenarios"
 ],
 [
  "raoden-v2.jpg",
  1,
  "Raoden",
  "Retrato libre del príncipe.",
  "Personajes"
 ],
 [
  "galladon-v2.jpg",
  1,
  "Galladon",
  "Retrato libre de un compañero de las primeras fichas.",
  "Personajes"
 ],
 [
  "sarene-v2.jpg",
  2,
  "Sarene",
  "Retrato libre de la princesa de Teod.",
  "Personajes"
 ],
 [
  "hrathen-v2.jpg",
  3,
  "Hrathen",
  "Retrato libre del gyorn con armadura escarlata.",
  "Personajes"
 ],
 [
  "iadon-v22.jpg",
  1,
  "Iadon",
  "Retrato interpretativo del rey de Arelon.",
  "Personajes"
 ],
 [
  "dilaf-v22.jpg",
  3,
  "Dilaf",
  "Retrato interpretativo del arteth de la capilla.",
  "Personajes"
 ],
 [
  "karata-v22.jpg",
  4,
  "Karata",
  "Retrato interpretativo de una figura de Elantris.",
  "Personajes"
 ],
 [
  "kiin-v22.jpg",
  5,
  "Kiin",
  "Retrato interpretativo del tío de Sarene.",
  "Personajes"
 ],
 [
  "roial-v22.jpg",
  11,
  "Roial",
  "Retrato interpretativo de un duque de Arelon.",
  "Personajes"
 ],
 [
  "telrii-v22.jpg",
  9,
  "Telrii",
  "Retrato interpretativo de un noble de Arelon.",
  "Personajes"
 ],
 [
  "saolin-v22.jpg",
  10,
  "Saolin",
  "Retrato interpretativo de un elantrino.",
  "Personajes"
 ],
 [
  "shuden-v22.jpg",
  11,
  "Shuden",
  "Retrato interpretativo de un noble de JinDo.",
  "Personajes"
 ],
 [
  "arelon-v22.jpg",
  -1,
  "Paisaje de Arelon",
  "Una visión imaginada del paisaje, sin anticipar la trama.",
  "Escenarios"
 ],
 [
  "gates-v22.jpg",
  1,
  "Las puertas de Elantris",
  "Un posible aspecto de la entrada a la ciudad.",
  "Escenarios"
 ],
 [
  "seon-v22.jpg",
  1,
  "La luz de un seón",
  "Interpretación de la presencia luminosa de un seón.",
  "Magia"
 ],
 [
  "court-v22.jpg",
  5,
  "La corte de Kae",
  "Un interior de inspiración palaciega.",
  "Escenarios"
 ],
 [
  "aon-study-v22.jpg",
  7,
  "Trazos de estudio",
  "Estudio visual imaginado de símbolos, sin reproducir aones canónicos.",
  "Magia"
 ],
 [
  "noble-table-v22.jpg",
  11,
  "La mesa de los nobles",
  "Escenario imaginado de una sala de reunión.",
  "Escenarios"
 ],
 [
  "fencing-v22.jpg",
  17,
  "La sala de esgrima",
  "Espacio imaginado para la práctica con espadas.",
  "Escenarios"
 ],
 [
  "night-wall-v22.jpg",
  15,
  "Elantris bajo la luna",
  "Una visión nocturna imaginada de sus murallas.",
  "Escenarios"
 ]
];
function originalArtGrid(items){return '<div class="grid original-art-grid">'+items.map(a=>'<article class="card"><button class="artBtn" data-newart="'+a[0]+'" aria-label="Ampliar '+esc(a[2])+'"><img src="art/'+a[0]+'" alt="'+esc(a[2])+'" loading="lazy"></button><div class="cardpad"><h3>'+esc(a[2])+'</h3><p>'+esc(a[3])+'</p><small>'+title(a[1])+' · '+esc(a[4])+' · IA no canónica</small></div></article>').join('')+'</div>'}
function chapterVisuals(n){const items=newArt.filter(a=>a[1]===n&&a[1]<=progress&&a[4]!=='Personajes');return items.length?'<h2>Escenarios y detalles visuales</h2>'+originalArtGrid(items):''}
function galleryView(){const known=newArt.filter(a=>a[1]<=progress);const visible=known.filter(a=>galleryFilter==='Todas'||a[4]===galleryFilter);return '<div class="eyebrow">Galería</div><h1>Ilustraciones y escenas</h1><p class="muted">Explora las interpretaciones visuales conforme avances. Las imágenes generadas con IA son no canónicas; sus detalles pueden diferir del libro.</p><h2>Interpretaciones originales</h2><div class="gallery-tools"><div class="atlas-tabs" aria-label="Filtrar galería">'+['Todas','Personajes','Escenarios','Magia'].map(f=>'<button class="'+(f===galleryFilter?'':'outline')+'" data-gallery-filter="'+f+'" aria-pressed="'+(f===galleryFilter)+'">'+f+'</button>').join('')+'</div><p class="muted small">'+visible.length+' de '+known.length+' ilustraciones desbloqueadas · '+newArt.length+' en total</p></div>'+(visible.length?originalArtGrid(visible):'<div class="mutedbox">Todavía no hay imágenes desbloqueadas de esta categoría.</div>')+'<h2>Láminas de tu edición</h2>'+artGrid(arts.filter(a=>a[4]==='Arte'&&a[1]<=progress))+'<h2>Cabeceras de capítulos leídos</h2><div class="grid">'+chapters.filter(c=>c.n<=progress).map(c=>'<article class="card timeline-card"><img loading="lazy" src="art/a'+c.banner+'.jpg" alt="Cabecera de '+title(c.n)+'"><button class="textlink" data-chapgo="'+c.n+'">'+title(c.n)+'</button></article>').join('')+'</div><h2>Más fuentes de arte</h2><p class="small">Enlaces opcionales a ilustraciones de otros artistas; pueden contener spoilers.</p><div class="grid">'+['city','palace','gallery','interior'].map(linkCard).join('')+'</div>'}
function timelineView(){const entries=chapters.filter(c=>c.n<=progress&&(timelinePov==='Todos'||c.pov===timelinePov));return '<div class="eyebrow">Recorrido narrativo</div><h1>Línea temporal</h1><p class="muted">Orden de revelación en la novela, no fechas absolutas del mundo. Solo aparecen los capítulos completados.</p><label for="timelinePov">Perspectiva narrativa</label><select id="timelinePov">'+['Todos','Raoden','Sarene','Hrathen'].map(x=>'<option '+(timelinePov===x?'selected':'')+'>'+x+'</option>').join('')+'</select><div class="timeline">'+(progress>=0&&timelinePov==='Todos'?'<article class="timeline-event"><h3>Prólogo · La ciudad y su pasado</h3><p>Contraste entre la antigua ciudad luminosa y su estado presente.</p><button class="textlink" data-chapgo="0">Abrir ficha</button></article>':'')+entries.map(c=>'<article class="timeline-event"><img loading="lazy" src="art/a'+c.banner+'.jpg" alt=""><div><span class="small">'+title(c.n)+' · '+esc(c.pov)+' · '+esc(c.place)+'</span><h3>'+esc(c.title)+'</h3><p>'+esc(c.visual)+'</p><button class="textlink" data-chapgo="'+c.n+'">Ver ficha</button></div></article>').join('')+(progress>=64&&timelinePov==='Todos'?'<article class="timeline-event"><h3>Epílogo</h3><button class="textlink" data-chapgo="64">Ver ficha</button></article>':'')+'</div>'+(!entries.length&&progress<1?'<div class="mutedbox">Completa la lectura para ir construyendo la línea temporal.</div>':'')}
function musicView(){return '<div class="eyebrow">Ambiente de lectura</div><h1>Música de Elantris</h1><section class="card cardpad"><h2>Elantris · Reading Playlist</h2><p>Selección no oficial de IronwoodReads: piano y cuerdas instrumentales para acompañar la lectura.</p><iframe title="Playlist de Elantris en Spotify" style="border-radius:12px;border:0;width:100%;max-width:780px" src="https://open.spotify.com/embed/playlist/4Pk5MDm9Rg2QGrcbiSalD8?utm_source=generator" height="352" loading="lazy" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"></iframe><p><a href="https://open.spotify.com/playlist/4Pk5MDm9Rg2QGrcbiSalD8" target="_blank" rel="noopener noreferrer">Abrir en Spotify ↗</a> · <a href="https://ironwoodreads.com/reading-playlists/brandon-sanderson/" target="_blank" rel="noopener noreferrer">Fuente ↗</a></p><p class="small">La reproducción completa puede depender de tu cuenta y del navegador.</p></section>'}
let installPrompt=null;
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e;if(active==='instalar')render()});
window.addEventListener('appinstalled',()=>{installPrompt=null;if(active==='instalar')render()});
function installView(){return '<h1>Instalar el atlas</h1><p class="muted">Guarda el atlas como aplicación y abre mapas y fichas sin conexión una vez descargados.</p><div class="card cardpad">'+(installPrompt?'<button id="installApp">Instalar en este dispositivo</button>':'')+'<h2>iPhone y iPad</h2><p>Abre esta página en Safari, toca Compartir y elige <b>Añadir a pantalla de inicio</b>.</p><h2>Android y Windows</h2><p>En Chrome o Edge, abre el menú y elige <b>Instalar aplicación</b> o <b>Añadir a pantalla de inicio</b>.</p><p id="offlineStatus" class="small">Comprobando disponibilidad sin conexión…</p><button class="outline" id="downloadOffline">Descargar todos los recursos</button></div>'}
function bindAtlas2(){if(graphObserver){graphObserver.disconnect();graphObserver=null}const main=$('main');main.querySelectorAll('[data-gallery-filter]').forEach(b=>b.onclick=()=>{galleryFilter=b.dataset.galleryFilter;render()});main.querySelectorAll('[data-map]').forEach(b=>b.onclick=()=>{mapIndex=+b.dataset.map;mapPin=-1;render()});main.querySelectorAll('[data-pin]').forEach(b=>b.onclick=()=>{mapPin=+b.dataset.pin;render()});main.querySelectorAll('[data-node]').forEach(b=>b.onclick=()=>{graphFocus=b.dataset.node;render()});if($('graphFocus')){$('graphFocus').onchange=()=>{graphFocus=$('graphFocus').value;render()};drawGraph();graphObserver=new ResizeObserver(drawGraph);graphObserver.observe($('graphBox'))}if($('timelinePov'))$('timelinePov').onchange=()=>{timelinePov=$('timelinePov').value;render()};main.querySelectorAll('[data-chapgo]').forEach(b=>b.onclick=()=>setChapter(+b.dataset.chapgo));main.querySelectorAll('[data-newart]').forEach(b=>b.onclick=()=>{let a=newArt.find(x=>x[0]===b.dataset.newart&&x[1]<=progress);if(a)openDialog('<h2>'+esc(a[2])+'</h2><img src="art/'+a[0]+'" alt="'+esc(a[2])+'"><p>'+esc(a[3])+'</p><p class="small">Interpretación generada con IA para el atlas, no canónica.</p><a href="art/'+a[0]+'" target="_blank" rel="noopener">Ver a tamaño completo</a>')});if($('installApp'))$('installApp').onclick=async()=>{if(installPrompt){await installPrompt.prompt();installPrompt=null;render()}};if($('offlineStatus')){const status=$('offlineStatus');status.textContent='serviceWorker'in navigator?'Puedes descargar las imágenes y fichas para uso sin conexión.':'Este navegador no admite la descarga sin conexión.';$('downloadOffline').onclick=async()=>{try{const reg=await navigator.serviceWorker.ready;const worker=reg.active;status.textContent='Descargando recursos…';const ch=new MessageChannel();ch.port1.onmessage=e=>{status.textContent=e.data.ok?'Recursos descargados.':'No se completó la descarga.'};worker.postMessage({type:'CACHE_ALL'},[ch.port2])}catch{status.textContent='Descarga no disponible.'}}}bindCloud()}

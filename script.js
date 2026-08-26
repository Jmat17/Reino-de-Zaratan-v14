
const SUPABASE_URL="https://wqlcydprqjmlpnsdgcmd.supabase.co";
const SUPABASE_PUBLISHABLE_KEY="sb_publishable_EsvPNKSgV8MO3_Q3FozpvA_vcXJgvse";
const zaratanDB=(window.supabase&&window.supabase.createClient)?window.supabase.createClient(SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY):null;
function normalizeParticipantName(v){return (v||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").trim().toLowerCase().replace(/\s+/g," ")}
async function getParticipant(name){if(!zaratanDB)return null;const {data,error}=await zaratanDB.from("participantes").select("id,nombre,nombre_normalizado,faccion,creado_en").eq("nombre_normalizado",normalizeParticipantName(name)).maybeSingle();if(error)throw error;return data}
async function getFactionCounts(){const c={nobleza:0,guerreros:0,gremios:0,vulgo:0};if(!zaratanDB)return c;const {data,error}=await zaratanDB.from("participantes").select("faccion");if(error)throw error;(data||[]).forEach(r=>{if(r.faccion in c)c[r.faccion]++});return c}
async function balancedFactionKey(){const c=await getFactionCounts(),m=Math.min(...Object.values(c)),opts=Object.keys(c).filter(k=>c[k]===m);return opts[Math.floor(Math.random()*opts.length)]}
async function createParticipant(name,key){if(!zaratanDB)throw new Error("Supabase no disponible");const {data,error}=await zaratanDB.from("participantes").insert({nombre:name.trim(),nombre_normalizado:normalizeParticipantName(name),faccion:key}).select("id,nombre,faccion,creado_en").single();if(error)throw error;return data}
async function getFactionMembers(key){if(!zaratanDB)return [];const {data,error}=await zaratanDB.from("participantes").select("nombre,creado_en").eq("faccion",key).order("creado_en",{ascending:true});if(error)throw error;return data||[]}
function factionByKey(key){return factions.find(f=>f.key===key)||null}
function rememberParticipant(row){if(row)localStorage.setItem("zaratan_participant",JSON.stringify({nombre:row.nombre,faccion:row.faccion}))}
function escapeHtml(v){return String(v??"").replace(/[&<>"']/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[ch]))}

const app=document.getElementById("app");
let guestName="", step=0, assignedFaction=null;
const factions=[
 {key:"nobleza",title:"Nobleza",name:"Los Altos Linajes de Zaratán",img:"nobleza.png",motto:"La sangre manda. El resto obedece."},
 {key:"guerreros",title:"Guerreros",name:"La Hueste de Zaratán",img:"guerreros.png",motto:"Donde no alcance la razón, llegará el acero."},
 {key:"gremios",title:"Gremios",name:"El Consorcio de Zaratán",img:"gremios.png",motto:"Nada se pierde si puede venderse."},
 {key:"vulgo",title:"Vulgo",name:"Los Mundanos de Zaratán",img:"vulgo.png",motto:"De la tierra vivimos. Y vosotros también."}
];
function shell(content,back=false){app.innerHTML=`${back?`<button class="back" onclick="render(${Math.max(0,step-1)})">← Volver</button>`:""}${content}`}
function render(n){
 step=n;
 if(n===0)shell(`<section class="stage"><div class="layout hero"><div class="crest-wrap"><img class="crest" src="reino.png"></div><div><div class="kicker">Año del Señor · 1295</div><h1 class="title">El Reino de Zaratán</h1><p class="lead">Bienvenido, invitado. Antes de cruzar las puertas del Reino, debemos saber quién eres para que el Destino pueda encontrarte.</p><div class="form"><input id="nameInput" placeholder="Escribe tu nombre real o personaje"><button onclick="identify()">Identificarme ante el Reino</button></div><div class="meta">26 de septiembre de 2026 · 17:00 · Finca Zaratán</div></div></div></section>`);
 else if(n===1)shell(`<section class="stage"><div class="parchment"><div class="kicker">I · Año del Señor de 1295</div><h2>Un Reino entre tierra y mar</h2><p>Entre montañas, campos y viejos caminos se alza Zaratán: tierra de antiguas costumbres, grandes linajes y gentes de dudosa reputación.</p><p>En estas tierras conviven castellanos del interior y mujeres del mar. Campo, montaña y costa bajo una misma Corona.</p><p class="quote">Conviven quizá sea una palabra demasiado generosa.</p><button onclick="render(2)">Continuar las crónicas</button></div></section>`,true);
 else if(n===2)shell(`<section class="stage"><div class="parchment"><div class="kicker">II · XXXI inviernos</div><h2>Su Majestad Javier IV</h2><p>De la antiquísima dinastía Travesedo Garcigrande, una estirpe de alta alcurnia desde hace miles de generaciones. Nacieron bien. Siempre gobernaron. Y así seguirá siendo.</p><p>Javier IV es un rey bondadoso, querido por sus súbditos, bailarín infatigable y hombre de extraordinaria resistencia a determinadas bebidas fermentadas.</p><p>Contra toda esperanza ha sobrevivido ya a <strong>treinta y un inviernos</strong>.</p><p>En un día impar, y bajo una inspiración considerablemente vínica, tomó una decisión de Estado:</p><p class="quote">Habrá Grandes Juegos.</p><button onclick="render(3)">Leer el decreto real</button></div></section>`,true);
 else if(n===3)shell(`<section class="stage"><div class="parchment"><div class="kicker">III · Por orden de la Corona</div><h2>Los Grandes Juegos</h2><p>Con motivo del XXXI invierno de Javier IV, todos los habitantes del Reino quedan convocados a demostrar su valía.</p><p style="text-align:center;font-size:28px">🏹 Tiro con arco · ⚔️ Esgrima · 🐎 Justa</p><p>Cada súbdito habrá de participar en las tres pruebas para llenar de orgullo a su facción.</p><p class="quote">La gloria individual será recordada. La humillación de una facción entera, mucho más.</p><button onclick="render(4)">Conocer las cuatro facciones</button></div></section>`,true);
 else if(n===4)shell(`<section class="stage"><div class="layout" style="text-align:center"><div><div class="kicker">IV · Un Reino dividido</div><h2 class="destiny-title">Las cuatro facciones</h2><p class="destiny-sub">Todos afirman sostener el Reino. Y todos se odian por naturaleza.</p></div><div class="faction-grid">${factions.map(f=>`<article class="faction-card ${f.key}"><div class="faction-art"><img class="faction-img" src="${f.img}"></div><h3>${f.name}</h3><p>«${f.motto}»</p></article>`).join("")}</div><button class="judge-btn" onclick="render(5)">Acudir al Juicio del Destino</button></div></section>`,true);
 else if(n===5)shell(`<section class="stage"><div class="destiny-layout"><div><div class="kicker">V · Antigua tradición de Zaratán</div><h2 class="destiny-title">El Juicio del Destino</h2><p class="destiny-sub">Olvida quién eras. Este juicio cambia tu estrella y coloca a cada cual en su lugar.</p></div><div class="destiny-grid">${factions.map((f,i)=>`<div class="destiny-item"><img src="${f.img}"><div class="destiny-label">${f.title}</div></div>`).join("")}</div><button class="judge-btn" id="judgeButton" onclick="judge()">Someterme al Juicio del Destino</button></div></section>`,true);
}
async function identify(){
 const input=document.getElementById("nameInput"),v=input.value.trim();if(!v)return;
 guestName=v; input.disabled=true;
 try{const existing=await getParticipant(v);if(existing){assignedFaction=factionByKey(existing.faccion);guestName=existing.nombre;rememberParticipant(existing);showHome();return}}
 catch(e){console.error("Consulta del Reino:",e)}
 input.disabled=false;render(1)
}
async function judge(){
 const btn=document.getElementById("judgeButton");btn.disabled=true;
 let winner=Math.floor(Math.random()*factions.length);
 try{const key=await balancedFactionKey();const idx=factions.findIndex(f=>f.key===key);if(idx>=0)winner=idx}catch(e){console.error("Equilibrio de facciones:",e)}
 const items=[...document.querySelectorAll(".destiny-item")];
 let i=0,t=0;const delays=[110,100,95,90,85,80,75,70,70,74,82,92,105,120,140,165,195,230,275,330,390];
 function tick(){items.forEach(x=>x.classList.remove("active"));items[i].classList.add("active");i=(i+1)%4;const d=delays[Math.min(t,delays.length-1)];t++;if(t<delays.length)setTimeout(tick,d);else setTimeout(async()=>{assignedFaction=factions[winner];try{const saved=await createParticipant(guestName,assignedFaction.key);rememberParticipant(saved)}catch(e){console.error("Registro del Reino:",e);try{const existing=await getParticipant(guestName);if(existing){assignedFaction=factionByKey(existing.faccion);rememberParticipant(existing)}}catch(_){}}showResult(assignedFaction)},700)}
 tick()
}
function showResult(f){shell(`<section class="stage"><div class="result"><div class="result-crest"><img src="${f.img}"></div><div class="result-copy"><div class="kicker" style="color:#775320">El Destino ha hablado</div><h2>${guestName||"Súbdito"},</h2><p style="font-size:22px">desde este día perteneces a</p><div class="faction-name">${f.name}</div><div class="motto">«${f.motto}»</div><p style="font-size:20px">Su gloria será la tuya. Y su vergüenza, probablemente también.</p><button onclick="enterKingdom()">Entrar en el Reino</button></div></div></section>`)}
function enterKingdom(){showHome()}
function factionWelcome(key){if(key==="nobleza")return "La Corona agradece vuestra distinguida presencia. Procurad que los demás recuerden por qué existen los apellidos.";if(key==="guerreros")return "La Hueste ya conoce vuestro nombre. Que el acero haga el resto.";if(key==="gremios")return "El Consorcio os da la bienvenida. Nada de lo que veáis aquí es gratuito, aunque todavía no lo sepáis.";return "Ah. Tú otra vez. Bienvenido, Mundano. No toques nada que parezca caro."}
function showHome(){
 const f=assignedFaction||factions[0];
 shell(`<main class="kingdom-home"><header class="realm-topbar"><div class="realm-brand"><img src="reino.png"><span>El Reino de Zaratán</span></div><div class="realm-user"><b>${guestName||"Súbdito"}</b>${f.name}</div></header><section class="realm-main"><div class="realm-hero"><div class="realm-hero-crest"><img src="reino.png"></div><div class="realm-copy"><div class="eyebrow">Las puertas del Reino están abiertas</div><h1>Bienvenido a Zaratán</h1><p class="welcome">${factionWelcome(f.key)}</p><div class="countdown"><div class="count-box"><strong id="cd-days">--</strong><span>días</span></div><div class="count-box"><strong id="cd-hours">--</strong><span>horas</span></div><div class="count-box"><strong id="cd-minutes">--</strong><span>minutos</span></div><div class="count-box"><strong id="cd-seconds">--</strong><span>segundos</span></div></div><div class="event-line">26 de septiembre de 2026 · 17:00 · Finca Zaratán</div></div></div><div class="realm-grid"><article class="realm-card" onclick="openSection('reino')"><span class="icon">📜</span><h3>El Reino</h3><p>Crónicas, leyendas y verdades de dudosa fiabilidad.</p></article><article class="realm-card" onclick="openSection('facciones')"><span class="icon">🛡️</span><h3>Las Facciones</h3><p>Conoce a quienes sostienen el Reino.</p></article><article class="realm-card" onclick="openSection('juegos')"><span class="icon">⚔️</span><h3>Grandes Juegos</h3><p>Tiro con arco, esgrima y justa.</p></article><article class="realm-card" onclick="openSection('decretos')"><span class="icon">👑</span><h3>Decretos Reales</h3><p>Mandatos de Javier IV.</p></article></div></section><footer class="realm-footer"><span>Agri et Mare. Simul Unum.</span><span>Fideles in vino, fratres in vita.</span></footer></main>`);startCountdown()
}
function startCountdown(){const target=new Date("2026-09-26T17:00:00+02:00").getTime();function u(){const diff=Math.max(0,target-Date.now());if(!document.getElementById("cd-days"))return;document.getElementById("cd-days").textContent=Math.floor(diff/86400000);document.getElementById("cd-hours").textContent=String(Math.floor((diff%86400000)/3600000)).padStart(2,"0");document.getElementById("cd-minutes").textContent=String(Math.floor((diff%3600000)/60000)).padStart(2,"0");document.getElementById("cd-seconds").textContent=String(Math.floor((diff%60000)/1000)).padStart(2,"0")}u();clearInterval(window.__cd);window.__cd=setInterval(u,1000)}
function openSection(section){const f=assignedFaction||factions[0];const titles={reino:"El Reino",facciones:"Las Facciones",juegos:"Los Grandes Juegos",decretos:"Decretos Reales"};let body="";
 if(section==="reino")body=`
<div class="kingdom-story">

  <section class="story-block">
    <div class="manuscript-mark mark-landsea" aria-hidden="true">
      <svg viewBox="0 0 80 80">
        <path d="M39 67 C39 52 39 35 40 13 M40 23 C31 20 26 16 22 10 M40 32 C50 28 55 23 59 16 M39 43 C29 39 24 34 20 27 M39 53 C49 49 55 44 60 37"/>
        <path d="M10 61 C21 52 31 70 42 61 C53 52 63 70 72 61"/>
      </svg>
    </div>
    <div>
      <h3>Tierra y Mar — El origen de todo</h3>
      <p>Las crónicas sitúan el nacimiento del actual Reino de Zaratán en un acontecimiento mucho más importante que cualquier guerra, conquista o tratado: <strong>la unión de un campechano de tierra adentro y una norteña sardina llegada del mar</strong>.</p>
      <p>Nadie sabe con certeza si aquello comenzó por amor, por vino o por una combinación irresponsable de ambas cosas. Lo que sí sabemos es que de aquel <strong>desenlace amoroso y de desenfreno fiestero</strong> nació una unión entre Tierra y Mar que perdura hasta nuestros días.</p>
      <p>Generación tras generación, nuevas amistades, alianzas, romances y personajes de dudosa reputación fueron incorporándose al Reino. Tanto es así que <strong>buena parte de las relaciones que hoy unen a sus habitantes pueden rastrearse, de una forma u otra, hasta aquella improbable unión</strong>.</p>
      <p class="story-punch">Un campechano y una sardina.<br><strong>Y mirad hasta dónde ha llegado la cosa.</strong></p>
      <blockquote>Agri et Mare. Simul Unum.</blockquote>
    </div>
  </section>

  <section class="story-block">
    <div class="manuscript-mark mark-crown" aria-hidden="true">
      <svg viewBox="0 0 80 80">
        <path d="M15 55 L11 25 L29 40 L40 17 L51 40 L69 25 L65 55 Z"/>
        <path d="M16 61 C29 58 51 58 64 61"/>
      </svg>
    </div>
    <div>
      <h3>Javier IV — Treinta y un inviernos de resistencia</h3>
      <p>Sobre este Reino gobierna <strong>Su Majestad Javier IV, de la antiquísima dinastía Travesedo Garcigrande</strong>, una estirpe de alta alcurnia desde hace tantas generaciones que preguntar de dónde viene empieza a considerarse una falta de respeto.</p>
      <p>Javier IV es conocido por su generosidad, su extraordinaria capacidad para el baile y una estricta costumbre real: <strong>beber únicamente los días impares</strong>.</p>
      <p class="story-punch"><strong>Los días pares también bebe, pero por motivos de Estado.</strong></p>
      <p>Contra todo pronóstico médico, religioso y estadístico, Su Majestad ha alcanzado ya los <strong>XXXI inviernos</strong>. Y fue precisamente durante uno de esos días —nadie recuerda si par o impar y probablemente daba igual— cuando decidió que semejante hazaña debía celebrarse como corresponde.</p>
      <p>Con vino, competición, violencia moderadamente controlada y los <strong>Grandes Juegos de Zaratán</strong>.</p>
    </div>
  </section>

  <section class="story-block">
    <div class="manuscript-mark mark-fish" aria-hidden="true">
      <svg viewBox="0 0 80 80">
        <path d="M18 40 C28 24 51 24 63 40 C51 56 28 56 18 40 Z"/>
        <path d="M18 40 L7 27 L9 40 L7 53 Z"/>
        <circle cx="54" cy="36" r="2.2"/>
        <path d="M28 40 C36 35 43 35 50 40 C43 45 36 45 28 40"/>
      </svg>
    </div>
    <div>
      <h3>Las mujeres de Sancti Emeterii</h3>
      <p>Al norte se encuentran las tierras costeras de <strong>Sancti Emeterii</strong>, hogar de unas mujeres conocidas popularmente como <strong>santanderinas</strong>.</p>
      <p>Por su estrecha relación con el mar, su procedencia norteña y razones que nadie ha considerado necesario documentar demasiado, en Zaratán también se las conoce cariñosamente como <strong>las sardinas</strong>.</p>
      <p>Las crónicas aseguran que sus legendarios <strong>Cantos de la Sardina</strong> son capaces de embelesar incluso al más fiero de los guerreros.</p>
      <p class="story-punch">Algunos estudiosos sostienen que el efecto no procede realmente del canto.<br><strong>Sino de todo lo que ha ocurrido antes de ponerse a cantar.</strong></p>
    </div>
  </section>

  <section class="story-block rumours-block">
    <div class="manuscript-mark mark-star" aria-hidden="true">
      <svg viewBox="0 0 80 80">
        <path d="M40 8 L47 31 L70 40 L47 49 L40 72 L33 49 L10 40 L33 31 Z"/>
        <circle cx="40" cy="40" r="7"/>
      </svg>
    </div>
    <div>
      <h3>Rumores y leyendas de Zaratán</h3>
      <p>Las tabernas del Reino llevan semanas agitadas. A medida que se acercan los Grandes Juegos, mercaderes, campesinos y borrachos aseguran conocer la verdadera identidad de algunos de los participantes.</p>

      <div class="rumour">
        <h4>El último trabajo de Hércules</h4>
        <p>Se dice que entre los convocados camina un hombre con la fuerza y el cuerpo del mismísimo Hércules. Algunos aseguran que los doce trabajos que cuentan los antiguos están incompletos y que existe uno más, deliberadamente ocultado de las crónicas: <strong>sobrevivir a los Grandes Juegos de Zaratán y al banquete posterior</strong>. Hasta ahora ningún historiador ha conseguido explicar cuál de las dos partes entraña mayor dificultad.</p>
      </div>

      <div class="rumour">
        <h4>El heredero de Montefuerte</h4>
        <p>Otro rumor afirma que entre los presentes se oculta el legítimo heredero del <strong>Condado de Montefuerte</strong>, el más poderoso y respetado de los grandes señoríos del Reino. Su identidad jamás ha sido revelada. Hay quien asegura que espera el momento adecuado para reclamar su herencia. Otros sostienen que simplemente espera a que alguien pague la siguiente ronda.</p>
        <p>La Casa de Montefuerte no ha realizado declaraciones. <strong>La Corona tampoco, aunque sabe perfectamente más de lo que cuenta.</strong></p>
      </div>

      <div class="rumour">
        <h4>La sangre de Sombra Gris</h4>
        <p>Viejas historias hablan también de un participante por cuyas venas correría la sangre del mismísimo <strong>Sombra Gris</strong>. Nadie sabe exactamente quién fue Sombra Gris, qué hizo o por qué habría de importarnos. Esto, lejos de perjudicar la leyenda, ha conseguido que cada año sea considerablemente mejor.</p>
      </div>

      <div class="rumour">
        <h4>El hijo del Dios del Vino</h4>
        <p>Más preocupante resulta el caso de cierto habitante cuyo organismo presenta una concentración de taninos incompatible con la vida humana. Médicos y alquimistas han abandonado toda explicación científica. Los sacerdotes trabajan ya con otra hipótesis: <strong>que sea hijo bastardo del mismísimo Dios del Vino</strong>.</p>
        <p>Los taberneros de Zaratán consideran que existen pruebas más que suficientes.</p>
      </div>

      <div class="rumour">
        <h4>Las dos escuelas del Consorcio</h4>
        <p>Entre los habitantes de Zaratán existen dos formas radicalmente opuestas de entender la riqueza.</p>
        <p>Los primeros son capaces de atravesar medio Reino para adquirir el último invento de un mercader, aunque <strong>no sepan qué es, para qué sirve ni posean ya espacio donde guardarlo</strong>. Si algo acaba de salir al mercado, lo necesitan. Si además es caro, probablemente necesiten dos.</p>
        <p>Frente a ellos se encuentra una antigua orden de individuos que consideran <strong>gastar una moneda un fracaso personal</strong>. Son capaces de observar durante horas cómo sus compañeros abandonan comida sobre una mesa esperando pacientemente el momento de actuar.</p>
        <p>Un trozo de pan abandonado. Una croqueta sin dueño. Las últimas patatas de un plato ajeno. Sobras que cualquier hombre razonable consideraría terminadas.</p>
        <p class="story-punch"><strong>Para ellos no son restos. Son oportunidades.</strong></p>
        <p>Las crónicas aseguran incluso que alguno ha llegado a abandonar una celebración con provisiones suficientes para afrontar un invierno particularmente duro.</p>
        <p>Ambos grupos se desprecian profundamente. Y, sin embargo, ambos pertenecen al <strong>Consorcio de Zaratán</strong>.</p>
        <blockquote>Nada se pierde si puede venderse. Y, aparentemente, tampoco si puede meterse en un táper.</blockquote>
      </div>

      <div class="chronicle-verdict">
        <p>La Corona ha investigado todos estos rumores con el rigor habitual.</p>
        <p><strong>Es decir, ninguno.</strong></p>
      </div>
    </div>
  </section>
</div>`;
 else if(section==="facciones")body=`
<div class="factions-hub">
  <p class="factions-intro">Cuatro facciones sostienen Zaratán. Las cuatro consideran que, sin ellas, el Reino se derrumbaría antes de la siguiente comida.</p>
  <div class="factions-selector">
    ${factions.map(f=>`<button class="faction-choice ${f.key}" onclick="showFactionDetail('${f.key}')"><img src="${f.img}" alt="${f.name}"><span>${f.name}</span>
        <small class="faction-class">${{nobleza:"Nobleza",guerreros:"Guerreros",gremios:"Gremios",vulgo:"Vulgo"}[f.key]}</small></button>`).join("")}
  </div>
  <div class="faction-hint">Elige un estandarte para conocer a sus gentes.</div>
</div>`;
 else if(section==="juegos")body=`
<div class="games-page">
  <p class="games-intro">Los Grandes Juegos decidirán qué facción merece presumir durante el resto de la noche y cuál tendrá que soportar las consecuencias de su mediocridad.</p>

  <section class="game-feature">
    <div class="game-number">I</div>
    <div class="game-content">
      <div class="game-kicker">Precisión · Individual</div>
      <h3>Tiro con arco</h3>
      <p>Cada participante dispondrá de <strong>tres disparos</strong>. Cada impacto otorgará puntos tanto al arquero como a su facción.</p>
      <div class="game-rules">
        <div><strong>Participación</strong><span>Todo el mundo.</span></div>
        <div><strong>Puntuación</strong><span>Se normalizará para que todos los resultados sean comparables.</span></div>
        <div><strong>Clasificación</strong><span>Los tres mejores recibirán premio individual y todos los puntos sumarán para la facción.</span></div>
      </div>
      <p class="game-note">Aquí no gana quien más grita antes de disparar. Aunque probablemente lo haga igualmente.</p>
    </div>
  </section>

  <section class="game-feature">
    <div class="game-number">II</div>
    <div class="game-content">
      <div class="game-kicker">Combate · Eliminatoria individual</div>
      <h3>Esgrima</h3>
      <p>Los contendientes se enfrentarán en un <strong>torneo eliminatorio</strong>. Cada combate ganado sumará para la facción, pero únicamente el vencedor final se llevará la gloria individual.</p>
      <div class="game-rules">
        <div><strong>Cuadro</strong><span>Los cruces se decidirán para que participe todo el mundo.</span></div>
        <div><strong>Victoria</strong><span>Cada combate ganado aporta puntos a la facción.</span></div>
        <div><strong>Final</strong><span>La gran final podrá disputarse al mejor de tres.</span></div>
      </div>
      <p class="game-note">Las disputas diplomáticas terminan exactamente donde comienza la espada.</p>
    </div>
  </section>

  <section class="game-feature game-queen">
    <div class="game-number">III</div>
    <div class="game-content">
      <div class="game-kicker">Prueba reina · Dos contra dos</div>
      <h3>La Justa de Zaratán</h3>
      <p>La prueba principal de los Grandes Juegos. Las parejas serán elegidas por los propios participantes, pero <strong>todo el Reino deberá combatir</strong>.</p>
      <div class="game-rules">
        <div><strong>Formato</strong><span>Combates por parejas, dos contra dos.</span></div>
        <div><strong>Facción</strong><span>Cada victoria suma para la clasificación general.</span></div>
        <div><strong>Gloria</strong><span>En la final solo los vencedores podrán reclamarla.</span></div>
      </div>
      <p class="game-note">Dos entran juntos. Dos salen convencidos de que la culpa fue del compañero.</p>
    </div>
  </section>

  <section class="tell-trial">
    <div class="tell-mark" aria-hidden="true">
      <svg viewBox="0 0 120 80">
        <path d="M12 61 C36 53 67 53 104 61"/>
        <path d="M60 55 C58 43 60 30 65 19"/>
        <path d="M65 20 C72 14 78 14 84 18"/>
        <path d="M63 24 C56 17 50 16 44 20"/>
        <path d="M20 39 L95 39"/>
        <path d="M85 32 L96 39 L85 46"/>
      </svg>
    </div>
    <div>
      <div class="game-kicker">Desempate extraordinario</div>
      <h3>La Prueba de Guillermo Tell</h3>
      <p>Si el Destino se empeña en no decidir, se recurrirá a una tradición reservada para ocasiones excepcionales.</p>
      <p>Se colocará <strong>una manzana</strong> como objetivo. Los contendientes dispararán hasta que uno de ellos consiga acertarla.</p>
      <p class="tell-verdict"><strong>El primero en atinar será declarado vencedor.</strong></p>
    </div>
  </section>

  <section class="score-secret">
    <h3>El veredicto de las facciones</h3>
    <p>Los puntos de cada prueba se acumularán para determinar qué facción ha dominado los Grandes Juegos.</p>
    <p>La clasificación permanecerá <strong>oculta hasta el final</strong>.</p>
    <div class="secret-seal">Nadie sabrá quién va ganando. Exactamente como debe ser.</div>
  </section>
</div>`;
 else body=`
<div class="royal-decrees">
  <p class="decree-intro">Por la gracia de la Corona, el vino y una autoridad cuya legitimidad nadie considera prudente discutir, <strong>Su Majestad Javier IV</strong> hace saber a todos los habitantes de Zaratán los siguientes mandatos.</p>

  <article class="royal-decree">
    <div class="decree-roman">I</div>
    <div><h3>Del atuendo obligatorio</h3>
    <p>Todo súbdito acudirá <strong>debidamente caracterizado</strong> según su condición, oficio o dudosa posición social. Queda terminantemente prohibido presentarse vestido como si uno simplemente hubiese salido a comprar el pan.</p>
    <p class="decree-joke">La falta de imaginación no constituye una clase social reconocida por la Corona.</p></div>
  </article>

  <article class="royal-decree">
    <div class="decree-roman">II</div>
    <div><h3>De la puntualidad</h3>
    <p>Las puertas del Reino se abrirán a la hora señalada y los Grandes Juegos no esperarán a quienes confundan una convocatoria real con una sugerencia.</p>
    <p class="decree-joke">El Rey puede llegar tarde. Para eso es Rey. Los demás, a las 17:00.</p></div>
  </article>

  <article class="royal-decree">
    <div class="decree-roman">III</div>
    <div><h3>De la bebida, el baile y otras obligaciones civiles</h3>
    <p>Todo habitante deberá acudir con <strong>ánimo razonable de fiesta, baile, embriaguez y desenfreno</strong>. Nadie está obligado a beber, pero sí a tolerar con dignidad que Javier IV probablemente lo haga por él.</p>
    <p class="decree-joke">Los días impares bebe por tradición. Los pares, como ya consta en las crónicas, por motivos de Estado.</p></div>
  </article>

  <article class="royal-decree">
    <div class="decree-roman">IV</div>
    <div><h3>De la necesaria hostilidad entre facciones</h3>
    <p>Durante los Grandes Juegos queda autorizado el desprecio deportivo, la provocación, la burla y el deseo manifiesto de <strong>machacar a las otras tres facciones</strong>.</p>
    <p class="decree-joke">Terminados los Juegos podrán volver a quererse. O fingirlo, como hasta ahora.</p></div>
  </article>

  <article class="royal-decree">
    <div class="decree-roman">V</div>
    <div><h3>De la gloria y la humillación</h3>
    <p>Quien venza podrá recordarlo tantas veces como considere necesario. Quien pierda deberá soportarlo sin reescribir las reglas, culpar al terreno o descubrir repentinamente una lesión que nadie había mencionado antes.</p>
    <p class="decree-joke">Las excusas serán escuchadas con atención y posteriormente ignoradas.</p></div>
  </article>

  <article class="royal-decree">
    <div class="decree-roman">VI</div>
    <div><h3>Del espíritu general del Reino</h3>
    <p>Se exige competir con entusiasmo, celebrar con mayor entusiasmo todavía y recordar que, por encima de títulos, espadas, monedas y cerdos, <strong>todos han llegado a Zaratán por la misma historia compartida</strong>.</p>
    <p class="decree-joke">Y probablemente se marcharán compartiendo también alguna resaca.</p></div>
  </article>

  <div class="royal-signature">
    <span>Así se ordena. Así se cumplirá.</span>
    <strong>Javier IV · Rey de Zaratán</strong>
  </div>
</div>`;
 shell(`<main class="kingdom-home"><div class="realm-nav"><button onclick="showHome()">← Regresar al Reino</button><div class="realm-user"><b>${guestName||"Súbdito"}</b>${f.name}</div></div><section class="realm-panel"><div class="parchment"><div class="kicker">Crónicas de Zaratán</div><h2>${titles[section]}</h2>${body}</div></section></main>`)
}

function showFactionDetail(key){
 const f=factions.find(x=>x.key===key);
 const data={
 nobleza:{virtue:"Liderazgo",flaw:"Arrogancia",intro:"Los grandes linajes de Zaratán llevan tantas generaciones ocupando los mejores asientos que han terminado por asumir que el resto del Reino existe para admirarlos.",description:"Refinados, clasistas y extraordinariamente seguros de sí mismos. Poseen educación, tierras, influencia y una capacidad casi sobrenatural para convertir el privilegio heredado en mérito personal.",relations:[["La Hueste","Brutos sin modales a los que alguien entregó una espada."],["El Consorcio","Ricos sin apellido. Una combinación inquietante."],["Los Mundanos","Contribuyentes. A veces incluso hablan."]],interpretation:"Puedes acudir como conde, baronesa, marqués, dama, cortesano, hidalgo, administrador de tierras o cualquier figura de alta alcurnia. No hace falta interpretar un personaje concreto: basta con parecer absolutamente convencido de que has nacido mejor que los demás.",examples:["Conde o condesa","Marqués o marquesa","Barón o baronesa","Hidalgo","Dama de corte","Mayordomo de una gran casa"],loreTitle:"Las Grandes Casas",lore:`<p>Los Altos Linajes se agrupan alrededor de cuatro grandes dominios:</p><div class="houses-grid"><div><strong>Condado de Montefuerte</strong><span>La casa preeminente. Antigua, poderosa y discretamente convencida de que el Reino le pertenece.</span></div><div><strong>Baronía de Maliaño</strong><span>Linaje respetado, celoso de sus privilegios y extremadamente atento a quién se sienta dónde.</span></div><div><strong>Ducado de Alcaudete</strong><span>Territorio de viejas posesiones, solemnidad y memoria extraordinariamente selectiva.</span></div><div><strong>Marquesado de Rivendel</strong><span>La más exótica de las grandes casas. Nadie pregunta demasiado por el origen del nombre.</span></div></div><p class="faction-rumour">Cuenta la leyenda que el legítimo heredero de Montefuerte caminará entre los convocados a los Grandes Juegos.</p>`},
 guerreros:{virtue:"Valor",flaw:"Brutalidad",intro:"Cuando Zaratán necesita que alguien defienda una frontera, cargue contra un enemigo o resuelva una discusión mediante procedimientos poco académicos, llama a la Hueste.",description:"Soldados, arqueros, mercenarios, guardias, escuderos y gentes de armas. Respetan el valor, la fuerza y a cualquiera capaz de seguir en pie después de recibir un golpe.",relations:[["Los Altos Linajes","Cobardes perfumados que explican la guerra desde bastante lejos de ella."],["El Consorcio","Excelentes proveedores. Insoportables cuando presentan la factura."],["Los Mundanos","La mitad de nuestros ejércitos después de darles un palo."]],interpretation:"No necesitas armadura. Botas altas, camisa amplia, cinturón, brazaletes, capa corta, casco sencillo, arco decorativo o espada de espuma bastan para parecer parte de la Hueste.",examples:["Arquero","Guardia","Mercenario","Escudero","Caballero sin armadura","Veterano","Soldado de leva"],loreTitle:"La fuerza antes que el discurso",lore:`<p>La Hueste considera que demasiadas cuestiones de Estado se alargan porque nadie ha probado todavía a resolverlas con una espada suficientemente grande.</p><p class="faction-rumour">Entre los convocados podría encontrarse alguien con el cuerpo y la fuerza de Hércules. Algunas crónicas sostienen que vencer los Grandes Juegos constituye su decimotercer trabajo.</p>`},
 gremios:{virtue:"Ingenio",flaw:"Avaricia",intro:"El Reino necesita armas, comida, telas, vino, préstamos y prácticamente cualquier cosa que pueda comprarse. El Consorcio está encantado de proporcionarlo. A un precio razonable, naturalmente.",description:"Mercaderes, maestros artesanos, prestamistas, propietarios y negociantes. Oficialmente unidos por la prosperidad común. En la práctica, ninguno confiaría una moneda al que tiene sentado al lado.",relations:[["Los Altos Linajes","Morosos con apellidos excelentes."],["La Hueste","Clientes maravillosos: rompen todo y vuelven a comprarlo."],["Los Mundanos","Mano de obra sorprendentemente económica."]],interpretation:"Piensa en las altas esferas de los oficios: gran mercader, maestro herrero, orfebre, comerciante de vino, escribano importante, prestamista o boticario reputado.",examples:["Gran mercader","Maestro herrero","Orfebre","Prestamista","Comerciante de vino","Boticario","Maestro artesano"],loreTitle:"Dos escuelas económicas",lore:`<p>Dentro del Consorcio existen dos corrientes irreconciliables: quienes necesitan comprar todo cuanto acaba de salir al mercado y quienes consideran desprenderse de una moneda una derrota moral.</p><p>Los segundos poseen además un extraño talento para detectar pan, croquetas, patatas y restos abandonados sobre platos ajenos.</p><p class="faction-rumour">Para ellos no son sobras. Son oportunidades.</p>`},
 vulgo:{virtue:"Resistencia",flaw:"Desorden",intro:"Campesinos, taberneros, pastores, pescadores, criados, juglares y toda aquella criatura que trabaja para vivir en lugar de vivir de que otros trabajen.",description:"Brutos, fiesteros, irreverentes y extraordinariamente difíciles de avergonzar. No tienen títulos, grandes ejércitos ni bolsas de oro. Tienen campo, vino y una preocupante capacidad para seguir bebiendo cuando las demás clases ya han caído.",relations:[["Los Altos Linajes","Vulgo que lleva varias generaciones negándolo."],["La Hueste","Presumen de defendernos y luego nos reclutan para la guerra."],["El Consorcio","Unos gastan demasiado. Los otros nunca invitan a una ronda."]],interpretation:"Aquí cabe prácticamente todo el pueblo llano: campesino, pastor, tabernera, pescador, criado, juglar, cazador furtivo, mendigo, aprendiz, sepulturero o cualquier personaje popular que te divierta.",examples:["Campesino","Tabernera","Pastor","Pescador","Juglar","Criado","Cazador furtivo","Aprendiz"],loreTitle:"Los que realmente mantienen esto en pie",lore:`<p>La Nobleza gobierna. La Hueste defiende. El Consorcio comercia. Los Mundanos hacen prácticamente todo lo demás.</p><p>Y cuando cae la noche, aparece el vino y empieza la música, las diferencias sociales tienden a desvanecerse con sorprendente rapidez.</p><p class="faction-rumour">En el fondo, todos acaban siendo Mundanos.</p>`}
 }[key];
 shell(`<main class="kingdom-home faction-detail-page"><div class="realm-nav"><button onclick="openSection('facciones')">← Volver a las facciones</button><div class="realm-user"><b>${guestName||"Súbdito"}</b>${(assignedFaction||factions[0]).name}</div></div><section class="faction-detail ${key}"><div class="faction-detail-hero"><div class="detail-crest"><img src="${f.img}" alt="${f.name}"></div><div class="detail-copy"><div class="kicker">Facción de Zaratán · ${{nobleza:"Nobleza",guerreros:"Guerreros",gremios:"Gremios",vulgo:"Vulgo"}[key]}</div><h1>${f.name}</h1><blockquote>«${f.motto}»</blockquote><p class="detail-intro">${data.intro}</p><div class="traits"><span><small>Virtud</small><strong>${data.virtue}</strong></span><span><small>Defecto</small><strong>${data.flaw}</strong></span></div></div></div><div class="faction-detail-grid"><section class="detail-section"><h2>Quiénes son</h2><p>${data.description}</p></section><section class="detail-section"><h2>Cómo ven al resto</h2><div class="relations">${data.relations.map(r=>`<div><strong>${r[0]}</strong><span>${r[1]}</span></div>`).join("")}</div></section><section class="detail-section"><h2>Cómo interpretar a uno de ellos</h2><p>${data.interpretation}</p><div class="example-chips">${data.examples.map(x=>`<span>${x}</span>`).join("")}</div></section><section class="detail-section"><h2>${data.loreTitle}</h2>${data.lore}</section><section class="detail-section members-section"><h2>Miembros de la facción</h2><p class="members-note">Estas son las gentes que el Destino ha enviado a esta facción.</p><div id="live-faction-members" class="members-placeholder">Consultando las crónicas del Reino…</div></section></div></section></main>`);
 loadFactionMembers(key);
}

async function loadFactionMembers(key){const box=document.getElementById("live-faction-members");if(!box)return;try{const members=await getFactionMembers(key);if(!members.length){box.innerHTML="<em>El Destino aún no ha enviado a nadie a estas filas.</em>";return}box.classList.add("has-members");box.innerHTML=members.map((m,i)=>`<div class="member-row"><span>${i+1}</span><strong>${escapeHtml(m.nombre)}</strong></div>`).join("")}catch(e){console.error(e);box.innerHTML="<em>Las crónicas no han podido consultarse en este momento.</em>"}}

render(0);

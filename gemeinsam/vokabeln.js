/* Vokabel-Inseln für eine Fremdsprache: Runden, Spiele, Lese-Hafen, Units. Die Seite legt vorher fest:
   SPRACHE = {brand, key (Speicher), umzug (alte Speicher), map (Inselpositionen), name ('Englisch'), adj ('englische'), wort (Beschriftung des Eingabefelds),
   platzhalter, gruss (Probe der Stimme), beispiel (für Stimmt's?), abc (Schatztruhe), sonder (Tasten unter dem Eingabefeld), artikel (RegExp oder null), tf (Fragen im Lese-Hafen)}
   und lädt davor die Wortliste (WORTSCHATZ, enShow, deShow) und die Lesetexte (LESETEXTE). enShow heißt aus Gewohnheit so und zeigt das Wort der Fremdsprache. */
const {W,TOPICS,NOTYPE,NAH,LIEFERUNGEN}=WORTSCHATZ;
const nah=(a,b)=>NAH.some(g=>g.includes(enShow(a))&&g.includes(enShow(b)));
const BRAND=SPRACHE.brand,MAP=SPRACHE.map; // Seekarte, Reihenfolge wie TOPICS

/* ---------- Speicher (nur Komfort, darf ausfallen) ---------- */
let save={name:'',xp:0,best:{},weak:{},sound:true,blitz:0,memo:0};
try{const s=localStorage.getItem(SPRACHE.key);if(s)save=Object.assign(save,JSON.parse(s));
  else{for(const k of SPRACHE.umzug||[]){ // Umzug von früheren Einzelseiten: Name, Punkte, Übungswörter
    const o=JSON.parse(localStorage.getItem(k)||'null');if(!o)continue;
    save.name=save.name||o.name||'';save.xp+=o.xp||0;for(const w in o.weak||{})save.weak[w]=(save.weak[w]||0)+o.weak[w];
  }
  for(const k of ['en5-v1','de3-v1','ma3-v1','ma5-v1']){const o=JSON.parse(localStorage.getItem(k)||'null');if(!save.name&&o&&o.name)save.name=o.name}} // Name aus anderen Missionen
}catch(e){}
initRank();
let storageOK=true;
function persist(){try{localStorage.setItem(SPRACHE.key,JSON.stringify(save));storageOK=true}catch(e){storageOK=false}}
try{localStorage.setItem(SPRACHE.key+'-test','1');localStorage.removeItem(SPRACHE.key+'-test')}catch(e){storageOK=false}
const idx=e=>W.indexOf(e);
function packRound(){
  if(!G||!G.queue.length)return null;
  return {topic:G.topic,total:G.total,done:G.done,first:G.first,xp:G.xp,streak:G.streak,best:G.best,missed:G.missed.map(idx),
    queue:G.queue.map(q=>{const {e,...r}=q;r.i=idx(e);return r})};
}
function unpackRound(r){
  try{
    const g={topic:r.topic,total:r.total,done:r.done,first:r.first,xp:r.xp,streak:r.streak,best:r.best,answered:false,hint:false,
      missed:r.missed.map(i=>W[i]),queue:r.queue.map(q=>Object.assign({},q,{e:W[q.i]}))};
    if(g.queue.some(q=>!q.e)||g.missed.some(e=>!e))return null;
    return g;
  }catch(e){return null}
}
function saveRound(){save.round=packRound();persist()}

const key=e=>e[1];
const luecken=t=>t.split('').map(c=>c===' '?'  ':/[\p{L}\p{N}]/u.test(c)?'_':c).join(' ');

const canBuild=e=>NOTYPE.includes(e[0])&&toks(enShow(e)).filter(t=>/\w/.test(t)).length>=3;
function distractors(e,label){ // bis zu 3 andere Antworten, zuerst von derselben Insel
  const mine=label(e),seen=new Set([mine]),d=[];
  for(const x of shuffle(W.filter(x=>x!==e&&!nah(x,e)&&x[0]===e[0])).concat(shuffle(W.filter(x=>x[0]!==e[0]&&!nah(x,e))))){const l=label(x);if(!seen.has(l)){seen.add(l);d.push(l)}if(d.length>=3)break}
  return d;
}
const tfShown=e=>Math.random()<.5?deShow(e):distractors(e,deShow)[0]; // halb stimmt es, halb nicht

/* ---------- Ansichten ---------- */
function mistList(list){return list.length?`<div class="mist"><h3>Diese Wörter üben wir weiter</h3><ul>${list.map(e=>`<li><b>${esc(enShow(e))}</b> = ${esc(deShow(e))}</li>`).join('')}</ul></div>`:'<div class="mist"><h3>Keine Fehler. Wow!</h3></div>'}

function home(){
  G=null;M=null;if(B){clearTimeout(B.timer);B=null}stopSpiel();
  const hi=save.name?`Ahoi ${esc(save.name)}!`:'Ahoi!';
  const tiles=TOPICS.map(t=>`<button class="tile" data-t="${t.id}"><h3>${t.name}${neuZeigen(t.id)?' <span class="pill neu">neu</span>':''}</h3><span class="sub">${t.sub}</span><span class="sub herkunft">Wörter aus: ${esc(herkunft(t.id))}</span>${wegHtml(t.id)}${starsHtml(save.best[t.id]||0)}</button>`).join('');
  const chests=TOPICS.filter(t=>(save.best[t.id]||0)>=3).length;
  let resume='';
  const rg=save.round?unpackRound(save.round):null;
  if(rg){const tn=topicName(rg.topic);
    resume=`<div class="grid" style="margin-bottom:12px"><button class="tile resume" id="rs"><h3>Weiterspielen</h3><span class="sub">${esc(tn)}, Frage ${Math.min(rg.done+1,rg.total)} von ${rg.total}</span></button></div>`;}
  $('#app').innerHTML=`
  <div class="top"><a class="back" href="../../" style="text-decoration:none">Übersicht</a><span class="brand">${esc(BRAND)}</span>${themeBtn()}</div>
  <section class="hero"><h1>${hi} Welche Insel steuerst du an?</h1>
   <p>Jede Insel ist ein Thema. Eine Fahrt hat ${ROUND} Fragen: auswählen, schreiben, ${VOICE?'zuhören, ':''}Sätze bauen. Fehler sind okay, du bekommst sie gleich noch einmal.</p>
   <div class="rank"><span class="pill sun">${save.xp} Punkte</span><span class="pill">Rang: ${rank()}</span></div>${rankBar()}${hero}</section>
  <div class="namebox"><label for="nm">Dein Name</label><input type="text" id="nm" maxlength="16" value="${esc(save.name)}" placeholder="z. B. Mia" autocomplete="off"></div>
  ${resume}
  <div class="grid" style="margin-bottom:12px"><button class="tile" id="glern" data-ico="📘"><h3>Neue Wörter lernen</h3><span class="sub">Immer ${PORTION} neue Wörter: anschauen, anhören, üben</span><span class="sub">${W.filter(gelernt).length} von ${W.length} Wörtern kennengelernt</span></button>
   <button class="tile" id="gkann" data-ico="✅"><h3>Ich kann …</h3><span class="sub">Was kannst du schon? Deine Liste nach Themen</span></button>
   <button class="tile" id="grg" data-ico="🔍"><h3>Regel-Detektiv</h3><span class="sub">Finde Grammatik-Regeln selbst heraus</span><span class="sub">${Object.keys(save.regeln||{}).length} von ${GRAMMATIK.length} Regeln entdeckt</span></button>
   <button class="tile" id="gsz" data-ico="🎭"><h3>Szenen</h3><span class="sub">Gespräche mitspielen: antworten, anhören, nachsprechen</span><span class="sub">${Object.keys(save.szenen||{}).length} von ${SZENEN.length} Szenen gespielt</span></button></div>
  <div class="maphead"><h2 class="sec" style="margin:0">Seekarte</h2><span class="pill">Schätze: ${chests} von ${TOPICS.length}</span></div>
  ${seaMap(MAP,222,new Set(TOPICS.filter(t=>neuZeigen(t.id)).map(t=>t.id)))}
  <p class="tip" style="margin-top:4px">Drei Sterne auf einer Insel, und du findest ihren Schatz.</p>
  <h2 class="sec">Spiele</h2><div class="grid">
   <button class="tile mix" data-t="mix"><h3>Große Rundfahrt</h3><span class="sub">Alle Inseln auf einmal, die schwierigste Fahrt</span>${starsHtml(save.best.mix||0)}</button>
   ${LIEF.length>1?`<button class="tile" data-t="${liefTopic([NEU.i])}" data-ico="✨"><h3>Neue Wörter</h3><span class="sub">Nur die Wörter aus ${esc(liefName(NEU))}, von allen Inseln</span>${starsHtml(save.best[liefTopic([NEU.i])]||0)}</button>
   <button class="tile" id="gbs" data-ico="📑"><h3>Nach Units üben</h3><span class="sub">Wähle Units aus, zum Beispiel vor einem Vokabeltest</span></button>`:''}
   <button class="tile" id="gb"><h3>Blitzrunde</h3><span class="sub">${BLITZ} Sekunden: Wie viele schaffst du?</span><span class="sub">Rekord: ${save.blitz||0} richtig</span></button>
   <button class="tile" id="gm"><h3>Memory</h3><span class="sub">Finde ${PAIRS} Wortpaare</span><span class="sub">${save.memo?'Rekord: '+save.memo+' Züge':'Noch kein Rekord'}</span></button>
   <button class="tile" id="gd" data-ico="⚖️"><h3>Stimmt’s?</h3><span class="sub">${esc(SPRACHE.beispiel)} Schnell entscheiden, es wird immer schneller</span><span class="sub">Rekord: ${save.duell||0} richtig</span></button>
   <button class="tile" id="gt" data-ico="🗝️"><h3>Schatztruhe</h3><span class="sub">Errate das ${SPRACHE.adj} Wort Buchstabe für Buchstabe</span><span class="sub">Rekord: ${save.truhe||0} von ${TRUHE_N} Truhen</span></button>
   ${ART_W.length?`<button class="tile" id="gart" data-ico="🏷️"><h3>${ARTIKELSPIEL.title}</h3><span class="sub">Welcher Artikel passt? Schnell entscheiden, es wird immer schneller</span><span class="sub">Rekord: ${save.artikel||0} richtig</span></button>`:''}
   <button class="tile" id="glh" data-ico="📚"><h3>Lese-Hafen</h3><span class="sub">Kurze Geschichten, Witze und Fun Facts – nur mit Wörtern, die du kennst</span><span class="sub">${Object.keys(save.lesen||{}).length} von ${TEXTE.length} Texten gelesen</span></button>
  </div>
  <h2 class="sec">Inseln</h2><p class="tip">Lernweg jeder Insel: ① geübt (1 Stern) ② sicher (3 Sterne) ③ alle Wörter kennengelernt (beim Lernen oder in einer Fahrt) ④ behalten (alle Wörter mindestens in Fach 3 des Karteikastens)</p><div class="grid isles">${tiles}</div>
  <p class="tip">${storageOK?'Dein Fortschritt wird automatisch auf diesem Gerät gespeichert.':'Speichern geht in diesem Browser gerade nicht (privates Fenster?). Dein Fortschritt geht beim Schließen verloren.'}</p>
  <p class="tip">Sterne gibt es für richtige Antworten beim ersten Versuch: 5 von 10 = 1 Stern, 7 von 10 = 2 Sterne, 9 von 10 = 3 Sterne.</p>
  <p class="tip">${VOICE?`<button class="theme" id="snd">${save.sound?'🔊 Ton an':'🔇 Ton aus'}</button> Hör-Fragen und Vorlesen nutzen die Stimme dieses Geräts.${/Firefox/.test(navigator.userAgent)&&/Macintosh/.test(navigator.userAgent)?' In Firefox auf dem Mac knackt die Stimme am Ende, in Safari oder Chrome klingt sie sauber.':''}${/iPhone/.test(navigator.userAgent)?' Kein Ton auf dem iPhone? Stummschalter ausschalten (Klingeln an) und lauter stellen.':''}`:'Auf diesem Gerät ist keine englische Stimme eingebaut, deshalb gibt es hier keine Hör-Fragen.'}</p>
  <p class="tip"><button class="theme" id="rst">Alles zurücksetzen</button></p>`;
  if(VOICE)$('#snd').onclick=()=>{save.sound=!save.sound;persist();say(SPRACHE.gruss);home()};
  bindTheme();
  $('#nm').oninput=e=>{save.name=e.target.value.trim();persist()};
  document.querySelectorAll('[data-t]').forEach(b=>{b.onclick=()=>start(b.dataset.t);
    if(b.tagName==='g')b.onkeydown=ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();start(b.dataset.t)}}});
  $('#gb').onclick=blitz;$('#gm').onclick=()=>memory('words');$('#gd').onclick=duell;$('#gt').onclick=truhe;$('#glh').onclick=lesen;$('#glern').onclick=lernen;$('#gkann').onclick=ichKann;$('#grg').onclick=regeln;$('#gsz').onclick=szenen;if($('#gart'))$('#gart').onclick=artikelSpiel;if($('#gbs'))$('#gbs').onclick=units;
  if(rg)$('#rs').onclick=()=>{G=rg;show()};
  let armed=false;$('#rst').onclick=ev=>{if(!armed){armed=true;ev.target.textContent='Wirklich alles löschen? Nochmal tippen.';return}save={name:'',xp:0,best:{},weak:{},round:null,sound:save.sound,blitz:0,memo:0};persist();home()};
}

/* ---------- Lieferungen (Units): welche Wörter mit welcher Unit dazukamen (Inseln bleiben nach Themen geordnet) ---------- */
const LIEF=LIEFERUNGEN.map((l,i)=>Object.assign({i,von:W.findIndex(e=>e[1]===l.ab)},l));
LIEF.forEach((l,i)=>l.bis=i+1<LIEF.length?LIEF[i+1].von:W.length);
const NEU=LIEF[LIEF.length-1],liefW=l=>W.slice(l.von,l.bis),liefName=l=>l.name;
const neuIn=t=>LIEF.length>1&&liefW(NEU).some(e=>e[0]===t);
const neuZeigen=neuIn; // Schild „neu“ bis zur nächsten Unit
const herkunft=t=>LIEF.filter(l=>liefW(l).some(e=>e[0]===t)).map(liefName).join(', ');
const liefTopic=is=>'L:'+is.join(','),liefAus=topic=>topic.slice(2).split(',').map(Number).map(i=>LIEF[i]);
const topicName=t=>t==='gelernt'?'Wiederholen aus dem Karteikasten':t.startsWith('lernen:')?'Neue Wörter lernen':t==='mix'?'Große Rundfahrt':t.startsWith('L:')?(t===liefTopic([NEU.i])?'Neue Wörter: ':'Units: ')+liefAus(t).map(liefName).join(', '):(TOPICS.find(x=>x.id===t)||{}).name;
const poolFor=topic=>topic==='gelernt'?W.filter(e=>fach(e)>0):topic.startsWith('L:')?liefAus(topic).flatMap(liefW):W.filter(e=>topic==='mix'||(topic==='words'?!NOTYPE.includes(e[0]):e[0]===topic));
function units(){ // Auswahl: genau die Wörter bestimmter Units üben
  const an=new Set([NEU.i]),zeig=()=>{$('#bsn').textContent=`${[...an].reduce((a,i)=>a+liefW(LIEF[i]).length,0)} Wörter`;$('#bsgo').disabled=!an.size};
  $('#app').innerHTML=`${topBar()}<h2 class="sec">Nach Units üben</h2><p class="tip">Wähle, welche Units du üben möchtest, zum Beispiel vor einem Vokabeltest. Die Fahrt mischt die Wörter von allen Inseln.</p>
  <div class="levels" role="group" aria-label="Units">${LIEF.map(l=>`<button class="chip nav" type="button" data-li="${l.i}" aria-pressed="${an.has(l.i)}">${esc(liefName(l))}</button>`).join('')}</div>
  <p><span class="pill" id="bsn"></span></p><p><button class="btn" id="bsgo">Los geht’s</button> <button class="btn ghost" id="hm">Zur Seekarte</button></p>`;
  bindTheme();$('#hm').onclick=home;zeig();
  document.querySelectorAll('[data-li]').forEach(b=>b.onclick=()=>{const i=+b.dataset.li;an.has(i)?an.delete(i):an.add(i);b.setAttribute('aria-pressed',an.has(i));zeig()});
  $('#bsgo').onclick=()=>{if(an.size)start(liefTopic([...an].sort((a,b)=>a-b)))};
}
function pickEntries(topic,n=ROUND){
  const pool=poolFor(topic);
  // schwache Wörter häufiger ziehen; beim Wiederholen Wörter aus den unteren Fächern des Karteikastens
  const weighted=[];pool.forEach(e=>{const w=topic==='gelernt'?6-fach(e):1+Math.min(3,save.weak[key(e)]||0);for(let i=0;i<w;i++)weighted.push(e)});
  const out=[];for(const e of shuffle(weighted)){if(!out.includes(e))out.push(e);if(out.length>=Math.min(n,pool.length))break}
  return out;
}
function pickKind(e,quick){
  // Gewichte je Fragetyp. quick = Blitzrunde, dort nur schnelle Typen.
  const w=quick?{mc:3,tf:2}:NOTYPE.includes(e[0])?{mc:4,build:canBuild(e)?4:0,listen:2,tf:1}:{mc:3,type:3,listen:2,tf:2};
  if(!canSpeak())w.listen=0;
  let r=Math.random()*Object.values(w).reduce((a,b)=>a+b,0);
  for(const k in w)if((r-=w[k])<0)return k;
  return 'mc';
}
function makeQ(e,forceMC,quick,wie){ // wie: feste Frageart und Richtung (beim Lernen neuer Wörter)
  const kind=wie?wie.kind:forceMC?'mc':pickKind(e,quick);
  const q={e,kind,type:kind==='type',redo:!!forceMC,dir:wie&&wie.dir||(kind==='type'||kind==='listen'||kind==='build'?'de2en':(Math.random()<.5?'en2de':'de2en'))};
  if(kind==='mc'||kind==='listen'){
    const label=x=>q.dir==='en2de'?deShow(x):enShow(x);
    q.correct=label(e);q.options=shuffle([q.correct].concat(distractors(e,label)));
  }else if(kind==='tf'){
    q.shown=tfShown(e);q.options=['Stimmt','Stimmt nicht'];q.correct=q.shown===deShow(e)?'Stimmt':'Stimmt nicht';
  }else if(kind==='build')q.tiles=scramble(toks(enShow(e)));
  return q;
}
const kindOf=q=>q.kind||(q.type?'type':'mc'); // gespeicherte Runden von früher kennen nur type/mc
const optsHtml=q=>`<div class="opts" role="group" aria-label="Antworten, mit Pfeiltasten wählen">${q.options.map((o,i)=>`<button class="opt nav" data-i="${i}">${esc(o)}</button>`).join('')}</div>`;
const promptOf=(q,e)=>kindOf(q)==='tf'?`${enShow(e)} = ${q.shown}`:q.dir==='en2de'?enShow(e):deShow(e);
const labelOf=q=>({type:`Schreibe das ${SPRACHE.adj} Wort`,listen:'Was hörst du?',tf:'Stimmt das?',build:`Bau den ${SPRACHE.adj}n Satz`}[kindOf(q)]||(q.dir==='en2de'?'Was heißt das auf Deutsch?':`Wie heißt das auf ${SPRACHE.name}?`));
function markOpts(q,i){document.querySelectorAll('.opt').forEach((b,k)=>{b.disabled=true;if(q.options[k]===q.correct)b.classList.add('right');else if(k===i)b.classList.add('wrong')})}

function start(topic){
  const es=pickEntries(topic);
  G={topic,queue:es.map(e=>makeQ(e)),total:es.length,done:0,first:0,xp:0,streak:0,best:0,missed:[],answered:false};
  show();
}
function pillStreak(){return `<span class="pill streak">${G.streak>=2?'Serie '+G.streak:'Serie 0'}</span>`}
function show(){
  if(!G.queue.length)return finish();
  const q=G.queue[0],e=q.e,kind=kindOf(q);
  if(kind==='listen'&&!canSpeak()){G.queue[0]=makeQ(e,true);return show()} // Ton inzwischen aus
  saveRound();
  const pct=Math.round(G.done/G.total*100);
  let prompt=esc(promptOf(q,e)),body;
  if(kind==='listen')prompt=`<button class="btn" id="hear" type="button">🔊 Anhören</button> <button class="btn ghost small" id="slow" type="button">🐢 langsam</button>`;
  if(kind==='type'){
    const target=enShow(e);
    body=`<div class="slots" id="slots" aria-hidden="true">${luecken(target)}</div>
    <form class="typebox" id="tf" autocomplete="off"><input type="text" id="ti" aria-label="${SPRACHE.wort}" autocapitalize="off" autocorrect="off" spellcheck="false" placeholder="${SPRACHE.platzhalter}"><button class="btn" type="submit">Prüfen</button></form>${SPRACHE.sonder?`<div class="sonder" role="group" aria-label="Sonderzeichen">${[...SPRACHE.sonder].map(c=>`<button class="btn ghost small" type="button" data-z="${c}">${c}</button>`).join('')}</div>`:''}
    <p style="margin:12px 0 0"><button class="btn ghost small" id="hint" type="button">Tipp: erster Buchstabe</button></p>`;
  }else if(kind==='build'){
    body=`<div class="line" id="bl" aria-label="Dein Satz"></div>
    <div class="chips" id="bc" role="group" aria-label="Wörter, mit Pfeiltasten wählen">${q.tiles.map(t=>`<button class="chip nav" type="button">${esc(t)}</button>`).join('')}</div>
    <p style="margin:12px 0 0"><button class="btn" id="bp" type="button">Prüfen</button></p>`;
  }else body=optsHtml(q);
  $('#app').innerHTML=`
  <div class="q-head"><button class="back" id="bk" aria-label="Zurück zur Seekarte">Ende</button>
   <div class="track" role="progressbar" aria-valuenow="${G.done}" aria-valuemax="${G.total}"><i style="width:${pct}%"></i><span style="position:absolute;left:calc(${pct}% );top:0">${boat.replace('<svg','<svg style="position:absolute;top:-14px;left:-12px;width:34px;color:var(--ink)"')}</span></div>
   ${pillStreak()}</div>
  <div class="qcard"><div class="kind ${q.redo?'redo':''}">${q.redo?'Noch einmal üben':labelOf(q)}</div><div class="prompt">${prompt}</div>${body}<div id="fb"></div></div>`;
  G.answered=false;G.hint=false;
  $('#bk').onclick=home;
  if(kind==='type'){
    $('#ti').focus();
    $('#tf').onsubmit=ev=>{ev.preventDefault();if(G.answered)return;answer(null,$('#ti').value)};
    $('#hint').onclick=()=>{G.hint=true;const t=enShow(e),v=((SPRACHE.artikel&&t.match(SPRACHE.artikel))||t.match(/^(to |a |[¿¡])/)||[''])[0].length+1;$('#slots').textContent=t.slice(0,v).split('').join(' ')+' '+luecken(t.slice(v));$('#hint').disabled=true;$('#ti').focus()};
    document.querySelectorAll('[data-z]').forEach(b=>b.onclick=()=>{const i=$('#ti'),p=i.selectionStart??i.value.length;i.value=i.value.slice(0,p)+b.dataset.z+i.value.slice(i.selectionEnd??p);i.focus();i.setSelectionRange(p+1,p+1)}); // Sonderzeichen an der Schreibstelle einfügen
  }else if(kind==='build'){
    // Antippen schiebt ein Wort in den Satz, nochmal antippen schiebt es zurück
    document.querySelectorAll('.chip').forEach(b=>b.onclick=()=>{if(G.answered)return;const from=b.parentNode;(from.id==='bc'?$('#bl'):$('#bc')).appendChild(b);(from.querySelector('.chip')||$('#bp')).focus()});
    $('#bp').onclick=()=>{if(G.answered)return;if($('#bc').children.length){$('#fb').innerHTML='<p class="tip">Benutze alle Wörter.</p>';return}answer(null,[...$('#bl').children].map(c=>c.textContent).join(' '))};
  }else{
    if(kind==='listen'){say(enShow(e));$('#hear').onclick=()=>say(enShow(e));$('#slow').onclick=()=>say(enShow(e),true)}
    document.querySelectorAll('.opt').forEach(b=>b.onclick=()=>answer(+b.dataset.i,null));
  }
}
function answer(i,text){
  if(G.answered)return;
  const q=G.queue[0],e=q.e,kind=kindOf(q);let ok,caseOnly=false,akzent=false,artikel=false,tipp=null;
  if(kind==='type'){
    const n=x=>norm(x).replace(/^[¿¡]+/,''),t=n(text||'');if(!t){$('#ti').focus();return}
    const roh=e[1].split('|').concat(e[3]?e[3].split('|'):[]).flatMap(a=>{const b=n(a);return /[.!?]$/.test(a)?[b,b[0].toLowerCase()+b.slice(1)]:[b]}),alts=SPRACHE.artikel?roh.concat(roh.map(a=>a.replace(SPRACHE.artikel,''))):roh; // Nomen auch ohne Artikel
    ok=alts.includes(t); // Groß- und Kleinschreibung zählt, Akzente auch
    const ohneA=x=>x.toLowerCase().normalize('NFD').replace(/[\u0300-\u0303\u0308]/g,'');
    caseOnly=!ok&&alts.some(a=>a.toLowerCase()===t.toLowerCase());
    akzent=!ok&&!caseOnly&&alts.some(a=>ohneA(a)===ohneA(t));
    artikel=!ok&&!caseOnly&&!akzent&&!!SPRACHE.artikel&&SPRACHE.artikel.test(t)&&roh.some(a=>a.replace(SPRACHE.artikel,'')===t.replace(SPRACHE.artikel,''));
    tipp=!ok&&!caseOnly&&!akzent&&!artikel&&tippfehler(t,alts);
    $('#ti').disabled=true;document.querySelector('#tf button').disabled=true;
  }else if(kind==='build'){
    ok=text===toks(enShow(e)).join(' ');
    document.querySelectorAll('.chip').forEach(b=>b.disabled=true);$('#bp').disabled=true;$('#bl').classList.add(ok?'right':'wrong');
  }else{ok=q.options[i]===q.correct;markOpts(q,i)}
  G.answered=true;
  const k=key(e);
  const kz=G.kz=G.kz||new Set(),KK=save.kasten=save.kasten||{}; // Karteikasten: richtig = ein Fach weiter (einmal pro Runde), falsch = Fach 1
  if(!kz.has(k)){kz.add(k);KK[k]=ok&&!q.redo?Math.min(5,(KK[k]||0)+1):1}
  if(!q.redo){
    if(ok){G.first++;G.streak++;G.best=Math.max(G.best,G.streak);const gain=(G.hint?5:10)+Math.min(G.streak-1,5);G.xp+=gain;save.xp+=gain;if(save.weak[k])save.weak[k]--}
    else{G.streak=0;save.weak[k]=(save.weak[k]||0)+1;G.missed.push(e);G.queue.push(makeQ(e,true))}
    G.done++;
  }else if(!ok){G.queue.push(makeQ(e,true))}
  persist();
  const ans=`${esc(enShow(e))} = ${esc(deShow(e))}`;
  $('#fb').innerHTML=`<div class="fb ${ok?'ok':'no'}" role="status"><strong>${ok?pick(CHEER):caseOnly?'Fast! Achte auf Groß- und Kleinschreibung.':akzent?'Fast! Achte auf die Akzente.':artikel?'Fast! Achte auf den Artikel.':tipp?tippText(tipp):pick(OOPS)}</strong>
   <span class="ans">${ok?ans:'Richtig ist: '+ans}</span>
   <div class="row">${canSpeak()?'<button class="btn ghost small" id="say" type="button" style="margin-right:auto">🔊 Anhören</button>':''}<button class="btn" id="nx">${G.queue.length>1?'Weiter':'Fertig'}</button></div></div>`;
  if($('#say'))$('#say').onclick=()=>say(enShow(e));
  $('#nx').focus();
  $('#nx').onclick=()=>{G.queue.shift();show()};
  document.querySelector('.streak').textContent=G.streak>=2?'Serie '+G.streak:'Serie 0';
}
function finish(){
  if(G.topic.startsWith('lernen:'))return lernEnde();
  // Sterne nach Anteil, damit auch kleine Inseln (weniger als 10 Wörter) drei Sterne erlauben. Bei 10 Fragen: 9 / 7 / 5.
  const n=G.first,need=p=>Math.ceil(G.total*p),stars=n>=need(.9)?3:n>=need(.7)?2:n>=need(.5)?1:0;
  const tk=G.topic,before=save.best[tk]||0;if(stars>before)save.best[tk]=stars;
  const bonus=stars*10;G.xp+=bonus;save.xp+=bonus;save.round=null;persist();
  const msg=stars===3?'Insel erobert. Das war Spitze!':stars===2?'Sehr gut! Eine Runde noch für den dritten Stern?':stars===1?'Gut gemacht. Mit etwas Übung klappen mehr Sterne.':'Das war ein Anfang. Probiere es noch einmal, es wird jedes Mal leichter.';
  const isl=TOPICS.find(t=>t.id===tk),treasure=stars===3&&before<3&&isl?`<p class="treasure pop"><svg viewBox="0 0 18 16" width="40" aria-hidden="true">${chest(0,0)}</svg> Du hast den Schatz der ${esc(isl.name)} gefunden!</p>`:'';
  const memoTopic=tk==='mix'?'words':tk;
  $('#app').innerHTML=`${topBar()}
  <div class="qcard end"><h2>${esc(msg)}</h2>
   ${stars===3?confetti():''}<div class="bigstars" aria-label="${stars} von 3 Sternen">${[1,2,3].map(i=>i<=stars?`<b><span class="pop" style="animation-delay:${i*.25}s">★</span></b>`:'★').join('')}</div>
   ${treasure}${rankUp()}
   <div class="stats"><span class="pill">${n} von ${G.total} gleich richtig</span><span class="pill">Beste Serie ${G.best}</span><span class="pill sun">+${G.xp} Punkte</span></div>
   ${mistList(G.missed)}
   <div class="actions"><button class="btn" id="again">Nochmal spielen</button>${NOTYPE.includes(tk)?'':'<button class="btn ghost" id="mm">Memory mit diesen Wörtern</button>'}<button class="btn ghost" id="hm">Zur Seekarte</button></div>
   <p class="tip">Rang: ${rank()} · ${save.xp} Punkte insgesamt</p></div>`;
  bindTheme();
  $('#again').onclick=()=>start(tk);$('#hm').onclick=home;if($('#mm'))$('#mm').onclick=()=>memory(memoTopic);
}

/* ---------- Blitzrunde: 60 Sekunden, nur Antippen ---------- */
function blitz(){
  G=null;M=null;
  B={end:Date.now()+BLITZ*1000,ok:0,missed:[],last:null};
  B.timer=setTimeout(blitzEnd,BLITZ*1000);
  blitzQ();
}
function blitzQ(){
  if(!B)return;
  let e;do e=pickEntries('mix',1)[0];while(e===B.last);B.last=e;
  const q=makeQ(e,false,true),left=Math.max(0,B.end-Date.now()),busy={v:false};
  $('#app').innerHTML=`<div class="q-head"><button class="back" id="bk" aria-label="Blitzrunde beenden">Ende</button>
   <div class="track timer" role="timer" aria-label="Restzeit"><i id="tm" style="width:${left/BLITZ/10}%;transition:width ${left}ms linear"></i></div>
   <span class="pill sun" id="bs">${B.ok} richtig</span></div>
  <div class="qcard"><div class="kind">Blitzrunde · ${labelOf(q)}</div><div class="prompt">${esc(promptOf(q,e))}</div>${optsHtml(q)}</div>`;
  requestAnimationFrame(()=>requestAnimationFrame(()=>{const t=$('#tm');if(t)t.style.width='0%'}));
  $('#bk').onclick=home;
  document.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{
    if(busy.v||!B)return;busy.v=true;
    const i=+b.dataset.i,ok=q.options[i]===q.correct,k=key(e);markOpts(q,i);
    if(ok){B.ok++;save.xp+=3;if(save.weak[k])save.weak[k]--}else{if(!B.missed.includes(e))B.missed.push(e);save.weak[k]=(save.weak[k]||0)+1}
    persist();$('#bs').textContent=B.ok+' richtig';
    setTimeout(()=>{if(B&&Date.now()<B.end)blitzQ()},ok?450:1300);
  });
}
function blitzEnd(){
  if(!B)return;const r=B;B=null;
  const rec=r.ok>0&&r.ok>(save.blitz||0);if(rec)save.blitz=r.ok;persist();
  $('#app').innerHTML=`${topBar()}
  <div class="qcard end"><h2>${rec?'Neuer Rekord!':'Zeit ist um!'}</h2>
   ${rec?confetti():""}<div class="bignum pop">${r.ok}</div><p>richtige Antworten in ${BLITZ} Sekunden</p>${rankUp()}
   <div class="stats"><span class="pill">Rekord: ${save.blitz||0}</span><span class="pill sun">+${r.ok*3} Punkte</span></div>
   ${mistList(r.missed)}
   <div class="actions"><button class="btn" id="again">Nochmal</button><button class="btn ghost" id="hm">Zur Seekarte</button></div></div>`;
  bindTheme();$('#again').onclick=blitz;$('#hm').onclick=home;$('#again').focus();
}

/* ---------- Spiele: Stimmt's?-Duell, Schatztruhe ---------- */
// Stimmt's? (gemeinsames Sortier-Spiel): Passt die deutsche Bedeutung zum englischen Wort?
const deTeile=d=>d.toLowerCase().replace(/\([^)]*\)/g,m=>m.replace(/,/g,' ')).split(/\s*[\/,;]\s*/).map(x=>x.trim()).filter(Boolean);
const gleichesEn=(a,b)=>a[1].split('|').some(x=>b[1].split('|').includes(x));
const passt=(e,d)=>W.some(x=>gleichesEn(x,e)&&deTeile(deShow(x)).some(t=>deTeile(d).includes(t))); // auch über ein zweites Wort mit gleicher Schreibweise
const DUELL={key:'duell',title:'Stimmt’s?',intro:'Passt die Bedeutung? Entscheide, bevor die Zeit abläuft.',bins:['Stimmt','Stimmt nicht'],t:[7000,300,3000],endText:'Wortpaare richtig erkannt',
  next(){const e=pickEntries('words',1)[0],d=Math.random()<.5?deShow(e):distractors(e,deShow)[0];
    return {html:`<p class="big">${esc(enShow(e))} = ${esc(d)}</p>`,bin:passt(e,d)?'Stimmt':'Stimmt nicht',sol:`**${enShow(e)}** = ${deShow(e)}`,wk:key(e),say:enShow(e)}}};
const duell=()=>sortGame(DUELL);
// el oder la? (nur Sprachen mit Artikeln): Nomen dem richtigen Artikel zuordnen; vorgelesen wird nur das Nomen, sonst hört man die Lösung
const ART_W=SPRACHE.artikelSpiel?W.filter(e=>!NOTYPE.includes(e[0])&&SPRACHE.artikelSpiel.includes(enShow(e).split(' ')[0])&&enShow(e).split(' ').length===2):[];
const ARTIKELSPIEL={key:'artikel',title:'el oder la?',intro:'Welcher Artikel passt? Entscheide, bevor die Zeit abläuft.',bins:SPRACHE.artikelSpiel||[],t:[7000,300,3000],endText:'Artikel richtig gewählt',
  next(){const e=pick(ART_W),[a,n]=enShow(e).split(' ');return {html:`<p class="big">${esc(n)}</p><p class="tip">${esc(deShow(e))}</p>`,bin:a,sol:`**${enShow(e)}** = ${deShow(e)}`,wk:key(e),say:n}}};
const artikelSpiel=()=>sortGame(ARTIKELSPIEL);

// Schatztruhe: das englische Wort Buchstabe für Buchstabe erraten; der deutsche Hinweis und der erste Buchstabe stehen schon da
const TRUHE_N=5,TRUHE_LEBEN=6,ABC_EN=SPRACHE.abc;
const grund=c=>{const l=c.toLowerCase();return l==='ñ'?l:l.normalize('NFD').replace(/[\u0300-\u036f]/g,'')},buchst=c=>/\p{L}/u.test(c); // á zählt als a
const TRUHE_W=W.filter(e=>!NOTYPE.includes(e[0])&&/^\p{L}[\p{L}' -]{2,13}$/u.test(enShow(e)));
function truhe(){G=null;M=null;if(B){clearTimeout(B.timer);B=null}X={game:'truhe',i:0,n:0,missed:[],seen:[]};truheQ()}
function truheQ(){
  let e;do e=pick(TRUHE_W);while(X.seen.includes(e));X.seen.push(e);
  const w=enShow(e);Object.assign(X,{e,w,got:new Set([grund(w[0])]),wrong:0,busy:false});
  $('#app').innerHTML=`${gameHead('Schatztruhe',`<span class="brand" style="flex:1;text-align:center">Truhe ${X.i+1} von ${TRUHE_N}</span><span id="tl">${lives(TRUHE_LEBEN,'🔑')}</span>`)}
  <div class="qcard"><div class="kind">Welches ${SPRACHE.adj} Wort ist das?</div><p>Auf Deutsch: <b>${esc(deShow(e))}</b></p><p class="truhe" id="tw" aria-live="polite"></p>
  <div class="abc" role="group" aria-label="Buchstaben, mit Pfeiltasten wählen">${[...ABC_EN].map(c=>`<button class="nav" type="button" data-c="${c}">${c}</button>`).join('')}</div>
  <p class="tip">Jeder falsche Buchstabe kostet einen Schlüssel. Du kannst auch auf der Tastatur tippen.</p><div id="fb"></div></div>`;
  $('#bk').onclick=home;document.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>truheRate(b.dataset.c));
  X.got.forEach(c=>{const b=$(`[data-c="${c}"]`);if(b){b.disabled=true;b.classList.add('right')}});truheDraw();$('[data-c]:not(:disabled)').focus();
}
function truheDraw(all){
  $('#tw').innerHTML=[...X.w].map(c=>buchst(c)?`<span class="bs">${all||X.got.has(grund(c))?esc(c):''}</span>`:`<span class="bs frei">${c===' '?'&nbsp;':esc(c)}</span>`).join('');
  $('#tw').setAttribute('aria-label',[...X.w].map(c=>buchst(c)&&!all&&!X.got.has(grund(c))?'Lücke':c).join(' '));
}
function truheRate(c){
  if(!X||X.game!=='truhe'||X.busy||X.got.has(c))return;X.got.add(c);const hit=[...X.w].some(ch=>grund(ch)===c),b=$(`[data-c="${c}"]`);
  if(b){b.disabled=true;b.classList.add(hit?'right':'wrong')}
  if(!hit){X.wrong++;$('#tl').innerHTML=lives(TRUHE_LEBEN-X.wrong,'🔑')}
  truheDraw();
  if([...X.w].every(ch=>!buchst(ch)||X.got.has(grund(ch))))truheEnde(true);else if(X.wrong>=TRUHE_LEBEN)truheEnde(false);
}
function truheEnde(ok){
  X.busy=true;X.i++;if(ok)X.n++;else{X.missed.push(`**${X.w}** = ${deShow(X.e)}`);weakUp(key(X.e))}
  truheDraw(true);document.querySelectorAll('[data-c]').forEach(b=>b.disabled=true);if(canSpeak())say(X.w);
  $('#fb').innerHTML=`<div class="fb ${ok?'ok':'no'}" role="status"><strong>${ok?'Die Truhe ist offen!':'Keine Schlüssel mehr.'}</strong><span class="ans"><b>${esc(X.w)}</b> = ${esc(deShow(X.e))}</span>
   <div class="row"><button class="btn" id="nx">${X.i<TRUHE_N?'Nächste Truhe':'Fertig'}</button></div></div>`;
  $('#nx').onclick=truheWeiter;$('#nx').focus();
}
const truheWeiter=()=>{if(X)X.i<TRUHE_N?truheQ():spielEnde('truhe',X.n,`von ${TRUHE_N} Truhen geöffnet`,X.missed,truhe)};
document.addEventListener('keydown',ev=>{if(X&&X.game==='truhe'&&!X.busy&&ev.key.length===1&&ABC_EN.includes(grund(ev.key))&&!ev.ctrlKey&&!ev.metaKey&&!ev.altKey){ev.preventDefault();truheRate(grund(ev.key))}});

/* ---------- Neue Wörter lernen: anschauen und anhören, dann vom Wiedererkennen bis zum Schreiben; „Ich kann …“-Liste ---------- */
const PORTION=5,gelernt=e=>!!(save.gelernt||{})[key(e)]||fach(e)>0,fach=e=>(save.kasten||{})[key(e)]||0,inselW=t=>W.filter(e=>e[0]===t),inselName=t=>TOPICS.find(x=>x.id===t).name;
const lernStand=t=>{const ws=inselW(t);return {n:ws.length,k:ws.filter(gelernt).length}};
const WEG=['geübt (1 Stern)','sicher (3 Sterne)','alle Wörter kennengelernt','behalten (alle Wörter mindestens in Fach 3)'];
const lernweg=t=>{const ws=inselW(t),b=save.best[t]||0;return [b>=1,b>=3,ws.every(gelernt),ws.every(e=>fach(e)>=3)]}; // die vier Stationen einer Insel
const wegHtml=t=>`<span class="weg" aria-label="Lernweg: ${lernweg(t).filter(Boolean).length} von 4 Stationen">${lernweg(t).map((x,i)=>`<i class="${x?'an':''}" title="${WEG[i]}">${i+1}</i>`).join('')}${(s=>s.k<s.n?`<small>${s.k} von ${s.n} Wörtern kennengelernt</small>`:'')(lernStand(t))}</span>`;
function lernen(){ // Auswahl der Insel, Fortschritt je Insel
  G=null;M=null;stopSpiel();const g=W.filter(e=>fach(e)>0).length,F=[1,2,3,4,5].map(f=>W.filter(e=>fach(e)===f).length);
  const kasten=g?`<h3 class="sec">Dein Karteikasten</h3><div class="kasten">${F.map((n,i)=>`<div><b>${n}</b><span>Fach ${i+1}</span></div>`).join('')}</div><p class="tip">Richtig: Das Wort rutscht ein Fach weiter. Falsch: zurück in Fach 1. Beim Wiederholen kommen Wörter aus den vorderen Fächern öfter dran – egal, wann du zuletzt geübt hast.</p>`:'';
  $('#app').innerHTML=`${topBar()}<h2 class="sec">Neue Wörter lernen</h2><p class="tip">Immer ${PORTION} neue Wörter: Erst schaust du sie an und hörst sie, dann übst du sie Schritt für Schritt – vom Wiedererkennen bis zum Schreiben.</p>
  <div class="grid">${TOPICS.map(t=>{const s=lernStand(t.id);return `<button class="tile" data-lt="${t.id}"${s.k===s.n?' disabled':''}><h3>${t.name}</h3><span class="sub">${s.k===s.n?'✓ alle Wörter kennengelernt':`${s.k} von ${s.n} Wörtern kennengelernt`}</span><span class="lbar" aria-hidden="true"><i style="width:${Math.round(100*s.k/s.n)}%"></i></span></button>`}).join('')}</div>
  ${kasten}<p style="margin-top:14px">${g?`<button class="btn" id="wdh">Wiederholen (${g} Wörter im Kasten)</button> `:''}<button class="btn ghost" id="hm">Zur Seekarte</button></p>`;
  bindTheme();$('#hm').onclick=home;if($('#wdh'))$('#wdh').onclick=()=>start('gelernt');
  document.querySelectorAll('[data-lt]').forEach(b=>b.onclick=()=>lernPortion(b.dataset.lt));
}
function lernPortion(t){ // die nächsten Wörter der Insel (in der Reihenfolge der Wortliste) erst als Karten zeigen
  const es=inselW(t).filter(e=>!gelernt(e)).slice(0,PORTION);if(!es.length)return lernen();
  let i=0;const karte=()=>{const e=es[i];
    $('#app').innerHTML=`<div class="q-head"><button class="back" id="bk">Ende</button><span class="brand" style="flex:1;text-align:center">Neues Wort ${i+1} von ${es.length}</span></div>
    <div class="qcard lernkarte"><div class="kind">${esc(inselName(t))}</div><p class="big">${esc(enShow(e))}</p><p class="lde">${esc(deShow(e))}</p>
     ${canSpeak()?'<p><button class="btn ghost small" id="hear" type="button">🔊 Anhören</button> <button class="btn ghost small" id="slow" type="button">🐢 langsam</button></p><p class="tip">Hör genau hin und sprich das Wort laut nach.</p>':'<p class="tip">Lies das Wort laut und merk dir die Bedeutung.</p>'}
     <div class="row"><button class="btn" id="nx">${i+1<es.length?'Nächstes Wort':'Jetzt üben'}</button></div></div>`;
    $('#bk').onclick=home;if(canSpeak()){say(enShow(e));$('#hear').onclick=()=>say(enShow(e));$('#slow').onclick=()=>say(enShow(e),true)}
    $('#nx').onclick=()=>{i++;i<es.length?karte():lernUeben(es)};$('#nx').focus()};
  karte();
}
function lernUeben(es){ // drei Stufen: wiedererkennen, zuordnen, selbst schreiben (Sätze: bauen)
  const stufe3=e=>NOTYPE.includes(e[0])?(canBuild(e)?{kind:'build'}:{kind:'mc',dir:'de2en'}):{kind:'type',dir:'de2en'};
  const queue=[...shuffle(es).map(e=>makeQ(e,false,false,{kind:'mc',dir:'en2de'})),...shuffle(es).map(e=>makeQ(e,false,false,{kind:'mc',dir:'de2en'})),...shuffle(es).map(e=>makeQ(e,false,false,stufe3(e)))];
  G={topic:'lernen:'+es.map(idx).join(','),queue,total:queue.length,done:0,first:0,xp:0,streak:0,best:0,missed:[],answered:false};show();
}
function lernEnde(){ // die Wörter gelten jetzt als kennengelernt (auch nach Fehlern: sie kommen beim Üben und Wiederholen wieder)
  const r=G,es=r.topic.slice(7).split(',').map(i=>W[+i]),t=es[0][0],L=save.gelernt=save.gelernt||{},KK=save.kasten=save.kasten||{};es.forEach(e=>{L[key(e)]=1;KK[key(e)]=KK[key(e)]||1});save.round=null;persist();
  const s=lernStand(t);
  $('#app').innerHTML=`${topBar()}<div class="qcard end"><h2>${es.length} neue Wörter kennengelernt!</h2>${confetti()}${rankUp()}
   <div class="stats"><span class="pill">${r.first} von ${r.total} gleich richtig</span><span class="pill sun">+${r.xp} Punkte</span><span class="pill">${s.k} von ${s.n} auf der ${esc(inselName(t))}</span></div>
   <div class="mist"><h3>Deine neuen Wörter</h3><ul>${es.map(e=>`<li><b>${esc(enShow(e))}</b> = ${esc(deShow(e))}</li>`).join('')}</ul></div>
   <div class="actions">${s.k<s.n?'<button class="btn" id="mehr">Die nächsten Wörter lernen</button>':''}<button class="btn ghost" id="ler">Andere Insel</button><button class="btn ghost" id="hm">Zur Seekarte</button></div></div>`;
  bindTheme();if($('#mehr'))$('#mehr').onclick=()=>lernPortion(t);$('#ler').onclick=lernen;$('#hm').onclick=home;($('#mehr')||$('#ler')).focus();
}
function ichKann(){ // „Ich kann …“: 😀 ab zwei Sternen, 😐 bei einem Stern oder der Hälfte der Wörter kennengelernt
  G=null;M=null;stopSpiel();
  const stand=t=>{const b=save.best[t.id]||0,s=lernStand(t.id);return b>=2?['😀','Kann ich']:b===1||s.k*2>=s.n?['😐','Fast']:['🙁','Noch üben']};
  $('#app').innerHTML=`${topBar()}<h2 class="sec">Ich kann …</h2><p class="tip">😀 ab zwei Sternen auf der Insel. 😐 bei einem Stern oder wenn du die Hälfte der Wörter kennengelernt hast.</p>
  <table class="cancheck"><tr><th>Ich kann …</th><th></th><th></th></tr>${TOPICS.map(t=>{const [f,w]=stand(t),s=lernStand(t.id);
    return `<tr data-k="${t.id}"><td>${esc(t.can)}</td><td class="face" aria-label="${w}">${f}</td><td>${f==='😀'?'':s.k<s.n?`<button class="theme" data-kl="${t.id}">Lernen</button>`:`<button class="theme" data-ku="${t.id}">Üben</button>`}</td></tr>`}).join('')}</table>
  <p style="margin-top:14px"><button class="btn ghost" id="hm">Zur Seekarte</button></p>`;
  bindTheme();$('#hm').onclick=home;
  document.querySelectorAll('[data-kl]').forEach(b=>b.onclick=()=>lernPortion(b.dataset.kl));document.querySelectorAll('[data-ku]').forEach(b=>b.onclick=()=>start(b.dataset.ku));
}

/* ---------- Lese-Hafen: kurze Texte nur mit bekannten Wörtern (Wortcheck im Test); Antippen zeigt die Bedeutung ---------- */
const {GRUND,TEXTE}=LESETEXTE,ART={'Geschichte':'📖','Witz':'😂','Fun Fact':'💡','Hintergrund':'🌍'};
const wtok=t=>t.toLowerCase().replace(/[‘’]/g,"'").match(/\p{L}[\p{L}'-]*\p{L}|\p{L}/gu)||[];
const ALT=W.map(e=>[e,e[1].split('|').map(a=>a.toLowerCase().replace(/[‘’]/g,"'").replace(/^[¿¡]+/,'').replace(/^to /,'').replace(/ ?(\.\.\.|…)$/,'').replace(/[.?!]+$/,'')).flatMap(a=>SPRACHE.artikel?[a,a.replace(SPRACHE.artikel,'')]:[a])]); // Nomen auch ohne Artikel (perro → el perro)
function bedeutung(ws,i){ // längste Wendung aus der Wortliste mit dem angetippten Wort (throws → throw, Tim's → Tim); sonst Grundwort; sonst ein Beispiel
  for(let len=4;len>=1;len--)for(let s=Math.max(0,i-len+1);s<=i&&s+len<=ws.length;s++){const b=ws.slice(s,s+len),l=b[len-1];
    for(const v of [l,l.replace(/'s$/,''),l.replace(/es$/,''),l.replace(/s$/,'')]){const ph=b.slice(0,-1).concat(v).join(' '),h=ALT.find(([e,a])=>a.includes(ph));if(h)return {von:s,bis:s+len-1,en:enShow(h[0]),de:deShow(h[0])}}}
  const w=ws[i],vs=[w,w.replace(/'s$/,''),w.replace(/es$/,''),w.replace(/s$/,'')],g=vs.map(v=>GRUND[v]).find(Boolean);if(g)return {von:i,bis:i,en:w,de:g};
  const e=W.find(e=>e[1].split('|').some(a=>vs.some(v=>wtok(a).includes(v))));return e?{von:i,bis:i,en:enShow(e),de:deShow(e),bsp:true}:null;
}
function lesen(){ // Übersicht der Texte
  G=null;M=null;stopSpiel();const L=save.lesen||{};
  $('#app').innerHTML=`${topBar()}<h2 class="sec">Lese-Hafen</h2><p class="tip">Kurze Geschichten, Witze und Fun Facts – nur mit Wörtern, die du schon gelernt hast. Tippe auf ein Wort, dann siehst du, was es heißt.</p>
  <div class="grid">${TEXTE.map(t=>`<button class="tile" data-lid="${t.id}" data-ico="${ART[t.art]}"><h3>${esc(t.titel)}</h3><span class="sub">${t.art}${L[t.id]!==undefined?` · ${L[t.id]===t.fragen.length?'✓ alles richtig':`${L[t.id]} von ${t.fragen.length} richtig`}`:''}</span></button>`).join('')}</div>
  <p style="margin-top:14px"><button class="btn ghost" id="hm">Zur Seekarte</button></p>`;
  bindTheme();$('#hm').onclick=home;document.querySelectorAll('[data-lid]').forEach(b=>b.onclick=()=>leseText(b.dataset.lid));
}
function leseText(id){
  const t=TEXTE.find(x=>x.id===id),ws=wtok(t.text);let k=0;
  const zeilen=t.text.split('\n').map(z=>`<p>${z.split(/(\p{L}[\p{L}'’-]*\p{L}|\p{L})/u).map((x,j)=>j%2?`<button class="lw" type="button" data-k="${k++}">${esc(x)}</button>`:esc(x)).join('')}</p>`).join('');
  $('#app').innerHTML=`<div class="q-head"><button class="back" id="bk">Zurück</button><span class="brand" style="flex:1;text-align:center">${ART[t.art]} ${t.art}</span></div>
  <div class="qcard"><h2 style="margin:0 0 6px">${esc(t.titel)}</h2>${canSpeak()?'<p><button class="btn ghost small" id="vor" type="button">🔊 Vorlesen</button></p>':''}
   <div class="lbox" id="lb" role="status">Tippe auf ein Wort, dann siehst du, was es heißt.</div><div class="lesetext">${zeilen}</div>
   <h3>${SPRACHE.tf[0]}</h3>${t.fragen.map((f,i)=>`<div class="tf" data-f="${i}"><p>${esc(f[0])}</p><div class="opts tfo"><button class="opt" data-v="1">${SPRACHE.tf[1]}</button><button class="opt" data-v="0">${SPRACHE.tf[2]}</button></div></div>`).join('')}
   <div id="fb"></div></div>`;
  $('#bk').onclick=lesen;if($('#vor'))$('#vor').onclick=()=>say(t.text.replace(/^[^:\n]+: /gm,''));
  document.querySelectorAll('.lw').forEach(b=>b.onclick=()=>{const r=bedeutung(ws,+b.dataset.k);document.querySelectorAll('.lw.an').forEach(x=>x.classList.remove('an'));
    if(!r)return;for(let i=r.von;i<=r.bis;i++)$(`.lw[data-k="${i}"]`).classList.add('an');$('#lb').innerHTML=`<b>${esc(r.en)}</b> = ${esc(r.de)}${r.bsp?' <span class="tip">(Beispiel aus der Wortliste)</span>':''}`;if(canSpeak())say(r.en)});
  let richtig=0,offen=t.fragen.length;const schon=(save.lesen||{})[id]===t.fragen.length; // Punkte nur, bis der Text einmal ganz richtig gelöst ist
  document.querySelectorAll('.tf').forEach(d=>d.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{const f=t.fragen[+d.dataset.f],ok=(b.dataset.v==='1')===f[1];
    d.querySelectorAll('.opt').forEach(x=>{x.disabled=true;if((x.dataset.v==='1')===f[1])x.classList.add('right');else if(x===b)x.classList.add('wrong')});
    if(ok){richtig++;if(!schon)save.xp+=3}offen--;
    if(!offen){const L=save.lesen=save.lesen||{};L[id]=Math.max(L[id]||0,richtig);persist();
      $('#fb').innerHTML=`<div class="fb ${richtig===t.fragen.length?'ok':'no'}" role="status"><strong>${richtig} von ${t.fragen.length} richtig</strong>${rankUp()}<span class="ans">${schon?'Diesen Text hast du schon ganz richtig gelöst.':`+${richtig*3} Punkte`}</span><div class="row"><button class="btn" id="nx">Weiter lesen</button></div></div>`;
      $('#nx').onclick=lesen;$('#nx').focus()}}));
}

/* ---------- Regel-Detektiv: Beispiele anschauen, die Regel selbst finden, dann üben (Daten: grammatik.js) ---------- */
const sprech=t=>t.replace(/\*\*/g,'').replace(/ → /g,', ');
const kopf=t=>`<div class="q-head"><button class="back" id="bk">Zurück</button><span class="brand" style="flex:1;text-align:center">${t}</span></div>`;
const hoerBtn=t=>canSpeak()?`<button class="theme" type="button" data-say="${esc(sprech(t))}" aria-label="Anhören">🔊</button>`:'';
const hoerBind=()=>document.querySelectorAll('[data-say]').forEach(b=>b.onclick=()=>say(b.dataset.say));
function regeln(){
  G=null;M=null;stopSpiel();const R=save.regeln||{};
  $('#app').innerHTML=`${topBar()}<h2 class="sec">Regel-Detektiv</h2><p class="tip">Schau dir Beispiele an und finde die Regel selbst heraus. Danach übst du sie.</p>
  <div class="grid">${GRAMMATIK.map(g=>`<button class="tile" data-rg="${g.id}" data-ico="🔍"><h3>${esc(g.titel)}</h3><span class="sub">${R[g.id]===undefined?'Noch nicht entdeckt':R[g.id]===g.aufgaben.length?'✓ alles richtig':`${R[g.id]} von ${g.aufgaben.length} richtig`}</span></button>`).join('')}</div>
  <p style="margin-top:14px"><button class="btn ghost" id="hm">Zur Seekarte</button></p>`;
  bindTheme();$('#hm').onclick=home;document.querySelectorAll('[data-rg]').forEach(b=>b.onclick=()=>regel(b.dataset.rg));
}
function regel(id){ // Beispiele und „Was fällt dir auf?“ (Fehler kosten nichts), dann die Regel, dann üben
  const g=GRAMMATIK.find(x=>x.id===id),opts=shuffle(g.antworten.slice());
  $('#app').innerHTML=`${kopf('🔍 Regel-Detektiv')}<div class="qcard"><h2 style="margin:0 0 6px">${esc(g.titel)}</h2>
   <ul class="bsp">${g.beispiele.map(([f,d])=>`<li><span class="f">${fett(f)}</span><span class="d">${esc(d)}</span>${hoerBtn(f)}</li>`).join('')}</ul>
   <div class="kind">Was fällt dir auf?</div><p style="font-weight:800;font-size:1.15rem;margin:8px 0 12px">${esc(g.frage)}</p>
   <div class="opts">${opts.map((o,k)=>`<button class="opt" data-k="${k}">${esc(o)}</button>`).join('')}</div><div id="fb"></div></div>`;
  $('#bk').onclick=regeln;hoerBind();
  document.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{
    if(opts[+b.dataset.k]!==g.antworten[0]){b.disabled=true;b.classList.add('wrong');$('#fb').innerHTML='<p class="tip" role="status">Schau dir die Beispiele noch einmal genau an.</p>';return}
    document.querySelectorAll('.opt').forEach(x=>x.disabled=true);b.classList.add('right');
    $('#fb').innerHTML=`<div class="fb ok" role="status"><strong>Gut beobachtet!</strong><span class="ans">Die Regel: ${esc(g.regel)}</span><div class="row"><button class="btn" id="nx">Jetzt üben</button></div></div>`;
    $('#nx').onclick=()=>regelUeben(g);$('#nx').focus()});
}
function regelUeben(g){
  const auf=shuffle(g.aufgaben.slice()),schon=(save.regeln||{})[g.id]===g.aufgaben.length;let i=0,richtig=0; // Punkte nur, bis alles einmal richtig war
  const frage=()=>{const a=auf[i],opts=shuffle(a.slice(1)),satz=a[0].includes('___')?a[0].replace('___',a[1]):a[1];
    $('#app').innerHTML=`${kopf(`Aufgabe ${i+1} von ${auf.length}`)}<div class="qcard"><div class="kind">${esc(g.auftrag)}</div><p class="big">${esc(a[0])}</p>
     <div class="opts">${opts.map((o,k)=>`<button class="opt" data-k="${k}">${esc(o)}</button>`).join('')}</div><div id="fb"></div></div>`;
    $('#bk').onclick=regeln;
    document.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{const ok=opts[+b.dataset.k]===a[1];
      document.querySelectorAll('.opt').forEach((x,k)=>{x.disabled=true;if(opts[k]===a[1])x.classList.add('right');else if(x===b)x.classList.add('wrong')});
      if(ok){richtig++;if(!schon)save.xp+=2}say(satz);
      $('#fb').innerHTML=`<div class="fb ${ok?'ok':'no'}" role="status"><strong>${ok?'Richtig!':'Nicht ganz.'}</strong>${ok?'':`<span class="ans">Richtig ist: ${esc(a[1])}</span><p class="tip">${esc(g.regel)}</p>`}<div class="row"><button class="btn" id="nx">${i+1<auf.length?'Weiter':'Fertig'}</button></div></div>`;
      $('#nx').onclick=()=>{i++;i<auf.length?frage():ende()};$('#nx').focus()})};
  const ende=()=>{const R=save.regeln=save.regeln||{};R[g.id]=Math.max(R[g.id]||0,richtig);persist();const alle=richtig===auf.length;
    $('#app').innerHTML=`${topBar()}<div class="qcard end"><h2>${alle?'Alles richtig!':'Geschafft!'}</h2>${alle?confetti():''}<div class="bignum pop">${richtig}</div><p>von ${auf.length} Aufgaben richtig</p>${rankUp()}
     <div class="stats"><span class="pill sun">${schon?'Diese Regel kannst du schon.':`+${richtig*2} Punkte`}</span></div>
     <div class="mist"><h3>Die Regel</h3><p>${esc(g.regel)}</p></div>
     <div class="actions"><button class="btn" id="nochmal">Nochmal üben</button><button class="btn ghost" id="andere">Andere Regel</button><button class="btn ghost" id="hm">Zur Seekarte</button></div></div>`;
    bindTheme();$('#nochmal').onclick=()=>regelUeben(g);$('#andere').onclick=regeln;$('#hm').onclick=home;$('#nochmal').focus()};
  frage();
}

/* ---------- Szenen: Gespräche mitspielen – passende Antwort wählen, anhören, laut nachsprechen (ohne Bewertung, keine Spracherkennung) ---------- */
function szenen(){
  G=null;M=null;stopSpiel();const S=save.szenen||{};
  $('#app').innerHTML=`${topBar()}<h2 class="sec">Szenen</h2><p class="tip">Spiel kurze Gespräche mit: Wähle die passende Antwort, hör sie dir an und sprich sie laut nach.</p>
  <div class="grid">${SZENEN.map(s=>`<button class="tile" data-sz="${s.id}" data-ico="${s.ico}"><h3>${esc(s.titel)}</h3><span class="sub">${esc(s.info)}</span><span class="sub">${S[s.id]===undefined?'Noch nicht gespielt':S[s.id]===0?'✓ ohne Fehler gespielt':'Gespielt'}</span></button>`).join('')}</div>
  <p style="margin-top:14px"><button class="btn ghost" id="hm">Zur Seekarte</button></p>`;
  bindTheme();$('#hm').onclick=home;document.querySelectorAll('[data-sz]').forEach(b=>b.onclick=()=>szene(b.dataset.sz));
}
function szene(id){
  const s=SZENEN.find(x=>x.id===id),schon=(save.szenen||{})[id]===0;let i=0,fehler=0; // Punkte nur, bis die Szene einmal ohne Fehler gelang
  $('#app').innerHTML=`${kopf(`${s.ico} ${esc(s.titel)}`)}<div class="qcard"><p class="tip" style="margin-top:0">${esc(s.info)}</p><div class="chat" id="chat"></div><div id="wahl"></div></div>`;
  $('#bk').onclick=szenen;
  const blase=(du,t,de)=>{$('#chat').insertAdjacentHTML('beforeend',`<div class="sz${du?' du':''}"><span class="wer">${du?'Du':esc(s.wer)}</span><p><span>${esc(t)}</span>${hoerBtn(t)}</p><span class="de">${esc(de)}</span></div>`);hoerBind()};
  const weiter=()=>{let vor=[];while(i<s.zeilen.length&&s.zeilen[i][0]==='a'){const z=s.zeilen[i++];blase(false,z[1],z[2]);vor.push(z[1])}
    if(vor.length)say(vor.join(' '));
    if(i>=s.zeilen.length)return ende();
    const z=s.zeilen[i],opts=shuffle(z[1].slice());let falsch=false;
    $('#wahl').innerHTML=`<div class="kind">Was sagst du?</div><div class="opts">${opts.map((o,k)=>`<button class="opt" data-k="${k}">${esc(o)}</button>`).join('')}</div><div id="fb"></div>`;
    document.querySelectorAll('#wahl .opt').forEach(b=>b.onclick=()=>{
      if(opts[+b.dataset.k]!==z[1][0]){b.disabled=true;b.classList.add('wrong');if(!falsch)fehler++;falsch=true;$('#fb').innerHTML=`<p class="tip" role="status">Das passt hier nicht. Lies noch einmal, was ${esc(s.wer)} sagt.</p>`;return}
      if(!falsch&&!schon)save.xp+=2;i++;blase(true,z[1][0],z[2]);say(z[1][0]);
      $('#wahl').innerHTML=`<div class="fb ok" role="status"><strong>Passt!</strong><span class="ans">🗣️ ${canSpeak()?'Hör gut zu und sprich den Satz laut nach.':'Lies den Satz laut vor.'}</span>
       <div class="row">${canSpeak()?'<button class="btn ghost small" id="hear" type="button">🔊 Nochmal</button><button class="btn ghost small" id="slow" type="button">🐢 langsam</button>':''}<button class="btn" id="nx">Weiter</button></div></div>`;
      if(canSpeak()){$('#hear').onclick=()=>say(z[1][0]);$('#slow').onclick=()=>say(z[1][0],true)}
      $('#nx').onclick=weiter;$('#nx').focus()})};
  const ende=()=>{const S=save.szenen=save.szenen||{};S[id]=Math.min(S[id]??99,fehler);persist();
    $('#wahl').innerHTML=`<div class="fb ok" role="status"><strong>Szene geschafft!</strong><span class="ans">${fehler?`${fehler} ${fehler===1?'Antwort':'Antworten'} erst im zweiten Versuch`:'Alles gleich richtig!'}${schon?'':` · +${2*s.zeilen.filter(z=>z[0]==='du').length-2*fehler} Punkte`}</span>${rankUp()}
     <div class="row"><button class="btn" id="nochmal">Nochmal spielen</button><button class="btn ghost" id="andere">Andere Szene</button></div></div>`;
    $('#nochmal').onclick=()=>szene(id);$('#andere').onclick=szenen;$('#nochmal').focus()};
  weiter();
}

/* ---------- Memory: englisches Wort und deutsche Bedeutung als Paar ---------- */
function memory(topic){ // ohne bedeutungsnahe Wörter (hour und lesson): sonst passt eine Karte zu zwei anderen
  const es=[];for(const e of pickEntries(topic,40))if(es.length<PAIRS&&!es.some(x=>nah(x,e)||deShow(x)===deShow(e)))es.push(e);
  memoryGame(es.map(e=>({a:enShow(e),b:deShow(e)})),()=>memory(topic),`Finde die Paare: ${SPRACHE.adj}s Wort und deutsche Bedeutung.`)}


home();

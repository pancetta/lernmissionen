// Vokabel-Inseln (eigener Rundenablauf): Fragearten, Satzbau, Tastatur, alte Spielstände, Blitzrunde, Memory, Sterne
A('Startseite: jede Insel auf der Karte und mit Platz auf der Seekarte, Spiele',$$('.isl').length===TOPICS.length&&MAP.length===TOPICS.length&&!!$('#gb')&&!!$('#gm'));
const cnt=(e,n,quick)=>{const c={};for(let i=0;i<n;i++){const k=makeQ(e,false,quick).kind;c[k]=(c[k]||0)+1}return c};
const lion=W.find(e=>e[1]==='lion'),hs=W.find(e=>e[1]==='How old are you?');
const wc=cnt(lion,800),sc=cnt(hs,800);
A('Wort: Auswahl, Tippen, Hören, Stimmt das? (kein Satzbau)',wc.mc&&wc.type&&wc.listen&&wc.tf&&!wc.build);
A('Satz: Auswahl, Satzbau, Hören, Stimmt das? (kein Tippen)',sc.mc&&sc.build&&sc.listen&&sc.tf&&!sc.type);
save.sound=false;A('Ton aus: keine Hör-Fragen',!cnt(lion,300).listen);save.sound=true;
A('Blitzrunde: nur Auswahl und Stimmt das?',Object.keys(cnt(W[5],300,true)).every(k=>k==='mc'||k==='tf'));
const one=(e,kind)=>{start('mix');let q;do q=makeQ(e);while(q.kind!==kind);G.queue=[q];show();return q};
let q=one(lion,'tf');A('Stimmt das?: zeigt „lion = …“',$('.prompt').textContent.startsWith('lion = '));solve(q);A('Stimmt das?: richtig gewertet',G.first===1);
q=one(lion,'listen');A('Hören: Anhören-Knopf, englische Antworten, Wort nicht sichtbar',!!$('#hear')&&q.options.includes('lion')&&!$('.prompt').textContent.includes('lion'));
answer(q.options.indexOf('lion'));A('Hören: richtig gewertet, Vorlesen-Knopf',G.first===1&&!!$('#say'));
const want=toks('How old are you?');
q=one(hs,'build');want.forEach(w=>[...$('#bc').children].find(c=>c.textContent===w).click());$('#bp').click();
A('Satzbau: richtige Reihenfolge',G.first===1&&$('#bl').classList.contains('right'));
q=one(hs,'build');[...want].reverse().forEach(w=>[...$('#bc').children].find(c=>c.textContent===w).click());$('#bp').click();
A('Satzbau: falsche Reihenfolge',G.first===0&&$('#bl').classList.contains('wrong')&&G.missed.length===1);
q=one(hs,'build');$('#bc').children[0].click();$('#bl').children[0].click();
A('Satzbau: Wort zurücklegen',$('#bl').children.length===0&&$('#bc').children.length===want.length);
$('#bp').click();A('Satzbau: Hinweis bei fehlenden Wörtern',!G.answered&&/alle Wörter/.test($('#fb').textContent));
document.body.focus();taste(document.body,'ArrowDown');A('Pfeiltasten wählen Satzwörter',document.activeElement.classList.contains('chip'));
save.round={topic:'tiere',total:2,done:0,first:0,xp:0,streak:0,best:0,missed:[],queue:[{i:W.indexOf(lion),type:true,dir:'de2en',redo:false}]};
home();A('alter Spielstand: Weiterspielen-Kachel',!!$('#rs'));$('#rs').click();A('alter Spielstand: Tippfrage',!!$('#ti'));
home();$('#gb').click();A('Blitzrunde läuft',!!B&&!!$('#tm'));blitzEnd();A('Blitzrunde: Ende-Seite',/Zeit ist um|Rekord/.test($('h2').textContent));
// gemeinsamer Memory-Ablauf (gemeinsam.js), wird nur hier geprüft
home();$('#gm').click();const cards=$$('.card');A('Memory: 12 Karten',cards.length===12);
flip(cards[0]);flip(cards.find((c,i)=>i>0&&M.cards[i].e!==M.cards[0].e));A('Memory: falsches Paar sperrt kurz',M.lock&&M.tries===1);
M.lock=false;M.open.forEach(o=>{o.textContent='?';o.classList.remove('up')});M.open=[];
const byE=new Map();M.cards.forEach((c,i)=>byE.set(c.e,(byE.get(c.e)||[]).concat(i)));for(const[,ix]of byE){flip(cards[ix[0]]);flip(cards[ix[1]])}
A('Memory: alle Paare gefunden',M.found===6&&M.tries===7);memoEnd();A('Memory: Ende und Rekord',save.memo===7&&/Rekord|Paare/.test($('h2').textContent));
// fehlerfreie Runden: jede Insel, Rundfahrt und eine kleine Insel mit 8 Wörtern geben 3 Sterne
const runs=[...TOPICS.map(t=>t.id),'mix'].map(t=>[t,perfect(t)]);
runs.forEach(([t,r])=>{if(r.stars!==3)P('keine 3 Sterne: '+t)});
A('fehlerfreie Runde = 3 Sterne (alle Inseln und Rundfahrt)',runs.every(([,r])=>r.stars===3));
A('kleine Insel (8 Wörter): fehlerfrei = 3 Sterne',perfect('zeit',W.filter(e=>e[0]==='zeit').slice(0,8).map(e=>makeQ(e))).stars===3);
// Bedeutungsnahe Wörter (NAH) erscheinen nie gegeneinander als falsche Antwort
{let ok=true;for(const e of W.filter(e=>NAH.some(g=>g.includes(enShow(e)))))for(let k=0;k<30;k++){const q=makeQ(e,true),part=W.filter(x=>x!==e&&NAH.some(g=>g.includes(enShow(x))&&g.includes(enShow(e))));
  if(part.some(x=>q.options.includes(deShow(x))||q.options.includes(enShow(x)))){ok=false;P(`NAH: ${enShow(e)} mit ${q.options}`)}}A('bedeutungsnahe Wörter (mum/Mutter …) nie als falsche Antwort',ok)}
{const f=x=>W.find(e=>e[1]===x||e[1].split('|')[0]===x),tip=(e,t)=>{start(e[0]);const q=makeQ(e);q.kind='type';q.type=true;q.dir='de2en';G.queue=[q];G.total=1;show();$('#ti').value=t;$('#tf').requestSubmit();return G.first===1};
 A('Tippen: weitere richtige Antworten (her first day, city, school uniform, bye), falsche weiter falsch',tip(f('their first day'),'her first day')&&tip(f('their first day'),'their first day')&&tip(f('town'),'city')&&tip(f('uniform'),'school uniform')&&tip(f('Bye.'),'bye')&&!tip(f('town'),'village')&&!tip(f('their first day'),'his first day'));
 start('verben');const q=makeQ(f('to see'));q.kind='type';q.type=true;q.dir='de2en';G.queue=[q];G.total=1;show();$('#hint').click();A('Tipp bei Verben zeigt „to“ und den ersten Buchstaben',/^t o\s+s /.test($('#slots').textContent.replace(/ /g,' ')));
 const o=W.find(e=>/'/.test(enShow(e)));start(o[0]);const q2=makeQ(o);q2.kind='type';q2.type=true;q2.dir='de2en';G.queue=[q2];G.total=1;show();A('Lückenstriche zeigen den Apostroph',$('#slots').textContent.includes("'"));
 let bd=true;for(const e of W.filter(canBuild))for(let i=0;i<5;i++){const q=makeQ(e,false,false,{kind:'build'});if(q.dir!=='de2en')bd=false}A('Satzbau immer mit deutschem Hinweis (nicht zum Abschreiben)',bd);
 A('Stimmt’s?: „first = zweite(r, s)“ stimmt nicht, „first = erste(r, s)“ stimmt',!passt(f('first'),deShow(f('second')))&&passt(f('first'),deShow(f('first'))));
 A('Gleiche deutsche Bedeutung nie zusammen (nice/friendly, There are/There’s …)',[['nice','friendly'],['Bye.','See you.'],['There are ...',"There's ..."],['town','place']].every(([a,b])=>nah(f(a),f(b))))}
// Stimmt's?: jedes Paar unabhängig nachprüfen
const teile=d=>d.toLowerCase().replace(/\([^)]*\)/g,m=>m.replace(/,/g,' ')).split('/').flatMap(x=>x.split(',')).map(x=>x.trim()).filter(Boolean);
{let ok=true,ja=0;for(let i=0;i<500;i++){const it=DUELL.next();box.innerHTML=it.html;const [en,de]=box.textContent.split(' = '),es=W.filter(x=>x[1].split('|').includes(en));
  const wahr=es.some(x=>teile(x[2]).some(t=>teile(de).includes(t)));if(wahr)ja++;
  const von=W.find(x=>deShow(x)===de);if(!es.length||(wahr?'Stimmt':'Stimmt nicht')!==it.bin||!wahr&&von&&es.some(x=>nah(x,von))){ok=false;P(`Stimmt's: ${en} = ${de} → ${it.bin}`)}}
 A('Stimmt’s?: jedes Paar richtig bewertet, beide Antworten kommen vor',ok&&ja>150&&ja<350)}
duell();$(`[data-b="${DUELL.bins.indexOf(X.it.bin)}"]`).click();A('Stimmt’s?: richtige Antwort zählt',X.n===1);
sortWeiter();for(let k=0;k<3;k++){$(`[data-b="${1-DUELL.bins.indexOf(X.it.bin)}"]`).click();sortWeiter()}
A('Stimmt’s?: nach drei Fehlern Ende mit Rekord',!!$('.end')&&save.duell===1);
// Schatztruhe: Hinweis eindeutig, Buchstaben antippen und tippen, gewinnen und verlieren
{const amb=TRUHE_W.filter(e=>TRUHE_W.some(x=>x!==e&&deShow(x)===deShow(e)&&enShow(x)[0].toLowerCase()===enShow(e)[0].toLowerCase()&&enShow(x).length===enShow(e).length));
 A('Schatztruhe: deutscher Hinweis + erster Buchstabe + Länge passen nur zu einem Wort',!amb.length||(amb.forEach(e=>P('Truhe mehrdeutig: '+enShow(e))),false))}
truhe();let tOk=true;
for(let k=0;k<TRUHE_N-1;k++){const w=X.w.toLowerCase(),ls=[...new Set(w.replace(/[^a-z]/g,''))].filter(c=>!X.got.has(c));
  if($$('.bs:not(.frei)').filter(b=>b.textContent).length!==[...w].filter(c=>c===w[0]).length){tOk=false;P('Truhe Anfang: '+X.w)} // nur der erste Buchstabe steht schon da
  ls.forEach((c,j)=>j===0?document.body.dispatchEvent(new KeyboardEvent('keydown',{key:c,bubbles:true})):$(`[data-c="${c}"]`).click());
  if(!/Truhe ist offen/.test($('#fb').textContent)||X.wrong){tOk=false;P('Truhe nicht offen: '+X.w)}$('#nx').click()}
{const fehl=[...ABC_EN].filter(c=>!X.w.toLowerCase().includes(c)).slice(0,TRUHE_LEBEN);fehl.forEach(c=>$(`[data-c="${c}"]`).click());
 A('Schatztruhe: sechs falsche Buchstaben, dann ist die Truhe zu',/Keine Schlüssel/.test($('#fb').textContent)&&$$('.abc .wrong').length===TRUHE_LEBEN);$('#nx').click()}
A('Schatztruhe: Antippen und Tastatur, Ende mit Rekord',tOk&&!!$('.end')&&save.truhe===TRUHE_N-1);
home();
{let ok=true;for(let i=0;i<300;i++){memory('words');const es=[...new Set(M.cards.map(c=>c.e))].map(p=>W.find(e=>enShow(e)===p.a&&deShow(e)===p.b));
  if(es.length!==PAIRS||es.some((e,j)=>!e||es.some((x,k)=>k!==j&&nah(x,e))))ok=false}home();
 A('Memory: nie zwei bedeutungsnahe Wörter im selben Spiel (hour und lesson, mum und mother)',ok)}
// Lese-Hafen: Wortcheck – jeder Text (mit Titel und Fragen) nur mit Wörtern aus der Wortliste und den Grundwörtern
{const tk=t=>t.toLowerCase().replace(/[‘’]/g,"'").match(/[a-z][a-z'-]*[a-z]|[a-z]/g)||[],known=new Set([...W.flatMap(e=>e[1].split('|').flatMap(tk)),...Object.keys(LESETEXTE.GRUND)]);
 const ok=w=>[w,w.replace(/'s$/,''),w.replace(/es$/,''),w.replace(/s$/,'')].some(v=>known.has(v));let fremd=0;
 for(const t of LESETEXTE.TEXTE){const bad=[...new Set([t.titel,t.text,...t.fragen.map(f=>f[0])].flatMap(tk).filter(w=>!ok(w)))];if(bad.length){fremd++;P(`Lesetext ${t.id}: unbekannte Wörter ${bad.join(', ')}`)}}
 A('Lesetexte: nur Wörter aus der Wortliste und Grundwörter',fremd===0)}
A('Lesetexte: Daten (eindeutige id, Art, mindestens 2 Fragen mit true/false)',new Set(TEXTE.map(t=>t.id)).size===TEXTE.length&&TEXTE.every(t=>ART[t.art]&&t.fragen.length>=2&&t.fragen.every(f=>typeof f[1]==='boolean')));
{let ohne=0;for(const t of TEXTE){leseText(t.id);for(const b of $$('.lw')){b.click();if(!$('.lw.an')){ohne++;P(`Lesetext ${t.id}: keine Bedeutung für „${b.textContent}“`)}}}
 A('Lesetexte: jedes Wort zeigt beim Antippen eine Bedeutung',ohne===0)}
leseText('uhr');{const b=$$('.lw').find(x=>x.textContent==='half');b.click();A('Lesetexte: „half“ in „half past ten“ zeigt die ganze Wendung',/half past ten/.test($('#lb').textContent)&&/halb elf/.test($('#lb').textContent)&&$$('.lw.an').length===3)}
leseText('sam');{const b=$$('.lw').find(x=>x.textContent==='Lots');b.click();A('Lesetexte: „Lots“ zeigt die Wendung „lots of …“',/lots of/.test($('#lb').textContent)&&!/Beispiel/.test($('#lb').textContent))}
leseText('mia');{const b=$$('.lw').find(x=>x.textContent==='throws');b.click();A('Lesetexte: „throws“ findet „to throw = werfen“',/werfen/.test($('#lb').textContent))}
{save.lesen={};const xp=save.xp,t=TEXTE[0];leseText(t.id);$$('.tf').forEach((d,i)=>d.querySelector(`[data-v="${t.fragen[i][1]?1:0}"]`).click());
 A('Lesetexte: Fragen richtig beantwortet, Punkte und Haken in der Übersicht',save.lesen[t.id]===t.fragen.length&&save.xp===xp+3*t.fragen.length&&!!$('#nx')&&($('#nx').click(),/alles richtig/.test($(`[data-lid="${t.id}"]`).textContent)))}
{const xp=save.xp,t=TEXTE[0];leseText(t.id);$$('.tf').forEach((d,i)=>d.querySelector(`[data-v="${t.fragen[i][1]?1:0}"]`).click());A('Lesetexte: noch einmal gelesen gibt keine neuen Punkte',save.xp===xp&&/schon ganz richtig/.test($('#fb').textContent))}
home();
// Lieferungen: Grenzen, neue Wörter, Schild „neu“, Herkunft, Fahrten nach Units
A('Lieferungen: beginnen bei 0, aufsteigend, jede mit gefundenem ersten Wort',LIEF[0].von===0&&LIEF.every((l,i)=>l.von>=0&&(i===0||l.von>LIEF[i-1].von))&&LIEF[LIEF.length-1].bis===W.length);
A('Lieferungen: „Unit 5“ beginnt bei twenty-one und enthält half past ten, „Unit 6“ (Seite 194) beginnt bei month, keine Seitenzahlen',LIEFERUNGEN.every(l=>!('seiten' in l))&&LIEF.map(l=>l.name).join()==='Start,Unit 5,Unit 6'&&W[LIEF[1].von][1].startsWith('twenty-one')&&liefW(LIEF[1]).some(e=>e[1].startsWith('half past ten'))
  &&NEU.name==='Unit 6'&&W[NEU.von][1]==='month'&&['January','December','fifth','to watch|watch','hill','Are there any ...?'].every(w=>liefW(NEU).some(e=>e[1]===w)));
A('Unit 6: alle zwölf Monate auf der Monats-Insel (September und birthday sind umgezogen)',['January','February','March','April','May','June','July','August','September','October','November','December','birthday','month','date'].every(w=>W.some(e=>e[1]===w&&e[0]==='monate')));
{home();const mit=TOPICS.filter(t=>liefW(NEU).some(e=>e[0]===t.id)).map(t=>t.id),schild=$$('.map .isl').filter(g=>g.querySelector('.neu')).map(g=>g.dataset.t);
 A('Seekarte: Schild „neu“ genau an den Inseln mit Wörtern der neuesten Lieferung',schild.join()===mit.join()&&mit.includes('monate')&&mit.includes('verben')&&!mit.includes('tiere')&&!mit.includes('tag'));
 start('zahlen');home();A('Schild „neu“ bleibt bis zur nächsten Unit, auch nach dem Spielen',!!$('.map .isl[data-t="zahlen"] .neu')&&!!$('.isles [data-t="zahlen"] .pill.neu'));
 const z=$('.isles [data-t="zahlen"]').textContent,tg=$('.isles [data-t="tag"]').textContent;
 A('Inselkacheln: Herkunft der Wörter nach Units',/Wörter aus: Start, Unit 5, Unit 6$/.test($('.isles [data-t="zahlen"] .herkunft').textContent)&&/Wörter aus: Unit 5, Unit 6$/.test($('.isles [data-t="monate"] .herkunft').textContent)&&/Wörter aus: Unit 5$/.test($('.isles [data-t="tag"] .herkunft').textContent)&&!/S\./.test(z+tg));
 $(`[data-t="${liefTopic([NEU.i])}"]`).click();A('„Neue Wörter“: nur Wörter der neuesten Unit',G.queue.every(q=>W.indexOf(q.e)>=NEU.von))}
{home();$('#gbs').click();const chips=$$('[data-li]');chips[2].click();chips[0].click();$('#bsgo').click();
 A('Nach Units üben: Auswahl „Start“ übt nur Wörter vor Unit 5',G.topic==='L:0'&&G.queue.every(q=>W.indexOf(q.e)<LIEF[1].von))}
{const r=perfect(liefTopic([NEU.i]));home();A('Fahrt „Neue Wörter“ fehlerfrei = 3 Sterne, Sterne auf der Kachel',r.stars===3&&$(`[data-t="${liefTopic([NEU.i])}"] .stars`)!==null)}
home();
home();A('Englisch: kein Artikel-Spiel',!$('#gart')&&ART_W.length===0);
A('Ich kann: jede Insel hat einen Kann-Satz, Kacheln für Lernen und Ich kann',TOPICS.every(t=>/^Ich kann /.test(t.can||''))&&(home(),!!$('#glern')&&!!$('#gkann')));
{const e=W.find(e=>!e[1].includes(' ')&&!e[3]&&/^.{2,}(.)\1.{2,}$/.test(e[1]));start(e[0]);const q=makeQ(e);q.kind='type';q.type=true;q.dir='de2en';G.queue=[q];G.total=1;show();
 $('#ti').value=e[1].replace(/(.)\1/,'$1');$('#tf').requestSubmit();
 A(`Tippen: „${e[1]}“ ohne Doppelbuchstaben = falsch mit Hinweis auf das Wort`,G.first===0&&/falsch geschrieben/.test($('#fb').textContent));home()}
done();

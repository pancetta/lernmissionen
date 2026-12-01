// Wortarten-Inseln (Deutsch 5): jede Aufgabe mit eigenen Tabellen nachprüfen (Artikel, Endungen, Pronomen, Imperativ, Steigerung), Ich-kann-Check, Spiele
const N=150,fett=t=>(t.match(/\*\*(.+?)\*\*/)||[])[1],ohne=t=>t.replace(/\*\*/g,'');
const zeilen=q=>[...q.html.matchAll(/<p>(.*?)<\/p>/g)].map(m=>m[1].replace(/<\/?b>/g,'**'));
function each(isl,sub,f,nurOptionen){let bad=0;for(let i=0;i<N;i++){const q=gen(isl,sub);let r;try{r=f(q)}catch(e){r=e.message}
  if(r!==true){bad++;P(`${isl}.${sub}: ${r} | ${q.prompt||ohne(q.html||'')} → ${q.correct||q.target||(q.accept||[])[0]||q.hits}`)}
  if(q.kind==='mc'&&(new Set(q.options).size!==q.options.length||!q.options.includes(q.correct)||q.options.length<2)){bad++;P(`${isl}.${sub}: Optionen ${q.options}`)}
  if(q.kind==='alle'&&(!q.hits.length||q.hits.length===q.tiles.length)){bad++;P(`${isl}.${sub}: alle ${q.tiles}`)}}
  A(`${isl}.${sub}: ${nurOptionen?'Antworten verschieden, die richtige ist dabei':'aus der Anzeige nachgeprüft'}`,bad===0)}
for(const [isl,o] of Object.entries(SUB))for(const sub of Object.keys(o))each(isl,sub,()=>true,true);
{let bad=[];for(const [isl,o] of Object.entries(SUB))for(const sub of Object.keys(o))for(let i=0;i<40;i++){const q=gen(isl,sub);if(/[<>]/.test((q.prompt||'')+(q.label||'')+(q.options||[]).join('')+(q.sol||'')))bad.push(isl+'.'+sub)}
 [...new Set(bad)].forEach(P);A('Keine HTML-Zeichen wie <br> als Text in Frage, Antworten oder Lösung',!bad.length)}

// Eigene Tabellen (Grammatik aus dem Buch, nicht aus dem Seitencode)
const ART_D={m:['der','des','dem','den'],f:['die','der','der','die'],n:['das','des','dem','das'],p:['die','der','den','die']};
const ART_I={m:['ein','eines','einem','einen'],f:['eine','einer','einer','eine'],n:['ein','eines','einem','ein']};
const END_D={m:['e','en','en','en'],f:['e','en','en','e'],n:['e','en','en','e'],p:['en','en','en','en']};          // der rote, des roten …
const END_I={m:['er','en','en','en'],f:['e','en','en','e'],n:['es','en','en','es']};                                  // ein roter, eines roten …
const KAS=['Nominativ','Genitiv','Dativ','Akkusativ'];
const kasusAus=s=>/^\*\*.+?\*\* (lacht|lachen|ist|sind|liegt|liegen) /.test(s)?0:/^(Die Stimme|Die Farbe|Die Größe|Der Inhalt) \*\*/.test(s)?1
  :/(hilft|gibt|nähert sich|schenkt) \*\*/.test(s)?2:/(sieht|begrüßt|betrachtet|untersucht|liest|sucht) \*\*/.test(s)?3:-1;
function nomenAus(p){ // Artikel, Adjektiv, Nomen → [Eintrag, Plural?, Kasus-Möglichkeiten passend zum Artikel]
  const w=p.split(' '),art=w[0].toLowerCase(),nm=w[w.length-1],adj=w.length===3?w[1]:'';
  const x=NOMEN.find(n=>[n[1],n[2],n[3],n[3]+'n'].includes(nm)),out=[];
  for(const pl of [false,true])for(let k=0;k<4;k++){const g=pl?'p':x[0],def=ART_D[g][k]===art,ind=!pl&&ART_I[x[0]][k]===art;
    if(!def&&!ind)continue;const e=def?END_D[g][k]:END_I[x[0]][k];if(adj&&!ADJ_K.some(a=>a+e===adj))continue;
    const f=pl?(k===2&&!/[ns]$/.test(x[3])?x[3]+'n':x[3]):k===0?x[1]:k===1?x[2]:x[5]?x[2]:x[1];if(f===nm)out.push([k,pl])}
  return {x,out}}
A('Testhilfe: n-Deklination und Dativ Plural (dem Menschen, den Kindern, des Roboters)',nomenAus('dem Menschen').out.some(([k,pl])=>k===2&&!pl)&&nomenAus('den Kindern').out.some(([k,pl])=>k===2&&pl)&&nomenAus('des Roboters').out.some(([k])=>k===1)&&!nomenAus('dem Mensch').out.length);
const passt=(s,k,pl,g)=>{const p=fett(s),n=nomenAus(p),kk=kasusAus(s);return kk===k&&n.out.some(([a,b])=>a===k&&b===pl)&&(!g||n.x[0]===g)};
each('kasus','kasus',q=>{const k=kasusAus(q.prompt),n=nomenAus(fett(q.prompt));return k>=0&&q.correct===KAS[k]&&n.out.some(([a])=>a===k)||'Kasus/Artikel'});
each('kasus','frage',q=>{const k=kasusAus(q.prompt);return q.correct===['wer oder was?','wessen?','wem?','wen oder was?'][k]||'Fragewort'});
each('kasus','artikel',q=>{const k=kasusAus(q.prompt),nm=q.prompt.match(/\*\*___\*\* (\S+?)[ .]/)[1],ok=q.options.filter(a=>nomenAus(`${a} ${nm}`).out.some(([kk])=>kk===k));return ok.length===1&&ok[0]===q.correct||'genau ein Artikel passt'});
each('kasus','alles',q=>{const [k,n,g]=q.correct.split(', ');return passt(q.prompt,KAS.indexOf(k),n==='Plural',{maskulinum:'m',femininum:'f',neutrum:'n'}[g])||'Kasus, Numerus, Genus'});
each('nomen','numerus',q=>{const n=nomenAus(fett(q.prompt)),k=kasusAus(q.prompt);return n.out.length>0&&n.out.filter(([a])=>a===k).every(([,pl])=>pl===(q.correct==='Plural'))||'Numerus'});
each('nomen','genusSatz',q=>{const n=nomenAus(fett(q.prompt));return q.correct==={m:'maskulinum',f:'femininum',n:'neutrum'}[n.x[0]]||'Genus'});
const PLT={Lied:'Lieder',Knopf:'Knöpfe',Ball:'Bälle',Mädchen:'Mädchen',Buch:'Bücher',Kind:'Kinder',Tüte:'Tüten',Roboter:'Roboter',Mensch:'Menschen',Planet:'Planeten',Licht:'Lichter',Heft:'Hefte',Tisch:'Tische'};
A('Plural wie im Wörterbuch (das Lied – die Lieder, der Knopf – die Knöpfe …)',Object.entries(PLT).every(([s,p])=>nomen(s)[3]===p));
const GT={Tisch:'m',Tüte:'f',Heft:'n',Mädchen:'n',Junge:'m',Roboter:'m',Drohne:'f',Modul:'n',Symbol:'n',Klappe:'f',Kristall:'m'};
A('Genus wie im Wörterbuch (der Tisch, die Tüte, das Heft, das Mädchen …)',Object.entries(GT).every(([s,g])=>nomen(s)[0]===g));

// Wortarten: geschlossene Wortklassen und Großschreibung
const ARTW=['der','die','das','des','dem','den','ein','eine','einen','einem','einer','eines'],PPW=['ich','du','er','sie','es','wir','ihr','mich','dich','ihn','uns','euch','mir','dir','ihm','ihnen'];
const POW=/^(mein|dein|sein|ihr|unser|eur)(e|en|em|er|es)?$/i,PRW=['in','auf','über','unter','neben','hinter','vor','mit','ohne','nach','aus','für','durch','gegen'];
{let bad=0;for(const s of WA_S)s.forEach(([w,t],i)=>{const lw=w.toLowerCase(),ok=t==='Art'?ARTW.includes(lw):t==='PP'?PPW.includes(lw):t==='PO'?POW.test(w):t==='P'?PRW.includes(lw):t==='N'?/^[A-ZÄÖÜ]/.test(w):['V','Adj'].includes(t)?i===0||/^[a-zäöü]/.test(w):true;
  if(!ok){bad++;P(`Wortart: ${w}/${t} in ${satzText(s,-1)}`)}
  if(t==='-'&&/\p{L}/u.test(w)&&(ARTW.includes(lw)||PPW.includes(lw)||PRW.includes(lw))){bad++;P(`nicht markiert, obwohl Artikel/Pronomen/Präposition: ${w}`)}});
 A('Wortarten: Artikel, Pronomen und Präpositionen aus der festen Liste, Nomen groß, Verben und Adjektive klein',bad===0)}
each('wortart','bestimmen',q=>WA_S.some(s=>s.some(([,t],i)=>satzText(s,i)===q.prompt&&WA[t]===q.correct))||'Wortart');
each('wortart','alle',q=>{const s=WA_S.find(s=>satzText(s,-1)===ohne(q.html.replace(/<[^>]+>/g,'')));return !!s&&!s.some(([,t])=>t==='?')||'Satz mit unsicherem Wort'});

// Adjektive: Steigerung
const STT={gut:['besser','am besten'],viel:['mehr','am meisten'],hoch:['höher','am höchsten'],nah:['näher','am nächsten'],groß:['größer','am größten'],alt:['älter','am ältesten'],
 kurz:['kürzer','am kürzesten'],dunkel:['dunkler','am dunkelsten'],teuer:['teurer','am teuersten'],klein:['kleiner','am kleinsten'],laut:['lauter','am lautesten'],heiß:['heißer','am heißesten'],leise:['leiser','am leisesten']};
A('Steigerung wie im Buch (klein – kleiner – am kleinsten, gut – besser – am besten …)',Object.entries(STT).every(([p,[k,s]])=>ADJ.some(a=>a[0]===p&&a[1]===k&&a[2]===s)));
A('Steigerung: nur sinnvolle Vergleiche (jedes Adjektiv mit passendem Paar)',[...ADJ_D,...ADJ_W].every(p=>p[2].split(' ').every(w=>ADJ.some(a=>a[0]===w)))&&ADJ.filter(a=>a[3]).every(a=>[...ADJ_D,...ADJ_W].some(p=>p[2].split(' ').includes(a[0]))));
each('adjektiv','stufe',q=>{const w=fett(q.prompt),st=a=>a[2].slice(3,-2),a=ADJ.find(a=>w===a[0]||w===a[2]||w.startsWith(st(a))||w.startsWith(a[1]));
  const c=w===a[0]?'Positiv':w===a[2]||w.startsWith(st(a))?'Superlativ':'Komparativ';return q.correct===c&&(c!=='Komparativ'||/ als |^Das ist ein |^Wir brauchen ein /.test(q.prompt))||'Stufe'});
A('Steigerung vor dem Nomen (der größte Turm, das längste Fernrohr)',supStamm(ADJ.find(a=>a[0]==='groß'))==='größt'&&supStamm(ADJ.find(a=>a[0]==='lang'))==='längst'&&supStamm(ADJ.find(a=>a[0]==='gut'))==='best');
each('adjektiv','bilden',q=>{const p=fett(q.prompt),a=ADJ.find(x=>x[0]===p),k=/Komparativ/.test(q.prompt);return (q.correct||q.accept[0])===(k?a[1]:a[2])||'Form'});
each('adjektiv','luecke',q=>{const a=ADJ.find(x=>q.prompt.endsWith(`(${x[0]})`));return q.accept[0]===(/ als /.test(q.prompt)?a[1]:a[2])||'Lücke'});

// Verben: Person aus dem Subjekt, Zeitform aus den Verbteilen
const SUBP={ich:0,du:1,er:2,es:2,ben:2,mia:2,'der roboter':2,'die drohne':2,'das gerät':2,wir:3,ihr:4,'die forscher':5,'ben und mia':5,'die kinder':5};
function subjektAus(s){const t=ohne(s).replace(/[.?]$/,''),frage=/\?$/.test(s),v=fett(s).toLowerCase();const rest=frage?t.slice(t.indexOf(' ')+1):t;
  const sub=['ben und mia','die forscher','die kinder','der roboter','die drohne','das gerät','ich','du','er','sie','es','ben','mia','wir','ihr'].find(x=>rest.toLowerCase().startsWith(x+' '));
  if(sub!=='sie')return SUBP[sub];return /en$|^(sind|waren|werden|haben)$/.test(v)?5:2}
const teile=s=>[...s.matchAll(/\*\*(.+?)\*\*/g)].map(m=>m[1].toLowerCase());
const zeitAus=s=>{const t=teile(s);if(t.length===2)return /^(werde|wirst|wird|werden|werdet)$/.test(t[0])?'Futur':'Perfekt';return VERB.some(v=>v.pt.includes(t[0])&&!v.pr.includes(t[0]))?'Präteritum':'Präsens'};
const PL=['1. Person Singular','2. Person Singular','3. Person Singular','1. Person Plural','2. Person Plural','3. Person Plural'];
each('person','person',q=>q.correct===PL[subjektAus(q.prompt)].slice(0,9)||'Person');
each('person','numerus',q=>q.correct===(subjektAus(q.prompt)<3?'Singular':'Plural')||'Numerus');
each('person','beides',q=>q.correct===PL[subjektAus(q.prompt)]||'Person und Numerus');
each('zeit','bestimmen',q=>q.correct===zeitAus(q.prompt)||'Zeitform');
each('zeit','alles',q=>q.correct===`${PL[subjektAus(q.prompt)]}, ${zeitAus(q.prompt)}`||'Person, Numerus, Zeitform');
A('Verben wie im Buch (du siehst, er liest, ihr seid, wir fuhren, wir sind gelaufen)',VERB.find(v=>v.inf==='sehen').pr[1]==='siehst'&&VERB.find(v=>v.inf==='lesen').pr[2]==='liest'&&VERB.find(v=>v.inf==='sein').pr[4]==='seid'
 &&VERB.find(v=>v.inf==='fahren').pt[3]==='fuhren'&&VERB.find(v=>v.inf==='laufen').aux==='sein');
const PRT={wissen:'weiß',nehmen:'nimmst',lesen:'liest',essen:'isst',vergessen:'vergisst',tragen:'trägt',schlafen:'schläft',helfen:'hilft',halten:'hält',geben:'gibt',reden:'redest',arbeiten:'arbeitest'};
A('Präsens wie im Arbeitsheft (er weiß, du nimmst, er liest, du redest …)',Object.entries(PRT).every(([i,f])=>VERB.find(v=>v.inf===i).pr.includes(f)));
const PART={fliegen:'geflogen',laufen:'gelaufen',essen:'gegessen',nehmen:'genommen',bringen:'gebracht',denken:'gedacht',wissen:'gewusst',erfinden:'erfunden',halten:'gehalten',helfen:'geholfen',reisen:'gereist'};
A('Partizip II wie im Buch (geflogen, gebracht, gedacht, gewusst …)',Object.entries(PART).every(([i,f])=>VERB.find(v=>v.inf===i).part===f));
const PRAET={tragen:'trugen',finden:'fanden',helfen:'halfen',sehen:'sahen',nennen:'nannten',bringen:'brachten',ziehen:'zogen',lesen:'lasen'};
A('Präteritum wie im Arbeitsheft (sie trugen, ich fand, sie halfen, er brachte …)',Object.entries(PRAET).every(([i,f])=>VERB.find(v=>v.inf===i).pt[5]===f));
A('Verbformen: 1. und 3. Person Plural sind gleich (wir halfen, sie halfen), alle Formen ausgefüllt',VERB.every(v=>v.pr.length===6&&v.pt.length===6&&v.pr[3]===v.pr[5]&&v.pt[3]===v.pt[5]&&(v.inf==='sein'||v.pr[3]===v.inf)));
const UNR=['sehen','lesen','fahren','laufen','finden','verstehen','sprechen','kommen','singen','wissen','nehmen','essen','vergessen','tragen','schlafen','helfen','halten','bringen','ziehen','nennen','erfinden','geben','fliegen','denken'];
each('bericht','regel',q=>{const v=VERB.find(x=>x.pt[0]===fett(q.prompt));return q.correct===(UNR.includes(v.inf)?'unregelmäßig':'regelmäßig')||'regelmäßig/unregelmäßig'});
each('bericht','grundform',q=>VERB.some(v=>v.inf===q.accept[0]&&v.pt.includes(fett(q.prompt)))&&!fett(q.prompt).includes(' ')||'Infinitiv (nur das Verb fett)');
each('bericht','luecke',q=>{const v=VERB.find(x=>q.prompt.endsWith(`(${x.inf})`)),p=subjektAus(q.prompt.replace('**___**',`**${q.accept[0]}**`));return q.accept[0]===v.pt[p]||'Präteritum'});
A('Bericht: was immer gilt, bleibt im Präsens',BLEIBT.every(([s,w])=>w===!/Wale sind|Eisbären leben|Kristalle wachsen|Ein Jahr hat/.test(s)));
each('person','konjugieren',q=>{const v=VERB.find(x=>q.prompt.endsWith(`(${x.inf})`)),p=subjektAus(q.prompt.replace('**___**',`**${q.accept[0]}**`));return q.accept[0]===v.pr[p]||'Präsens'});
each('person','infinitiv',q=>q.correct===(/(will|werden) .*\*\*\w+\*\*\.$/.test(q.prompt)?'Infinitiv':/^Die Forscher \*\*/.test(q.prompt)?'3. Person Plural':/^Wir \*\*/.test(q.prompt)?'1. Person Plural':/!$/.test(q.prompt)?'Imperativ Singular':'?')||'Infinitiv/Personalform');
each('formen','bilden',q=>{const v=VERB.find(x=>q.prompt.endsWith(`, ${q.prompt.match(/, (\S+)\)$/)[1]})`)&&q.prompt.includes(`(${x.inf},`)),z=q.prompt.match(/, (\S+)\)$/)[1],a=q.accept[0].split(' ');
  if(z==='Perfekt')return (['fahren','laufen','kommen','fliegen','reisen','sein'].includes(v.inf)?['bin','bist','ist','sind','seid']:['habe','hast','hat','haben','habt']).includes(a[0])&&a[1]===v.part||'Perfekt';
  if(z==='Futur')return ['werde','wirst','wird','werden','werdet'].includes(a[0])&&a[1]===v.inf||'Futur';return a.length===1||'eine Form'});
each('formen','futur',q=>/ (werde|wirst|wird|werden|werdet) .+ \S+n\.$/.test(q.correct)&&VERB.some(v=>q.correct.endsWith(` ${v.inf}.`))||'Futur');
each('formen','partizip',q=>q.accept[0]===VERB.find(v=>v.inf===fett(q.prompt)).part||'Partizip');
each('formen','hilfsverb',q=>{const v=VERB.find(x=>q.prompt.endsWith(` ${x.part}.`));return (v.aux==='sein'?['bin','bist','ist','sind','seid']:['habe','hast','hat','haben','habt']).includes(q.correct)||'haben/sein'});
each('bericht','satz',q=>!/\b(hat|haben|habe|ist|sind|bin)\b.*\b(ge\w+t|ge\w+en|\w+gerufen|verschwunden|entdeckt)\b/.test(q.correct)&&BERICHT.some(b=>b[0]===fett(q.prompt)&&b[1]===q.correct)||'Präteritum');
A('Bericht: Präteritum wie im Buch (rief … an, lief, dachten, verschwand, waren)',['Mia rief ihre Oma an.','Ein Elefant lief langsam zum Wasser.','Ich dachte zuerst an einen Scherz.','Der Affe verschwand mit einer Banane.','Wir waren sehr müde.'].every(s=>BERICHT.some(b=>b[1]===s)));
each('bericht','tippen',q=>zeilen(q)[1].includes('**___**')&&BERICHT.some(b=>b[0]===zeilen(q)[0]&&b[1]===zeilen(q)[1].replace('→ ','').replace('**___**',q.accept[0]))||'Lücke');
each('bericht','erkennen',q=>{const w=q.correct.replace('.','').split(' ');return w.some(x=>VERB.some(v=>v.pt.includes(x)&&!v.pr.includes(x)))&&!w.some(x=>['habe','hast','hat','haben','habt','bin','bist','ist','sind','seid','werde','wirst','wird','werden','werdet'].includes(x))&&q.options.length===4||'Präteritum'});

// Imperativ
const IT={lesen:['lies','lest'],geben:['gib','gebt'],nehmen:['nimm','nehmt'],sprechen:['sprich','sprecht'],helfen:['hilf','helft'],essen:['iss','esst'],sein:['sei','seid'],fahren:['fahr','fahrt'],laufen:['lauf','lauft'],warten:['warte','wartet'],arbeiten:['arbeite','arbeitet'],singen:['sing','singt'],vergessen:['vergiss','vergesst'],werfen:['wirf','werft']};
A('Imperativ wie im Buch (lies! – lest!, gib!, nimm!, sei! – seid!, fahr!, warte!)',Object.entries(IT).every(([i,[s,p]])=>IMP.some(x=>x[0]===i&&x[1]===s&&x[3]===p)));
each('imperativ','singular',q=>{const x=IMP.find(y=>y[0]===fett(q.prompt));return q.correct===x[1]+'!'&&!q.options.some(o=>o!==q.correct&&[x[1],x[2]].includes(o.slice(0,-1)))||'Singular'});
each('imperativ','plural',q=>q.correct===IMP.find(y=>y[0]===fett(q.prompt))[3]+'!'||'Plural');

// Pronomen
const P3T={m:['er','ihn','ihm'],f:['sie','sie','ihr'],n:['es','es','ihm'],p:['sie','sie','ihnen']};
each('pronomen','ersetzen',q=>{const s=zeilen(q)[0],k=kasusAus(s),n=nomenAus(fett(s)),[[kk,pl]]=n.out.filter(([a])=>a===k);return q.correct===P3T[pl?'p':n.x[0]][[0,0,2,1][k]]||'Personalpronomen'});
const PPT={ich:['mich','mir'],du:['dich','dir'],er:['ihn','ihm'],'sie = eine Person':['sie','ihr'],es:['es','ihm'],wir:['uns','uns'],'ihr = mehrere, die man anspricht':['euch','euch'],'sie = mehrere':['sie','ihnen']};
each('pronomen','deklinieren',q=>{const wer=q.prompt.slice(q.prompt.lastIndexOf('. (')+3,-1);return q.correct===PPT[wer][/sieht|begrüßt/.test(q.prompt)?0:1]||'Form'});
const STAMM={ich:'mein',du:'dein',er:'sein','sie = eine Person':'ihr',es:'sein',wir:'unser','ihr beide':'eur','sie = mehrere':'ihr',Ben:'sein',Mia:'ihr','die Kinder':'ihr'};
const POSS={0:{m:'',f:'e',n:'',p:'e'},2:{m:'em',f:'er',n:'em',p:'en'},3:{m:'en',f:'e',n:'',p:'e'}};
function possErwartet(prompt){const s=prompt.replace(/\*\*[^*]+\*\*/,'**___**'),wer=s.slice(s.lastIndexOf('. (')+3,-1),nm=s.match(/\*\*___\*\* ([^\s.]+)/)[1],x=NOMEN.find(n=>[n[1],n[3],n[3]+'n'].includes(nm));
  const k=/^Ben sucht/.test(s)?3:/^(Ben hilft|Mia erzählt)/.test(s)?2:0,pl=/^Das sind/.test(s)||nm!==x[1],e=POSS[k][pl?'p':x[0]],st=STAMM[wer];return st==='eur'&&!e?'euer':st+e}
each('pronomen','possessiv',q=>q.correct===possErwartet(q.prompt)||'Possessivpronomen');
each('pronomen','fehler',q=>q.correct===possErwartet(q.prompt)&&fett(q.prompt)!==q.correct||'falscher Kasus');
A('Possessivpronomen im Dativ wie im Buch (meinem Freund, meiner Freundin, meinen Freunden)',possErwartet('Ben hilft **___** Freund. (ich)')==='meinem'&&possErwartet('Ben hilft **___** Freundin. (ich)')==='meiner'&&possErwartet('Mia erzählt **___** Freunden von dem Ausflug. (ich)')==='meinen');
each('pronomen','bezug',q=>{const m=q.prompt.match(/^(\w+) \w+ (den|die|das) (\S+)\. /),x=nomen(m[3]),nomA=fett(q.prompt);return q.correct===(/^(Er|Sie)$/.test(nomA)?m[1]:`${ART_D[x[0]][0]} ${x[1]}`)||'Bezug'});

// Präpositionen
const GEN=['wegen','trotz'],DAT=['mit','aus','bei','von','nach','seit','zu'],AKK=['für','durch','ohne','gegen'],WO=/\b(liegt|steht|schläft|wartet)\b/;
const praepKasus=s=>{const p=[...PRW,...GEN].find(x=>new RegExp(`(^|\\s)${x}\\b`,'i').test(s));return GEN.includes(p)?1:DAT.includes(p)?2:AKK.includes(p)?3:WO.test(s)?2:3};
each('praep','finden',q=>[...PRW,...GEN].includes(q.correct.toLowerCase())&&q.prompt.split(' ').filter(w=>[...PRW,...GEN].includes(w.replace('.','').toLowerCase())).length===1||'Präposition');
const ARTP={örtlich:['auf','unter','vor','in','über','zwischen','neben','hinter'],zeitlich:['nach','seit','um','während','vor','in','bis'],Grund:['wegen','trotz','aufgrund'],'Art und Weise':['mit','ohne']};
each('praep','art',q=>ARTP[q.correct].includes(fett(q.prompt).toLowerCase())||'Art der Angabe');
each('praep','artikel',q=>{const k=praepKasus(q.prompt),ok=q.options.filter(a=>nomenAus(`${a} ${q.prompt.match(/\*\*___\*\* ([^\s.]+)/)[1]}`).out.some(([kk])=>kk===k));return ok.length===1&&ok[0]===q.correct||'Artikel nach Präposition'});
each('praep','kasus',q=>q.correct===KAS[praepKasus(q.prompt)]&&nomenAus(fett(q.prompt)).out.some(([k])=>k===praepKasus(q.prompt))||'Kasus nach Präposition');

// Ergänzungen aus Buch und Arbeitsheft
each('kasus','typen',q=>{const k=kasusAus(q.prompt),base=q.prompt.match(/\((\S+)\)/)[1],n=nomenAus(q.accept[0]),pl=base===n.x[3],nom=pl?'die '+n.x[3]:ART_D[n.x[0]][0]+' '+n.x[1];
  return n.out.some(([kk,p])=>kk===k&&p===pl)&&[n.x[1],n.x[3]].includes(base)&&n.x[1]!==n.x[3]&&!/^(der|die|das) /.test(base)&&q.accept[0]!==nom||'Nomen im Kasus (Klammer ohne Artikel, Lösung anders als der Nominativ)'});
A('Kasus eintragen: auch andere Begleiter im richtigen Kasus (ihren Bruder, eurer Tante, diesen Kindern), keine falschen',
  (()=>{const B=(g,k)=>begleiter(g,k);return B('m',3).includes('ihren')&&!B('m',3).includes('ihrem')&&B('f',2).includes('eurer')&&B('n',1).includes('unseres')&&B('p',2).includes('diesen')&&!B('p',3).some(w=>/^ein/.test(w))&&B('n',3).includes('dein')&&B('m',2).includes('keinem')})());
each('kasus','typen',q=>{const rest=q.accept[0].split(' ').slice(1).join(' ');const g=GEN2[nomenAus(q.accept[0]).x[1]];return q.accept.slice(1).every(a=>a.endsWith(' '+rest)||(g&&a.endsWith(' '+g)))&&new Set(q.accept).size===q.accept.length||'Begleiter mit demselben Nomen'});
A('Genitiv: beide Endungen richtig (des Briefs / des Briefes), keine schwachen Nomen im Plural',(()=>{for(let i=0;i<400;i++){const q=gen('kasus','typen'),b=q.prompt.match(/\((\S+)\)/)[1];
  if(['Jungen','Menschen','Astronauten','Planeten'].includes(b))return false;if(/\bdes Brief/.test(q.accept[0])&&!(q.accept.includes('des Briefs')&&q.accept.includes('des Briefes')&&q.accept.includes('ihres Briefes')))return false}return true})());
each('pronomen','ersetzen',q=>!/Mädchen/.test(q.html)||'kein Mädchen (es/sie)');
each('imperativ','plural',q=>!q.options.some(o=>/ee!$/.test(o))||'keine Unsinnsformen');
each('adjektiv','luecke',q=>/Komparativ/.test(q.label)||/mit „am“/.test(q.label)||'Superlativ mit am');
each('praep','artikel',q=>!/kriecht/.test(q.prompt)||'eindeutiger Kasus');
each('kasus','paar',q=>q.correct===`${['wer oder was?','wessen?','wem?','wen oder was?'][kasusAus(q.prompt)]} → ${KAS[kasusAus(q.prompt)]}`||'Frage und Kasus');
each('kasus','pronomen',q=>{const k=kasusAus(q.prompt),p=fett(q.prompt).toLowerCase();return q.correct===KAS[k]&&[['er','sie','es'],[],['ihm','ihr','ihnen'],['ihn','sie','es']][k].includes(p)||'Kasus des Pronomens'});
const KT={Gartenzaun:'der',Brotdose:'die',Fußball:'der',Spielzeug:'das',Kinderzimmer:'das',Zahnbürste:'die',Sonnenlicht:'das',Schulhof:'der',Weltraum:'der',Haustür:'die',Kopfkissen:'das'};
each('nomen','zusammen',q=>{const w=q.prompt.split(' ').pop();return !KT[w]||q.correct===KT[w]||'zusammengesetztes Nomen'});
each('nomen','nurZahl',q=>(/Plural/.test(q.label)?['die Eltern','die Ferien','die Kosten']:['der Durst','das Obst','der Hunger']).filter(o=>q.options.includes(o)).join()===q.correct||'nur Plural / nur Singular');
each('adjektiv','alswie',q=>q.correct===(/ so /.test(q.prompt)?'wie':'als')&&(/ so /.test(q.prompt)||ADJ.some(a=>q.prompt.includes(` ${a[1]} `)))||'als/wie');
each('adjektiv','vergleich',q=>{box.innerHTML=q.html;const rows=[...box.querySelectorAll('tr')],namen=[...rows[0].querySelectorAll('th')].slice(1).map(t=>t.textContent),zahl=t=>parseFloat(t.replace(',','.'));
  const wert={};for(const r of rows.slice(1)){const td=[...r.querySelectorAll('td')];wert[td[0].textContent]=[zahl(td[1].textContent),zahl(td[2].textContent)]}
  const kat=q.label.match(/\((\w+|Größe)\)/)[1],[a,b]=wert[kat],plus={schwerer:1,größer:1,älter:1,leichter:-1,kleiner:-1,jünger:-1};
  const wahr=o=>{let m=o.match(/^(\S+) ist (\S+) als (\S+)\.$/);if(!m)return false;const d=(m[1]===namen[0]?a-b:b-a)*plus[m[2]];return d>0};
  return wahr(q.correct)&&q.options.filter(wahr).length===1||'Vergleich'});
each('zeit','markieren',q=>q.hits.every(i=>VERB.some(v=>[...v.pr,...v.pt,v.part,v.inf,'habe','hast','hat','haben','habt','bin','bist','ist','sind','seid','werde','wirst','wird','werden','werdet'].includes(q.tiles[i].toLowerCase())))||'Verbform');
each('zeit','warum',q=>q.correct===(/gerade|^\*\*Jetzt/.test(q.prompt)?'Es geschieht gerade jetzt.':/Morgen|Nächste|Am Montag/.test(q.prompt)?'Es ist etwas Zukünftiges.':'Es gilt immer.')||'warum Präsens');
each('imperativ','stamm',q=>q.correct===fett(q.prompt).replace(/e?n$/,'')||'Stamm');
each('imperativ','situation',q=>/!$/.test(q.correct)&&(/Klasse|Kindern?\b|Crew|Astronauten/.test(q.prompt)?/t\b/.test(q.correct.split(' ')[0])||/^Seid/.test(q.correct):!/^(Steht|Helft|Gebt|Lauft|Öffnet|Seid|Bringt)/.test(q.correct))||'passende Aufforderung');
// Ich-kann-Check, Startseite, Spiele
{let d=0;for(const t of [...TOPICS.map(t=>t.id),'mix'])for(let i=0;i<40;i++){start(t);const k=G.queue.map(q=>q.label+'|'+(q.html||q.prompt||''));if(new Set(k).size!==k.length||G.total!==ROUND)d++}
 A('Runden: keine Aufgabe sieht doppelt aus, trotzdem volle Runden',d===0)}
{start('check');A('Ich-kann-Check: 22 Aufgaben, zwei je Insel, verschiedene Arten',G.total===22&&TOPICS.every(t=>new Set(G.queue.filter(q=>q.isl===t.id).map(q=>q.sub)).size===2));
 let g=0;while(!$('.end')&&g++<50){solve(G.queue[0]);$('#nx').click()}
 A('Ich-kann-Check: alles richtig = elf lachende Gesichter',$$('.cancheck tr').length===12&&$$('.cancheck .face').every(f=>f.textContent==='😀'))}
{start('zeit');let g=0;while(!$('.end')&&g++<40){const q=G.queue[0];q.redo?solve(q):solveWrong(q);$('#nx').click()}A('Zeitformen-Insel: Runde mit Fehlern läuft bis zum Ende',!!$('.end'))}
home();A('Startseite: elf Inseln, Ich-kann-Check, Spickzettel',$$('.isles .tile').length===11&&!!$('[data-t="check"]')&&/wessen\?/.test($('details').textContent));
{let ok=true;for(let i=0;i<200;i++)if(quickQ().kind!=='mc')ok=false;A('Blitzrunde: nur Antippen',ok)}
home();$('#gm').click();A('Memory: sechs Paare, alle Karten verschieden',$$('.card').length===12&&new Set(M.cards.map(c=>c.t)).size===12);
home();
{const ja=[['geschwomen','geschwommen'],['swiming','swimming'],['strasse','straße'],['gesheen','gesehen'],['gerant','gerannt']],
  nein=[['hast','hat'],['gos','goes'],['half','hilf'],['lest','liest'],['seht','sieht'],['schreib','schrieb'],['macht','gemacht'],['gesingt','gesungen'],['gelauft','gelaufen'],['habe','haben'],['das','dass'],['wartest','wartet'],['gesangen','gesungen'],['spielen','spielten'],['größer','größter'],['teuer','teurer'],['sagt','sangt'],['isst','ist']];
 A('Tippfehler: echte Rechtschreibfehler erkannt, Grammatikfehler nicht',ja.every(([a,b])=>einTippfehler(a,b))&&nein.every(([a,b])=>!einTippfehler(a,b)&&!einTippfehler(b,a)));
 const perfekt=()=>{let q;do q=gen('formen','bilden');while(!/^(hat|haben|habe|hast|habt|ist|sind|bin|bist|seid) \S*(.)\2/.test(q.accept[0]));start('formen');G.queue=[q];G.total=1;show();return q};
 let q=perfekt();answer(null,q.accept[0].replace(/(.)\1/,'$1'));
 A('Perfekt mit einem Rechtschreibfehler: falsch, aber mit Hinweis auf das Wort',G.first===0&&/falsch geschrieben/.test($('#fb').textContent));
 q=perfekt();const [h,...r]=q.accept[0].split(' ');answer(null,[h==='hat'?'ist':h==='ist'?'hat':h==='sind'?'haben':'sind',...r].join(' '));
 A('Perfekt mit falschem Hilfsverb: kein Rechtschreib-Hinweis',G.first===0&&!/falsch geschrieben/.test($('#fb').textContent))}
done();

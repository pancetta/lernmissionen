// Wortarten-Inseln (Deutsch 5): jede Aufgabe mit eigenen Tabellen nachprüfen (Artikel, Endungen, Pronomen, Imperativ, Steigerung), Ich-kann-Check, Spiele
const N=150,fett=t=>(t.match(/\*\*(.+?)\*\*/)||[])[1],ohne=t=>t.replace(/\*\*/g,'');
function each(isl,sub,f,nurOptionen){let bad=0;for(let i=0;i<N;i++){const q=gen(isl,sub);let r;try{r=f(q)}catch(e){r=e.message}
  if(r!==true){bad++;P(`${isl}.${sub}: ${r} | ${q.prompt||ohne(q.html||'')} → ${q.correct||q.target||(q.accept||[])[0]||q.hits}`)}
  if(q.kind==='mc'&&(new Set(q.options).size!==q.options.length||!q.options.includes(q.correct)||q.options.length<2)){bad++;P(`${isl}.${sub}: Optionen ${q.options}`)}
  if(q.kind==='alle'&&(!q.hits.length||q.hits.length===q.tiles.length)){bad++;P(`${isl}.${sub}: alle ${q.tiles}`)}}
  A(`${isl}.${sub}: ${nurOptionen?'Antworten verschieden, die richtige ist dabei':'aus der Anzeige nachgeprüft'}`,bad===0)}
for(const [isl,o] of Object.entries(SUB))for(const sub of Object.keys(o))each(isl,sub,()=>true,true);

// Eigene Tabellen (Grammatik aus dem Buch, nicht aus dem Seitencode)
const ART_D={m:['der','des','dem','den'],f:['die','der','der','die'],n:['das','des','dem','das'],p:['die','der','den','die']};
const ART_I={m:['ein','eines','einem','einen'],f:['eine','einer','einer','eine'],n:['ein','eines','einem','ein']};
const END_D={m:['e','en','en','en'],f:['e','en','en','e'],n:['e','en','en','e'],p:['en','en','en','en']};          // der rote, des roten …
const END_I={m:['er','en','en','en'],f:['e','en','en','e'],n:['es','en','en','es']};                                  // ein roter, eines roten …
const KAS=['Nominativ','Genitiv','Dativ','Akkusativ'];
const kasusAus=s=>/^\*\*.+?\*\* (lacht|lachen|ist|sind) /.test(s)?0:/^(Die Stimme|Die Farbe|Die Größe|Der Inhalt) \*\*/.test(s)?1
  :/(hilft|gibt|nähert sich|schenkt) \*\*/.test(s)?2:/(sieht|begrüßt|repariert|untersucht|liest|schreibt) \*\*/.test(s)?3:-1;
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
each('adjektiv','stufe',q=>{const w=fett(q.prompt),c=/ als /.test(q.prompt)?'Komparativ':/^am /.test(w)?'Superlativ':'Positiv';return q.correct===c&&ADJ.some(a=>a[['Positiv','Komparativ','Superlativ'].indexOf(c)]===w)||'Stufe'});
each('adjektiv','bilden',q=>{const p=fett(q.prompt),a=ADJ.find(x=>x[0]===p),k=/Komparativ/.test(q.prompt);return (q.correct||q.accept[0])===(k?a[1]:a[2])||'Form'});
each('adjektiv','luecke',q=>{const a=ADJ.find(x=>q.prompt.endsWith(`(${x[0]})`));return q.accept[0]===(/ als /.test(q.prompt)?a[1]:a[2])||'Lücke'});

// Verben: Person aus dem Subjekt, Zeitform aus den Verbteilen
const SUBP={ich:0,du:1,er:2,es:2,leo:2,mia:2,'der roboter':2,'die drohne':2,'das gerät':2,wir:3,ihr:4,'die forscher':5,'leo und mia':5,'die kinder':5};
function subjektAus(s){const t=ohne(s).replace(/[.?]$/,''),frage=/\?$/.test(s),v=fett(s).toLowerCase();const rest=frage?t.slice(t.indexOf(' ')+1):t;
  const sub=['leo und mia','die forscher','die kinder','der roboter','die drohne','das gerät','ich','du','er','sie','es','leo','mia','wir','ihr'].find(x=>rest.toLowerCase().startsWith(x+' '));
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
 &&VERB.find(v=>v.inf==='fahren').pt[3]==='fuhren'&&VERB.find(v=>v.inf==='laufen').aux==='sein'&&VERB.find(v=>v.inf==='denken')===undefined);
each('zeit','hilfsverb',q=>{const v=VERB.find(x=>q.prompt.endsWith(` ${x.part}.`));return (v.aux==='sein'?['bin','bist','ist','sind','seid']:['habe','hast','hat','haben','habt']).includes(q.correct)||'haben/sein'});
each('bericht','satz',q=>!/\b(hat|haben|habe|ist|sind|bin)\b.*\b(ge\w+t|ge\w+en|\w+gerufen|verschwunden|entdeckt)\b/.test(q.correct)&&BERICHT.some(b=>b[0]===fett(q.prompt)&&b[1]===q.correct)||'Präteritum');
A('Bericht: Präteritum wie im Buch (rief … an, lief, dachten, verschwand, waren)',['Ich rief sofort meinen Freund an.','Ein Junge lief neugierig nach vorne.','Wir dachten zuerst an einen Satelliten.','Das Licht verschwand nach einer Minute.','Wir waren sehr aufgeregt.'].every(s=>BERICHT.some(b=>b[1]===s)));
each('bericht','tippen',q=>q.prompt.includes('**___**')&&BERICHT.some(b=>b[1]===q.prompt.split('→ ')[1].replace('**___**',q.accept[0]))||'Lücke');
each('bericht','erkennen',q=>{const w=q.correct.replace('.','').split(' ');return w.some(x=>VERB.some(v=>v.pt.includes(x)&&!v.pr.includes(x)))&&!w.some(x=>['habe','hast','hat','haben','habt','bin','bist','ist','sind','seid','werde','wirst','wird','werden','werdet'].includes(x))&&q.options.length===4||'Präteritum'});

// Imperativ
const IT={lesen:['lies','lest'],geben:['gib','gebt'],nehmen:['nimm','nehmt'],sprechen:['sprich','sprecht'],helfen:['hilf','helft'],essen:['iss','esst'],sein:['sei','seid'],fahren:['fahr','fahrt'],laufen:['lauf','lauft'],warten:['warte','wartet'],arbeiten:['arbeite','arbeitet'],singen:['sing','singt'],vergessen:['vergiss','vergesst'],werfen:['wirf','werft']};
A('Imperativ wie im Buch (lies! – lest!, gib!, nimm!, sei! – seid!, fahr!, warte!)',Object.entries(IT).every(([i,[s,p]])=>IMP.some(x=>x[0]===i&&x[1]===s&&x[3]===p)));
each('imperativ','singular',q=>{const x=IMP.find(y=>y[0]===fett(q.prompt));return q.correct===x[1]+'!'&&!q.options.some(o=>o!==q.correct&&[x[1],x[2]].includes(o.slice(0,-1)))||'Singular'});
each('imperativ','plural',q=>q.correct===IMP.find(y=>y[0]===fett(q.prompt))[3]+'!'||'Plural');

// Pronomen
const P3T={m:['er','ihn','ihm'],f:['sie','sie','ihr'],n:['es','es','ihm'],p:['sie','sie','ihnen']};
each('pronomen','ersetzen',q=>{const s=q.prompt.split('<br>')[0],k=kasusAus(s),n=nomenAus(fett(s)),[[kk,pl]]=n.out.filter(([a])=>a===k);return q.correct===P3T[pl?'p':n.x[0]][[0,0,2,1][k]]||'Personalpronomen'});
const PPT={ich:['mich','mir'],du:['dich','dir'],er:['ihn','ihm'],'sie (eine Person)':['sie','ihr'],es:['es','ihm'],wir:['uns','uns'],ihr:['euch','euch'],'sie (mehrere)':['sie','ihnen']};
each('pronomen','deklinieren',q=>{const wer=q.prompt.slice(q.prompt.lastIndexOf('. (')+3,-1);return q.correct===PPT[wer][/sieht|begrüßt/.test(q.prompt)?0:1]||'Form'});
const STAMM={ich:'mein',du:'dein',er:'sein','sie (eine Person)':'ihr',es:'sein',wir:'unser',ihr:'eur','sie (mehrere)':'ihr',Leo:'sein',Mia:'ihr','die Kinder':'ihr'};
each('pronomen','possessiv',q=>{const wer=q.prompt.slice(q.prompt.lastIndexOf('. (')+3,-1),nm=q.prompt.match(/\*\*___\*\* (\S+)\./)[1],x=NOMEN.find(n=>n[1]===nm||n[3]===nm),pl=/^Das sind/.test(q.prompt),akk=/^Leo sucht/.test(q.prompt);
  const pl2=pl||(akk&&x[3]===nm&&x[1]!==nm),e=pl2?'e':akk?{m:'en',f:'e',n:''}[x[0]]:{m:'',f:'e',n:''}[x[0]],st=STAMM[wer];return q.correct===(st==='eur'&&!e?'euer':st+e)||'Possessivpronomen'});

// Präpositionen
const DAT=['mit','aus','bei','von','nach','seit','zu'],AKK=['für','durch','ohne','gegen'],WO=/\b(liegt|steht|schläft|wartet)\b/;
const praepKasus=s=>{const p=PRW.find(x=>new RegExp(`\\b${x}\\b`).test(s));return DAT.includes(p)?2:AKK.includes(p)?3:WO.test(s)?2:3};
each('praep','finden',q=>PRW.includes(q.correct)&&q.prompt.split(' ').filter(w=>PRW.includes(w.replace('.',''))).length===1||'Präposition');
each('praep','artikel',q=>{const k=praepKasus(q.prompt),ok=q.options.filter(a=>nomenAus(`${a} ${q.prompt.match(/\*\*___\*\* (\S+?)\./)[1]}`).out.some(([kk])=>kk===k));return ok.length===1&&ok[0]===q.correct||'Artikel nach Präposition'});
each('praep','kasus',q=>q.correct===KAS[praepKasus(q.prompt)]&&nomenAus(fett(q.prompt)).out.some(([k])=>k===praepKasus(q.prompt))||'Kasus nach Präposition');

// Ich-kann-Check, Startseite, Spiele
{start('check');A('Ich-kann-Check: 20 Aufgaben, zwei je Insel, verschiedene Arten',G.total===20&&TOPICS.every(t=>new Set(G.queue.filter(q=>q.isl===t.id).map(q=>q.sub)).size===2));
 let g=0;while(!$('.end')&&g++<50){solve(G.queue[0]);$('#nx').click()}
 A('Ich-kann-Check: alles richtig = zehn lachende Gesichter',$$('.cancheck tr').length===11&&$$('.cancheck .face').every(f=>f.textContent==='😀'))}
{start('zeit');let g=0;while(!$('.end')&&g++<40){const q=G.queue[0];q.redo?solve(q):solveWrong(q);$('#nx').click()}A('Zeitformen-Insel: Runde mit Fehlern läuft bis zum Ende',!!$('.end'))}
home();A('Startseite: zehn Inseln, Ich-kann-Check, Spickzettel',$$('.isles .tile').length===10&&!!$('[data-t="check"]')&&/wessen\?/.test($('details').textContent));
{let ok=true;for(let i=0;i<200;i++)if(quickQ().kind!=='mc')ok=false;A('Blitzrunde: nur Antippen',ok)}
home();$('#gm').click();A('Memory: sechs Paare, alle Karten verschieden',$$('.card').length===12&&new Set(M.cards.map(c=>c.t)).size===12);
home();
done();

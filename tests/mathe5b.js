// Rechen-Inseln (Mathe 5, 2. Arbeit): jede Aufgabe aus dem angezeigten Text unabhängig nachrechnen; Runden, Eingaben, Check, Spiele
const N=200,SUPZ='⁰¹²³⁴⁵⁶⁷⁸⁹';
const big=q=>{box.innerHTML=q.html;const b=box.querySelector('.big');return b?b.textContent.replace(/ /g,'').trim():''};
const text=q=>{box.innerHTML=q.html;return box.textContent.replace(/ /g,'').replace(/\s+/g,' ').trim()};
// eigener Auswerter: − · : [ ] und Hochzahlen in JavaScript übersetzen
const ev=s=>Function('return '+s.replace(/−/g,'-').replace(/·/g,'*').replace(/:/g,'/').replace(/\[/g,'(').replace(/\]/g,')').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g,m=>'**'+m.split('').map(c=>SUPZ.indexOf(c)).join('')))();
const ZS={d:86400,h:3600,min:60,s:1},GS_={mg:1,g:1e3,kg:1e6,t:1e9};
const WORTZEIT={'eine Viertelstunde':900,'eine halbe Stunde':1800,'eine Dreiviertelstunde':2700,'anderthalb Stunden':5400,'eine halbe Minute':30,'eine Woche':604800};
const zeit=s=>{s=s.trim();if(s in WORTZEIT)return WORTZEIT[s];const m=[...s.replace(/\s/g,'').matchAll(/(\d+)(min|d|h|s)/g)];
  if(!m.length||m.map(x=>x[0]).join('')!==s.replace(/\s/g,''))return NaN;return m.reduce((a,x)=>a+ +x[1]*ZS[x[2]],0)};
const gew=s=>{const m=[...s.replace(/\s/g,'').matchAll(/(\d+(?:,\d+)?)(mg|kg|g|t)/g)];if(!m.length||m.map(x=>x[0]).join('')!==s.replace(/\s/g,''))return NaN;
  return Math.round(m.reduce((a,x)=>a+parseFloat(x[1].replace(',','.'))*GS_[x[2]],0))};
const minuten=t=>{const m=t.match(/^(\d+)[:.](\d\d)/);return +m[1]*60+ +m[2]};
function each(isl,sub,f){let bad=0;for(let i=0;i<N;i++){const q=gen(isl,sub);let r;try{r=f(q)}catch(e){r='Ausnahme '+e.message}
  if(r!==true){bad++;P(`${isl}.${sub}: ${r} | ${text(q)} | ${q.correct||q.ans||(q.accept||[])[0]||q.target}`)}
  if(q.options&&(new Set(q.options).size!==q.options.length||!q.options.includes(q.correct)||q.options.length<2)){bad++;P(`${isl}.${sub}: Optionen ${q.options}`)}
  if(q.kind==='num'&&!(Number.isInteger(q.ans)&&q.ans>=0)){bad++;P(`${isl}.${sub}: ans ${q.ans}`)}
  if(q.kind==='type'&&!(q.accept.length&&q.accept.every(a=>a===norm(a)))){bad++;P(`${isl}.${sub}: accept ${q.accept}`)}}
  A(`${isl}.${sub}: aus der Anzeige nachgerechnet`,bad===0)}

/* Zeit */
each('zeit','umrechnen',q=>{const [l,r]=big(q).split(' = ');return zeit(l)===q.ans*ZS[q.unit]&&r==='? '+q.unit||'umrechnen'});
each('zeit','gemischt',q=>{const l=big(q).replace(' = ?',''),a=q.accept[0],p=[...a.matchAll(/(\d+) (\w+)/g)];
  return zeit(l)===zeit(a)&&p.length===2&&+p[1][1]>0&&+p[1][1]<({min:60,s:60,h:24})[p[1][2]]&&q.accept.includes(a.replace(/ /g,''))||'gemischt'});
each('zeit','rechnen',q=>{const m=big(q).replace(' = ?','').match(/^(.+) ([+−]) (.+)$/),v=m[2]==='+'?zeit(m[1])+zeit(m[3]):zeit(m[1])-zeit(m[3]),a=q.accept[0],p=[...a.matchAll(/(\d+) (\w+)/g)];
  return v===zeit(a)&&p.every((x,i)=>!i||+x[1]<60)&&v>0||'Zeitdauer rechnen'});
each('zeit','dauer',q=>{const m=text(q).match(/Von (\d+:\d\d) Uhr bis (\d+:\d\d) Uhr/),d=minuten(m[2])-minuten(m[1]);return zeit(q.accept[0])===d*60&&q.accept.includes(`${d} min`)&&d>0||'Dauer'});
each('zeit','uhrzeit',q=>{const t=text(q),a=minuten(t.match(/Es ist (\d+:\d\d) Uhr/)[1]),d=zeit(t.match(/(?:in|vor) (.+)\?$/)[1])/60,b=/vor/.test(t)?a-d:a+d;
  return minuten(q.accept[0])===b&&b>=0&&b<24*60&&q.accept.includes(`${String(Math.floor(b/60)).padStart(2,'0')}:${String(b%60).padStart(2,'0')} Uhr`)||'Uhrzeit'});
const plan=q=>{box.innerHTML=q.html;return Object.fromEntries([...box.querySelectorAll('tr')].map(r=>[r.cells[0].textContent,minuten(r.cells[1].textContent)]))};
each('zeit','fahrplan',q=>{const p=plan(q),m=text(q).match(/von „(.+?)“ bis „(.+?)“/);return p[m[2]]-p[m[1]]===q.ans&&q.ans>0||'Fahrplan'});
each('zeit','spaeter',q=>{const p=plan(q),t=text(q),v=+t.match(/(\d+) min später/)[1],h=t.match(/Haltestelle „(.+?)“/)[1];return minuten(q.accept[0])===p[h]+v||'Verspätung'});
each('zeit','vergleich',q=>{const [l,r]=big(q).split(' ● ');return cmp(zeit(l),zeit(r))===q.correct||'Vergleich'});

/* Gewicht */
const links=q=>big(q).replace(/ = \? \w+$/,'').replace(/ \(in \w+\)$/,'');
const ziel=q=>(big(q).match(/= \? (\w+)$/)||big(q).match(/\(in (\w+)\)$/))[1];
for(const s of ['kleiner','groesser','klammer','gemischt'])each('gewicht',s,q=>gew(links(q))===q.ans*GS_[q.unit]&&ziel(q)===q.unit||'umrechnen');
each('gewicht','komma',q=>{const v=q.kind==='num'?q.ans:parseFloat(q.accept[0].replace(',','.'));return Math.round(v*GS_[ziel(q)])===gew(links(q))&&(q.kind==='num'||q.accept.includes(q.accept[0].replace(',','.')))||'Komma'});
each('gewicht','rechnen',q=>{const m=links(q).match(/^(.+) ([+−:·]) (.+)$/),a=gew(m[1]),v=m[2]==='+'?a+gew(m[3]):m[2]==='−'?a-gew(m[3]):m[2]===':'?a/+m[3]:a*+m[3];
  return v===q.ans*GS_[q.unit]&&v>0||'Gewicht rechnen'});
each('gewicht','vergleich',q=>{const [l,r]=big(q).split(' ● ');return cmp(gew(l),gew(r))===q.correct||'Vergleich'});
const GRAMM={Elefant:[2e6,7e6],Lastwagen:[5e6,4e7],Buckelwal:[2e7,4e7],Kind:[2e4,6e4],Fahrrad:[8e3,2e4],Schulranzen:[3e3,8e3],Apfel:[80,300],Brief:[5,50],Schokolade:[80,200],Ameise:[.001,.02],Reiskorn:[.01,.05],Stecknadel:[.05,.3]};
each('gewicht','einheit',q=>{const t=text(q),k=Object.keys(GRAMM).find(k=>t.includes(k)),n=+t.match(/etwa (\d+)/)[1],g=n*GS_[q.correct]/1000;
  return g>=GRAMM[k][0]&&g<=GRAMM[k][1]&&q.options.filter(u=>{const x=n*GS_[u]/1000;return x>=GRAMM[k][0]&&x<=GRAMM[k][1]}).length===1||'Einheit'});
each('gewicht','ordnen',q=>{const w=q.target.split(/ (?=\d)/).map(gew);return w.every((x,i)=>!i||x>w[i-1])&&q.tiles.length===4&&q.tiles.slice().sort().join()===q.target.split(/ (?=\d)/).sort().join()||'ordnen'});
each('gewicht','sache',q=>{const t=text(q);
  if(/Mehl/.test(t))return +t.match(/(\d+) Packungen/)[1]*500===q.ans*1000||'Mehl';
  if(/Paket/.test(t)){const m=t.match(/wiegt (\d+ kg \d+ g)\. Die Verpackung allein wiegt (\d+ g)/);return gew(m[1])-gew(m[2])===q.ans*1000||'Paket'}
  const m=t.match(/höchstens (\d+) kg tragen\. (\d+) Kinder .* wiegt (\d+) kg\./);return (+m[2]*+m[3]<=+m[1]?'Ja':'Nein')===q.correct||'Aufzug'});

/* KlaPS */
each('klaps','rechnen',q=>ev(big(q))===q.ans||'Wert');
each('klaps','zuerst',q=>{const s=big(q),ins=(s.match(/[(\[]([^()\[\]]*)[)\]]/g)||[]).pop(),inner=ins?ins.slice(1,-1):s,punkt=/[·:]/.test(inner);
  const gut=o=>inner.includes(o)&&(!punkt||/[·:]/.test(o));return gut(q.correct)&&q.options.filter(gut).length===1||'erste Rechnung'});
each('klaps','fehler',q=>{const [t,...r]=big(q).split(' = ');return ev(t)===q.ans&&+r.pop()!==q.ans||'Fehler'});
each('klaps','klammer',q=>{const t=text(q),z=+t.match(/den Wert (\d+)/)[1],base=t.match(/Ohne Klammern: (.+?) ?Welcher/)[1];
  return q.options.filter(o=>ev(o)===z).length===1&&ev(q.correct)===z&&q.options.every(o=>o.replace(/[()]/g,'')===base)||'Klammern'});
const zuletzt=s=>{let d=0,pm=-1,pd=-1;[...s].forEach((c,i)=>{if('(['.includes(c))d++;else if(')]'.includes(c))d--;else if(!d&&'+−'.includes(c))pm=i;else if(!d&&'·:'.includes(c))pd=i});return s[pm>=0?pm:pd]};
each('klaps','art',q=>({'+':'eine Summe','−':'eine Differenz','·':'ein Produkt',':':'ein Quotient'})[zuletzt(big(q))]===q.correct||'letzte Rechnung');

/* Terme aufstellen: Texte selbst übersetzen */
const TEXTE=[[/^Addiere (\d+) zum Produkt aus (\d+) und (\d+)\.$/,(a,b,c)=>b*c+a],[/^Multipliziere die Summe aus (\d+) und (\d+) mit (\d+)\.$/,(a,b,c)=>(a+b)*c],
 [/^Subtrahiere (\d+) von der Differenz aus (\d+) und (\d+)\.$/,(a,b,c)=>b-c-a],[/^Dividiere das Produkt aus (\d+) und (\d+) durch (\d+)\.$/,(a,b,c)=>a*b/c],
 [/^Addiere (\d+) zum Quotienten aus (\d+) und (\d+)\.$/,(a,b,c)=>b/c+a],[/^Subtrahiere das Produkt aus (\d+) und (\d+) von (\d+)\.$/,(a,b,c)=>c-a*b],[/^Multipliziere (\d+) mit der Differenz aus (\d+) und (\d+)\.$/,(a,b,c)=>a*(b-c)]];
const GESCH=[[/Ben hat (\d+) €\. Er kauft (\d+) Bücher zu je (\d+) €/,(x,n,p)=>x-n*p],[/(\d+) Reihen mit je (\d+) Plätzen\. (\d+) Plätze/,(r,s,p)=>r*s-p],
 [/mit (\d+) Kindern .* zahlt (\d+) € Eintritt, jede der 2 Begleitpersonen zahlt (\d+) €/,(n,p,e)=>n*p+2*e],[/kauft (\d+) Päckchen mit je (\d+) Stickern\. (\d+) Sticker/,(a,b,c)=>a*b-c],
 [/(\d+) Kürbisse in Kisten zu je (\d+) Stück .* schon (\d+) volle/,(x,k,z)=>x/k+z],[/(\d+) Kinder (\d+) Pizzen zu je (\d+) €/,(k,n,p)=>n*p/k],[/hat (\d+) Bretter\. Auf jedem stehen (\d+) Bücher\. Ben stellt noch (\d+)/,(r,b,n)=>r*b+n]];
const sinn=(L,t)=>{for(const [re,f] of L){const m=t.match(re);if(m)return f(+m[1],+m[2],+m[3])}return NaN};
each('terme','worte',q=>{const v=sinn(TEXTE,text(q));return ev(q.correct)===v&&q.options.filter(o=>ev(o)===v).length===1||'Text → Term'});
each('terme','berechnen',q=>sinn(TEXTE,text(q))===q.ans||'Text → Wert');
each('terme','sache',q=>{const v=sinn(GESCH,text(q));return Number.isInteger(v)&&v>=0&&ev(q.correct)===v&&q.options.filter(o=>ev(o)===v).length===1||'Sachaufgabe → Term'});
each('terme','loesen',q=>sinn(GESCH,text(q))===q.ans||'Sachaufgabe → Wert');

/* Rechengesetze */
each('gesetze','welches',q=>{const [l,r]=big(q).split(' = '),k=/\(/.test(l)&&/\(/.test(r)?'Assoziativgesetz':/\(/.test(l+r)?'Distributivgesetz':'Kommutativgesetz';
  return ev(l)===ev(r)&&l!==r&&k===q.correct&&(k!=='Assoziativgesetz'||l.replace(/[()]/g,'')===r.replace(/[()]/g,''))&&(k!=='Kommutativgesetz'||l.split(/ [+·] /).sort().join()===r.split(/ [+·] /).sort().join())||'Gesetz'});
each('gesetze','geschickt',q=>ev(big(q))===q.ans||'Wert');
each('gesetze','umformen',q=>{const v=ev(big(q));return ev(q.correct)===v&&q.options.filter(o=>ev(o)===v).length===1||'gleichwertig'});
each('gesetze','stimmt',q=>{const b=big(q);if(b){const [l,r]=b.split(' = ');return (ev(l)===ev(r)?'Stimmt':'Stimmt nicht')===q.correct||'Gleichung'}
  const t=text(q),falsch=/Subtraktion|Division|nur mit Minus|nur mit Geteilt|nur der erste/.test(t);return (falsch?'Stimmt nicht':'Stimmt')===q.correct||'Satz'});
each('gesetze','fehler',q=>{const [t,...r]=big(q).split(' = ');return ev(t)===q.ans&&+r.pop()!==q.ans||'Fehler'});

/* Potenzen */
each('potenz','teile',q=>{box.innerHTML=q.html;const b=box.querySelector('.big b').textContent,k=/^\d+$/.test(b)?'Grundzahl':/^[⁰¹²³⁴⁵⁶⁷⁸⁹]+$/.test(b)?'Hochzahl':'Potenz';return k===q.correct||'Fachwort'});
each('potenz','produkt',q=>{const f=q.correct.split(' · ');return ev(big(q))===f.reduce((a,x)=>a*x,1)&&new Set(f).size===1&&q.options.filter(o=>!/\+/.test(o)&&ev(o)===ev(big(q))).length===1||'Produkt'});
each('potenz','kurz',q=>ev(big(q))===ev(q.correct)&&q.options.filter(o=>ev(o)===ev(big(q))).length===1||'Potenz');
each('potenz','berechnen',q=>ev(big(q).replace(' = ?',''))===q.ans||'Wert');
const ZW={hundert:2,tausend:3,zehntausend:4,hunderttausend:5,'eine Million':6,'eine Milliarde':9,'eine Billion':12};
each('potenz','zehner',q=>{const t=text(q),b=big(q);if(/Schreibe .* als Zehnerpotenz/.test(t))return ZW[t.match(/Schreibe (.+) als/)[1]]===q.ans||'Wort';
  if(/= \?$/.test(b))return ev(b.replace(' = ?',''))===q.ans||'10 hoch';const n=b.split(' = ')[0];return /^10+$/.test(n)&&n.length-1===q.ans||'Hochzahl'});
each('potenz','fehlt',q=>{const [l,r]=big(q).split(' = ');return (l.startsWith('?')?ev(q.ans+l.slice(1)):(+l.replace('?',''))**q.ans)===+r||'fehlt'});
each('potenz','rechnen',q=>ev(big(q))===q.ans||'Wert');
each('potenz','vergleich',q=>{const [l,r]=big(q).split(' ● ');return cmp(ev(l),ev(r))===q.correct||'Vergleich'});
each('potenz','quadrat',q=>{const nicht=q.options.filter(o=>!Number.isInteger(Math.sqrt(+o)));return nicht.length===1&&nicht[0]===q.correct||'Quadratzahl'});

/* Runden, Eingaben, Check, Spiele */
const runs={};for(const t of [...TOPICS.map(t=>t.id),'mix','check'])runs[t]=perfect(t).stars===3;
A('Jede Insel, Rundfahrt und Check fehlerfrei spielbar (3 Sterne)',Object.values(runs).every(Boolean));
start('check');A('Check hat 12 Aufgaben aus allen 6 Themen, je zwei Arten',G.total===12&&TOPICS.every(t=>new Set(G.queue.filter(q=>q.isl===t.id).map(q=>q.sub)).size===2));
let d=0;for(const t of TOPICS.map(t=>t.id))for(let i=0;i<20;i++){start(t);if(G.total!==ROUND)d++}A('Runden haben immer 10 Aufgaben',d===0);
const tippe=(q,s)=>{start(q.isl);G.queue=[q];G.total=1;show();answer(null,s);return G.first===1};
{let q;do q=gen('zeit','gemischt');while(!/min = \?/.test(big(q)));const a=q.accept[0];
 A('Zeit: „8h44min“ ohne Leerzeichen und „8 h 44 min“ sind richtig',tippe(q,a.replace(/ /g,''))&&tippe(q,a));
 q=gen('zeit','dauer');const m=q.accept.find(x=>/^\d+ min$/.test(x));A('Dauer: auch nur in Minuten richtig',!!m&&tippe(q,m));
 q=gen('zeit','uhrzeit');const u=q.accept[0];A('Uhrzeit: 14:35, 14.35 und „14:35 Uhr“ sind richtig',tippe(q,u)&&tippe(q,u.replace(':','.'))&&tippe(q,u+' Uhr'));
 do q=gen('gewicht','komma');while(q.kind!=='type');const k=q.accept[0];A('Komma: 2,5 und 2.5 und „2,5 kg“ sind richtig',tippe(q,k)&&tippe(q,k.replace(',','.'))&&tippe(q,k+' '+big(q).split(' ').pop()));
 q=gen('zeit','uhrzeit');A('Uhrzeit: falsche Zeit ist falsch',!tippe(q,'25:61'))}
A('Termrechner: Beispiele',rechne('[(12 + 8) · 3 − 15] : 5').v===9&&rechne('(3 + 4)²').sol==='(3 + 4)² = 7² = 49'&&rechne('2 + 3 · 4²').v===50&&rechne('60 − 20 − 10').v===30&&rechne('48 : 6 : 2').v===4);
A('Blitzrunde: nur Auswahlfragen mit richtiger Antwort dabei',Array.from({length:200},quickQ).every(q=>q.kind==='mc'&&q.options.includes(q.correct)&&new Set(q.options).size===q.options.length));
home();$('#gb').click();A('Blitz läuft',!!B);blitzEnd();
for(let i=0;i<30;i++){home();$('#gm').click();const wert2=s=>{const g=gew(s),z=zeit(s);return !isNaN(g)?'g'+g:!isNaN(z)?'z'+z:'n'+ev(s.replace(/ /g,''))};
  if(!(M.cards.length===12&&new Set(M.cards.map(c=>c.t)).size===12&&M.cards.every(c=>wert2(c.e.a)===wert2(c.e.b)))){P('Memory: '+M.cards.map(c=>c.t).join(' | '));break}}
A('Memory: zwölf verschiedene Karten, jedes Paar gleich viel',!probs.some(p=>p.includes('Memory')));
home();$('#gv').click();A('Größer oder kleiner? läuft',X&&X.game==='vergleich');sortA(-1);home();
done();

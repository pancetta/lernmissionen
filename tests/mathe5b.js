// Rechen-Inseln (Mathe 5, 2. Arbeit): jede Aufgabe aus dem angezeigten Text unabhängig nachrechnen; Runden, Eingaben, Check, Spiele
const N=200,SUPZ='⁰¹²³⁴⁵⁶⁷⁸⁹';
const big=q=>{box.innerHTML=q.html;const b=box.querySelector('.big');return b?b.textContent.replace(/ /g,'').trim():''};
const text=q=>{box.innerHTML=q.html;return box.textContent.replace(/ /g,'').replace(/\s+/g,' ').trim()};
// eigener Auswerter: − · : [ ] und Hochzahlen in JavaScript übersetzen
const ev=s=>Function('return '+s.replace(/−/g,'-').replace(/·/g,'*').replace(/:/g,'/').replace(/\[/g,'(').replace(/\]/g,')').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/g,m=>'**'+m.split('').map(c=>SUPZ.indexOf(c)).join('')))();
const ZS={d:86400,h:3600,min:60,s:1},GS_={mg:1,g:1e3,kg:1e6,t:1e9};
const WORTZEIT={'eine Viertelstunde':900,'eine halbe Stunde':1800,'eine Dreiviertelstunde':2700,'anderthalb Stunden':5400,'eine halbe Minute':30,'eine Woche':604800,'eineinviertel Stunden':4500,'dreieinhalb Minuten':210,'zweieinhalb Tage':216000};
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
each('zeit','umrechnen',q=>{const m=big(q).match(/^(.+) \(in (\w+)\)$/);return zeit(m[1])===q.ans*ZS[q.unit]&&m[2]===q.unit||'umrechnen'});
each('zeit','rechnen',q=>{const m=big(q).replace(' = ?','').match(/^(.+) ([+−]) (.+)$/),v=m[2]==='+'?zeit(m[1])+zeit(m[3]):zeit(m[1])-zeit(m[3]),a=q.accept[0],p=[...a.matchAll(/(\d+) (\w+)/g)];
  const max={h:24,min:60,s:60};return v===zeit(a)&&v>0&&p.every((x,i)=>!i||+x[1]<max[x[2]])&&(v<86400)===!/ d/.test(a)&&q.accept.includes(a.replace(/ /g,''))||'Zeitdauer sinnvoll angeben'});
each('zeit','mischen',q=>{const m=big(q).match(/^(.+) ([+−]) (.+) = \? (\w+)$/),v=m[2]==='+'?zeit(m[1])+zeit(m[3]):zeit(m[1])-zeit(m[3]);return v===q.ans*ZS[m[4]]&&q.unit===m[4]&&v>0||'gemischte Einheiten'});
each('zeit','uhrzeit',q=>{const t=text(q),a=minuten(t.match(/Es ist (\d+:\d\d) Uhr/)[1]),b=a+zeit(t.match(/wenn (.+) vergangen sind/)[1])/60;
  return minuten(q.accept[0])===b&&b<24*60&&q.accept.includes(`${String(Math.floor(b/60)).padStart(2,'0')}:${String(b%60).padStart(2,'0')} Uhr`)||'Uhrzeit'});
const plan=q=>{box.innerHTML=q.html;return Object.fromEntries([...box.querySelectorAll('tr')].map(r=>[r.cells[0].textContent,minuten(r.cells[1].textContent)]))};
each('zeit','fahrplan',q=>{const p=plan(q),m=text(q).match(/von „(.+?)“ bis „(.+?)“/);return p[m[2]]-p[m[1]]===q.ans&&q.ans>0||'Fahrplan'});
each('zeit','spaeter',q=>{const p=plan(q),t=text(q),v=+t.match(/(\d+) min später/)[1],h=t.match(/Haltestelle „(.+?)“/)[1];return minuten(q.accept[0])===p[h]+v||'Verspätung'});
each('zeit','zeitplan',q=>{const m=text(q).match(/um (\d+:\d\d) Uhr\. Er hat (\d+) Einheiten zu je (\d+) min\. Zwischen zwei Einheiten gibt es jeweils (\d+) min Pause/);
  return minuten(q.accept[0])===minuten(m[1])+ +m[2]*+m[3]+(+m[2]-1)*+m[4]||'Zeitplan'});
each('zeit','woche',q=>{box.innerHTML=q.html;const t=[...box.querySelectorAll('p')].map(p=>{const s=p.textContent,n=s.split(' ')[0];
   let m=s.match(/jeden Tag außer sonntags (\d+) min/);if(m)return [n,6*m[1]];m=s.match(/jeden Tag (\d+) min/);if(m)return [n,7*m[1]];m=s.match(/(\d+)-mal pro Woche jeweils (.+)\.$/);return [n,+m[1]*zeit(m[2])/60]});
  const mx=Math.max(...t.map(x=>x[1]));return t.filter(x=>x[1]===mx).length===1&&t.find(x=>x[1]===mx)[0]===q.correct||'Woche'});
const MONATE=['Januar','Februar','März','April','Mai','Juni','Juli','August','September','Oktober','November','Dezember'];
const datum=s=>{const m=s.match(/(\d+)\. (\S+)/);return Date.UTC(2025,MONATE.indexOf(m[2]),+m[1])}; // 2025: kein Schaltjahr
each('zeit','tage',q=>{const t=text(q),m=t.match(/vom (\d+\. \S+) bis zum (\d+\. \S+?)[ ?.]/),beide=/Der erste und der letzte Tag zählen beide mit/.test(t),
   klar=beide||new RegExp(`Der ${m[1]} zählt nicht mit, der ${m[2]} zählt mit`).test(t),d=(datum(m[2])-datum(m[1]))/864e5+(beide?1:0);
  return klar&&d===q.ans&&d>0||'Tage zählen'});
A('Tage zählen: Beispiele (20.03. bis 21.06.: 93 Tage, ohne den ersten Tag)',(datum('21. Juni')-datum('20. März'))/864e5===93&&tagNr(5,21)-tagNr(2,20)===93&&tagNr(11,31)===365);

/* Gewicht */
const links=q=>big(q).replace(/ = \? \w+$/,'').replace(/ \(in \w+\)$/,'');
const ziel=q=>(big(q).match(/= \? (\w+)$/)||big(q).match(/\(in (\w+)\)$/))[1];
const gsumme=s=>{let v=0,sg=1;for(const x of s.split(/ ([+−]) /))if(x==='+')sg=1;else if(x==='−')sg=-1;else v+=sg*gew(x);return v};
each('gewicht','klammer',q=>gew(links(q))===q.ans*GS_[q.unit]&&ziel(q)===q.unit||'umrechnen');
each('gewicht','einheit',q=>{const [l,r]=big(q).split(' = '),passt=u=>gew(l)===gew(r.replace('●',u));return passt(q.correct)&&q.options.filter(passt).length===1||'fehlende Einheit'});
each('gewicht','rechnen',q=>{const m=links(q).match(/^(.+) ([+−:·]) (.+)$/),a=gew(m[1]),v=m[2]==='+'?a+gew(m[3]):m[2]==='−'?a-gew(m[3]):m[2]===':'?a/+m[3]:a*+m[3];
  return Math.round(parseFloat(q.accept[0].replace(',','.'))*GS_[ziel(q)])===v&&v>0&&q.accept.includes(q.accept[0].replace(',','.'))||'Ergebnis in der größeren Einheit'});
each('gewicht','mischen',q=>(/ : /.test(links(q))?gew(links(q).split(' : ')[0])/+links(q).split(' : ')[1]:gsumme(links(q)))===q.ans*GS_[ziel(q)]&&q.unit===ziel(q)&&q.ans>0||'gemischte Einheiten');
each('gewicht','sache',q=>{const t=text(q);
  if(/Reis/.test(t)){const m=t.match(/etwa (\S+ kg) Reis\. Reis gibt es in Packungen zu (\d+ g)/);return gew(m[1])/gew(m[2])===q.ans||'Reis'}
  const m=t.match(/jeden Morgen (\d+ g) Haferflocken pro Person\. Es sind (\d+) Personen\. Haferflocken gibt es in Säcken zu (\d+ kg)/);return +m[2]*gew(m[1])/gew(m[3])===q.ans||'Haferflocken'});

/* KlaPS */
each('klaps','rechnen',q=>ev(big(q))===q.ans||'Wert');
each('klaps','vergleichen',q=>{const v=q.options.map(ev),gr=/größten/.test(text(q)),x=gr?Math.max(...v):Math.min(...v);
  return new Set(v).size===v.length&&ev(q.correct)===x&&new Set(q.options.map(o=>o.replace(/[()]/g,''))).size===1||'vergleichen'});

/* Terme aufstellen: Geschichten selbst übersetzen */
const GESCH=[[/Ben hat (\d+) €\. Er kauft (\d+) Bücher zu je (\d+) €/,(x,n,p)=>x-n*p],[/(\d+) Reihen mit je (\d+) Plätzen\. (\d+) Plätze/,(r,s,p)=>r*s-p],
 [/mit (\d+) Kindern .* zahlt (\d+) € Eintritt, jede der 2 Begleitpersonen zahlt (\d+) €/,(n,p,e)=>n*p+2*e],[/kauft (\d+) Päckchen mit je (\d+) Stickern\. (\d+) Sticker/,(a,b,c)=>a*b-c],
 [/(\d+) Kürbisse in Kisten zu je (\d+) Stück .* schon (\d+) volle/,(x,k,z)=>x/k+z],[/(\d+) Kinder (\d+) Pizzen zu je (\d+) €/,(k,n,p)=>n*p/k],[/hat (\d+) Bretter\. Auf jedem stehen (\d+) Bücher\. Ben stellt noch (\d+)/,(r,b,n)=>r*b+n],
 [/5a sind (\d+) Kinder, in der 5b (\d+) und in der 5c (\d+)\. Jedes Kind backt (\d+) Muffins, die Lehrkräfte backen zusammen noch (\d+)/,(a,b,c,k,l)=>(a+b+c)*k+l]];
const sinn=(L,t)=>{for(const [re,f] of L){const m=t.match(re);if(m)return f(...m.slice(1).map(Number))}return NaN};
each('terme','sache',q=>{const v=sinn(GESCH,text(q));return Number.isInteger(v)&&v>=0&&ev(q.correct)===v&&q.options.filter(o=>ev(o)===v).length===1||'Sachaufgabe → Term'});
each('terme','loesen',q=>sinn(GESCH,text(q))===q.ans||'Sachaufgabe → Wert');
each('terme','angebot',q=>{const m=text(q).match(/einmalig (\d+) € Anmeldung, dann (\d+) € pro Monat\..*keine Anmeldung, (\d+) € pro Monat\..*für (\d+) Monate/),A_=+m[1]+m[4]*m[2],B_=m[4]*m[3];
  return A_!==B_&&(A_<B_?'Angebot A':'Angebot B')===q.correct||'Angebote'});
each('terme','klettern',q=>{const t=text(q),m=t.match(/an einer (\d+) (m|cm) hohen Mauer hoch\. Tagsüber schafft er (\d+) cm, nachts rutscht er (\d+) cm/),h=+m[1]*(m[2]==='m'?100:1);
  let pos=0,tag=0;while(true){tag++;pos+= +m[3];if(pos>=h)break;pos-= +m[4]}return tag===q.ans||'Klettern'});
each('terme','raten',q=>{const m=text(q).match(/Barzahlung (\d+) €\. .* (\d+) Monatsraten zu je (\d+) €/);return m[2]*m[3]-m[1]===q.ans&&q.ans>0||'Raten'});

/* Rechengesetze */
const BESCHR=[[/^Addiere die Summe der Zahlen (\d+) und (\d+) zur Zahl (\d+)\.$/,(a,b,c)=>a+b+c],[/^Multipliziere das Produkt aus (\d+) und (\d+) mit (\d+)\.$/,(a,b,c)=>a*b*c],
 [/^Multipliziere (\d+) mit dem Produkt aus (\d+) und (\d+)\.$/,(a,b,c)=>a*b*c],[/^Addiere (\d+) zur Summe von (\d+) und (\d+)\.$/,(a,b,c)=>a+b+c],[/Pfandflaschen: (\d+), (\d+), (\d+) und (\d+) Flaschen/,(a,b,c,d)=>a+b+c+d],[/(\d+) Lichterketten mit je (\d+) Lampen und (\d+) Lichterketten mit je (\d+) Lampen/,(a,b,c,d)=>a*b+c*d]];
each('gesetze','geschickt',q=>ev(big(q))===q.ans||'Wert');
each('gesetze','umformen',q=>{const v=ev(big(q));return ev(q.correct)===v&&q.options.filter(o=>ev(o)===v).length===1||'gleichwertig'});
each('gesetze','beschrieben',q=>sinn(BESCHR,text(q))===q.ans||'Text → Wert');
each('gesetze','luecke',q=>{const [l,r]=big(q).split(' = '),f=x=>ev(l.replace('●',x))===ev(r.replace('●',x));return f(q.ans)&&!f(q.ans+1)&&!f(q.ans-1)||'Lücke'});
each('gesetze','fehler',q=>{const [t,...r]=big(q).split(' = ');return ev(t)===q.ans&&+r.pop()!==q.ans||'Fehler'});

/* Potenzen */
each('potenz','produkt',q=>{const f=q.correct.split(' · ');return ev(big(q))===f.reduce((a,x)=>a*x,1)&&new Set(f).size===1&&q.options.filter(o=>!/\+/.test(o)&&ev(o)===ev(big(q))).length===1||'Produkt'});
each('potenz','kurz',q=>ev(big(q))===ev(q.correct)&&q.options.filter(o=>ev(o)===ev(big(q))).length===1&&q.correct.split(' · ').every(p=>/^\d+[⁰¹²³⁴⁵⁶⁷⁸⁹]+$/.test(p))||'Potenz');
each('potenz','berechnen',q=>ev(big(q).replace(' = ?',''))===q.ans||'Wert');
each('potenz','rechnen',q=>ev(big(q))===q.ans||'Wert');
each('potenz','vergleich',q=>{const [l,r]=big(q).split(' ● ');return cmp(ev(l),ev(r))===q.correct||'Vergleich'});
each('potenz','verdoppeln',q=>{const t=text(q),m=t.match(/nach (\d+) Teilungen/);if(m)return 2**+m[1]===q.ans||'Zellen';return 2**q.ans===+t.match(/sind es (\d+) Zellen/)[1]||'Teilungen'});

/* Runden, Eingaben, Check, Spiele */
const runs={};for(const t of [...TOPICS.map(t=>t.id),'mix','check'])runs[t]=perfect(t).stars===3;
A('Jede Insel, Rundfahrt und Check fehlerfrei spielbar (3 Sterne)',Object.values(runs).every(Boolean));
start('check');A('Check hat 12 Aufgaben aus allen 6 Themen, je zwei Arten',G.total===12&&TOPICS.every(t=>new Set(G.queue.filter(q=>q.isl===t.id).map(q=>q.sub)).size===2));
let d=0;for(const t of TOPICS.map(t=>t.id))for(let i=0;i<20;i++){start(t);if(G.total!==ROUND)d++}A('Runden haben immer 10 Aufgaben',d===0);
const tippe=(q,s)=>{start(q.isl);G.queue=[q];G.total=1;show();answer(null,s);return G.first===1};
{let q=gen('zeit','rechnen');const a=q.accept[0];
 A('Zeit: „1h25min“ ohne Leerzeichen und „1 h 25 min“ sind richtig',tippe(q,a.replace(/ /g,''))&&tippe(q,a));
 do q=gen('gewicht','rechnen');while(!q.accept[0].includes(','));const g=q.accept[0];A('Gewicht: 6,2 und 6,20 und 6.2 sind richtig',tippe(q,g)&&tippe(q,g+'0')&&tippe(q,g.replace(',','.')));
 q=gen('zeit','uhrzeit');const u=q.accept[0];A('Uhrzeit: 14:35, 14.35 und „14:35 Uhr“ sind richtig',tippe(q,u)&&tippe(q,u.replace(':','.'))&&tippe(q,u+' Uhr'));
 do q=gen('gewicht','rechnen');while(!q.accept[0].includes(','));const k=q.accept[0];A('Komma: 2,5 und 2.5 und „2,5 kg“ sind richtig',tippe(q,k)&&tippe(q,k.replace(',','.'))&&tippe(q,k+' '+big(q).split(' ').pop()));
 q=gen('zeit','uhrzeit');A('Uhrzeit: falsche Zeit ist falsch',!tippe(q,'25:61'))}
A('Termrechner: Beispiele',rechne('[(12 + 8) · 3 − 15] : 5').v===9&&rechne('(3 + 4)²').sol==='(3 + 4)² = 7² = 49'&&rechne('2 + 3 · 4²').v===50&&rechne('60 − 20 − 10').v===30&&rechne('48 : 6 : 2').v===4);
A('Blitzrunde: nur Auswahlfragen mit richtiger Antwort dabei',Array.from({length:200},quickQ).every(q=>q.kind==='mc'&&q.options.includes(q.correct)&&new Set(q.options).size===q.options.length));
home();$('#gb').click();A('Blitz läuft',!!B);blitzEnd();
for(let i=0;i<30;i++){home();$('#gm').click();const wert2=s=>{const g=gew(s),z=zeit(s);return !isNaN(g)?'g'+g:!isNaN(z)?'z'+z:'n'+ev(s.replace(/ /g,''))};
  if(!(M.cards.length===12&&new Set(M.cards.map(c=>c.t)).size===12&&M.cards.every(c=>wert2(c.e.a)===wert2(c.e.b)))){P('Memory: '+M.cards.map(c=>c.t).join(' | '));break}}
A('Memory: zwölf verschiedene Karten, jedes Paar gleich viel',!probs.some(p=>p.includes('Memory')));
home();$('#gv').click();A('Größer oder kleiner? läuft',X&&X.game==='vergleich');sortA(-1);home();
A('Potenzen bleiben im Kopfrechen-Bereich (höchstens 1000)',Array.from({length:2000},pot).every(([b,n])=>b**n<=1000));
A('Gewicht geteilt: Ergebnis mit höchstens einer Nachkommastelle',Array.from({length:3000},()=>gen('gewicht','rechnen')).filter(q=>/ : /.test(q.html)).every(q=>/^\d+(,\d)?$/.test(q.accept[0].replace(/ ?kg$/,''))));
/* Tipps: jede Aufgabenart hat einen, er verrät nie die Lösung; neue Art: geschenkt, sonst 1 Joker je Runde */
{const alle=Object.entries(SUB).flatMap(([i,o])=>Object.keys(o).map(k=>i+'.'+k));
 A('Tipps: jede Aufgabenart hat einen, kein Tipp ohne Aufgabenart',alle.every(k=>TIPS[k])&&Object.keys(TIPS).every(k=>alle.includes(k)));
 // REGEL: Regel- und Beispielzahlen der Tipps (zufällig gleiche Lösung ist kein Verraten)
 const REGEL=[1,2,4,6,8,13,24,25,60,99,100,102,125,1000],zahl=t=>t.replace(/\*\*/g,'').replace(/(\d) (\d{3})/g,'$1$2');let leck=0;
 for(const k of alle){const [i,s]=k.split('.'),t=zahl(TIPS[k]);for(let n=0;n<300;n++){const q=gen(i,s);
   const w=q.kind==='num'?(REGEL.includes(q.ans)?null:String(q.ans)):q.kind==='type'?q.accept[0]:q.kind==='mc'&&q.correct.length>2?q.correct:null;
   if(w&&new RegExp(`(^|[^\\d,])${w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}([^\\d,]|$)`).test(t)){leck++;P(`Tipp ${k} enthält die Lösung ${w}`);break}}}
 A('Tipps verraten nie die Lösung',leck===0);
 let q;save.seen={};start('potenz');q=gen('potenz','berechnen');G.queue=[q];G.total=1;show();
 A('Neue Aufgabenart: Tipp gleich da und geschenkt, kein Knopf',!!$('#tipt')&&/geschenkt/.test($('#tipt').textContent)&&!$('#tipb'));
 {const xp0=save.xp;answer(null,String(q.ans));
  A('Geschenkter Tipp: volle Punkte, zählt für die Sterne, Art gilt als gesehen',G.first===1&&save.xp-xp0===10&&!/halbe/.test($('#fb').textContent)&&save.seen['potenz.berechnen']===1)}
 start('check');A('Ich-kann-Check: auch bei neuer Aufgabenart kein Tipp',!$('#tipt')&&!$('#tipb'));solve(G.queue[0]);
 A('Ich-kann-Check markiert nichts als gesehen',Object.keys(save.seen).length===1);
 start('potenz');q=gen('potenz','berechnen');G.queue=[q];G.total=1;show();
 A('Joker-Knopf sichtbar, Regel steht daneben',/1 Joker/.test($('#tipb').textContent)&&/1 Joker.*Punkte und Sterne bekommst du trotzdem ganz/.test($('#tipbox').textContent)&&!$('#tipt'));
 const xp0=save.xp;$('#tipb').click();
 A('Joker einsetzen: Tipp erscheint, Knopf verschwindet',!!$('#tipt')&&!$('#tipb')&&q.hinted===true&&G.hints===1);
 answer(null,String(q.ans));
 A('Richtig mit Joker: volle Punkte, zählt für die Sterne',G.first===1&&save.xp-xp0===10);
 {const q3=gen('potenz','berechnen');G.queue.push(q3);G.total=2;$('#nx').click();
  A('Joker verbraucht: zweite Aufgabe ohne Tipp-Knopf, mit Hinweis',!$('#tipb')&&!$('#tipt')&&/Joker schon verbraucht/.test($('#tipbox').textContent));
  answer(null,String(q3.ans))}
 $('#nx').click();A('Ende der Runde: „Joker genutzt“',/Joker genutzt/.test($('.end').textContent));
 start('potenz');q=gen('potenz','berechnen');G.queue=[q];G.total=1;show();A('Neue Runde: wieder 1 Joker',!!$('#tipb'));
 save.weak={};start('potenz');q=gen('potenz','berechnen');G.queue=[q];G.total=1;show();$('#tipb').click();answer(null,String(q.ans+1));
 const red=G.queue[1];$('#nx').click();
 A('Falsch beantwortet: Übungsaufgabe zeigt den Tipp gleich, ohne Knopf',red&&red.redo&&!!$('#tipt')&&!$('#tipb'));
 start('check');A('Ich-kann-Check: kein Tipp',!$('#tipb')&&!$('#tipt'));
 start('zeit');const q2=G.queue[0];solve(q2);A('Nach dem Antworten kein Tipp-Knopf mehr',!$('#tipb'));
 home()}
done();

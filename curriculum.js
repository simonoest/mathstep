const curriculum={numbers:['Mengen erkennen','Zahlen vergleichen','Zahlen ordnen','Zahlenstrahl','Zahlen zerlegen','Stellenwertsystem'],addition:['Addition bis 5','Addition bis 10','Ergänzen auf 10','Addition bis 20 ohne Übergang','Über den Zehner','Addition bis 100 ohne Übergang','Mit Zehnerübergang','Schriftliche Addition'],subtraction:['Subtraktion bis 5','Subtraktion bis 10','Fehlende Zahl','Subtraktion bis 20 ohne Übergang','Über den Zehner','Subtraktion bis 100 ohne Übergang','Mit Zehnerübergang','Schriftliche Subtraktion'],multiplication:['Wiederholte Addition','Nuller- und Einserreihe','Zweierreihe','Fünfer- und Zehnerreihe','Dreierreihe','Viererreihe','Sechserreihe','Siebener- und Achterreihe','Neunerreihe','Gemischtes Einmaleins']};
const rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
const pick=a=>a[rnd(0,a.length-1)];
function task(m,l){let a,b,q,r,h,t; if(m==='numbers'){a=rnd(1,5);switch(l){case 1:return {q:'● '.repeat(a),r:String(a),t:'Zähle die Punkte.',h:'Zähle jeden Punkt genau einmal.'};case 2:a=rnd(0,9);b=rnd(a+1,10);return {q:[a,b].sort(()=>Math.random()-.5).join(' oder '),r:String(b),t:'Welche Zahl ist grösser?',h:'Die weiter rechts auf dem Zahlenstrahl liegende Zahl ist grösser.'};case 3:{let s=[...new Set(Array.from({length:20},()=>rnd(0,20)))].slice(0,3);if(s.length<3)s=[2,8,5];return {q:s.join(' · '),r:s.sort((x,y)=>x-y).join(' '),t:'Ordne aufsteigend. Trenne die Zahlen mit Leerzeichen.',h:'Beginne mit der kleinsten Zahl.'};}case 4:a=rnd(0,98);return {q:`${a} — ? — ${a+2}`,r:String(a+1),t:'Welche Zahl fehlt?',h:'Zähle einen Schritt weiter.'};case 5:a=rnd(2,10);b=rnd(1,a-1);return {q:`${a} = ${b} + ?`,r:String(a-b),t:'Zerlege die Zahl in zwei Teile.',h:`Zähle von ${b} bis ${a}.`};case 6:a=rnd(100,999);return {q:String(a),r:String(Math.floor(a/10)%10),t:'Welche Ziffer steht an der Zehnerstelle?',h:'Die Zehnerstelle ist die zweite Ziffer von rechts.'};}}
if(m==='multiplication'){a=l===1?rnd(1,5):pick([[0,1],[2],[5,10],[3],[4],[6],[7,8],[9],[0,1,2,3,4,5,6,7,8,9,10]][l-2]);b=rnd(1,l===1?5:10);return {q:`${a} × ${b} = ?`,r:String(a*b),t:'Multiplikation bedeutet gleich grosse Gruppen.',h:a===0?'Null Gruppen ergeben null.':Array(a).fill(b).join(' + ')};}
let add=m==='addition';if(l<=2){let max=l===1?5:10;a=rnd(1,add?max-1:max);b=rnd(1,add?max-a:a);}else if(l===3){a=rnd(1,9);return add?{q:`${a} + ? = 10`,r:String(10-a),t:'Ergänze auf 10.',h:`Zähle von ${a} bis 10.`}:{q:`10 − ? = ${a}`,r:String(10-a),t:'Bestimme die fehlende Zahl.',h:`Rechne 10 − ${a}.`};}else if(l===8){a=rnd(100,add?500:999);b=rnd(100,add?999-a:a);}else{let max=l<=5?20:100;let carry=l===5||l===7;do{a=rnd(10,max-1);b=rnd(1,add?max-a:a);if(l<=5&&carry&&add){a=rnd(2,9);b=rnd(10-a,9);}}while((add?(a%10+b%10>=10):(a%10<b%10))!==carry);}
r=add?a+b:a-b;q=`${a} ${add?'+':'−'} ${b} = ?`;t=l===8?'Rechne stellenweise von rechts nach links.':add?'Addiere die zweite Zahl.':'Ziehe die zweite Zahl ab.';h=add?`${a} + ${Math.floor(b/10)*10} + ${b%10}`:`${a} − ${Math.floor(b/10)*10} − ${b%10}`;if(add&&(l===5||l===7)){let d=10-a%10;h=`${a} + ${d} = ${a+d}; Rest: ${b-d}. Addiere den Rest.`;}if(!add&&(l===5||l===7)){let d=a%10;h=`${a} − ${d} = ${a-d}; Rest: ${b-d}. Ziehe den Rest ab.`;}return {q,r:String(r),t,h};}

// Additional modules for phase 1. Existing module keys remain stable.
curriculum.numbers.pop();
curriculum.place = ['Einer und Zehner','Hunderter','Tausender','Zahlen zerlegen','Zahlen zusammensetzen','Null als Platzhalter'];
curriculum.division = ['Gleichmässig verteilen','Zweierreihe','Fünfer- und Zehnerreihe','Dreier- und Viererreihe','Übrige Reihen','Division mit Rest','Grössere Zahlen'];
curriculum.mixed = ['Plus und Minus','Mal und Geteilt','Punkt vor Strich','Klammern','Gemischte Rechnungen'];
curriculum.mental = ['Verdoppeln','Halbieren','Auf zehn ergänzen','Zehner zerlegen','Runden und ausgleichen','Mal zehn und hundert'];
const originalTask = task;
task = function(m,l) {
    let a=rnd(2,9), b=rnd(2,9), c=rnd(2,9), q,r,t,h;
    const make=(q,r,t,h)=>({q,r:String(r),t,h});
    if(m==='place') {
        let n=rnd(l===1?10:l===2?100:1000,l===1?99:l===2?999:9999);
        if(l===6)n=a*1000+b;
        let digits=String(n).split('').map(Number), values=digits.map((d,i)=>d*10**(digits.length-i-1));
        let names=['Einer','Zehner','Hunderter','Tausender'];
        if(l===4)return make(String(n),values.join(' '),'Zerlege in Stellenwerte, von links nach rechts. Trenne mit Leerzeichen.',values.join(' + ')+' = '+n);
        if(l===5)return make(values.join(' + ')+' = ?',n,'Setze die Stellenwerte zusammen.', 'Addiere die einzelnen Werte.');
        let i=l===6?pick([1,2]):rnd(0,digits.length-1);
        return make(String(n),digits[digits.length-1-i],`Welche Ziffer steht bei den ${names[i]}n?`,values.join(' + ')+'; '+names[i]+': '+digits[digits.length-1-i]);
    }
    if(m==='division') {
        let d=l===1?rnd(2,5):l===2?2:l===3?pick([5,10]):l===4?pick([3,4]):l===5?rnd(6,9):rnd(2,9);
        let k=rnd(1,l===7?30:10), rem=l===6?rnd(1,d-1):0, n=d*k+rem;
        return make(`${n} ÷ ${d} = ?`,l===6?`${k} ${rem}`:k,l===6?'Gib Quotient und Rest mit Leerzeichen ein.':'Verteile gleichmässig.',`${d} × ${k} = ${d*k}${rem?' ; Rest '+rem:''}`);
    }
    if(m==='mixed') {
        if(l===1)return originalTask(pick(['addition','subtraction']),2);
        if(l===2)return pick([()=>originalTask('multiplication',3),()=>task('division',2)])();
        if(l===3)return make(`${a} + ${b} × ${c}`,a+b*c,'Punkt vor Strich.',`Zuerst ${b} × ${c} = ${b*c}, dann ${a} addieren.`);
        if(l===4)return make(`(${a} + ${b}) × ${c}`,(a+b)*c,'Klammern zuerst.',`${a} + ${b} = ${a+b}, dann mal ${c}.`);
        return make(`${a*b} ÷ ${b} + ${c} × 2`,a+c*2,'Punkt vor Strich.',`${a*b} ÷ ${b} = ${a}; ${c} × 2 = ${c*2}; addiere beide.`);
    }
    if(m==='mental') {
        if(l===1)return make(`${a} + ${a}`,2*a,'Verdoppeln.',`Zwei Gruppen mit ${a} Elementen.`);
        if(l===2)return make(`${2*a} ÷ 2`,a,'Halbieren.','Teile in zwei gleich grosse Gruppen.');
        if(l===3)return originalTask('addition',3);
        if(l===4)return originalTask('addition',6);
        if(l===5)return make(`${a*10-1} + ${b}`,a*10-1+b,'Runde auf und gleiche aus.',`${a*10} + ${b} − 1`);
        let f=pick([10,100]);return make(`${a} × ${f}`,a*f,'Verschiebe die Stellenwerte.',`Multipliziere ${a} mit ${f}.`);
    }
    return originalTask(m,l);
};

// Written arithmetic up to 10,000, retaining the existing eight levels.
const previousTask = task;
curriculum.addition[7]='Schriftliche Addition bis 10’000';
curriculum.subtraction[7]='Schriftliche Subtraktion bis 10’000';
task=function(m,l){
 if(l===8 && ['addition','subtraction'].includes(m)){
 const add=m==='addition';const a=rnd(100,add?9900:10000);const b=rnd(100,add?10000-a:a);const op=add?'+':'−';
 return {q:`${a} ${op} ${b} = ?`,r:String(add?a+b:a-b),t:'Rechne von rechts nach links. Trage jede Ergebnisziffer einzeln ein.',h:add?'Addiere Einer, Zehner, Hunderter und Tausender. Übertrage jeweils eine Zehn in die nächste Spalte.':'Subtrahiere von rechts nach links. Falls nötig, entbündle eine Einheit der nächsthöheren Stelle.',written:{a,b,op}};
 }return previousTask(m,l);
};

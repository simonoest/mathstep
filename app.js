const $=id=>document.getElementById(id);const key='mathstep_v030';let data;try{data=JSON.parse(localStorage.getItem(key))||{};}catch{data={};}if(!Object.keys(data).length){try{data=JSON.parse(localStorage.getItem("mathstep_v020"))||{};}catch{}}if(data.numbers?.level>5){data.numbers.level=5;data.numbers.history=[];data.numbers.completed=false;}for(const m of Object.keys(curriculum))data[m]??=fresh();data.memory??={length:2,streak:0};function save(){try{localStorage.setItem(key,JSON.stringify(data));}catch{$('notice').textContent='Speichern nicht möglich.';}}
let module='numbers',current,attempts=0,used=false,done=false;const labels={numbers:'Zahlenverständnis',addition:'Addition',subtraction:'Subtraktion',multiplication:'Einmaleins',place:'Stellenwerte',division:'Division',mixed:'Gemischte Aufgaben',mental:'Kopfrechnen'};
function render(){let p=data[module];$('score').textContent=`${p.correct} von ${p.total}`;$('independent').textContent=`Selbstständig: ${p.independent} von ${p.total}`;$('bar').value=p.total?100*p.independent/p.total:0;$('level').textContent=`Level ${p.level} / ${curriculum[module].length}`;$('topic').textContent=curriculum[module][p.level-1];}
let normalCheck;
data.helpVisible ??= false;
function applyHelp(){ $('hint').hidden = !data.helpVisible; if(data.helpVisible) used=true; $('help').textContent=data.helpVisible?'Rechenhilfe ausblenden':'Rechenhilfe'; }
function displayQuestion(){ $('question').textContent=current.q; $('answer').hidden=!!current.written; const area=$('written'); area.hidden=!current.written; area.replaceChildren(); if(!current.written)return; const {a,b,op}=current.written; const width=String(Math.max(a,b,Number(current.r))).length; const grid=document.createElement('div'); grid.className='written-grid'; grid.style.gridTemplateColumns=`24px repeat(${width}, minmax(0,1fr))`; for(const row of [['',...String(a).padStart(width,' ').split('')],[op,...String(b).padStart(width,' ').split('')]]) for(const digit of row){const cell=document.createElement('span');cell.textContent=digit;grid.append(cell);} grid.append(document.createElement('span')); const inputs=[]; for(let i=0;i<width;i++){const el=document.createElement('input');el.inputMode='numeric';el.maxLength=1;el.setAttribute('aria-label','Stelle '+(width-i)+' von rechts');el.oninput=()=>{el.value=el.value.replace(/[^0-9]/g,'');if(el.value&&i>0)inputs[i-1].focus();};inputs.push(el);grid.append(el);} area.append(grid); $('question').textContent='Schriftlich rechnen'; }
function answerValue(){if(!current.written)return $('answer').value.trim().replace(/\s+/g,' '); const cells=[...$('written').querySelectorAll('input')]; const digits=cells.map(x=>x.value).join(''); if(!cells.at(-1).value || !/^ *\d+$/.test(cells.map(x=>x.value||' ').join('')))return '';return digits;}

function start(){if(normalCheck)$('check').onclick=normalCheck;let p=data[module];current=task(module,p.level);attempts=0;used=false;done=false;displayQuestion();$('theory').textContent=current.t;$('answer').value='';$('answer').disabled=false;$('check').disabled=false;$('feedback').textContent='';$('hint').hidden=true;$('hint').textContent=current.h; visualHelp();applyHelp();if(p.support){$('theory').textContent+=' Nutze bei Bedarf die Rechenhilfe.';}render();}
function finish(correct){if(done)return;done=true;if(typeof countSession==='function')countSession(correct);let p=data[module];const oldLevel=p.level; $('notice').textContent=record(p,correct,correct&&attempts===1&&!used,curriculum[module].length); if(p.level>oldLevel||p.completed) scheduleReview(module,oldLevel); updateOverview();save();$('check').disabled=true;$('answer').disabled=true;$('written').querySelectorAll('input').forEach(x=>x.disabled=true);render();}
function leave(){if(!done&&(attempts>0||used))finish(false);}
function select(m){leave();module=m;$('notice').textContent='';$('memory').hidden=true;$('math').hidden=false;document.querySelectorAll('#modules button').forEach(b=>b.classList.toggle('active',b.dataset.module===m));start();}
for(const m of ["numbers","place","addition","subtraction","multiplication","division","mixed","mental"]){let b=document.createElement('button');b.textContent=labels[m];b.dataset.module=m;b.onclick=()=>select(m);$('modules').append(b);}
$('check').onclick=()=>{if(done)return;let v=answerValue();if(!/^\d+( \d+)*$/.test(v)){ $('feedback').textContent='Bitte gib die verlangte Zahl oder Zahlenfolge ein.';return;}attempts++;let ok=v.split(' ').map(Number).join(' ')===current.r;$('feedback').textContent=ok?'Richtig! Gut gemacht.':'Noch nicht ganz. Versuche es erneut.';$('feedback').className=ok?'good':'bad';if(ok)finish(true);};$('answer').onkeydown=e=>{if(e.key==='Enter')$('check').click();};$('help').onclick=()=>{data.helpVisible=$('hint').hidden;applyHelp();save();};$('next').onclick=()=>{if(!done){finish(false);$('notice').textContent+=` Lösung: ${current.r}.`;}start();};

// Visible intermediate steps and visual aids.
function visualHelp() {
    const hint = $('hint');
    const match = current.q.match(/^(\d+) × (\d+)/);
    if (match && Number(match[1])<=10 && Number(match[2])<=10) {
        const groups=document.createElement('div'); groups.className='groups';
        for(let i=0;i<Number(match[1]);i++) {
            const group=document.createElement('span'); group.textContent='● '.repeat(Number(match[2])); groups.append(group);
        }
        hint.append(groups);
    }
    const sum=current.q.match(/^(\d+) ([+−]) (\d+) =/);
    if(sum && Number(sum[1])+Number(sum[3])<=20) {
        const line=document.createElement('p');line.textContent=Array.from({length:21},(_,i)=>i).join(' · ');hint.append(line);
    }
    const steps=current.h.split(';');
    if(steps.length>1){const button=document.createElement('button');button.textContent='Schritte einzeln anzeigen';let i=0;const output=document.createElement('p');button.onclick=()=>{if(i<steps.length)output.textContent+=(i?' → ':'')+steps[i++];};hint.append(button,output);}
}
normalCheck=$('check').onclick;
const intervals=[2,7,14,30,60,90];
data.reviews??=[];
function scheduleReview(m,l){if(!data.reviews.some(x=>x.m===m&&x.l===l))data.reviews.push({m,l,i:0,due:Date.now()+intervals[0]*86400000});}
function updateOverview(){
 const root=$('overview');root.replaceChildren();let total=0,max=0;
 const count=m=>data[m].completed?curriculum[m].length:data[m].level-1;
 for(const m of Object.keys(curriculum)){total+=count(m);max+=curriculum[m].length;}
 const summary=document.createElement('p');summary.textContent=`${Math.round(total/max*100)} % · ${total} von ${max} Lernstufen`;root.append(summary);
 for(const m of ['numbers','place','addition','subtraction','multiplication','division','mixed','mental']){
 const d=document.createElement('details');d.className='progress-item';const title=document.createElement('summary');title.textContent=`${labels[m]} · ${count(m)}/${curriculum[m].length}`;d.append(title);
 const bar=document.createElement('progress');bar.max=curriculum[m].length;bar.value=count(m);d.append(bar);
 const sub=document.createElement('small');sub.textContent=data[m].completed?'Abgeschlossen':'Aktuell: '+curriculum[m][data[m].level-1];d.append(sub);
 const list=document.createElement('ol');curriculum[m].forEach((name,i)=>{const li=document.createElement('li');li.textContent=(i<count(m)?'✓ ':i===count(m)?'Aktuell: ':'')+name;list.append(li);});d.append(list);root.append(d);}
 $('review-count').textContent=data.reviews.filter(x=>x.due<=Date.now()).length+' fällige Wiederholungen';
}
$('review').onclick=(requested)=>{const item=data.reviews.includes(requested)?requested:data.reviews.find(x=>x.due<=Date.now());if(!item){$('review-count').textContent='Keine Wiederholung fällig.';return;}select(item.m);current=task(item.m,item.l);displayQuestion();$('theory').textContent='Wiederholung: '+current.t;$('hint').textContent=current.h;visualHelp();applyHelp();const check=$('check');const old=check.onclick;const restore=()=>{check.onclick=old;};check.onclick=()=>{const v=answerValue();if(!/^\d+( \d+)*$/.test(v))return;const ok=v.split(' ').map(Number).join(' ')===current.r;if(typeof countSession==='function')countSession(ok);item.i=ok&&!used?Math.min(item.i+1,intervals.length-1):0;item.due=Date.now()+intervals[item.i]*86400000;done=true;$('written').querySelectorAll('input').forEach(x=>x.disabled=true);check.disabled=true;$('answer').disabled=true;$('feedback').textContent=ok?'Richtig!':'Lösung: '+current.r;restore();save();updateOverview();};};
// A voluntary session guide, without countdown or forced interruption.
select('numbers');updateOverview();

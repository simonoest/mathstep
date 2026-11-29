// Guided training: active time only, transitions at task boundaries.
const stages = ['Gedächtnis', 'Wiederholung', 'Wiederholung', 'Theorie und geführtes Rechnen', 'Selbstständiges Rechnen', 'Abschlusswiederholung'];
const durations = [120, 180, 180, 180, 180, 60];
let session = null;
data.sessions ??= [];
const baseSelect = select;
const baseNext = $('next').onclick;
const baseMemory = $('memory-action').onclick;
const baseReview = $('review').onclick;
function weekCount() {
    const monday = new Date();
    monday.setHours(0,0,0,0);
    monday.setDate(monday.getDate() - (monday.getDay()+6)%7);
    $('week').textContent = `${data.sessions.filter(d => (typeof d === "number" ? d : d.date) >= monday.getTime()).length} von 3 Trainings absolviert`;
}
function page(name) {
    for (const id of ['home','choose','progress-page','plan-page','work']) $(id).hidden = id !== name;
    $('training-head').hidden = !(session && !session.paused && name==='work');
    $('bottom').hidden = !!(session && !session.paused);
    document.querySelector('header').hidden = name==='work';
    weekCount();
    if(name==='progress-page') renderHistory();
    if(name==='plan-page') renderPlan();
}
function focusModule() {
    return ['numbers','place','addition','subtraction','multiplication','division','mixed','mental'].find(m=>!data[m].completed) || 'mixed';
}
function stageStart() {
    session.last=Date.now();
    $('stage-label').textContent = `${session.stage+1}/${stages.length} · ${stages[session.stage]}`;
    page('work');
    $('memory-close').hidden = true;
    if(session.stage===0){ $('memory-open').onclick(); return; }
    if([1,2,5].includes(session.stage)){ reviewTask(); return; }
    baseSelect(session.module);
    $('stage-label').textContent += ` · ${labels[session.module]}`;
    if(session.stage===4){ $('hint').hidden=true; used=false; $('help').textContent='Rechenhilfe'; }
}
// Only foundational modules or modules already practised are eligible.
function reviewModules(focus) {
    const candidates = ['numbers','place','addition','subtraction',
        'multiplication','division','mixed','mental'];
    return candidates.filter(m => ['numbers','place','addition','subtraction'].includes(m)
        || data[m].total > 0 || m === focus);
}
function chooseReviews(focus) {
    const eligible = reviewModules(focus).filter(m=>m!==focus);
    const due = m => data.reviews.some(x => x.m === m && x.due <= Date.now());
    const errors = m => data[m].total ? 1-data[m].independent/data[m].total : 0;
    return eligible.sort((a,b) => Number(due(b))-Number(due(a))
        || Number(data[b].completed)-Number(data[a].completed) || errors(b)-errors(a) || data[a].total-data[b].total).slice(0,2);
}
function reviewTask(){
    const m = session.stage === 1 ? session.reviews[0]
        : session.stage === 2 ? session.reviews[1]
        : session.reviews[session.finalIndex++ % session.reviews.length];
    const due = data.reviews.find(x => x.m === m && x.due <= Date.now());
    if(due){baseReview(due);} else {baseSelect(m);}
    $('stage-label').textContent = `${session.stage+1}/${stages.length} · ${stages[session.stage]} · ${labels[m]}`;
}
function tick(){
    if(!session || session.paused || document.hidden)return;
    const now=Date.now();session.elapsed+=Math.max(0,(now-session.last)/1000);session.last=now;
}
setInterval(tick,1000);
document.addEventListener('visibilitychange',()=>{if(session && document.hidden && !session.paused) pauseTraining();});
// Absolute deadlines in active seconds; overruns do not accumulate.
const deadlines = durations.map((_,i)=>durations.slice(0,i+1).reduce((a,b)=>a+b,0));
function advance(){
    tick();
    if(!session || session.elapsed<deadlines[session.stage])return false;
    if(session.elapsed>=900){
        data.sessions.push({date:Date.now(),seconds:Math.round(session.elapsed),tasks:session.tasks,correct:session.correct,memoryTasks:session.memoryTasks,memoryCorrect:session.memoryCorrect});
        save();session=null;page('home');$('session').textContent='Training starten · ca. 15 Minuten';$('week').textContent+=' · Gut gemacht!';return true;
    }
    while(session.stage<5 && session.elapsed>=deadlines[session.stage])session.stage++;
    stageStart();return true;
}
function countSession(ok, memory=false){if(!session||session.paused)return;const k=memory?'memoryTasks':'tasks', c=memory?'memoryCorrect':'correct';session[k]++;session[c]+=Number(ok);}
function pauseTraining(){if(!session||session.paused)return;tick();session.paused=true;$('session').textContent='Training fortsetzen';page('home');}
$('session').onclick=()=>{
    if(session){session.paused=false;session.last=Date.now();page('work');return;}
    const focus=focusModule();
    session={stage:0,module:focus,reviews:chooseReviews(focus),finalIndex:0,elapsed:0,last:Date.now(),paused:false,tasks:0,correct:0,memoryTasks:0,memoryCorrect:0};stageStart();
};
$('pause').onclick=pauseTraining;
$('next').onclick=()=>{
    if(!session || session.paused){baseNext();return;}
    if(!done){finish(false);$('notice').textContent+=` Lösung: ${current.r}.`;return;}
    if(advance())return;
    if([1,2,5].includes(session.stage)){reviewTask();return;}
    start();if(session.stage===4){$('hint').hidden=true;used=false;$('help').textContent='Rechenhilfe';}
};
$('memory-action').onclick=()=>{if(session&&!session.paused&&phase===2&&advance())return;baseMemory();};
function manual(name){if(session){if(!confirm('Pausiertes Training beenden?'))return;session=null;$('session').textContent='Training starten · ca. 15 Minuten';}page(name);}
$('practice').onclick=$('practice-nav').onclick=()=>manual('choose');
$('home-nav').onclick=()=>{if(!session)leave();page('home');};
$('progress-nav').onclick=()=>{if(!session)leave();manual('progress-page');};
for(const b of document.querySelectorAll('#modules button'))b.onclick=()=>{baseSelect(b.dataset.module);page('work');};
const openMemory=$('memory-open').onclick;
$('memory-open').onclick=()=>{if(session?.paused){if(!confirm('Pausiertes Training beenden?'))return;session=null;}openMemory();page('work');$('memory-close').hidden=!!session;};
$('memory-close').onclick=()=>page('home');
$('review').onclick=()=>{if(!data.reviews.some(x=>x.due<=Date.now())){$('review-count').textContent='Keine Wiederholung fällig.';return;}baseReview();page('work');};
page('home');

$('plan-nav').onclick=()=>{if(!session)leave();manual('plan-page');};
$('reset').onclick=()=>{if(!confirm('Alle Lernfortschritte, Wiederholungen und Trainingshistorie unwiderruflich löschen?'))return;session=null;for(const m of Object.keys(curriculum))data[m]=fresh();data.memory={length:2,streak:0};data.reviews=[];data.sessions=[];data.helpVisible=false;done=true;save();updateOverview();$('session').textContent='Training starten · ca. 15 Minuten';page('home');};

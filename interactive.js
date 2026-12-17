/* SustainaKit Toolkit – Module 1 interactive activities (from the prototype). Loaded by js/sk.js after the
   activity texts for the chosen language have been fetched from Supabase (window.SK_IXD). */
{
const app = document.getElementById('ix');
if (app) {
/* ================= DATA (from Toolkit, Module 1) =================
   A translated copy of these texts is edited by partners in admin.html ("Activity texts (JSON)"). */
const IXD=window.SK_IXD||{};
const SKT=window.SKT||{t:s=>s,track:()=>{}}, T=SKT.t;
const PILLARS = IXD.PILLARS || [
  {k:'ENV', n:'Environmental', d:'protect nature · reduce emissions · save resources'},
  {k:'ECO', n:'Economic', d:'reduce costs and losses · support local economies · long-term viability'},
  {k:'SOC', n:'Social', d:'fairness · health · food culture · worker well-being · equal access'}
];
const CARDS = IXD.CARDS || [
  "Building this week's training menu around whatever a nearby farm has freshly harvested",
  "Preheating the oven a full hour before the first dish actually goes in",
  "Throwing away 3 kg of unsold bread at the end of every day",
  "Hiring a local supplier who pays fair wages to all their workers",
  "Planning a seasonal menu that changes every month with local products",
  "Teaching a recipe from a local or regional food tradition",
  "Flying in avocados from overseas for a January tasting menu instead of choosing local seasonal produce",
  "Running the dishwasher half-full instead of waiting until it is full",
  "Recording and monitoring food waste after every practical training session",
  "Ensuring all kitchen staff have safe working conditions and fair break times",
  "Replacing single-use plastic cups with reusable glasses in the school canteen",
  "Choosing the cheapest ingredients regardless of their origin or quality",
  "Inviting a local organic farmer to speak to students about their work",
  "Introducing a plant-based dish to the school's weekly training menu",
  "Offering a nutritious meal at a price accessible to all students"
];
const DIMS = IXD.DIMS || [
  ['Ingredient sourcing','where and how ingredients are bought (local, seasonal, certified, fair)'],
  ['Food waste & resources','how much is wasted and how efficiently water and energy are used'],
  ['Sustainability in teaching','how much sustainability content actually appears in lessons'],
  ['Leadership & role modelling','whether staff visibly practise what they teach'],
  ['Student participation','whether learners have a real say in sustainability decisions'],
  ['Green jobs preparation','whether training connects to emerging green job profiles']
];
const SHORT = IXD.SHORT || ['Sourcing','Food waste','Teaching','Leadership','Participation','Green jobs'];
const FW = IXD.FW || [
  {k:'GD', n:'European Green Deal', d:'Climate neutrality, reducing emissions, sustainable development', url:'https://commission.europa.eu/strategy-and-policy/priorities-2019-2024/european-green-deal_en'},
  {k:'F2F', n:'Farm to Fork Strategy', d:'Sustainable food chain, local sourcing, less food waste, healthier food', url:'https://food.ec.europa.eu/horizontal-topics/farm-fork-strategy_en'},
  {k:'CE', n:'Circular Economy Action Plan', d:'Keep resources in use, reduce packaging, zero-waste kitchen thinking', url:'https://environment.ec.europa.eu/strategy/circular-economy-action-plan_en'},
  {k:'SK', n:'EU Skills Agenda', d:'Green and digital skills, VET modernisation, labour market alignment', url:'https://employment-social-affairs.ec.europa.eu/policies-and-activities/skills-and-qualifications/european-skills-agenda_en'}
];
const POLICIES = IXD.POLICIES || [
  ['Reducing EU food waste by 50% by 2030 at retail and consumer level','F2F'],
  ['Using at least 25% of EU agricultural land for organic farming by 2030','F2F'],
  ['Keeping materials in use longer by designing out waste from the start','CE'],
  ['Reducing greenhouse gas emissions to net zero across the EU by 2050','GD'],
  ['Supporting learners and workers to develop green skills for the transition','SK'],
  ['Improving food labelling so consumers understand environmental impact','F2F'],
  ['Reducing single-use plastics and unnecessary packaging in food service','CE'],
  ['Aligning VET and education with green economy and employer needs','SK'],
  ['Shortening food supply chains and increasing use of seasonal local produce','F2F'],
  ['Developing new professional profiles combining culinary and sustainability management','SK'],
  ['Treating food by-products as resources: composting, recycling, reuse','CE'],
  ['Promoting plant-based diets and reducing the environmental footprint of food','F2F']
];
const STORIES = IXD.STORIES || [
  ['Germany','Several culinary VET schools in the dual system partnered with eco-certified restaurants. Apprentices actively monitor waste, optimise menus and manage sustainable procurement as part of daily training. Sustainability is treated as a professional norm, not an extra topic.','Handbook p. 30'],
  ['France','Culinary VET centres adopted a whole-school approach: food waste is measured after every session, local producers supply training kitchens, and surplus food goes to food banks. Students lead awareness campaigns. Resulted in measurable food waste reductions.','Handbook p. 30'],
  ['Italy','Culinary VET centres integrate sustainability by connecting it with local food traditions, regional identity, and the Mediterranean diet, emphasising seasonal and locally sourced ingredients, traditional preservation methods and respectful use of raw materials.','Handbook p. 31'],
  ['Austria & Belgium','Strong cooperation between culinary VET centres and industry partners – including eco-certified hotels, restaurants and catering companies – trains learners in sustainable procurement, ethical sourcing, energy efficiency and compliance with environmental standards.','Handbook p. 31'],
  ['Nordic countries','Culinary VET centres in Sweden, Finland and Denmark treat sustainability as an inherent part of culinary quality rather than an extra requirement. Training emphasises plant-forward menus, sustainable fish sourcing, seasonal cooking and strict resource management, and learners regularly analyse the environmental impact of dishes.','Handbook p. 30'],
  ['The Netherlands','Culinary VET centres apply circular economy principles in training kitchens. Students work on zero-waste cooking, creative reuse of by-products and sustainable packaging alternatives, often redesigning menus in cooperation with local restaurants and food entrepreneurs. These projects are linked to assessment.','Handbook p. 31']
];
const CAUSES = IXD.CAUSES || ['Over-preparation','Spoilage','Over-portioning','Plate waste','Other'];
const ACTS = IXD.ACTS || [
  {id:'a1', n:'Activity 1', t:'Sorting the Three Pillars', ref:'Handbook: Module 1, Topic 1 – Foundations of Sustainability in the Culinary Sector',
   obj:'Learners take real culinary decisions and work out which of the three pillars each one affects, environmental, economic or social, and judge whether the practice is sustainable or not.',
   what:'In groups, they receive fifteen Action Cards describing real kitchen situations and place each one on the Three Pillars Map, explaining whether the practice is sustainable and why. Cards affecting more than one pillar go in the overlapping area. Groups debate their placements and present the most contested cards.',
   where:'Classroom, desk-based', group:'Individual, then groups of 3–4', dur:'45–50 min',
   mat:'Action Cards (Annex 1A), Three Pillars Map (Annex 1B), pens/markers, sticky notes.',
   steps:[
    ['a · Introduction','10',10,['Teacher introduces the three pillars from Handbook pp. 7–8 (Environmental, Economic, and Social), then distributes the Map and cards face-down. Some cards belong to more than one pillar.']],
    ['b · Individual sorting','8–10',10,['Each learner reads the cards alone, noting which pillar each affects most and whether the practice is sustainable, and why. Working alone first means everyone forms a view before the group decides.']],
    ['c · Group debate','15',15,['Groups compare notes and place the cards on the shared map together, discussing until they reach consensus (Handbook pp. 9–10). Teacher asks: what does this action change, for nature, for costs, or for people?']],
    ['d · Presentations','10',10,['Each group presents its 2–3 most debated cards: what made them difficult, what settled the debate? Connect to Topic 1.3 (p. 11): is sustainability applied consistently across EU VET schools?']],
    ['e · Individual closure','5',5,['Each learner writes one unsustainable practice they recognise in their own school and which pillar it affects most. Why must all three pillars be addressed together? (p. 8)']]
   ],
   refl:['What surprised me most about where a card ended up?','Which decision improves one pillar but harms another?','Which pillar is least visible in my school’s everyday work?','Does my school integrate sustainability like other EU VET schools? (Topic 1.3)']},
  {id:'a2', n:'Activity 2', t:'Scoring Our Own School', ref:'Handbook: Module 1, Topic 2 – Role of Culinary VET Centres in Promoting Sustainable Transformation (pp. 14–23)',
   obj:'Learners score their own school against six sustainability dimensions, see where it acts as a change agent, and propose one concrete improvement for its weakest area.',
   what:'Each learner scores the school with evidence, compares with a partner, agrees a shared score, and plots the class result on a large Compass. In pairs, they pick the lowest-scoring dimension and propose one specific, realistic improvement.',
   where:'Classroom', group:'Individual → pairs → plenary', dur:'45–55 min',
   mat:'Sustainability Compass Worksheet (Annex 2A), Facilitator Quick-Reference Sheet (Annex A2), pens/markers, flipchart Compass template.',
   steps:[
    ['a · Introduction','8–10',10,['Teacher presents VET as agent of change (pp. 14–16), evolving green job profiles (pp. 16–18), and the eight principles of a sustainability-oriented school culture (pp. 18–21), then distributes the Compass Worksheet.']],
    ['b · Individual scoring','10–12',12,['Each learner scores 1–5 on six dimensions, with 1–2 sentences of evidence per score. Scores should reflect reality, not what learners wish were true.']],
    ['c · Pair comparison','8–10',10,['Where scores differ by 2+ points, learners discuss the evidence and may revise, agreeing one shared score to report.']],
    ['d · Class compass','8–10',10,['Teacher plots agreed scores on the flip chart Compass. “Are we balanced, or strong in some areas and weak in others?”']],
    ['e · Action proposal','7–8',8,['Pairs select the lowest-scoring dimension and propose one specific, realistic improvement — not “use more local products” but “replace Wednesday’s imported tomatoes with local-market tomatoes when available.” Completed in the Action Box (Annex 2A).']],
    ['f · Presentations & closure','5',5,['Pairs share proposals; teacher links each to Handbook Topic 2.3 (pp. 18–21).','Which of the eight principles does it address?']]
   ],
   refl:['Which dimension scored lower or higher than I expected? Why?','Can I name someone who already models sustainable behaviour?','Which green job profile (pp. 16–18) interests me most?','Which of the eight principles (pp. 18–21) does my school follow?'],
   prompts:['“What is the evidence behind that score – what have you actually seen?”','“Does the shape of our class compass surprise you? Why might that be?”','“Is this proposal specific enough that someone could act on it tomorrow?”'],
   notes:[['If time is short','Steps a–d are the core of the activity. Step e (Action proposal) can be assigned as homework if the lesson is running over. Keep step b timed strictly — a visible countdown helps.']]},
  {id:'a3', n:'Activity 3', t:'Policy Into Practice', ref:'Handbook: Module 1, Topic 3 – EU and National Policies Supporting Sustainability in Culinary Training (pp. 24–32)',
   obj:'Learners match EU policy measures to the correct sustainability framework, analyse a real European VET success story, and apply lessons to their own context.',
   what:'Groups match Policy Cards to a framework on a Placemat, then analyse a Success Story Card: which frameworks it reflects, what made it work, what their school could learn. Each group proposes one concrete change implied by a chosen policy measure.',
   where:'Classroom, desk-based', group:'Groups of 3–4 throughout', dur:'45–55 min',
   mat:'Policy Cards (Annex 3A), Policy Framework Placemat (Annex 3B), Success Story Cards (Annex 3C), Application Worksheet (Annex 3D), pens/markers.',
   steps:[
    ['a · Introduction','8–10',10,['Teacher presents the four EU frameworks (pp. 24–26): European Green Deal, Farm to Fork Strategy, Circular Economy Action Plan, EU Skills Agenda. Distribute Policy Cards and Placemats. Keep it short — link to official policy pages instead.']],
    ['b · Policy matching game','10',10,['Groups place each Policy Card under the framework it belongs to most; cards linking to more than one go in between with a justification. Time-saving tip: keep this brief and protect time for the success story analysis.']],
    ['c · Validation','5',5,['Groups check placements with the teacher, who confirms the correct framework (answer key in Annex A3) and clarifies overlapping cards.']],
    ['d · Success story analysis & application','15–18',18,['Each group reads its Success Story Card and answers: which EU framework(s) does it reflect? What was the key success factor? What can our school learn? They complete the Application Worksheet (Annex 3D).']],
    ['e · Presentations & closure','8–10',10,['Each group presents its success story in three minutes. Teacher closes: which country examples (pp. 27–30) feel most relevant to your own national context?']]
   ],
   refl:['Which EU policy framework feels most relevant to my daily training?','Which success story surprised me most?','Does my school already connect to one of these frameworks?','If I could introduce one change, what would it be and why?'],
   notes:[['Step a: keep it short','Do not explain the four frameworks in detail. Give the one-line summary of each and point learners to the links on the Placemat, so they consult the source while they work. The matching game builds the vocabulary; the explaining comes afterwards, from them.'],
    ['Step b: the matching game','Treat it as a warm-up. If time is running short here, cut it rather than the success story analysis in step d, which is where learners produce something for their own school.'],
    ['Step c: validation','Reveal the framework for each card and clarify the ones that fit two. Groups correct their Placemat before moving on, so they apply the right reading to the success stories.'],
    ['Step d: success story analysis','Groups tend to answer “what made it work” with a description of what the school did. Push for the factor: was it funding, leadership, a partnership, or a legal requirement?'],
    ['Step e: closing','The question that lands best: does our school already do something that connects to one of these frameworks, even if nobody calls it sustainability policy? Most centres do, and recognising it changes how learners see the policies.']]}
];
const TIPS = IXD.TIPS || {
  intro:['Start from something learners already know: ask them to name one sustainable and one unsustainable practice they have seen in a kitchen.','Then introduce sustainability through the three pillars (Handbook pp. 7–8).','Show how everyday decisions connect to environmental, economic and social impacts.'],
  run:['Each activity fits within a single lesson. Run them on their own or in sequence.','All three run in a classroom, with no kitchen equipment needed.','Allow group discussion and peer comparison throughout.','Reference the Handbook regularly, and encourage learners to find the relevant sections themselves.']
};

/* ================= STATE ================= */
const KEY='sk-m1-interactive-v1';
let S={a1:{},a2:{s:[0,0,0,0,0,0],p:[0,0,0,0,0,0],ev:['','','','','',''],act:{}},a3:{m:{},checked:false,app:{}},close:{}};
try{const r=localStorage.getItem(KEY); if(r){const v=JSON.parse(r); S=Object.assign(S,v);}}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ================= ROUTING ================= */
const views={home:renderHome,teacher:renderTeacher,learner:renderLearner};
function route(){
  const h=(location.hash||'').slice(1);
  const v=h.startsWith('learner')?'learner':h.startsWith('teacher')?'teacher':'home';
  const tab=h.includes('-')?h.split('-')[1]:null;
  document.querySelectorAll('.ix-mode a').forEach(a=>a.classList.toggle('on',a.dataset.v===v));
  app.innerHTML=''; views[v](tab);
  window.scrollTo({top:document.querySelector('.ix-top').offsetTop-80});
}
addEventListener('hashchange',route);

function renderHome(){
  app.innerHTML=`<div class="ix-choose">
   <a class="ix-pick" href="#learner-a1"><span class="ix-ic">🧑‍🍳</span><h2>I’m a Learner</h2><p>Sort the Action Cards, score your school on the Sustainability Compass, match EU policies – and test yourself.</p><span class="btn btn-primary" style="color:#fff">Start →</span></a>
   <a class="ix-pick" href="#teacher-a1"><span class="ix-ic">👩‍🏫</span><h2>I’m a Teacher</h2><p>Activity cards, a step-by-step lesson runner with timer, facilitation prompts and the answer key.</p><span class="btn btn-ghost">Open teacher mode →</span></a>
  </div>`;
}

/* ---------- tabs ---------- */
function tabs(mode,cur,extra){
  return `<nav class="ix-tabs" aria-label="Activities">${ACTS.map(a=>`<a href="#${mode}-${a.id}" class="${a.id===cur?'on':''}"><small>${a.n}</small>${a.t}</a>`).join('')}${extra||''}</nav>`;
}

/* ================= TEACHER ================= */
function renderTeacher(tab){
  const a=ACTS.find(x=>x.id===tab)||ACTS[0];
  const total=a.steps.reduce((s,x)=>s+x[2],0);
  app.innerHTML=tabs('teacher',a.id)+`
  <div class="ix-grid">
   <div>
    <div class="ix-card">
     <span class="hb-n">${a.n} · ${a.dur}</span><h2>${a.t}</h2>
     <p class="ix-lead">${a.obj}</p>
     <dl class="ix-dl"><dt>Handbook</dt><dd><a href="${app.dataset.handbook||'#'}">${a.ref}</a></dd><dt>Where</dt><dd>${a.where}</dd><dt>Grouping</dt><dd>${a.group}</dd><dt>Materials</dt><dd>${a.mat} <span class="ix-small">Printable annexes are in the Toolkit document.</span></dd></dl>
     <button type="button" class="btn btn-primary ix-start">▶ Start the lesson (${total} min)</button>
    </div>
    <h3 class="ix-h">Step by Step</h3>
    <ol class="ix-steps">${a.steps.map(s=>`<li><div class="ix-st"><b>${s[0]}</b><span class="pill">${s[1]} min</span></div>${s[3].map(p=>`<p>${p}</p>`).join('')}</li>`).join('')}</ol>
   </div>
   <aside>
    <div class="ix-side"><h3>What Learners Do</h3><p>${a.what}</p></div>
    ${a.notes?`<div class="ix-side"><h3>Teacher Notes (Annex A${a.id.slice(1)})</h3>${a.notes.map(n=>`<p style="margin-bottom:8px"><b>${n[0]}.</b> ${n[1]}</p>`).join('')}</div>`:''}
    ${a.prompts?`<div class="ix-side"><h3>Facilitation Prompts</h3><ul>${a.prompts.map(p=>`<li>${p}</li>`).join('')}</ul></div>`:''}
    ${a.id==='a3'?`<div class="ix-side"><h3>Answer key · Policy Cards</h3><p class="ix-small">Keep hidden while groups are placing their cards.</p><button type="button" class="btn btn-ghost ix-key">Show answer key</button><div class="ix-keybox" hidden>${FW.map(f=>`<p><b>${f.n}:</b> ${POLICIES.map((p,i)=>p[1]===f.k?i+1:null).filter(Boolean).join(', ')}</p>`).join('')}<p class="ix-small">Several cards reasonably connect to more than one framework. Accept any placement a group can justify.</p><p class="ix-small"><b>About the figures:</b> the targets on the cards (e.g. halving food waste and 25% organic farmland by 2030, net zero by 2050) come from the official EU strategies, not from the Handbook text. Use the framework links on the learners\u2019 page to show the source.</p></div></div>`:''}
    <div class="ix-side"><h3>Reflection Questions</h3><ul>${a.refl.map(p=>`<li>${p}</li>`).join('')}</ul></div>
    <div class="ix-side"><h3>Tips for Educators</h3><p class="ix-small"><b>How to introduce the activities</b></p><ul>${TIPS.intro.map(p=>`<li>${p}</li>`).join('')}</ul><p class="ix-small"><b>How to run the activities</b></p><ul>${TIPS.run.map(p=>`<li>${p}</li>`).join('')}</ul></div>
   </aside>
  </div>`;
  app.querySelector('.ix-start').onclick=()=>runner(a);
  const k=app.querySelector('.ix-key'); if(k) k.onclick=()=>{const b=app.querySelector('.ix-keybox');b.hidden=!b.hidden;k.textContent=b.hidden?'Show answer key':'Hide answer key';};
}

/* ---------- lesson runner ---------- */
let timer=null;
function runner(a){
  let i=0,left=a.steps[0][2]*60,running=false;
  const ov=document.createElement('div'); ov.className='ix-run'; ov.setAttribute('role','dialog'); ov.setAttribute('aria-modal','true');
  (app.closest('.skt')||document.body).appendChild(ov); document.body.style.overflow='hidden';
  SKT.track('lesson_run',a.id,+app.dataset.module||1);
  const fmt=s=>`${s<0?'+':''}${Math.floor(Math.abs(s)/60)}:${String(Math.abs(s)%60).padStart(2,'0')}`;
  function draw(){
    const s=a.steps[i], pct=Math.max(0,Math.min(100,100-left/(s[2]*60)*100));
    ov.innerHTML=`<div class="ix-run-in">
      <div class="ix-run-top"><span>${a.n} · ${a.t}</span><button type="button" class="ix-x" aria-label="Close">✕</button></div>
      <div class="ix-run-steps">${a.steps.map((x,j)=>`<button type="button" data-j="${j}" class="${j===i?'on':j<i?'done':''}">${j+1}. ${x[0]}</button>`).join('')}</div>
      <div class="ix-run-main">
        <span class="ix-run-lbl">Step ${i+1} of ${a.steps.length} · planned ${s[1]} min</span>
        <h2>${s[0]}</h2>
        <div class="ix-clock ${left<0?'over':left<=60?'soon':''}">${fmt(left)}</div>
        <div class="ix-bar"><i style="width:${pct}%"></i></div>
        <div class="ix-run-ctl">
          <button type="button" class="btn btn-ghost" data-c="prev" ${i===0?'disabled':''}>← Back</button>
          <button type="button" class="btn btn-primary" data-c="play">${running?'❚❚ Pause':'▶ Start timer'}</button>
          <button type="button" class="btn btn-ghost" data-c="plus">+1 min</button>
          <button type="button" class="btn btn-ghost" data-c="next">${i===a.steps.length-1?'Finish':'Next step →'}</button>
        </div>
        <div class="ix-run-notes">${s[3].map(p=>`<p>${p}</p>`).join('')}</div>
      </div></div>`;
  }
  function go(j){i=j;left=a.steps[i][2]*60;draw();}
  function tick(){left--; const c=ov.querySelector('.ix-clock'); if(c){c.textContent=fmt(left);c.className='ix-clock '+(left<0?'over':left<=60?'soon':'');} const b=ov.querySelector('.ix-bar i'); if(b)b.style.width=Math.max(0,Math.min(100,100-left/(a.steps[i][2]*60)*100))+'%';}
  function close(){clearInterval(timer);timer=null;ov.remove();document.body.style.overflow='';removeEventListener('keydown',onKey);}
  function onKey(e){if(e.key==='Escape')close(); if(e.key==='ArrowRight'&&i<a.steps.length-1)go(i+1); if(e.key==='ArrowLeft'&&i>0)go(i-1); if(e.key===' '){e.preventDefault();ov.querySelector('[data-c=play]').click();}}
  addEventListener('keydown',onKey);
  ov.addEventListener('click',e=>{
    const t=e.target.closest('button'); if(!t)return;
    if(t.classList.contains('ix-x'))return close();
    if(t.dataset.j!==undefined)return go(+t.dataset.j);
    const c=t.dataset.c;
    if(c==='play'){running=!running; clearInterval(timer); if(running)timer=setInterval(tick,1000); draw();}
    if(c==='plus'){left+=60; draw();}
    if(c==='prev')go(i-1);
    if(c==='next'){ if(i===a.steps.length-1) close(); else go(i+1); }
  });
  draw(); ov.querySelector('.ix-x').focus();
}

/* ================= LEARNER ================= */
function renderLearner(tab){
  const cur=['a1','a2','a3'].includes(tab)?tab:'a1';
  app.innerHTML=tabs('learner',cur,`<a href="${app.dataset.test}" class="ix-test"><small>${T('Check yourself')}</small>${T('Self-assessment test')} →</a>`)+`<div id="ixl"></div>`;
  ({a1:learnA1,a2:learnA2,a3:learnA3})[cur](document.getElementById('ixl'));
  SKT.track('activity_start',cur,+app.dataset.module||1);
}

/* ---------- A1: Three pillars ---------- */
function learnA1(el){
  const a=ACTS[0];
  el.innerHTML=`<div class="ix-intro"><h2>${a.t}</h2><p>For each Action Card, choose the pillar or pillars it affects and decide whether the practice is sustainable. Cards that affect more than one pillar land in the overlap of the map. There is no single right answer – what matters is the reason you can give, so compare your map with your group.</p></div>
  <div class="ix-a1">
    <div class="ix-cards">${CARDS.map((c,i)=>`<article class="ix-c" data-i="${i}"><div class="ix-c-h"><span class="ix-num">${i+1}</span><p>${esc(c)}</p></div>
      <div class="ix-c-row" role="group" aria-label="Pillars for card ${i+1}">${PILLARS.map(p=>`<button type="button" class="chip p-${p.k}" data-p="${p.k}" aria-pressed="false">${p.n}</button>`).join('')}</div>
      <div class="ix-c-row" role="group" aria-label="Sustainable or not, card ${i+1}"><button type="button" class="chip sus" data-s="1" aria-pressed="false">Sustainable</button><button type="button" class="chip uns" data-s="0" aria-pressed="false">Unsustainable</button></div>
      <input class="ix-why" data-i="${i}" placeholder="Why? (optional)" value="">
    </article>`).join('')}</div>
    <div class="ix-mapwrap"><div class="ix-map"><svg viewBox="0 0 400 384" role="img" aria-label="Three Pillars Map"></svg></div>
      <p class="ix-small" id="a1count"></p>
      <div class="ix-legend">${PILLARS.map(p=>`<p><i class="p-${p.k}"></i><b>${p.n}</b> – ${p.d}</p>`).join('')}<p><span class="dot g"></span> sustainable <span class="dot r"></span> unsustainable <span class="dot n"></span> not decided yet</p></div>
    </div>
  </div>
  ${closure(a)}
  ${actionBar('a1')}`;
  bindBar(el,'a1',()=>learnA1(el));
  el.querySelectorAll('.ix-c').forEach(c=>{
    const i=c.dataset.i; const st=S.a1[i]||(S.a1[i]={p:[],s:null,w:''});
    c.querySelector('.ix-why').value=st.w||'';
    c.addEventListener('click',e=>{const b=e.target.closest('button'); if(!b)return;
      if(b.dataset.p){const k=b.dataset.p; st.p=st.p.includes(k)?st.p.filter(x=>x!==k):st.p.concat(k);}
      if(b.dataset.s!==undefined){const v=b.dataset.s==='1'; st.s=st.s===v?null:v;}
      save(); paintA1(el);});
    c.querySelector('.ix-why').addEventListener('input',e=>{st.w=e.target.value;save();});
  });
  bindClosure(el); paintA1(el);
}
function paintA1(el){
  el.querySelectorAll('.ix-c').forEach(c=>{const st=S.a1[c.dataset.i]||{p:[],s:null};
    c.querySelectorAll('[data-p]').forEach(b=>{const on=st.p.includes(b.dataset.p);b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);});
    c.querySelectorAll('[data-s]').forEach(b=>{const on=st.s===(b.dataset.s==='1');b.classList.toggle('on',on);b.setAttribute('aria-pressed',on);});
    c.classList.toggle('done',st.p.length>0&&st.s!==null);});
  // Venn: place every dot on a free grid point inside its own region
  const C={ENV:[150,150],ECO:[250,150],SOC:[200,236]}, R=106, KEYS=['ENV','ECO','SOC'];
  const regionOf=(x,y,pad)=>{ const inn=KEYS.filter(k=>Math.hypot(x-C[k][0],y-C[k][1])<R-pad), out=KEYS.filter(k=>Math.hypot(x-C[k][0],y-C[k][1])>R+pad);
    return inn.length && inn.length+out.length===3 ? inn.join('+') : null; };
  const groups={};
  CARDS.forEach((_,i)=>{const st=S.a1[i]; if(!st||!st.p.length)return; const key=KEYS.filter(k=>st.p.includes(k)).join('+'); (groups[key]=groups[key]||[]).push(i);});
  let dots='';
  Object.entries(groups).forEach(([key,arr])=>{
    let pts=[];
    for(const step of [24,21,18]){
      pts=[]; for(let y=40;y<350;y+=step/2) for(let x=40;x<360;x+=step/2){ if(regionOf(x,y,12)===key) pts.push([x,y]); }
      if(!pts.length) continue;
      const cx=pts.reduce((s,p)=>s+p[0],0)/pts.length, cy=pts.reduce((s,p)=>s+p[1],0)/pts.length;
      pts.sort((p,q)=>Math.hypot(p[0]-cx,p[1]-cy)-Math.hypot(q[0]-cx,q[1]-cy));
      const chosen=[]; for(const p of pts){ if(chosen.every(c=>Math.hypot(c[0]-p[0],c[1]-p[1])>=step)) chosen.push(p); if(chosen.length===arr.length) break; }
      if(chosen.length===arr.length){ pts=chosen; break; } pts=chosen;
    }
    arr.forEach((i,n)=>{ const p=pts[n]||pts[pts.length-1]; const st=S.a1[i];
      dots+=`<g><circle cx="${p[0]}" cy="${p[1]}" r="10.5" fill="${st.s===true?'#2E7D32':st.s===false?'#c62828':'#9aa59b'}" stroke="#fff" stroke-width="1.5"/><text x="${p[0]}" y="${p[1]+3.8}" text-anchor="middle" fill="#fff" font-size="10.5" font-weight="700" font-family="Inter,Arial,sans-serif">${i+1}</text></g>`; });
  });
  const lbl=(x,y,t,anchor)=>`<text x="${x}" y="${y}" text-anchor="${anchor}" class="vl" paint-order="stroke" stroke="#fffdf8" stroke-width="5" stroke-linejoin="round" font-family="Inter,Arial,sans-serif" font-size="14" font-weight="700" fill="#1B2A1E">${t}</text>`;
  el.querySelector('.ix-map svg').innerHTML=`${KEYS.map(k=>`<circle cx="${C[k][0]}" cy="${C[k][1]}" r="${R}" class="vc p-${k}" fill="${{ENV:'#2E7D32',ECO:'#F9A825',SOC:'#EF6C00'}[k]}" fill-opacity=".13" stroke="${{ENV:'#2E7D32',ECO:'#e09b16',SOC:'#EF6C00'}[k]}" stroke-width="2"/>`).join('')}
   ${lbl(78,30,'Environmental','middle')}${lbl(322,30,'Economic','middle')}${lbl(200,370,'Social','middle')}${dots}`;
  const placed=CARDS.filter((_,i)=>S.a1[i]&&S.a1[i].p.length).length, open=CARDS.filter((_,i)=>S.a1[i]&&S.a1[i].p.length&&S.a1[i].s===null).length;
  el.querySelector('#a1count').textContent=`${placed} of 15 cards on the map`+(open?` · ${open} still need sustainable / unsustainable`:'');
}

function wasteLog(){
  return `<details class="ix-box ix-ext"><summary><h3>Extension – Food Waste Audit</h3><span class="pill">optional · 1 week</span></summary>
   <p class="ix-small">Track food waste in your kitchen or training sessions for one week (or one practical session). Log each item as it happens, then find your biggest cause and one change.</p>
   <div class="ix-wl"><div class="ix-wl-h"><span>Item wasted</span><span>Estimated quantity</span><span>Likely cause</span><span>Change for next time</span><span></span></div><div id="wlrows"></div></div>
   <div class="ix-actions"><button type="button" class="btn btn-ghost" id="wladd">+ Add item</button><span id="wlsum" class="ix-small"></span></div>
   <label>Biggest cause of waste we found<input data-cl="a1-wbig"></label>
   <label>One change we will make<textarea data-cl="a1-wchange" rows="2"></textarea></label>
  </details>`;
}
function bindWaste(el){
  S.waste=S.waste||[];
  const rows=el.querySelector('#wlrows');
  const draw=()=>{ if(!S.waste.length) S.waste.push({i:'',q:'',c:'',ch:''});
    rows.innerHTML=S.waste.map((r,n)=>`<div class="ix-wl-r" data-n="${n}"><input data-k="i" aria-label="Item wasted" value="${esc(r.i)}"><input data-k="q" aria-label="Estimated quantity" placeholder="e.g. 1.5 kg" value="${esc(r.q)}"><select data-k="c" aria-label="Likely cause"><option value="">Cause…</option>${CAUSES.map(c=>`<option ${r.c===c?'selected':''}>${c}</option>`).join('')}</select><input data-k="ch" aria-label="Change for next time" value="${esc(r.ch)}"><button type="button" class="ix-del" aria-label="Remove row">✕</button></div>`).join('');
    const cnt={}; S.waste.forEach(r=>{if(r.c)cnt[r.c]=(cnt[r.c]||0)+1;}); const top=Object.entries(cnt).sort((a,b)=>b[1]-a[1])[0];
    el.querySelector('#wlsum').textContent=`${S.waste.filter(r=>r.i).length} items logged${top?` · most frequent cause: ${top[0]}`:''}`; };
  rows.addEventListener('input',e=>{const r=e.target.closest('.ix-wl-r'); if(!r)return; S.waste[r.dataset.n][e.target.dataset.k]=e.target.value; save(); if(e.target.tagName==='SELECT')draw();});
  rows.addEventListener('change',e=>{if(e.target.tagName==='SELECT'){const r=e.target.closest('.ix-wl-r'); S.waste[r.dataset.n].c=e.target.value; save(); draw();}});
  rows.addEventListener('click',e=>{const b=e.target.closest('.ix-del'); if(!b)return; S.waste.splice(+b.closest('.ix-wl-r').dataset.n,1); save(); draw();});
  el.querySelector('#wladd').onclick=()=>{S.waste.push({i:'',q:'',c:'',ch:''}); save(); draw(); rows.lastElementChild.querySelector('input').focus();};
  draw();
}

/* ---------- A2: Compass ---------- */
function learnA2(el){
  const a=ACTS[1];
  el.innerHTML=`<div class="ix-intro"><h2>${a.t}</h2><p>Score your school on each of the six dimensions from 1 (not at all) to 5 (excellent) and write down what you have actually seen. Scores should reflect reality, not what you wish were true. Then compare with a partner and propose one improvement for your weakest area.</p></div>
  <div class="ix-a2">
   <div class="ix-dims">${DIMS.map((d,i)=>`<div class="ix-dim" data-i="${i}">
     <div class="ix-dim-h"><b>${i+1}. ${d[0]}</b><small>${d[1]}</small></div>
     <div class="ix-score" role="radiogroup" aria-label="My score for ${d[0]}">${[1,2,3,4,5].map(v=>`<button type="button" role="radio" data-v="${v}">${v}</button>`).join('')}</div>
     <textarea data-ev="${i}" rows="2" placeholder="My evidence – what have I actually observed?"></textarea>
     <div class="ix-partner"><span>Partner’s score</span><div class="ix-score sm" role="radiogroup" aria-label="Partner score for ${d[0]}">${[1,2,3,4,5].map(v=>`<button type="button" role="radio" data-pv="${v}">${v}</button>`).join('')}</div><em class="ix-gap"></em></div>
   </div>`).join('')}</div>
   <div class="ix-radar-wrap"><div class="ix-radar"><svg viewBox="0 0 420 340" role="img" aria-label="Sustainability Compass"></svg></div>
     <p class="ix-legend2"><span class="dot g"></span> my score <span class="dot o"></span> partner</p>
     <p id="a2sum" class="ix-small"></p>
   </div>
  </div>
  <div class="ix-box"><h3>Action Box – Our Proposal</h3>
   <label>Dimension we chose to improve<select data-act="dim"><option value="">Choose…</option>${DIMS.map((d,i)=>`<option value="${i}">${i+1}. ${d[0]}</option>`).join('')}</select></label>
   <label>Our specific proposal<textarea data-act="prop" rows="3" placeholder="Not “use more local products” but “replace the imported tomatoes in Wednesday’s practical session with tomatoes from the local market when they are available”."></textarea></label>
   <div class="ix-2col"><label>Who needs to act<input data-act="who"></label><label>By when<input data-act="when"></label></div>
  </div>
  ${closure(a)}
  ${actionBar('a2')}`;
  const st=S.a2;
  el.querySelectorAll('[data-ev]').forEach(t=>{t.value=st.ev[t.dataset.ev]||''; t.oninput=()=>{st.ev[t.dataset.ev]=t.value;save();};});
  el.querySelectorAll('[data-act]').forEach(t=>{t.value=st.act[t.dataset.act]||''; t.oninput=t.onchange=()=>{st.act[t.dataset.act]=t.value;save();};});
  el.querySelector('.ix-dims').addEventListener('click',e=>{const b=e.target.closest('button'); if(!b)return; const i=+b.closest('.ix-dim').dataset.i;
    if(b.dataset.v){st.s[i]=st.s[i]===+b.dataset.v?0:+b.dataset.v;} if(b.dataset.pv){st.p[i]=st.p[i]===+b.dataset.pv?0:+b.dataset.pv;} save(); paintA2(el);});
  bindBar(el,'a2',()=>learnA2(el));
  bindClosure(el); paintA2(el);
}
function paintA2(el){
  const st=S.a2;
  el.querySelectorAll('.ix-dim').forEach(d=>{const i=+d.dataset.i;
    d.querySelectorAll('[data-v]').forEach(b=>{const on=+b.dataset.v===st.s[i]; b.classList.toggle('on',on); b.setAttribute('aria-checked',on);});
    d.querySelectorAll('[data-pv]').forEach(b=>{const on=+b.dataset.pv===st.p[i]; b.classList.toggle('on',on); b.setAttribute('aria-checked',on);});
    const g=d.querySelector('.ix-gap'); const gap=st.s[i]&&st.p[i]?Math.abs(st.s[i]-st.p[i]):0;
    g.textContent=gap>=2?`Gap of ${gap} – discuss your evidence`:''; d.classList.toggle('gap',gap>=2);});
  // radar
  const cx=210,cy=168,R=115,n=6; const ang=i=>-Math.PI/2+i*2*Math.PI/n; const pt=(i,v)=>[cx+Math.cos(ang(i))*R*v/5, cy+Math.sin(ang(i))*R*v/5];
  let g=''; for(let l=1;l<=5;l++){g+=`<polygon class="rg" points="${[...Array(n)].map((_,i)=>pt(i,l).join(',')).join(' ')}"/>`;}
  for(let i=0;i<n;i++){const [x,y]=pt(i,5); g+=`<line class="rg" x1="${cx}" y1="${cy}" x2="${x}" y2="${y}"/>`; const [lx,ly]=pt(i,6.15);
    g+=`<text x="${lx}" y="${ly}" text-anchor="${Math.abs(lx-cx)<5?'middle':lx>cx?'start':'end'}" class="rl">${i+1}. ${SHORT[i]}</text>`;}
  const poly=(arr,c)=>arr.some(v=>v)?`<polygon class="${c}" points="${arr.map((v,i)=>pt(i,v||0).join(',')).join(' ')}"/>`+arr.map((v,i)=>v?`<circle class="${c}d" cx="${pt(i,v)[0]}" cy="${pt(i,v)[1]}" r="4"/>`:'').join(''):'';
  el.querySelector('.ix-radar svg').innerHTML=g+poly(st.p,'rp')+poly(st.s,'rs');
  const filled=st.s.filter(Boolean).length; const sum=el.querySelector('#a2sum');
  if(filled===6){const min=Math.min(...st.s), max=Math.max(...st.s); const lo=st.s.map((v,i)=>v===min?DIMS[i][0]:null).filter(Boolean), hi=st.s.map((v,i)=>v===max?DIMS[i][0]:null).filter(Boolean);
    sum.innerHTML=`Strongest: <b>${hi.join(', ')}</b> (${max}/5) · Weakest: <b>${lo.join(', ')}</b> (${min}/5). Use the weakest dimension for your Action Box.`;
    const sel=el.querySelector('[data-act=dim]'); if(!sel.value){sel.value=st.s.indexOf(min); st.act.dim=sel.value; save();}
  } else sum.textContent=`${filled} of 6 dimensions scored`;
}

/* ---------- A3: Policy match ---------- */
function learnA3(el){
  const a=ACTS[2];
  el.innerHTML=`<div class="ix-intro"><h2>${a.t}</h2><p>Match each Policy Card to the EU framework it belongs to most. Check the official page of each framework while you work. Some cards connect to more than one – if you can justify a different choice, note it and discuss it with your group.</p></div>
  <div class="ix-fws">${FW.map(f=>`<a class="ix-fw fw-${f.k}" href="${f.url}" target="_blank" rel="noopener"><b>${f.n} ↗</b><span>${f.d}</span></a>`).join('')}</div>
  <p class="ix-small" style="margin:-4px 0 14px">The targets on the cards come from these official EU strategies – open a framework to check the source.</p>
  <div class="ix-pol">${POLICIES.map((p,i)=>`<div class="ix-p" data-i="${i}"><span class="ix-num">${i+1}</span><p>${esc(p[0])}</p>
     <div class="ix-fwbtn" role="radiogroup" aria-label="Framework for card ${i+1}">${FW.map(f=>`<button type="button" role="radio" class="fw-${f.k}" data-f="${f.k}">${f.n.replace('European ','').replace(' Action Plan','').replace(' Strategy','')}</button>`).join('')}</div>
     <div class="ix-pfb"></div></div>`).join('')}</div>
  <div class="ix-actions" style="margin:22px 0 8px"><button type="button" class="btn btn-primary" id="a3check">Check my matches</button><button type="button" class="btn btn-ghost" id="a3reset">Clear matches</button><span id="a3score" aria-live="polite"></span></div>
  <h3 class="ix-h">Success Stories from European Culinary VET</h3>
  <p class="ix-small" style="margin:-6px 0 14px">Pick one story (your teacher may assign one to your group) and analyse it.</p>
  <div class="ix-stories">${STORIES.map((t,i)=>`<button type="button" class="ix-story" data-st="${i}" aria-pressed="false"><b>${t[0]}</b><span>${t[1]}</span><small>${t[2]}</small></button>`).join('')}</div>
  <div class="ix-box" id="stbox"><h3>Our Story: <span id="stname">choose one above</span></h3>
   <label>Which EU framework or frameworks does this school’s approach reflect?<div class="ix-fwbtn" id="stfw" style="margin-top:8px">${FW.map(f=>`<button type="button" class="fw-${f.k}" data-sf="${f.k}" aria-pressed="false">${f.n}</button>`).join('')}</div></label>
   <label>What was the key factor behind their success? <span class="ix-small">(funding, leadership, a partnership, a legal requirement…?)</span><textarea data-app="factor" rows="2"></textarea></label>
   <label>What can our school realistically learn from this example?<textarea data-app="learn" rows="2"></textarea></label>
  </div>
  <div class="ix-box"><h3>Application – From Policy to Our Kitchen</h3>
   <label>One EU policy measure from the cards<select data-app="pol"><option value="">Choose a Policy Card…</option>${POLICIES.map((p,i)=>`<option value="${i}">${i+1}. ${esc(p[0])}</option>`).join('')}</select></label>
   <label>One concrete change it implies for our training kitchen or curriculum<textarea data-app="change" rows="3"></textarea></label>
   <label>Which success story is most relevant to our school, and what could we try?<textarea data-app="try" rows="2"></textarea></label>
   <label>Does our school already do something that connects to one of these frameworks?<textarea data-app="already" rows="2"></textarea></label>
  </div>
  ${closure(a)}
  ${actionBar('a3')}`;
  const st=S.a3;
  el.querySelector('.ix-pol').addEventListener('click',e=>{const b=e.target.closest('button'); if(!b)return; const i=b.closest('.ix-p').dataset.i; st.m[i]=st.m[i]===b.dataset.f?undefined:b.dataset.f; st.checked=false; save(); paintA3(el);});
  el.querySelector('#a3check').onclick=()=>{st.checked=true;save();paintA3(el);};
  el.querySelector('#a3reset').onclick=()=>{st.m={};st.checked=false;save();paintA3(el);};
  el.querySelectorAll('[data-app]').forEach(t=>{t.value=st.app[t.dataset.app]||''; t.oninput=t.onchange=()=>{st.app[t.dataset.app]=t.value;save();};});
  bindBar(el,'a3',()=>learnA3(el));
  el.querySelector('.ix-stories').addEventListener('click',e=>{const b=e.target.closest('.ix-story'); if(!b)return; st.story=+b.dataset.st; save(); paintA3(el);});
  el.querySelector('#stfw').addEventListener('click',e=>{const b=e.target.closest('button'); if(!b)return; st.sfw=st.sfw||[]; const k=b.dataset.sf; st.sfw=st.sfw.includes(k)?st.sfw.filter(x=>x!==k):st.sfw.concat(k); save(); paintA3(el);});
  bindClosure(el); paintA3(el);
}
function paintA3(el){
  const st=S.a3; let ok=0,done=0;
  el.querySelectorAll('.ix-p').forEach(p=>{const i=+p.dataset.i, v=st.m[i], key=POLICIES[i][1];
    p.querySelectorAll('[data-f]').forEach(b=>{const on=b.dataset.f===v; b.classList.toggle('on',on); b.setAttribute('aria-checked',on);});
    if(v)done++; if(v===key)ok++;
    const fb=p.querySelector('.ix-pfb'); p.classList.remove('ok','bad');
    if(st.checked&&v){const good=v===key; p.classList.add(good?'ok':'bad'); fb.innerHTML=good?'✓ Matches the answer key':`Answer key: <b>${FW.find(f=>f.k===key).n}</b>. Different choice? Fine if your group can justify it.`;}
    else fb.textContent='';});
  el.querySelectorAll('.ix-story').forEach(b=>{const on=+b.dataset.st===st.story; b.classList.toggle('on',on); b.setAttribute('aria-pressed',on);});
  el.querySelector('#stname').textContent=st.story!==undefined&&st.story!==null?STORIES[st.story][0]:'choose one above';
  el.querySelectorAll('[data-sf]').forEach(b=>{const on=(st.sfw||[]).includes(b.dataset.sf); b.classList.toggle('on',on); b.setAttribute('aria-pressed',on);});
  el.querySelector('#a3score').innerHTML=st.checked?`<b>${ok} of 12</b> match the answer key${done<12?` · ${12-done} not placed`:''}`:`${done} of 12 placed`;
}

/* ---------- print & reset ---------- */
function actionBar(id){
  return `<div class="ix-actions ix-bar2"><button type="button" class="btn btn-primary" data-print="${id}">🖨 Print / save as PDF</button><button type="button" class="btn btn-ghost" data-done="${id}">${S.done&&S.done[id]?'✓ '+T('Completed'):'✓ '+T('I have finished this activity')}</button><button type="button" class="btn btn-ghost" data-reset="${id}">↺ Try again</button><span class="ix-small">Printing creates a one-page summary of your answers.</span></div>`;
}
function bindBar(el,id,rerender){
  const markDone=()=>{S.done=S.done||{}; if(!S.done[id]){S.done[id]=1;save();} SKT.track('activity_complete',id,+app.dataset.module||1);
    const b=el.querySelector(`[data-done="${id}"]`); if(b){b.textContent='✓ '+T('Completed');b.classList.add('is-done');}};
  el.querySelector(`[data-print="${id}"]`).onclick=()=>{markDone();printSheet(id,el);};
  const db=el.querySelector(`[data-done="${id}"]`); if(db) db.onclick=markDone;
  el.querySelector(`[data-reset="${id}"]`).onclick=()=>{
    if(!confirm('Clear all your answers in this activity and start again?'))return;
    if(id==='a1'){S.a1={};S.waste=[];}
    if(id==='a2'){S.a2={s:[0,0,0,0,0,0],p:[0,0,0,0,0,0],ev:['','','','','',''],act:{}};}
    if(id==='a3'){S.a3={m:{},checked:false,app:{}};}
    Object.keys(S.close).forEach(k=>{if(k.startsWith(id+'-'))delete S.close[k];});
    if(S.done)delete S.done[id];
    save(); rerender(); window.scrollTo({top:document.querySelector('.ix-top').offsetTop-80});
  };
}
function printSheet(id,el){
  const a=ACTS.find(x=>x.id===id), c=k=>esc(S.close[`${id}-${k}`]||'');
  let body='';
  if(id==='a1'){
    body=`<div class="ps-map">${el.querySelector('.ix-map').innerHTML}</div>
    <table><thead><tr><th>#</th><th>Action card</th><th>Pillar(s)</th><th>Sustainable?</th><th>Why</th></tr></thead><tbody>${CARDS.map((t,i)=>{const st=S.a1[i]||{p:[],s:null,w:''};return `<tr><td>${i+1}</td><td>${esc(t)}</td><td>${st.p.map(k=>PILLARS.find(p=>p.k===k).n).join(', ')}</td><td>${st.s===true?'Sustainable':st.s===false?'Unsustainable':''}</td><td>${esc(st.w)}</td></tr>`}).join('')}</tbody></table>
    <h3>Closing</h3><p><b>One unsustainable practice in my school:</b> ${c(1)}</p><p><b>Pillar it affects most:</b> ${c(2)}</p>
    ${false&&(S.waste||[]).some(r=>r.i)?`<h3>Food Waste Log</h3><table><thead><tr><th>Item wasted</th><th>Quantity</th><th>Likely cause</th><th>Change for next time</th></tr></thead><tbody>${S.waste.filter(r=>r.i).map(r=>`<tr><td>${esc(r.i)}</td><td>${esc(r.q)}</td><td>${esc(r.c)}</td><td>${esc(r.ch)}</td></tr>`).join('')}</tbody></table><p><b>Biggest cause:</b> ${c('wbig')}</p><p><b>One change we will make:</b> ${c('wchange')}</p>`:''}`;
  }
  if(id==='a2'){const st=S.a2;
    body=`<div class="ps-map">${el.querySelector('.ix-radar').innerHTML}</div>
    <table><thead><tr><th>Dimension</th><th>My score</th><th>Partner</th><th>My evidence</th></tr></thead><tbody>${DIMS.map((d,i)=>`<tr><td>${i+1}. ${d[0]}</td><td>${st.s[i]||''}</td><td>${st.p[i]||''}</td><td>${esc(st.ev[i])}</td></tr>`).join('')}</tbody></table>
    <h3>Action Box</h3><p><b>Dimension to improve:</b> ${st.act.dim!==undefined&&st.act.dim!==''?DIMS[+st.act.dim][0]:''}</p><p><b>Our proposal:</b> ${esc(st.act.prop)}</p><p><b>Who needs to act:</b> ${esc(st.act.who)} &nbsp; <b>By when:</b> ${esc(st.act.when)}</p>`;
  }
  if(id==='a3'){const st=S.a3;
    body=`<table><thead><tr><th>#</th><th>Policy card</th><th>Our framework</th>${st.checked?'<th>Answer key</th>':''}</tr></thead><tbody>${POLICIES.map((p,i)=>`<tr><td>${i+1}</td><td>${esc(p[0])}</td><td>${st.m[i]?FW.find(f=>f.k===st.m[i]).n:''}</td>${st.checked?`<td>${FW.find(f=>f.k===p[1]).n}</td>`:''}</tr>`).join('')}</tbody></table>
    <h3>Success Story${st.story!=null?': '+esc(STORIES[st.story][0]):''}</h3><p><b>Frameworks it reflects:</b> ${(st.sfw||[]).map(k=>FW.find(f=>f.k===k).n).join(', ')}</p><p><b>Key factor:</b> ${esc(st.app.factor)}</p><p><b>What our school can learn:</b> ${esc(st.app.learn)}</p>
    <h3>Application</h3><p><b>EU policy measure:</b> ${st.app.pol!==undefined&&st.app.pol!==''?esc(POLICIES[+st.app.pol][0]):''}</p><p><b>Concrete change for our school:</b> ${esc(st.app.change)}</p><p><b>Most relevant story & what we could try:</b> ${esc(st.app.try)}</p><p><b>What our school already does:</b> ${esc(st.app.already)}</p>`;
  }
  body+=`<h3>My Reflection</h3><p>${c('r')}</p>`;
  const sh=document.createElement('div'); sh.className='ix-print';
  sh.innerHTML=`<div class="ps-head"><img src="${SKT.img||''}logo-full.png" alt=""><div><b>SustainaKit Toolkit · Module 1 · ${a.n}</b><h2>${a.t}</h2><p>Name: ______________________ &nbsp; Group / class: ______________ &nbsp; Date: ${new Date().toLocaleDateString()}</p></div></div>${body}
  <p class="ps-foot">Co-funded by the European Union · Project 2024-1-SK01-KA220-VET-000243313 · CC BY-NC-SA 4.0</p>`;
  document.body.appendChild(sh); document.body.classList.add('printing');
  const done=()=>{sh.remove();document.body.classList.remove('printing');removeEventListener('afterprint',done);};
  addEventListener('afterprint',done);
  try{window.print();}catch(e){}
  setTimeout(()=>{ if(document.body.classList.contains('printing')) done(); },60000);
}

/* ---------- shared closure / reflection ---------- */
function closure(a){
  const c=a.id==='a1'?`<label>One unsustainable practice I recognise in my own school<textarea data-cl="${a.id}-1" rows="2"></textarea></label><label>Which pillar it affects most<select data-cl="${a.id}-2"><option value="">Choose…</option>${PILLARS.map(p=>`<option>${p.n}</option>`).join('')}</select></label>`:'';
  return `<div class="ix-box ix-refl"><h3>${a.id==='a1'?'Closing & Reflection':'Reflection'}</h3>${c}
   <details><summary>Reflection questions</summary><ul>${a.refl.map(r=>`<li>${r}</li>`).join('')}</ul></details>
   <label>My reflection<textarea data-cl="${a.id}-r" rows="3" placeholder="Pick one of the questions above and answer it in a few sentences."></textarea></label>
   <p class="ix-small">Your answers are saved only in this browser on this device.</p></div>`;
}
function bindClosure(el){el.querySelectorAll('[data-cl]').forEach(t=>{t.value=S.close[t.dataset.cl]||''; t.oninput=t.onchange=()=>{S.close[t.dataset.cl]=t.value;save();};});}

route();
}
}

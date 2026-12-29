const navShapes={
 Home:'<path d="m3 10 9-7 9 7v10h-6v-7H9v7H3z"/>',
 Train:'<path d="m3 9 3-3 4 4-3 3zm11 5 3-3 4 4-3 3zM8 11l5-5m-2 9 5-5M2 12l3 3m14-9 3 3"/>',
 Food:'<path d="M5 3v6a3 3 0 0 0 6 0V3M8 3v18m10 0V3c-4 3-4 8-4 11h4"/>',
 Progress:'<path d="M3 20h18M6 16v-5m6 5V7m6 9V3"/>',
 More:'<circle cx="5" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="19" cy="12" r="1.5"/>'
};
function navIcon(name){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+navShapes[name]+'</svg>'}
function heroIllustration(){return `<svg class="hero-art" viewBox="0 0 150 175" aria-hidden="true">
 <defs><linearGradient id="metal" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#d5f9ff"/><stop offset=".45" stop-color="#79c9ef"/><stop offset="1" stop-color="#547cc5"/></linearGradient><linearGradient id="plate" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#9bf6d8"/><stop offset=".5" stop-color="#48c6bf"/><stop offset="1" stop-color="#3c75ab"/></linearGradient></defs>
 <circle cx="82" cy="83" r="59" fill="#a1e8ff" opacity=".09"/><circle cx="82" cy="83" r="47" fill="none" stroke="#adf4e9" opacity=".22" stroke-dasharray="3 6"/>
 <g transform="rotate(-35 80 85)"><rect x="31" y="77" width="100" height="16" rx="6" fill="url(#metal)"/>
 <g stroke="#377998" stroke-width="2"><rect x="29" y="61" width="15" height="47" rx="6" fill="url(#plate)"/><rect x="19" y="67" width="12" height="35" rx="5" fill="url(#metal)"/><rect x="42" y="65" width="11" height="39" rx="4" fill="url(#plate)"/><rect x="108" y="61" width="15" height="47" rx="6" fill="url(#plate)"/><rect x="121" y="67" width="12" height="35" rx="5" fill="url(#metal)"/><rect x="99" y="65" width="11" height="39" rx="4" fill="url(#plate)"/></g>
 <path d="M60 81h35" stroke="#e0fbff" stroke-width="2" opacity=".7"/></g>
 <path d="M119 25v12m-6-6h12M24 119v8m-4-4h8" stroke="#b4ffe5" stroke-width="2" stroke-linecap="round"/>
 </svg>`}
function dashboardHome(){
 let d=dayIndex(),f=s.foods.filter(x=>x.date===today()),protein=Math.round(f.reduce((a,x)=>a+x.protein,0)),water=s.water.filter(x=>x.date===today()).reduce((a,x)=>a+x.ml,0);
 let start=new Date();start.setDate(start.getDate()-(start.getDay()+6)%7);start.setHours(0,0,0,0);
 let week=s.workouts.filter(w=>Date.parse(w.date+'T12:00:00')>=start),dates=new Set(week.map(w=>w.date));
 let weekHtml=['M','T','W','T','F','S','S'].map((n,i)=>{let x=new Date(start);x.setDate(x.getDate()+i);let ds=x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0');return '<div class="weekday '+(ds===today()?'current ':'')+(dates.has(ds)?'done':'')+'">'+n+'<b>'+(dates.has(ds)?'✓':i===6?'R':i+1)+'</b></div>'}).join('');
 let stat=(tone,icon,label,value,sub)=>'<div class="card dash-stat '+tone+'"><span class="stat-icon">'+icon+'</span><div class="stat">'+value+'</div><small>'+label+' · '+sub+'</small></div>';
 let pct=Math.min(100,Math.round(protein/Math.max(1,s.profile.protein)*100));
 return '<div class="eyebrow">Personal dashboard</div><h1>Hi, '+esc(s.profile.name)+' 👋</h1><small>Fat loss + muscle gain</small>'+
 '<section class="dash-hero"><div class="hero-copy"><span class="tag">Today’s plan</span><h2>'+names[d]+'</h2><small>'+(d<6?'Strength · 60 min':'Recovery · easy movement')+'</small>'+(session?btn('Resume workout',"go('Session')"):d<6?btn('Start workout','startPlan('+d+')'):btn('View schedule',"go('Calendar')"))+'</div>'+heroIllustration()+'</section>'+
 '<div class="section-head"><h2>Today at a glance</h2></div><div class="dash-stats">'+stat('teal','⚖','Body weight',s.profile.weight+' kg','latest')+stat('violet','◉','Protein',protein+' g',pct+'%')+stat('sky','◈','Water',water+' ml','today')+stat('amber','↗','Workouts',week.length+'/6','week')+'</div>'+
 '<section class="card"><div class="section-head" style="margin-top:0"><h2>Training week</h2><span class="pill">'+week.length+' done</span></div><div class="week-strip">'+weekHtml+'</div><p class="muted">Push · Pull · Legs · Repeat · Rest</p><div class="progress-bar"><i style="width:'+Math.min(100,week.length/6*100)+'%"></i></div>'+btn('Open calendar',"go('Calendar')",'secondary')+'</section>'+
 '<div class="section-head"><h2>Quick actions</h2></div><div class="quick-links">'+btn('<b>＋</b>Log body weight',"go('Progress')",'secondary')+btn('<b>◉</b>Food diary',"go('Food')",'secondary')+btn('<b>▥</b>Progress charts',"go('Progress')",'secondary')+btn('<b>✦</b>Recovery coach',"go('Coach')",'secondary')+'</div>';
}
function lazyMotion(el){
 let box=el.querySelector('.motion-content');
 if(el.open){if(!box){box=document.createElement('div');box.className='motion-content';el.appendChild(box)}box.innerHTML=motionArt(library[Number(el.dataset.motion)])}
 else if(box)box.remove();
}
function motionDetails(name){
 return '<details data-motion="'+library.indexOf(name)+'" ontoggle="lazyMotion(this)"><summary>Watch movement & instructions</summary></details>';
}

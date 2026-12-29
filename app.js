const $=id=>document.getElementById(id);
const plans=[
[['DB Bench Press',3,8,12],['Incline DB Press',3,8,12],['DB Shoulder Press',2,8,12],['Lateral Raise',3,12,15],['DB Overhead Triceps Extension',2,10,15]],
[['Barbell Row',3,8,12],['One-arm DB Row',3,10,12],['Reverse Fly',2,12,15],['EZ Curl',3,10,12],['Hammer Curl',2,10,15]],
[['Goblet Squat',3,10,12],['Romanian Deadlift',3,8,12],['Reverse Lunge',2,10,10],['Calf Raise',3,12,20],['Plank',3,30,45]],
[['DB Bench Press',3,8,12],['DB Floor Press',2,10,12],['DB Shoulder Press',2,8,12],['Lateral Raise',3,12,20],['Lying DB Triceps Extension',3,10,15]],
[['Chest-supported DB Row',3,10,12],['One-arm DB Row',3,8,12],['Reverse Fly',3,12,15],['DB Curl',2,10,15],['EZ Curl',2,10,12]],
[['DB Split Squat',3,8,12],['Goblet Squat',3,10,15],['Romanian Deadlift',3,10,12],['Calf Raise',3,15,20],['Dead Bug',3,10,10]]];
const names=['Push A','Pull A','Legs A','Push B','Pull B','Legs B','Rest'];
const library=[...new Set(plans.flat().map(x=>x[0]))];
const tips={'DB Bench Press':'Feet planted, shoulder blades gently together. Lower dumbbells with control and press up.','Incline DB Press':'Use a stable low incline if available. Otherwise use flat DB press.','Romanian Deadlift':'Soft knees, hips back, weights close to legs. Stop before your back rounds.','Goblet Squat':'Hold a dumbbell at your chest. Sit down between your hips and stand.','Barbell Row':'Hinge at the hips, keep your back steady and pull toward your lower ribs.','One-arm DB Row':'Support one hand on the bench and pull the dumbbell toward your hip.','Lateral Raise':'Raise arms out to the sides with a slight elbow bend. Lower slowly.','DB Shoulder Press':'Press overhead with a comfortable grip and avoid arching your back.','Plank':'Brace your abdomen and keep a straight line from shoulders to heels.'};
const defaults=()=>({profile:{name:'Athlete',age:25,height:170,weight:70,calories:0,protein:110,unit:'kg',dark:true},workouts:[],foods:[],metrics:[],water:[],sleep:[],custom:[],photos:[],goals:[],start:'',notes:[]});
let s;try{s=JSON.parse(localStorage.getItem('gymmate')||'null')||defaults()}catch{s=defaults()}
let page='Home',session=s.draft||null,timer=null,remaining=0,selectedDay=0,filter='';
const date=()=>new Date().toLocaleDateString('en-CA'); // normalize using local calendar
const today=()=>{let d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const save=()=>{try{localStorage.setItem('gymmate',JSON.stringify(s));return true}catch{alert('Storage full. Export a backup and remove large photos.');return false}};
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=v=>Number(v)||0;
const btn=(label,action,cls='')=>'<button class="'+cls+'" onclick="'+action+'">'+label+'</button>';
const field=(label,id,value='',type='number',extra='')=>'<label>'+label+'<input id="'+id+'" type="'+type+'" value="'+esc(value)+'" '+extra+'></label>';
const card=(title,body)=>'<section class="card"><h2>'+title+'</h2>'+body+'</section>';
function go(p){page=p;render();window.scrollTo(0,0)}
function render(){
document.body.className=s.profile.dark?'':'light';
let tabs=[['Home','⌂'],['Train','◈'],['Food','♧'],['Progress','▥'],['More','•••']];
$('nav').innerHTML=tabs.map(([n])=>'<button class="'+(page===n?'active':'')+'" onclick="go(\''+n+'\')">'+navIcon(n)+n+'</button>').join('');
let views={Home:dashboardHome,Train:train,Food:food,Progress:progress,More:more,Session:sessionView,Library:libraryView,Calendar:calendar,Coach:coach,Settings:settings,Community:community,Custom:customView,Scan:scanView};
$('main').innerHTML=(views[page]||home)();
}
function baseDayIndex(){if(!s.start)return (new Date().getDay()+6)%7;return Math.floor((Date.parse(today())-Date.parse(s.start))/86400000)%7<0?0:Math.floor((Date.parse(today())-Date.parse(s.start))/86400000)%7}
function dayIndex(){return adaptiveDay()}
function home(){let d=dayIndex(),last=s.metrics.at(-1),f=s.foods.filter(x=>x.date===today()),p=f.reduce((a,x)=>a+x.protein,0),w=s.water.filter(x=>x.date===today()).reduce((a,x)=>a+x.ml,0);
return '<span class="tag">Your dashboard</span><h1>Hi, '+esc(s.profile.name)+'</h1><section class="card hero"><span class="tag">Today’s training</span><h1>'+names[d]+'</h1><p class="muted">60 min · Home gym plan</p>'+(d<6?btn('Start workout','startPlan('+d+')'):btn('View schedule',"go(\'Calendar\')"))+'</section><div class="row">'+card('Weight','<div class="stat">'+s.profile.weight+' kg</div>')+card('Protein','<div class="stat">'+Math.round(p)+' g</div><small>of '+s.profile.protein+' g</small>')+'</div>'+card('Update body weight',field('Weight in kg','quickWeight',s.profile.weight,'number','step="0.1" min="1"')+btn('Save weight','quickLogWeight()'))+card('Water','<div class="stat">'+w+' ml</div>'+btn('+ 250 ml','addWater(250)','secondary'))+card('Training history',s.workouts.length+' completed workouts<br>'+btn('View calendar',"go(\'Calendar\')",'secondary'));
}
function train(){return '<span class="tag">Training</span><h1>Workout plans</h1>'+names.slice(0,6).map((n,i)=>'<section class="card"><h2>'+n+'</h2><small>'+plans[i].length+' exercises</small><p>'+plans[i].map(x=>esc(x[0])).join(' · ')+'</p>'+btn('Start workout','startPlan('+i+')')+'</section>').join('')+card('Your workouts',btn('Create custom workout',"go(\'Custom\')",'secondary')+s.custom.map((x,i)=>'<p>'+esc(x.name)+' '+btn('Start','startCustom('+i+')','secondary')+'</p>').join(''))+card('Exercise library',btn('Browse exercises',"go(\'Library\')",'secondary'));
}
function begin(name,ex){if(session&&!confirm('Replace the current unsaved workout?'))return;session={name,date:today(),ex:ex.map(([n,sets,lo,hi])=>({name:n,lo,hi,sets:Array.from({length:sets},()=>({weight:0,reps:0,done:false}))}))};saveDraft();go('Session')}
function startPlan(i){begin(names[i],adaptivePlan(i))}
function startCustom(i){let c=s.custom[i];begin(c.name,c.ex.map(n=>[n,3,8,12]))}
function displayWeight(kg){return +(kg*(s.profile.unit==='lb'?2.20462262:1)).toFixed(2)}
function loadKind(name){
 if(['Plank','Dead Bug'].includes(name))return 'body';
 if(['Barbell Row','EZ Curl','Romanian Deadlift'].includes(name))return 'bar';
 return 'db';
}
function loadAdvice(e){
 let kind=loadKind(e.name);
 if(kind==='body')return {text:'Bodyweight only. Focus on controlled form and breathing.',kg:0};
 let past=s.workouts.slice().reverse().map(w=>w.ex.find(x=>x.name===e.name)).find(x=>x&&x.sets.some(t=>t.done&&t.weight>0));
 let unit=s.profile.unit;
 const format=k=>displayWeight(k)+' '+unit;
 let how=kind==='db'?' per dumbbell':' total including the bar';
 if(!past){
   if(kind==='bar')return {text:'No previous log. Start with a light bar you can control and record its actual total weight. Bar weight is unknown.'};
   return {text:'First trial: '+format(2.5)+how+'. Use a lighter weight or bodyweight if needed. Adjust after a warm-up set.',kg:2.5};
 }
 let done=past.sets.filter(t=>t.done&&t.weight>0),base=done.at(-1).weight;
 let ready=done.length>=e.sets.length&&done.every(t=>t.reps>=e.hi&&Math.abs(t.weight-base)<0.01);
 let next=base;
 if(ready&&kind==='db')next=Math.min(20,Math.ceil((base+0.01)/2.5)*2.5);
 if(ready&&kind==='bar')next=base+2.5;
 if(next<base)next=base;
 return {text:(ready&&next>base?'Possible next weight: ':'Suggested repeat: ')+format(next)+how+'. Last logged '+format(base)+'. '+(ready&&next>base?'Increase only if all sets felt controlled with 2–3 reps left. Use the next available increment.':'Keep 2–3 clean reps in reserve.'),kg:next};
}
function applyLoad(i){
 let e=session.ex[i],a=loadAdvice(e);if(a.kg===undefined)return;
 e.sets.forEach(t=>{if(!t.done)t.weight=a.kg});saveDraft();render();
}
function loadPanel(e,i){
 let a=loadAdvice(e);
 return '<div class="line"><span class="tag">Weight suggestion</span><small>Current body weight · '+esc(s.profile.weight)+' kg</small><p>'+esc(a.text)+'</p><small>Suggestions use your workout logs. Body weight changes alone do not determine a safe lifting load.</small>'+(a.kg!==undefined&&a.kg>0?btn('Fill unfinished sets','applyLoad('+i+')','secondary'):'')+'</div>';
}
function sessionView(){if(!session)return '<h1>No active workout</h1>'+btn('Choose plan',"go(\'Train\')");
return '<span class="tag">Active workout</span><h1>'+esc(session.name)+'</h1><p class="muted">Warm up for 5–8 minutes. Log each set as you finish.</p>'+card('Rest timer','<div class="stat" id="timer">00:00</div><div class="row">'+btn('60s','rest(60)','secondary')+btn('90s','rest(90)','secondary')+btn('120s','rest(120)','secondary')+btn('Stop','rest(0)','secondary')+'</div>')+session.ex.map((e,i)=>card(esc(e.name),motionDetails(e.name)+loadPanel(e,i)+'<small>Target '+e.lo+'–'+e.hi+' reps (plank in seconds). Weight in '+s.profile.unit+'.</small>'+e.sets.map((t,j)=>'<div class="set"><span>'+(j+1)+'</span><input aria-label="Weight" type="number" min="0" step="0.5" placeholder="'+s.profile.unit+'" value="'+(t.weight?displayWeight(t.weight):'')+'" onchange="setVal('+i+','+j+',\'weight\',this.value)"><input aria-label="Reps" type="number" min="0" placeholder="reps" value="'+(t.reps||'')+'" onchange="setVal('+i+','+j+',\'reps\',this.value)"><input class="check" aria-label="Set completed" type="checkbox" '+(t.done?'checked':'')+' onchange="checkSet('+i+','+j+',this.checked)"></div>').join('')+btn('+ Set','addSet('+i+')','secondary'))).join('')+btn('Finish workout','finish()')+' '+btn('Discard','discard()','secondary');
}
function saveDraft(){s.draft=session;save()}
function setVal(i,j,k,v){session.ex[i].sets[j][k]=Math.max(0,num(v))*(k==='weight'&&s.profile.unit==='lb'?0.45359237:1);saveDraft()}
function checkSet(i,j,v){let t=session.ex[i].sets[j];if(v&&!t.reps){alert('Enter reps first.');render();return}t.done=v;saveDraft();if(v)rest(90)}
function addSet(i){session.ex[i].sets.push({weight:0,reps:0,done:false});saveDraft();render()}
function rest(n){clearInterval(timer);remaining=n;let end=Date.now()+n*1000;function tick(){remaining=Math.max(0,Math.ceil((end-Date.now())/1000));if($('timer'))$('timer').textContent=String(Math.floor(remaining/60)).padStart(2,'0')+':'+String(remaining%60).padStart(2,'0');if(!remaining)clearInterval(timer)}tick();timer=setInterval(tick,250)}
function finish(){if(!session.ex.some(e=>e.sets.some(t=>t.done))){alert('Complete at least one set.');return}s.workouts.push({...session});s.draft=null;if(!save())return;session=null;rest(0);go('Progress')}
function discard(){if(confirm('Discard this workout?')){session=null;s.draft=null;save();rest(0);go('Train')}}
function libraryView(){return '<h1>Exercise library</h1><input placeholder="Search exercises" oninput="filterLib(this.value)" value="'+esc(filter)+'"><div id="lib">'+libItems()+'</div>'}
function libItems(){return library.filter(n=>n.toLowerCase().includes(filter.toLowerCase())).map(n=>card(esc(n),motionDetails(n)+'<a href="https://www.youtube.com/results?search_query='+encodeURIComponent(n+' exercise form tutorial')+'" target="_blank" rel="noopener">Find form videos ↗</a>')).join('')}
function filterLib(v){filter=v;$('lib').innerHTML=libItems()}
function customView(){return '<h1>Custom workout</h1>'+card('Build a plan',field('Workout name','customName','','text')+'<label>Select exercises</label>'+library.map((n,i)=>'<p><label><input class="check" type="checkbox" value="'+i+'" name="customEx"> '+esc(n)+'</label></p>').join('')+btn('Save plan','saveCustom()'))}
function saveCustom(){let name=$('customName').value.trim(),ex=[...document.querySelectorAll('[name=customEx]:checked')].map(x=>library[num(x.value)]);if(!name||!ex.length){alert('Add a name and exercises.');return}s.custom.push({name,ex});save();go('Train')}
function food(){let f=s.foods.filter(x=>x.date===today()),sum=k=>Math.round(f.reduce((a,x)=>a+x[k],0)),w=s.water.filter(x=>x.date===today()).reduce((a,x)=>a+x.ml,0);
return '<span class="tag">Nutrition</span><h1>Food diary</h1><div class="row">'+card('Calories','<div class="stat">'+sum('cal')+'</div>')+card('Protein','<div class="stat">'+sum('protein')+' g</div>')+'</div><p class="muted">Carbs '+sum('carbs')+' g · Fat '+sum('fat')+' g</p>'+card('Add meal',field('Food or meal','foodName','','text')+'<div class="row">'+field('Calories','cal')+field('Protein g','protein')+'</div><div class="row">'+field('Carbs g','carbs')+field('Fat g','fat')+'</div>'+btn('Log meal','logFood()'))+card('Today’s meals',f.map(x=>'<div class="line">'+esc(x.name)+' · '+x.cal+' kcal · '+x.protein+' g protein '+btn('Remove','removeFood('+s.foods.indexOf(x)+')','secondary')+'</div>').join('')||'<p class="muted">No meals yet.</p>')+card('Water','<div class="stat">'+w+' ml</div><div class="row">'+btn('+ 250 ml','addWater(250)')+btn('+ 500 ml','addWater(500)','secondary')+'</div>')+card('Meal ideas','<p>Breakfast · Eggs, oats, milk and banana</p><p>Lunch · Rice, fish or chicken, dhal and vegetables</p><p>Dinner · Rice or roti, soy or fish and vegetables</p>')+card('Calorie calculator',field('Age','ca',s.profile.age)+field('Height cm','ch',s.profile.height)+field('Weight kg','cw',s.profile.weight)+'<label>Equation</label><select id="sex"><option value="5">Male (Mifflin)</option><option value="-161">Female (Mifflin)</option></select><label>Activity</label><select id="act"><option value="1.2">Sedentary</option><option value="1.375">Light</option><option value="1.55">Moderate</option><option value="1.725">High</option></select>'+btn('Calculate','calc()')+'<p id="calcResult"></p>');
}
function logFood(){let name=$('foodName').value.trim();if(!name)return alert('Enter a meal name.');s.foods.push({name,date:today(),cal:Math.max(0,num($('cal').value)),protein:Math.max(0,num($('protein').value)),carbs:Math.max(0,num($('carbs').value)),fat:Math.max(0,num($('fat').value))});save();render()}
function removeFood(i){s.foods.splice(i,1);save();render()}
function addWater(ml){s.water.push({date:today(),ml});save();render()}
function calc(){let a=num($('ca').value),h=num($('ch').value),w=num($('cw').value);if(a<18||!h||!w)return $('calcResult').textContent='Enter valid adult measurements.';let b=10*w+6.25*h-5*a+num($('sex').value);$('calcResult').textContent='BMI '+(w/(h/100)**2).toFixed(1)+' · Estimated BMR '+Math.round(b)+' kcal · TDEE '+Math.round(b*num($('act').value))+' kcal/day. Estimates vary.'}
function progress(){let m=s.metrics,latest=m.at(-1);return '<span class="tag">Measurements</span><h1>Progress</h1>'+card('Log body metrics','<div class="row">'+field('Weight kg','mw',latest?.weight||s.profile.weight)+field('Waist cm','mwa',latest?.waist||'')+'</div><div class="row">'+field('Chest cm','mc')+field('Body fat % (optional estimate)','bf')+'</div>'+btn('Save measurements','logMetric()'))+card('Weight trend',chart(m.map(x=>x.weight),'kg'))+card('Strength trend','<select id="strengthEx" onchange="strength()">'+library.map(n=>'<option>'+esc(n)+'</option>').join('')+'</select><div id="strengthChart">'+strengthHtml(library[0])+'</div>')+card('Reports',report())+card('Progress photos','<label>Add photo<input type="file" accept="image/*" onchange="photo(this)"></label>'+s.photos.map((p,i)=>'<div class="line"><img alt="Progress photo" style="width:100%;max-height:260px;object-fit:contain" src="'+esc(p.data)+'"><small>'+esc(p.date)+'</small>'+btn('Delete','deletePhoto('+i+')','secondary')+'</div>').join(''))+card('Workout history',s.workouts.slice().reverse().map(w=>'<div class="line">'+esc(w.name)+' · '+esc(w.date)+'</div>').join('')||'<p class="muted">Finish a workout to see it here.</p>');
}
function quickLogWeight(){let weight=num($('quickWeight').value);if(weight<=0)return alert('Enter a valid weight.');s.metrics.push({date:today(),weight,waist:0,chest:0,fat:0});s.profile.weight=weight;save();render()}
function logMetric(){let weight=num($('mw').value);if(weight<=0)return alert('Enter a valid weight.');s.metrics.push({date:today(),weight,waist:num($('mwa').value),chest:num($('mc').value),fat:num($('bf').value)});s.profile.weight=weight;save();render()}
function chart(vals,unit){if(!vals.length)return '<p class="muted">No entries yet.</p>';let min=Math.min(...vals),max=Math.max(...vals),pts=vals.map((v,i)=>[15+i*270/Math.max(1,vals.length-1),85-(v-min)*65/Math.max(1,max-min)]);return '<svg viewBox="0 0 300 100" role="img" aria-label="Trend chart"><polyline fill="none" stroke="#a8ef59" stroke-width="3" points="'+pts.map(p=>p.join(',')).join(' ')+'"/>'+pts.map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="3" fill="#a8ef59"/>').join('')+'</svg><small>Latest '+vals.at(-1)+' '+unit+' · '+vals.length+' entries</small>'}
function strengthHtml(n){return chart(s.workouts.flatMap(w=>w.ex.filter(e=>e.name===n).map(e=>Math.max(0,...e.sets.filter(t=>t.done).map(t=>t.weight)))),'kg')}
function strength(){ $('strengthChart').innerHTML=strengthHtml($('strengthEx').value)}
function report(){let days=n=>{let cutoff=Date.now()-n*86400000;return s.workouts.filter(w=>Date.parse(w.date)>=cutoff)};let pr={};s.workouts.forEach(w=>w.ex.forEach(e=>e.sets.filter(t=>t.done).forEach(t=>{pr[e.name]=Math.max(pr[e.name]||0,t.weight)})));return '<p>Last 7 days · '+days(7).length+' workouts</p><p>Last 30 days · '+days(30).length+' workouts</p><h3>Best logged weights</h3>'+Object.entries(pr).filter(([n,v])=>v>0).map(([n,v])=>'<div class="line">'+esc(n)+' · '+v+' kg</div>').join('')}
function photo(input){let f=input.files[0];if(!f)return;let r=new FileReader();r.onload=()=>{let im=new Image();im.onload=()=>{let c=document.createElement('canvas'),scale=Math.min(1,900/Math.max(im.width,im.height));c.width=im.width*scale;c.height=im.height*scale;c.getContext('2d').drawImage(im,0,0,c.width,c.height);s.photos.push({date:today(),data:c.toDataURL('image/jpeg',0.7)});if(!save())s.photos.pop();render()};im.src=r.result};r.readAsDataURL(f)}
function deletePhoto(i){if(confirm('Delete this photo?')){s.photos.splice(i,1);save();render()}}
function more(){return '<h1>More</h1>'+[['Scan','Body check-in, AI review and adaptive schedule'],['Calendar','Schedule, goals and achievements'],['Coach','Training and recovery suggestions'],['Library','Exercise instructions and videos'],['Community','Friends, groups and trainer messaging'],['Settings','Profile, appearance and backups']].map(([p,d])=>card(p,'<p class="muted">'+d+'</p>'+btn('Open','go(\''+p+'\')','secondary'))).join('')+(session?btn('Resume workout',"go(\'Session\')"):'')}
function calendar(){return '<span class="tag">Weekly schedule</span><h1>Calendar</h1>'+card('Training week',names.map((n,i)=>'<div class="line">'+['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'][i]+' · '+n+'</div>').join('')+'<small>Today’s plan follows the weekday unless you set a start date.</small>'+field('Optional cycle start date','start',s.start,'date')+btn('Save start date','startDate()'))+card('Goals',field('Goal','goal','','text')+btn('Add goal','addGoal()')+s.goals.map((g,i)=>'<div class="line"><label><input class="check" type="checkbox" '+(g.done?'checked':'')+' onchange="toggleGoal('+i+')"> '+esc(g.name)+'</label></div>').join(''))+card('Achievements','<p>'+s.workouts.length+' workouts completed</p><p>'+streak()+' day training streak</p>'+(s.workouts.length>=1?'<span class="pill">First workout</span>':'<small>Complete a workout to earn your first badge.</small>'))}
function startDate(){s.start=$('start').value;save();render()}
function addGoal(){let n=$('goal').value.trim();if(n){s.goals.push({name:n,done:false});save();render()}}
function toggleGoal(i){s.goals[i].done=!s.goals[i].done;save()}
function streak(){let days=new Set(s.workouts.map(w=>w.date)),d=new Date(),n=0;function local(x){return x.getFullYear()+'-'+String(x.getMonth()+1).padStart(2,'0')+'-'+String(x.getDate()).padStart(2,'0')}if(!days.has(local(d)))d.setDate(d.getDate()-1);while(days.has(local(d))){n++;d.setDate(d.getDate()-1)}return n}
function coach(){let last=s.sleep.at(-1);return '<span class="tag">Local suggestions</span><h1>Coach & recovery</h1>'+card('Training guidance','<p>Goal · Fat loss + muscle gain</p><p>Keep most sets 2–3 reps short of failure. Increase weight when every set reaches the top of its rep range with good form.</p>'+btn('View training plan',"go(\'Train\')"))+card('Recovery check-in',field('Hours slept','hours',last?.hours||'', 'number','min="0" max="24" step="0.5"')+'<label>Fatigue</label><select id="fatigue"><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option></select>'+btn('Save check-in','checkIn()')+'<p id="advice">'+(last?esc(last.advice):'Log sleep and fatigue for a simple recovery suggestion.')+'</p>')+card('AI coach','<p class="muted">An online AI service is not connected. The guidance above uses local rules.</p>')}
function checkIn(){let hours=num($('hours').value),fatigue=$('fatigue').value;if(hours<=0||hours>24)return alert('Enter valid sleep hours.');let advice=hours<7||fatigue==='high'?'Consider a rest day or lighter training today.':'If you feel recovered, follow your planned session.';s.sleep.push({date:today(),hours,fatigue,advice});save();$('advice').textContent=advice}
function community(){return '<h1>Community</h1>'+card('Online features','<p>Friends, leaderboards, community groups and trainer messaging require a connected account and server. They are not available in this offline version.</p>')}
function settings(){let p=s.profile;return '<h1>Settings</h1>'+card('Local profile',field('Name','pn',p.name,'text')+field('Age','pa',p.age)+field('Height cm','ph',p.height)+field('Weight kg','pw',p.weight)+field('Protein target g','pp',p.protein)+'<label>Display units</label><select id="unit"><option value="kg" '+(p.unit==='kg'?'selected':'')+'>kg</option><option value="lb" '+(p.unit==='lb'?'selected':'')+'>lb</option></select><label><input id="dark" class="check" type="checkbox" '+(p.dark?'checked':'')+'> Dark mode</label><p>'+btn('Save profile','profileSave()')+'</p><small>Profile is stored on this device. Online login and registration are not connected.</small>')+card('Backup & privacy','<p>Export a copy of your data. Photos and health entries are stored locally and included in backups.</p>'+btn('Export backup','exportData()')+'<label>Restore backup<input type="file" accept=".json,application/json" onchange="importData(this)"></label><small>Browser storage can be cleared by iOS. Keep a backup. Online sync and push reminders require a hosted service.</small>')+card('Reminders','<p class="muted">For reliable reminders on iPhone, set a recurring reminder in the Reminders app. Background notifications are not connected here.</p>')}
function profileSave(){let p=s.profile;p.name=$('pn').value.trim()||'Athlete';p.age=num($('pa').value)||25;p.height=num($('ph').value)||170;let newWeight=num($('pw').value)||70;if(newWeight!==p.weight)s.metrics.push({date:today(),weight:newWeight,waist:0,chest:0,fat:0});p.weight=newWeight;p.protein=num($('pp').value)||110;p.unit=$('unit').value;p.dark=$('dark').checked;save();render()}
function exportData(){let url=URL.createObjectURL(new Blob([JSON.stringify(s)],{type:'application/json'})),a=document.createElement('a');a.href=url;a.download='gymmate-backup-'+today()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
async function importData(input){try{let v=JSON.parse(await input.files[0].text());if(!v.profile||!['workouts','foods','metrics','water','sleep','custom','photos','goals'].every(k=>Array.isArray(v[k])))throw Error();if(confirm('Replace current data with this backup?')){s=v;save();render()}}catch{alert('Invalid GymMate backup.')}}
if('serviceWorker' in navigator && location.protocol==='https:')navigator.serviceWorker.register('./sw.js').catch(()=>{});
render();

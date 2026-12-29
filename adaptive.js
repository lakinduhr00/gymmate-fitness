// Local schedule adaptation uses logged training and recovery, never photo estimates.
function adaptiveDay(){
 let base=baseDayIndex(),a=s.adaptive;
 if(!a?.enabled)return base;
 let td=today(),last=s.workouts.slice().reverse().find(w=>names.slice(0,6).includes(w.name));
 if(last?.date===td)return names.indexOf(last.name);
 let check=s.sleep.slice().reverse().find(x=>x.date===td);
 if(check&&(check.fatigue==='high'||check.hours<6))return 6;
 if(!last)return base;
 let gap=Math.round((Date.parse(td)-Date.parse(last.date))/86400000);
 if(gap===1&&names.indexOf(last.name)===5)return 6;
 return (names.indexOf(last.name)+1)%6;
}
function adaptivePlan(i){
 let c=s.sleep.slice().reverse().find(x=>x.date===today());
 let reduce=s.adaptive?.enabled&&c&&(c.fatigue==='medium'||c.hours<7);
 return plans[i].map(([n,sets,lo,hi])=>[n,reduce?Math.max(2,sets-1):sets,lo,hi]);
}
function scanView(){
 let last=s.metrics.at(-1),a=s.adaptive||{},scan=s.scans?.at(-1);
 return '<span class="tag">Body check-in</span><h1>Body scan</h1>'+
 card('Measurements',field('Weight (kg)','scanWeight',s.profile.weight,'number','step="0.1"')+field('Waist (cm)','scanWaist',last?.waist||'','number','step="0.1"')+
 field('Sleep last night (hours)','scanSleep','','number','step="0.5" min="0" max="24"')+
 '<label>Recovery</label><select id="scanFatigue"><option value="low">Feeling fresh</option><option value="medium">Some fatigue</option><option value="high">Very fatigued</option></select>'+
 '<label><input id="adaptEnabled" class="check" type="checkbox" '+(a.enabled?'checked':'')+'> Adjust schedule automatically from recovery and workout logs</label><p>'+btn('Save check-in','saveScan()')+'</p>')+
 card('Optional progress photo','<p class="muted">Photo stays on this device until you explicitly send it to AI. A photo cannot reliably measure body fat.</p><input type="file" accept="image/*" onchange="scanPhoto(this)">'+(scan?.photo?'<img alt="Latest check-in" style="width:100%;max-height:240px;object-fit:contain" src="'+esc(scan.photo)+'">':''))+
 card('AI review','<p class="muted">Send the latest check-in and recent workout summary to OpenAI for general training suggestions. Include a photo only if you choose. API usage may incur charges.</p>'+
 '<label><input type="checkbox" class="check" id="sendPhoto"> Include latest photo</label><p><label><input type="checkbox" class="check" id="aiConsent"> I agree to send these details to OpenAI</label></p>'+btn('Request AI review','requestAI()')+'<p id="aiResult" role="status">'+esc(s.aiReview||'')+'</p>')+
 card('Schedule status','<p>'+(a.enabled?'Automatic recovery adjustments enabled.':'Automatic adjustments off.')+'</p><p>Today · '+names[adaptiveDay()]+'</p><small>High fatigue or under 6 hours sleep suggests rest. Moderate fatigue or under 7 hours sleep reduces sets. Weight and waist are tracked over time.</small>');
}
function saveScan(){
 let w=num($('scanWeight').value),wa=num($('scanWaist').value),h=num($('scanSleep').value),f=$('scanFatigue').value;
 if(w<=0||h<=0||h>24||wa<0)return alert('Enter valid weight and sleep hours.');
 s.profile.weight=w;s.metrics.push({date:today(),weight:w,waist:wa,chest:0,fat:0});
 s.sleep.push({date:today(),hours:h,fatigue:f,advice:f==='high'?'Consider rest today.':'Adjust to how recovered you feel.'});
 s.adaptive={enabled:$('adaptEnabled').checked};
 save();render();
}
function scanPhoto(input){
 let f=input.files[0];if(!f)return;
 let r=new FileReader();r.onload=()=>{let im=new Image();im.onload=()=>{
 let c=document.createElement('canvas'),scale=Math.min(1,900/Math.max(im.width,im.height));c.width=im.width*scale;c.height=im.height*scale;c.getContext('2d').drawImage(im,0,0,c.width,c.height);
 s.scans??=[];s.scans.push({date:today(),photo:c.toDataURL('image/jpeg',0.7)});if(!save())s.scans.pop();render();
 };im.src=r.result};r.readAsDataURL(f);
}
async function requestAI(){
 if(!$('aiConsent').checked)return alert('Consent is required before sending your check-in.');
 let photo=$('sendPhoto').checked?s.scans?.at(-1)?.photo:null;
 if($('sendPhoto').checked&&!photo)return alert('Add a photo first.');
 let out=$('aiResult');out.textContent='Requesting review…';
 let payload={profile:{age:s.profile.age,height:s.profile.height,weight:s.profile.weight},metrics:s.metrics.slice(-4),recovery:s.sleep.slice(-3),workouts:s.workouts.slice(-6).map(w=>({name:w.name,date:w.date,ex:w.ex.map(e=>({name:e.name,sets:e.sets.filter(t=>t.done).map(t=>({weight:t.weight,reps:t.reps}))}))})),photo};
 try{
 let r=await fetch('./api/coach',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
 if(!r.ok)throw Error();let data=await r.json();if(!data.review)throw Error();
 s.aiReview=data.review;save();out.textContent=data.review;
 }catch{out.textContent='AI is unavailable. This version needs the GymMate AI server and an OpenAI API account. Your check-in remains saved locally.'}
}

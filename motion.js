// Illustrative joint poses. Coordinates use a 240 × 170 canvas.
const pose=(head,shoulder,hip,elbow,wrist,knee,ankle)=>({head,shoulder,hip,elbow,wrist,knee,ankle});
const upright=pose([112,28],[112,47],[112,91],[119,70],[120,92],[113,119],[114,146]);
const motions={
 press:[pose([48,90],[68,98],[128,99],[78,118],[84,91],[153,111],[156,146]),pose([48,90],[68,98],[128,99],[73,73],[75,44],[153,111],[156,146])],
 shoulder:[upright,pose([112,28],[112,47],[112,91],[121,30],[120,7],[113,119],[114,146])],
 raise:[upright,pose([112,28],[112,47],[112,91],[133,48],[155,48],[113,119],[114,146])],
 curl:[upright,pose([112,28],[112,47],[112,91],[120,70],[101,48],[113,119],[114,146])],
 overhead:[pose([112,28],[112,47],[112,91],[113,22],[103,42],[113,119],[114,146]),pose([112,28],[112,47],[112,91],[113,22],[113,2],[113,119],[114,146])],
 lying:[pose([48,90],[68,98],[128,99],[73,73],[52,70],[153,111],[156,146]),pose([48,90],[68,98],[128,99],[73,73],[75,44],[153,111],[156,146])],
 row:[pose([77,51],[91,62],[132,91],[95,86],[96,111],[126,119],[121,146]),pose([77,51],[91,62],[132,91],[119,65],[108,83],[126,119],[121,146])],
 fly:[pose([77,51],[91,62],[132,91],[97,85],[98,108],[126,119],[121,146]),pose([77,51],[91,62],[132,91],[81,61],[63,60],[126,119],[121,146])],
 squat:[upright,pose([98,62],[103,79],[135,113],[121,88],[112,69],[101,115],[112,146])],
 hinge:[upright,pose([72,57],[87,70],[133,94],[93,94],[97,119],[125,119],[114,146])],
 lunge:[upright,pose([112,49],[112,68],[113,110],[120,88],[120,107],[91,115],[87,146])],
 calf:[upright,pose([112,20],[112,39],[112,83],[119,62],[120,84],[113,111],[126,139])],
 plank:[pose([49,93],[67,104],[126,112],[65,129],[84,139],[151,123],[180,139])],
 deadbug:[pose([45,124],[64,132],[120,134],[70,105],[71,80],[131,104],[161,105]),pose([45,124],[64,132],[120,134],[48,113],[25,105],[150,134],[177,139])]
};
const guides={
 'DB Bench Press':['press','Lie on a stable bench with feet planted. Hold dumbbells beside your chest.','Press up smoothly, keeping wrists stacked over elbows.','Lower with control to a comfortable depth.'],
 'Incline DB Press':['press','Set a stable bench to a low incline and plant your feet.','Press the dumbbells up from upper-chest level.','Lower slowly. Use flat press if the bench cannot incline.'],
 'DB Shoulder Press':['shoulder','Sit or stand tall with dumbbells at shoulder height.','Press overhead without leaning back.','Lower to shoulder height with control.'],
 'Lateral Raise':['raise','Stand tall with light dumbbells at your sides.','Raise arms out to the sides to about shoulder height.','Lower slowly with a slight bend in your elbows.'],
 'DB Overhead Triceps Extension':['overhead','Hold a dumbbell overhead with both hands.','Bend your elbows to lower it behind your head.','Straighten your elbows without swinging.'],
 'Barbell Row':['row','Hinge at your hips with knees slightly bent.','Pull the bar toward your lower ribs.','Lower the bar while keeping your torso steady.'],
 'One-arm DB Row':['row','Support one hand on the bench and hinge forward.','Pull the dumbbell toward your hip.','Lower slowly and repeat on both sides.'],
 'Reverse Fly':['fly','Hinge forward with a neutral back and light weights.','Raise arms outward with a soft elbow bend.','Lower under control without swinging.'],
 'EZ Curl':['curl','Stand tall holding the EZ bar with elbows near your sides.','Curl the bar upward without rocking.','Lower slowly until arms are comfortably extended.'],
 'Hammer Curl':['curl','Hold dumbbells at your sides with palms facing inward.','Curl with a neutral grip and steady elbows.','Lower slowly.'],
 'Goblet Squat':['squat','Hold one dumbbell at your chest and plant your feet.','Bend knees and hips to sit down comfortably.','Push through your feet to stand.'],
 'Romanian Deadlift':['hinge','Stand with weights in front of your thighs and knees soft.','Push hips back with weights close to your legs.','Stand by extending your hips, keeping your back steady.'],
 'Reverse Lunge':['lunge','Stand tall holding dumbbells at your sides.','Step back and bend both knees within a comfortable range.','Push through the front foot to return. Alternate sides.'],
 'Calf Raise':['calf','Stand tall holding weights near your sides.','Rise onto the balls of your feet.','Lower heels slowly. Use support for balance if needed.'],
 'Plank':['plank','Place elbows under shoulders and extend your legs.','Brace your abdomen and keep a straight body line.','Breathe steadily and stop when form fades.'],
 'DB Floor Press':['press','Lie on the floor with knees bent and dumbbells beside your chest.','Press the weights upward.','Lower until upper arms gently touch the floor.'],
 'Lying DB Triceps Extension':['lying','Lie on a bench holding light dumbbells above your chest.','Bend elbows to lower the weights beside your head.','Straighten elbows with upper arms steady.'],
 'Chest-supported DB Row':['row','Lie chest-down on a stable incline bench.','Pull dumbbells toward your ribs.','Lower slowly. Use a supported one-arm row if no incline is available.'],
 'DB Curl':['curl','Stand with palms facing forward and elbows near your sides.','Curl dumbbells without swinging.','Lower with control.'],
 'DB Split Squat':['lunge','Take a split stance with feet planted.','Bend both knees to lower straight down.','Push up through your front foot. Finish both sides.'],
 'Dead Bug':['deadbug','Lie on your back with arms up and knees bent.','Extend opposite arm and leg while keeping your lower back comfortable.','Return and alternate sides.']
};
function tiltPress(p){
 let a=25*Math.PI/180,c=Math.cos(a),s=Math.sin(a),origin=[128,99],out={};
 for(let k of Object.keys(p)){let [x,y]=p[k];out[k]=['head','shoulder','hip','elbow','wrist'].includes(k)?[128+(x-origin[0])*c-(y-origin[1])*s,99+(x-origin[0])*s+(y-origin[1])*c]:p[k]}
 return out;
}
motions.incline=motions.press.map(tiltPress);
motions.supported=[
 pose([75,54],[89,66],[131,96],[91,90],[94,115],[140,123],[146,146]),
 pose([75,54],[89,66],[131,96],[111,64],[108,84],[140,123],[146,146])
];
motions.split=[
 pose([112,28],[112,47],[112,91],[119,70],[120,92],[88,119],[78,146]),
 pose([112,49],[112,68],[112,111],[119,88],[120,109],[84,113],[78,146])
];
guides['Incline DB Press'][0]='incline';
guides['Chest-supported DB Row'][0]='supported';
guides['DB Split Squat'][0]='split';
function motionArt(name){
 let g=guides[name];if(!g)return '';
 let key=g[0],frames=motions[key],moving=frames.length>1;
 let sequence=moving?[0,1,1,0,0]:[0,0,0,0,0],times='0;0.42;0.52;0.94;1';
 const val=(fn)=>sequence.map(i=>fn(frames[Math.min(i,frames.length-1)])).join(';');
 const anim=(attr,fn)=>'<animate attributeName="'+attr+'" values="'+val(fn)+'" keyTimes="'+times+'" dur="3.2s" repeatCount="indefinite"/>';
 const chain=(keys,color,width,offset=0)=>{let fn=p=>keys.map(k=>p[k].join(',')).join(' ');return '<polyline points="'+fn(frames[0])+'" fill="none" stroke="'+color+'" stroke-width="'+width+'" stroke-linecap="round" stroke-linejoin="round">'+anim('points',fn)+'</polyline>'};
 let bench=['press','lying'].includes(key)?'<path d="M39 109 H140 M52 109 V147 M130 109 V147" stroke="#667e91" stroke-width="5" stroke-linecap="round"/>':'';
 if(key==='incline'||key==='supported')bench='<path d="M38 72 L131 115 M56 82 V147 M124 113 V147" stroke="#667e91" stroke-width="5" stroke-linecap="round"/>';
 if(name==='DB Floor Press'||key==='deadbug'||key==='plank')bench='';
 let head='<circle cx="'+frames[0].head[0]+'" cy="'+frames[0].head[1]+'" r="10" fill="#d9a57e">'+anim('cx',p=>p.head[0])+anim('cy',p=>p.head[1])+'</circle>';
 let limb=chain(['shoulder','elbow','wrist'],'#a8ef59',7)+chain(['hip','knee','ankle'],'#75a9d9',8);
 let body=chain(['head','shoulder','hip'],'#e4edf3',11);
 let weight=['plank','deadbug','lunge','squat','calf'].includes(key)?'':'<g><animateTransform attributeName="transform" type="translate" values="'+val(p=>p.wrist.join(' '))+'" keyTimes="'+times+'" dur="3.2s" repeatCount="indefinite"/><path d="M-10 0 H10 M-9 -5 V5 M9 -5 V5" stroke="#f5c66b" stroke-width="4" stroke-linecap="round"/></g>';
 return '<div class="motion"><svg viewBox="0 0 240 170" role="img" aria-label="Illustrative movement for '+name+'"><path d="M20 150 H220" stroke="#536879" stroke-width="2"/>'+bench+body+limb+head+weight+'</svg><small>Illustration · '+(key==='plank'?'hold position':'slow movement loop')+'</small>'+(moving?'<button class="secondary motion-toggle" onclick="toggleMotion(this)">Pause</button>':'')+'</div><ol class="steps">'+g.slice(1).map(t=>'<li>'+t+'</li>').join('')+'</ol>';
}
function toggleMotion(button){
 let svg=button.parentElement.querySelector('svg');
 if(svg.animationsPaused()){svg.unpauseAnimations();button.textContent='Pause'}else{svg.pauseAnimations();button.textContent='Play'}
}

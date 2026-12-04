// Octacore IDs are product-scoped; they do not change Mekseal JTxx identities.
export const PART_LABELS=[
 {id:'2E',name:'MS Flat · 75 × 6 × 1090',point:[.02,.136,0],side:'right',row:.12},
 {id:'2F',name:'MS Flat Gussets · 50 × 5 × 50',point:[-.005,.10,-.49],side:'left',row:.22},
 {id:'2A',name:'MS Flats · 50 × 5 · 691 Cut',point:[-.005,-.08,.44],side:'right',row:.40},
 {id:'2C',name:'MS Flat · 50 × 5 × 830',point:[-.005,-.30,0],side:'left',row:.60},
 {id:'2D',name:'Outward Flats · 50 × 5 × 80 (2)',point:[-.005,-.30,-.51],side:'left',row:.47},
 {id:'2B',name:'Round Bar · Ø16 × 1050',point:[-.0025,-.499,0],side:'right',row:.81},
];
export const JOINTS=[
 {id:'JT01',name:'5 mm Flush Fillet · 150 mm',point:[-.0025,.1325,-.44],side:'left',row:.15,parts:'2F.1 + 2A.1 + 2F.2 / 2E',type:'5 mm flush fillet weld',status:'Confirmed: 150 mm continuous run (50 + 50 + 50) at this joint. 2E shifted 5 mm deckward to expose the weld ledge. Also two 50 mm square butt runs on FRONT and two on BACK between 2F and 2A: 200 mm per joint group.'},
 {id:'JT02',name:'5 mm Flush Fillet · 150 mm',point:[-.0025,.1325,.44],side:'right',row:.15,parts:'2F.3 + 2A.2 + 2F.4 / 2E',type:'5 mm flush fillet weld',status:'Confirmed: 150 mm continuous run (50 + 50 + 50) at this joint. 2E shifted 5 mm deckward to expose the weld ledge. Also two 50 mm square butt runs on FRONT and two on BACK between 2F and 2A: 200 mm per joint group.'},
 {id:'JT03',name:'2A.1–2C · Centre Flat',point:[-.005,-.30,-.415],side:'left',row:.59,parts:'2D.1 / 2A.1 / 2C',parent:'JT03',type:'Square butt weld',status:'Confirmed centre-location pair: 2D–2A and 2A–2C, each 50 mm front and 50 mm back. Total 100 mm front + 100 mm back at this location. Explicit flush weld faces on both sides.'},
 {id:'JT04',name:'2A.2–2C · Centre Flat',point:[-.005,-.30,.415],side:'right',row:.59,parts:'2C / 2A.2 / 2D.2',parent:'JT04',type:'Square butt weld',status:'Confirmed centre-location pair: 2D–2A and 2A–2C, each 50 mm front and 50 mm back. Total 100 mm front + 100 mm back at this location. Explicit flush weld faces on both sides.'},
 {id:'JT05',name:'Rod / Flat · 50 Front + 50 Back',point:[-.0025,-.4885,-.44],side:'left',row:.83,parts:'2A.1 / 2B',type:'Front and back fillet welds',status:'Confirmed: continuous 50 mm front and 50 mm back, 100 mm at this rod joint. Rod centred on 5 mm flat: 5.5 mm projection each face. Existing nominal 5 mm fillet leg retained.'},
 {id:'JT06',name:'Rod / Flat · 50 Front + 50 Back',point:[-.0025,-.4885,.44],side:'right',row:.83,parts:'2A.2 / 2B',type:'Front and back fillet welds',status:'Confirmed: continuous 50 mm front and 50 mm back, 100 mm at this rod joint. Rod centred on 5 mm flat: 5.5 mm projection each face. Existing nominal 5 mm fillet leg retained.'},
 {id:'JT07',name:'2F.1 · Outer Gusset',point:[-.005,.105,-0.465],side:'left',row:.27,parts:'2F.1 / 2A.1 / 2E',parent:'JT01',type:'Square butt weld',status:'Confirmed: 50 mm top-to-bottom on FRONT and 50 mm on BACK. Two gusset seams give 100 mm front plus 100 mm back in JT01. Flush square butt; no fillet bead or assumed penetration.'},
 {id:'JT08',name:'2F.2 · Inner Gusset',point:[-.005,.105,-0.415],side:'left',row:.39,parts:'2F.2 / 2A.1 / 2E',parent:'JT01',type:'Square butt weld',status:'Confirmed: 50 mm top-to-bottom on FRONT and 50 mm on BACK. Two gusset seams give 100 mm front plus 100 mm back in JT01. Flush square butt; no fillet bead or assumed penetration.'},
 {id:'JT09',name:'2F.3 · Inner Gusset',point:[-.005,.105,0.415],side:'right',row:.39,parts:'2F.3 / 2A.2 / 2E',parent:'JT02',type:'Square butt weld',status:'Confirmed: 50 mm top-to-bottom on FRONT and 50 mm on BACK. Two gusset seams give 100 mm front plus 100 mm back in JT02. Flush square butt; no fillet bead or assumed penetration.'},
 {id:'JT10',name:'2F.4 · Outer Gusset',point:[-.005,.105,0.465],side:'right',row:.27,parts:'2F.4 / 2A.2 / 2E',parent:'JT02',type:'Square butt weld',status:'Confirmed: 50 mm top-to-bottom on FRONT and 50 mm on BACK. Two gusset seams give 100 mm front plus 100 mm back in JT02. Flush square butt; no fillet bead or assumed penetration.'},
];
for(let i=0;i<5;i++)JOINTS.push({id:'JT'+String(11+i).padStart(2,'0'),name:'Top Mounting Station '+(i+1),point:[.050,.130,-.44+.22*i],parts:'2E / rim-angle mounting stack'+((i===0||i===4)?' / 2A flange':''),type:'Future bolted interface',status:'Hardware and fabric stack not installed; mounting detail to confirm'});
for(let i=0;i<5;i++)JOINTS.push({id:'JT'+String(16+i).padStart(2,'0'),name:'Centre-Flat Attachment Station '+(i+1),point:[0,-.30,-.44+.22*i],parts:'2C / future seal attachment'+((i===0||i===4)?' / 2A':''),type:'Future bolted interface',status:'Hardware and fabric layers not installed; detail to confirm'});
JOINTS.push(
 {id:'JT21',name:'2A.1–2D.1 · Outward Flat',point:[-.005,-.30,-.465],side:'left',row:.71,parts:'2A.1 / 2D.1',parent:'JT03',type:'Square butt weld',status:'Confirmed centre-location pair: 2D–2A and 2A–2C, each 50 mm front and 50 mm back. Total 100 mm front + 100 mm back at this location. Explicit flush weld faces on both sides.'},
 {id:'JT22',name:'2A.2–2D.2 · Outward Flat',point:[-.005,-.30,.465],side:'right',row:.71,parts:'2A.2 / 2D.2',parent:'JT04',type:'Square butt weld',status:'Confirmed centre-location pair: 2D–2A and 2A–2C, each 50 mm front and 50 mm back. Total 100 mm front + 100 mm back at this location. Explicit flush weld faces on both sides.'}
);
export function annotationLayer({THREE,host,camera}){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');
 svg.setAttribute('aria-label','Part and joint callouts');Object.assign(svg.style,{position:'absolute',inset:'0',width:'100%',height:'100%',pointerEvents:'none'});host.appendChild(svg);
 let mode='parts';
 function update(){const {width:w,height:h}=host.getBoundingClientRect();svg.setAttribute('viewBox',`0 0 ${w} ${h}`);svg.setAttribute('width',w);svg.setAttribute('height',h);svg.replaceChildren();if(mode==='off')return;
 const f=Math.max(10,Math.min(18,w/82)),bw=Math.min(w*.245,330),bh=f*3.2;
 const el=(tag,attrs,text)=>{const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);if(text)n.textContent=text;svg.appendChild(n);return n;};
 const defs=el('defs',{});defs.innerHTML='<marker id="leaderArrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 0 0 L 10 5 L 0 10 Z" fill="#e8c77a"/></marker>';
 el('text',{x:w*.035,y:h*.045,fill:'#f2f5f3','font-family':'Arial, sans-serif','font-size':f*1.35,'font-weight':'700'},'PETRODEK LMS-1000 OCTACORE');
 el('text',{x:w*.035,y:h*.045+f*1.8,fill:'#d5e1da','font-family':'Arial, sans-serif','font-size':f},mode==='parts'?'Item 2 · Hold Down Bar — Drawing Part References':'Item 2 · Joint References — Octacore Scope');
 const list=mode.startsWith('rod-')?JOINTS.filter(j=>j.id===mode.split(':')[1]).map(j=>({...j,side:'left',row:.2,point:[mode.startsWith('rod-front')?-.006:.001,j.point[1],j.point[2]],name:'50 mm '+(mode.startsWith('rod-front')?'Front':'Back')+' Fillet · 5 mm Leg'})):mode.startsWith('butt-')?JOINTS.filter(j=>j.parent===mode.split(':')[1]).sort((a,b)=>a.point[2]-b.point[2]).map((j,i)=>({...j,side:(mode.startsWith('butt-front')?i===0:i!==0)?'left':'right',row:.2,point:[mode.startsWith('butt-front')?-.005:0,j.point[1],j.point[2]],name:'Square Butt · 50 mm '+(mode.startsWith('butt-front')?'Front':'Back')})):mode.startsWith('joint:')?JOINTS.filter(j=>j.id===mode.slice(6)).map(j=>({...j,side:'left',row:.16})):mode==='parts'?PART_LABELS:mode==='joints'?JOINTS.filter(j=>!j.type.startsWith('Future')):JOINTS.filter(j=>j.type.startsWith('Future')).map((j,i)=>({...j,side:i<5?'left':'right',row:.18+(i%5)*.15}));
 for(const q of list){const p=new THREE.Vector3(...q.point).project(camera),px=(p.x+1)*w/2,py=(1-p.y)*h/2;
 const x=q.side==='left'?w*.025:w-w*.025-bw,y=q.row*h;
 const ex=q.side==='left'?x+bw:x,ey=y+bh/2;
 el('path',{d:`M ${ex} ${ey} L ${ex+(q.side==='left'?12:-12)} ${ey} L ${px} ${py}`,fill:'none',stroke:'#e8c77a','stroke-width':1.5,'marker-end':'url(#leaderArrow)'});
 el('rect',{x,y,width:bw,height:bh,rx:5,fill:'#193329','fill-opacity':'.94',stroke:'#6d897a','stroke-width':1});
 el('text',{x:x+10,y:y+f*1.3,fill:'#f0d28d','font-family':'Arial, sans-serif','font-size':f*1.1,'font-weight':'700'},q.id);
 el('text',{x:x+10,y:y+f*2.55,fill:'#f5f7f4','font-family':'Arial, sans-serif','font-size':f*.82},q.name);
 }
 }
 return {svg,update,get mode(){return mode;},setMode(v){mode=v;update();}};
}

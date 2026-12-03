// Current review register. Keep aligned with the named source/spec files.
// Approved geometry and intentionally omitted components are not open defects.
export const REVIEW_GROUPS=[
 {title:'Pins and centring',items:[
  {id:'jt05-centring',title:'JT05 · P09 centring inside P07',text:'P07 has 106 mm internal clearance around the 90 mm P09 channel: 8 mm remains on each side. Define lateral centring and any internal spacers without clamping the pivot.',targets:[['mechanism','Scissor detail']],source:'README.md — JT05 headless shoe-pivot retention'},
  {id:'pin-fits',title:'JT05 / JT06 · Final pin and cotter dimensions',text:'Confirm shaft fits, cross-hole strength and positions, cotter sizes and operating endplay. Current review holes are Ø3.2 mm at 4 / 126 mm on the 130 mm pin. Model cotter clearance is about 2.9 mm each side at JT05 and 0.9 mm at JT06; external washers are modelled at 2.5 mm thick.',targets:[['JT05','JT05'],['JT06','JT06']],source:'jt06-double-cotter-pin.js; cad/jt06-pin-validation.json'},
  {id:'jt07-pin',title:'JT07 · Threaded pin and lock nut',text:'Finalise the 140 mm review pin, M10 × 1.5 × 25 mm threaded end, nut type/height, washer dimensions and retention strength. Keep the threads outside the bearing seats and define the axial clamping load path.',targets:[['JT07','JT07']],source:'jt07-threaded-pin.js; jt07-bearing-spec.json'}
 ]},
 {title:'Bearings and contacts',items:[
  {id:'bearing-seats',title:'JT07 · Bearing-ring seats and load path',text:'Define which scissor member locates each bearing ring and how loads reach the pin. A positive outer-ring seat or an intended rolling track is not yet represented. Nominal width closure alone does not verify bearing function.',targets:[['mechanism','Scissor detail'],['JT07','JT07']],source:'bearing-function-review.json'},
  {id:'bearing-selection',title:'JT07 · Complete bearing specification',text:'The certificate supplies the 10 × 30 × 9 mm envelope. Confirm the full designation, seals, material, lubrication, load ratings and suitability for slow oscillation. Compare a correctly mounted ball bearing with a suitable plain bush before selecting a replacement.',targets:[['JT07','JT07']],source:'bearing-function-review.json; jt07-bearing-spec.json'},
  {id:'bearing-washers',title:'JT07 · Internal washer contact diameter',text:'The nominal 1 mm thickness closes the 110 mm stack. The current 20 mm OD / 10.5 mm bore is a review envelope: confirm the inner-ring face dimensions, seal clearance and seating so the washer does not bridge the rings or bind rotation.',targets:[['JT07','JT07']],source:'jt07-bearing-spec.json; bearing-function-review.json'},
  {id:'toe-contact',title:'JT12 · P09 toe-to-rim contact',text:'Confirm the actual mating surface, contact/wear detail and maintained contact under load. The linkage study assumes the curved toe touches the rim’s shell-facing plane; its earlier graphical 4 mm stand-off is not a physical contact condition.',targets:[['P09','P09'],['mechanism','Scissor detail']],source:'linkage-study/README.md; TankLab joint register JT12'}
 ]},
 {title:'Motion, springs and fabric',items:[
  {id:'rounded-holes',title:'JT07 · Rounded fabrication hole locations',text:'The active 249.9 / 253.1 mm hole locations meet the accepted ±1 mm theoretical height criterion. The whole-mm proposal, 251 / 254 mm from the respective tops, predicts about ±1.14 mm and needs acceptance of the revised theoretical allowance. Fabrication tolerances remain separate.',targets:[['P09','P09'],['P10','P10']],source:'linkage-study/JT07_Whole_mm_Comparison.json'},
  {id:'pusher-forces',title:'P14 / P16 · Spring forces and contact pressure',text:'Verify installed deflection, preload, contact force, stresses and fatigue through 100–350 mm rim space. The displayed spring forms and contact positions are geometric review poses, not validated force or life results.',targets:[['P14','P14'],['P16','P16']],source:'README.md — Source and review limits; tanklab/primary-seal.js'},
  {id:'three-station',title:'Three-station shoe · Loaded motion and clearances',text:'Check all three stations together with unequal local rim gaps, gravity, buoyancy, friction, tolerances and full swept clearances. Confirm height retention, shoe alignment and freedom from binding. The current asset displays one middle station.',targets:[['mechanism','Scissor detail']],source:'motion-study-basis.json; linkage-study/JT07_Analysis.json'},
  {id:'fabric-development',title:'P02 · Final fabric development and clamping',text:'Confirm the developed width, clamping return, slack and tension across the full gap range and the selected shoe level. The displayed sag is a review profile; the installed fabric must clear the moving mechanism and clamp securely.',targets:[['iso','Assembly']],source:'README.md — Fabric and shoe position; seal-section.js'}
 ]},
 {title:'Tank fit and fabrication',items:[
  {id:'tank-datums',title:'P01 · Tank-specific height and clearances',text:'Set the lower shoe extension from each tank’s design liquid level while retaining the approved 100 mm top projection at the upper P08 position. Check immersion, above-liquid extension, applicable project requirements, secondary-seal space and high-roof travel. The lower P08 settings also need fabric/contact clearance checks.',targets:[['P01','P01'],['P08','P08']],source:'motion-study-basis.json'},
  {id:'manufacturing-details',title:'P04 / P07–P10 · Manufacturing details',text:'Resolve sheet thicknesses, hole fits, bend radii, tooling and tolerances. P08 source pivot holes are Ø10; installed model bores are Ø10.5 review values. P04 channel proportions and Ø12 clearance holes remain review dimensions.',targets:[['P04','P04'],['P08','P08']],source:'README.md; drawings/p08-rim-bracket/README.md; part factories'},
  {id:'clamp-closure',title:'P03 / P04 · Full-shoe and tank clamp layout',text:'Finalise end-clamp closure, circumferential repeats, laps and quantities. The displayed three rim channels describe this cropped section; the source full-shoe end-clamp closure and full-tank take-off are not released.',targets:[['P03','P03'],['P04','P04']],source:'README.md — Two-bolt rim clamping channels; tanklab/primary-seal.js'}
 ]}
];
export const DEFERRED_REVIEWS=[
 {id:'jt16',title:'JT16 · Adjacent shoe-plate lap',text:'Connection and hardware details are deferred by user instruction; do not infer fasteners.'},
 {id:'jt17',title:'JT17 · Primary barrier closure',text:'Closure or splice details, if required, are deferred by user instruction; do not assume a splice in a seamless barrier.'}
];
export function mountPendingReviews(onInspect){
 const root=document.getElementById('pending-reviews');
 const count=REVIEW_GROUPS.reduce((n,g)=>n+g.items.length,0);
 const el=(tag,cls,value)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(value)e.textContent=value;return e;};
 const heading=el('h2',null,'Pending design reviews');heading.id='pending-review-heading';root.append(heading);
 root.append(el('p','review-intro',`${count} open items for the current Mekseal model. Open a group to review its items and inspect the related parts.`));
 REVIEW_GROUPS.forEach((group,i)=>{
  const d=el('details','review-group');d.open=i===0;
  d.append(el('summary',null,`${group.title} · ${group.items.length}`));const list=el('ul','review-list');
  for(const item of group.items){
   const row=el('li','review-item');row.dataset.reviewId=item.id;row.append(el('h3',null,item.title),el('p',null,item.text));
   const actions=el('div','review-actions');
   for(const [target,label] of item.targets){const b=el('button','review-inspect',`Inspect ${label}`);b.type='button';b.dataset.reviewTarget=target;b.addEventListener('click',()=>onInspect(target));actions.append(b);}
   row.append(actions);list.append(row);
  }
  d.append(list);root.append(d);
 });
 const deferred=el('details','review-group review-deferred');deferred.append(el('summary',null,`Deferred by request · ${DEFERRED_REVIEWS.length}`));
 const dl=el('ul','review-list');for(const item of DEFERRED_REVIEWS){const row=el('li','review-item');row.dataset.deferredId=item.id;row.append(el('h3',null,item.title),el('p',null,item.text));dl.append(row);}deferred.append(dl);root.append(deferred);
 const jump=document.getElementById('review-jump');jump.textContent=`Pending design reviews · ${count}`;
 root.dataset.openReviewCount=String(count);root.dataset.deferredCount=String(DEFERRED_REVIEWS.length);
}

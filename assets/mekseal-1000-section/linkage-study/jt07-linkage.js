// Millimetres, radial X from rim toward shell, +Y up, upper deck Y=0.
// Convert to the section's metres/+X inward frame at the rendering boundary.
// Approved theoretical height tolerance: +/-1 mm. JT12 contact is provisional.
export const JT07_PATTERN=Object.freeze({
  p09FromStraightTop:249.9,p09FromJT05:234.9,p09LocalCrossingY:.1,
  p09LocalCrossingX:15,p10FromTop:253.1,p10FromJT06:233.1,
  p10LocalCrossingY:-103.1,boreDiameterReview:10.5,
  shoeTopAboveRimAngle:100,minimumGap:100,nominalGap:200,maximumGap:350,
  acceptedTheoreticalVerticalError:1,
});
export function solveJT07(gap){
  const p=JT07_PATTERN;
  if(!Number.isFinite(gap)||gap<p.minimumGap||gap>p.maximumGap)
    throw new RangeError('JT07 rim space must be 100–350 mm');
  const R=50/(Math.PI/2),outerR=R+1,K=R+1-15,L=485;
  const shoeInset=.5+1.2192+2+30;
  const angle=Math.asin((gap-shoeInset-outerR)/Math.hypot(L,K))+Math.atan2(K,L);
  const cx=30,cy=20,ax=gap-shoeInset,xx=ax-p.p09FromJT05*Math.sin(angle);
  const rad=p.p10FromJT06**2-(xx-cx)**2;
  if(rad<=0)throw new Error('JT07 cannot close on selected branch');
  const xy=cy-Math.sqrt(rad),ay=xy+p.p09FromJT05*Math.cos(angle);
  const targetA=225-(175-25+25/Math.SQRT2+37.5);
  const drift=ay-targetA;
  return {units:'mm',frame:'+X from rim toward shell; +Y up; upper deck Y=0',
    gap,shoePivot:[ax,ay,0],rimPivot:[cx,cy,0],crossing:[xx,xy,0],
    p09Angle:angle,p10Angle:Math.atan2(xx-cx,cy-xy),
    shoeTop:225+drift,verticalError:drift,
    withinTheoreticalTolerance:Math.abs(drift)<=p.acceptedTheoreticalVerticalError,
    contactAssumption:'Reversed P09 outer curled toe touches rim shell-facing plane, no 4 mm display clearance'};
}

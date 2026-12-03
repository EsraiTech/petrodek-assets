import {RIM_BRACKET} from './tanklab/rim-bracket.js';
import {SHOE_SCISSOR} from './tanklab/shoe-scissor.js';
import {RIM_SCISSORS} from './tanklab/rim-scissors.js';
import {JT07_BEARING} from './jt07-bearings.js';
// P10 straddles the OUTSIDE faces of P08 at JT06. The same pair surrounds
// P09 and the bearings at JT07. Do not substitute P08's internal width.
const innerSpan=RIM_BRACKET.bodyWidth;
const bearingWasherThickness=(innerSpan-SHOE_SCISSOR.channelWidth-2*JT07_BEARING.width)/2;
if(bearingWasherThickness<=0)throw new Error('JT07 axial stack has no washer space');
export const JT07_STACK=Object.freeze({
 innerSpan,p10InnerHalfSpan:innerSpan/2,
 p10Thickness:RIM_SCISSORS.thickness,
 outerSpan:innerSpan+2*RIM_SCISSORS.thickness,
 outerWebFaceSpan:innerSpan+2*RIM_SCISSORS.thickness,
 returnTipEnvelope:innerSpan+2*RIM_SCISSORS.flangeDepth,
 shoeOuterWidth:SHOE_SCISSOR.channelWidth,bearingWidth:JT07_BEARING.width,
 bearingWasherThickness,rimBracketInsideWidth:innerSpan-2*RIM_BRACKET.thickness,
 nominalP08toP10StandOff:0,fitStatus:'Nominal face seating; running clearance and tolerances pending',
});

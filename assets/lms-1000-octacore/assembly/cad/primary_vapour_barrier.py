"""0.4 mm TPU-coated fabric strip; mm, +Y up, +X deckward, +Z tangential."""
import math
import FreeCAD as A
import Part
V=A.Vector

def create_barrier(rear_landing_x=2.0,bottom_y=-379.0,length=3000.0,thickness=.4,free_edge_x=75.0,centre_bend_radius=5.0):
 # Bend radius and tangential length are review layout values, not blank-release dimensions.
 x0=rear_landing_x+thickness/2
 cy=-thickness/2-centre_bend_radius;cx=x0+centre_bend_radius;R=centre_bend_radius+thickness/2;r=centre_bend_radius-thickness/2;z=-length/2
 P=lambda x,y:V(x,y,z)
 outer_top=P(cx,0);outer_left=P(rear_landing_x,cy);inner_left=P(rear_landing_x+thickness,cy);inner_top=P(cx,-thickness)
 edges=[Part.makeLine(P(free_edge_x,0),outer_top),Part.Arc(outer_top,P(cx-R/math.sqrt(2),cy+R/math.sqrt(2)),outer_left).toShape(),Part.makeLine(outer_left,P(rear_landing_x,bottom_y)),Part.makeLine(P(rear_landing_x,bottom_y),P(rear_landing_x+thickness,bottom_y)),Part.makeLine(P(rear_landing_x+thickness,bottom_y),inner_left),Part.Arc(inner_left,P(cx-r/math.sqrt(2),cy+r/math.sqrt(2)),inner_top).toShape(),Part.makeLine(inner_top,P(free_edge_x,-thickness)),Part.makeLine(P(free_edge_x,-thickness),P(free_edge_x,0))]
 strip=Part.Face(Part.Wire(edges)).extrude(V(0,0,length));assert strip.isValid() and len(strip.Solids)==1
 developed=free_edge_x-cx+centre_bend_radius*math.pi/2+(cy-bottom_y)
 assert abs(strip.Volume-developed*thickness*length)<1e-4
 return strip,{'name':'Primary Vapour Barrier','material':'TPU-coated fabric','colour':'Dark grey','thicknessMM':thickness,'lengthMM':length,'topFreeEdgeXMM':free_edge_x,'topLandingYMM':0,'bottomEdgeYMM':bottom_y,'centreBendRadiusMM':centre_bend_radius,'developedWidthMM':developed,'radiusStatus':'5 mm presentation bend; final blank and bend allowance not yet released','topMountStatus':'Under 2E for review; rim angle and upper fastening hardware not instantiated'}

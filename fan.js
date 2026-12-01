"use strict";
// Local +y points out of the grille. The rotor therefore sweeps the x/z plane.
const Fan = (() => {
  const hubZ = 42, radius = 24;
  const steel = ["#b2d2ce","#749b9c","#4b747c","#35564f"];
  const ivory = ["#fff0ce","#f3d7a9","#cda97c","#9d795c"];
  const steps = 20; // One 120-degree interval covers three identical blades.
  const pitch = 2*Math.PI/3;

  function create(solid, metal, canvas) {
    function stand(x,y,z) {
      const r = Math.hypot(x,y*1.35);
      if (z <= 7) {
        const edge = [15,19,20,20,19,17,14,10][z];
        if (r>edge) return;
        if (z<=1) return "#293c41";
        if (z>=4 && Math.abs(x-8)<3 && y>4 && y<9) return "#dd754c";
        return metal(x,y,r,z===3?ivory:steel);
      }
      const neck = Math.hypot(x, y+5);
      if (neck < (z<=11?6:3.5)) return metal(x,y+5,neck,z<=11?ivory:steel);
    }
    function housing(x,y,z) {
      const dz=z-hubZ, r=Math.hypot(x,dz);
      if (y>=-14 && y<=1 && r<10+(y+8)*.23)
        return metal(x,-dz,r,steel);
      if (y>=-3 && y<=4 && r<=radius+1 && r>radius-.75)
        return metal(x,-dz,r,ivory);
      if (y===-6 && r<=radius && Math.min(Math.abs(x-dz),Math.abs(x+dz))<1.6)
        return "#789295";
    }
    function grille(x,y,z) {
      const dz=z-hubZ,r=Math.hypot(x,dz);
      if (r>radius+.8) return;
      // Shallow convex guard with a rolled rim, radial wires and a brass hub badge.
      const depth=5+3*(1-r/radius);
      if (Math.abs(y-depth)>1.15) return;
      if (r<4.7) return r<3.2 ? "#cf9469" : "#ebc79a";
      if (r>radius-1) return metal(x,-dz,r,ivory);
      if (Math.abs(r-16)<.72) return "#788e89";
      const wire=Math.abs(Math.sin(4*Math.atan2(dz,x)))*r/4;
      if (wire<.70) return "#748d87";
    }
    function blades(step) {
      const slices=[];
      for(let z=hubZ-radius+2;z<=hubZ+radius-2;z++) {
        // Narrow strips keep the animated rotor much smaller than square slice planes.
        const plane=canvas(2*radius+1,7),ctx=plane.getContext("2d");
        const dz=z-hubZ;
        let used=false;
        for(let x=-radius;x<=radius;x++) {
          const r=Math.hypot(x,dz);
          if(r<3 || r>radius-2) continue;
          const a=Math.atan2(dz,x)-step*pitch/steps-.4-r*.028;
          const sector=Math.atan2(Math.sin(3*a),Math.cos(3*a))/3;
          const width=.54*Math.sqrt(Math.max(0,1-((r-13)/10)**2));
          if(Math.abs(sector)>width) continue;
          ctx.fillStyle=sector<-.26?"#ffbf84":sector>.24?"#b5573f":"#ef8c5c";
          ctx.fillRect(x+radius,3,1,3);used=true;
        }
        if(used) slices.push({z,plane});
      }
      return slices;
    }
    const phases=Array.from({length:steps},(_,i)=>blades(i));
    const face=p=>p.angle;
    return [
      {slices:solid([0,hubZ],stand),turn:()=>0},
      {slices:solid([hubZ-radius-1,hubZ+radius+1],housing),turn:face},
      {slicesFor:p=>phases[Math.round(((p.rotor||0)/pitch%1+1)%1*steps)%steps],turn:face},
      {slices:solid([hubZ-radius-1,hubZ+radius+1],grille),turn:face}
    ];
  }
  return {create};
})();

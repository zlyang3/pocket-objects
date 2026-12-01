"use strict";
// All parts share a ground pivot. Positive local y is the object's forward axis.
const Desk = (() => {
  function canvas(w, h) {
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    return c;
  }

  // Sample a solid at integer heights once; rotation reuses those horizontal slices.
  function solid(range, paint) {
    const slices = [];
    const size = 85;
    for (let z = range[0]; z <= range[1]; z++) {
      const plane = canvas(size, size);
      const ctx = plane.getContext("2d");
      let used = false;
      for (let y = -42; y <= 42; y++) {
        for (let x = -42; x <= 42; x++) {
          const color = paint(x, y, z);
          if (!color) continue;
          ctx.fillStyle = color;
          ctx.fillRect(x + 42, y + 42, 1, 1);
          used = true;
        }
      }
      if (used) slices.push({z, plane});
    }
    return slices;
  }

  function metal(x, y, r, tones) {
    const normal = (x * .84 + y * .54) / Math.max(r, 1);
    return tones[normal < -.63 ? 0 : normal < -.13 ? 1 : normal < .64 ? 2 : 3];
  }
  const enamel = ["#bef4c5", "#82d3a7", "#46aa86", "#287861"];
  const brass = ["#fff0a9", "#e7b769", "#bd824c", "#815036"];
  function lampBase(x, y, z) {
    const r = Math.hypot(x,y);
    if (z <= 7) {
      const limit = [18,21,22,22,21,20,18,15][z];
      if (r > limit) return;
      if (z < 2) return "#283e36";
      if (z === 3) return metal(x,y,r,brass);
      if (r > limit - 2) return metal(x,y,r,enamel);
      if (z > 5 && Math.hypot(x-9,y-7) < 2.4) return "#f3cd85";
      return "#76bd95";
    }
    if (r < (z < 12 ? 7 : 4)) return metal(x,y,r,z < 12 ? brass : enamel);
  }
  function lampArm(x,y,z) {
    const cy = z < 33 ? -(z-14)*.65 : -12.35 + (z-33)*.52;
    const r = Math.hypot(x, y-cy);
    if (r < (Math.abs(z-33) < 3 ? 4.8 : 2.8))
      return metal(x,y-cy,r,Math.abs(z-33)<3 ? brass : enamel);
  }
  function shade(x,y,z) {
    // Axis of the cone points forward and slightly downward.
    const dz = z-57, t = .866*y-.5*dz, v = .5*y+.866*dz;
    if (t < -5 || t > 23) return;
    const r = Math.hypot(x,v);
    const radius = t < 0 ? 4.6 : 6+t*.53 + (t>20 ? 1.2 : 0);
    if (r > radius) return;
    if (t < 0) return metal(x,v,r,brass);
    if (t > 4 && r < radius-2.1) {
      if (t < 17 && r < 5 && t > 7) return "#fff3ae";
      if (r < radius-3.7) return;
      return "#ffd37c";
    }
    if (t > 20) return metal(x,v,r,brass);
    return metal(x,v,r,enamel);
  }

  const objects = {};
  async function load() {
    const img = new Image();
    img.src = rallySource;
    await img.decode();
    const car = Array.from({length:23}, (_,z) => {
      const w = img.width/23, plane = canvas(w,img.height);
      plane.getContext("2d").drawImage(img,z*w,0,w,img.height,0,0,w,img.height);
      return {z,plane};
    });
    objects.lamp = [
      {slices:solid([0,17],lampBase), turn:() => 0},
      {slices:solid([14,57],lampArm), turn:p => p.angle},
      {slices:solid([29,65],shade), turn:p => p.angle}
    ];
    objects.fan = Fan.create(solid, metal, canvas);
    objects.rally = [{slices:car,turn:p=>p.angle}];
  }
  function draw(ctx, id, x, y, pose) {
    drawParts(ctx, objects[id], x, y, pose);
  }
  function drawParts(ctx, parts, x, y, pose) {
    const {scale=1, gap=1, lift=0, squeeze=.68} = pose;
    const pieces=parts.flatMap(part => (part.slicesFor ? part.slicesFor(pose) : part.slices).map(layer => ({
      layer, angle:part.turn(pose)
    })));
    // Global height order keeps the moving shade and its support correctly occluded.
    pieces.sort((a,b) => a.layer.z-b.layer.z);
    ctx.save();
    ctx.translate(Math.round(x),Math.round(y-lift));
    ctx.scale(scale,scale);
    ctx.imageSmoothingEnabled=false;
    for (const {layer:{z,plane},angle} of pieces) {
      ctx.save();
      ctx.translate(0,-Math.round(z*gap));
      ctx.scale(1,squeeze);
      ctx.rotate(angle);
      ctx.drawImage(plane,-Math.floor(plane.width/2),-Math.floor(plane.height/2));
      ctx.restore();
    }
    ctx.restore();
  }
  const heading = (dx,dy) => Math.atan2(-dx,dy);
  const wrap = a => Math.atan2(Math.sin(a),Math.cos(a));
  return {load,draw,drawParts,canvas,heading,wrap};
})();

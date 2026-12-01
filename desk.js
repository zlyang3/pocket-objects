"use strict";
const bench = (() => {
  const canvas=document.querySelector("#desk"), ctx=canvas.getContext("2d");
  const labels={lamp:["折臂台灯","移动鼠标，让灯光跟着你走"],rally:["拉力小车","点击桌面，让小车转头开过去"],fan:["桌面电风扇","点击桌面或按空格启动扇叶"]};
  const state={id:"lamp",x:200,y:186,angle:-1.1,gap:1,exploded:false,
               target:{x:284,y:207},rotor:0,speed:0,powered:false,ready:false};
  let last=0, previousView="";
  const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
  function reset(id=state.id) {
    Object.assign(state,{id,x:200,y:id==="rally"?164:192,angle:{lamp:-1.12,rally:-.85,fan:-.28}[id],
                         rotor:0,speed:0,powered:false,
                         gap:1,exploded:false,target:id==="lamp"?{x:287,y:222}:{x:200,y:164}});
    document.querySelector("#explode").setAttribute("aria-pressed","false");
    document.querySelector("#explode span").textContent="拆开切片";
  }
  function select(id) {
    reset(id);
    document.querySelectorAll(".choice").forEach(b=>{
      b.classList.toggle("active",b.dataset.id===id);
      b.setAttribute("aria-pressed",String(b.dataset.id===id));
    });
    document.querySelector("#stageName").textContent=labels[id][0];
    document.querySelector("#hint").textContent=labels[id][1];
    canvas.setAttribute("aria-label",labels[id].join("，"));
    document.querySelector("#exportText").textContent=id==="rally"
      ? "在 Codex 里，把鼠标移到小车上，它就会原地转圈。"
      : id==="fan" ? "在 Codex 里，把鼠标移到风扇上，网罩里的扇叶就会转起来。"
      : "在 Codex 里，把鼠标移到台灯上，灯头会绕着固定的底座转一圈。";
    document.querySelector("#status").textContent="";
  }
  function point(x,y) {
    state.target=state.id==="lamp"?{x:clamp(x,5,395),y:clamp(y,5,272)}:
                                   {x:clamp(x,73,327),y:clamp(y,104,213)};
  }
  function fromEvent(e) {
    const r=canvas.getBoundingClientRect();
    point((e.clientX-r.left)*canvas.width/r.width,(e.clientY-r.top)*canvas.height/r.height);
  }
  canvas.addEventListener("pointermove",e=>{if(state.id==="lamp") fromEvent(e)});
  function toggleFan() {
    state.powered=!state.powered;
    document.querySelector("#hint").textContent=state.powered?"点击桌面或按空格关闭风扇":labels.fan[1];
  }
  canvas.addEventListener("pointerdown",e=>{
    if(state.id==="fan") toggleFan();
    else fromEvent(e);
  });
  canvas.addEventListener("keydown",e=>{
    if(state.id==="fan"){
      if(e.code==="Space" || e.key==="Enter"){
        e.preventDefault();
        if(!e.repeat) toggleFan();
      }
      return;
    }
    const v={ArrowLeft:[-24,0],ArrowRight:[24,0],ArrowUp:[0,-24],ArrowDown:[0,24]}[e.key];
    if(v){e.preventDefault();point(state.target.x+v[0],state.target.y+v[1]);}
  });
  document.querySelectorAll(".choice").forEach(b=>b.onclick=()=>select(b.dataset.id));
  document.querySelector("#reset").onclick=()=>select(state.id);
  document.querySelector("#explode").onclick=e=>{
    state.exploded=!state.exploded;
    e.currentTarget.setAttribute("aria-pressed",String(state.exploded));
    e.currentTarget.querySelector("span").textContent=state.exploded?"合起切片":"拆开切片";
  };
  function motion(dt) {
    const dx=state.target.x-state.x, dy=state.target.y-state.y;
    const lamp=state.id==="lamp";
    if(state.id==="fan"){
      state.speed+=((state.powered?3.8:0)-state.speed)*(1-Math.exp(-3.5*dt));
      if(state.speed<.01 && !state.powered) state.speed=0;
      state.rotor=(state.rotor+state.speed*dt)%(Math.PI*2);
    } else if(lamp || Math.hypot(dx,dy)>.2) {
      const diff=Desk.wrap(Desk.heading(dx,dy/.68)-state.angle);
      state.angle+=clamp(diff,-dt*(lamp?6:4.2),dt*(lamp?6:4.2));
      if(!lamp && Math.abs(diff)<.18) {
        const d=Math.hypot(dx,dy);
        const step=Math.min(d,dt*Math.min(96,25+2*d));
        state.x+=dx/d*step;state.y+=dy/d*step;
      }
    }
    const desired=state.exploded?(state.id==="rally"?3.6:2.85):1;
    state.gap+=(desired-state.gap)*(1-Math.exp(-8*dt));
  }
  function oval(x,y,rx,ry,color){
    ctx.fillStyle=color;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,2*Math.PI);ctx.fill();
  }
  function paint() {
    ctx.fillStyle="#203d39";ctx.fillRect(0,0,400,278);
    ctx.strokeStyle="#2c4840";ctx.lineWidth=.6;
    ctx.beginPath();
    for(let x=-540;x<940;x+=32){
      ctx.moveTo(x,0);ctx.lineTo(x+502,278);
      ctx.moveTo(x,0);ctx.lineTo(x-502,278);
    }
    ctx.stroke();
    const lamp=state.id==="lamp";
    const tall=state.id!=="rally";
    const spread=(state.gap-1)/(tall?1.85:2.6);
    const scale=tall?1.93-spread*.97:1.6-spread*.22;
    const gx=state.x;
    const gy=tall?state.y+16*spread:state.y+(Math.max(176,state.y)-state.y)*spread;
    oval(gx+5,gy+4,lamp?42:36,lamp?20:13,"#152f2cc4");
    if(lamp){
      const dx=-Math.sin(state.angle),dy=Math.cos(state.angle)*.68;
      const distance=Math.min(160,Math.hypot(state.target.x-gx,(state.target.y-gy)/.68));
      const tx=gx+dx*distance,ty=gy+dy*distance;
      const spreadFade=1-spread;
      ctx.save();ctx.globalAlpha=spreadFade;
      const cone=ctx.createRadialGradient(tx,ty,0,tx,ty,48);
      cone.addColorStop(0,"#f9d48780");cone.addColorStop(.42,"#e9c57859");cone.addColorStop(1,"#d9d58a00");
      ctx.save();ctx.translate(tx,ty);ctx.scale(1,.54);ctx.translate(-tx,-ty);
      ctx.fillStyle=cone;ctx.fillRect(tx-48,ty-48,96,96);ctx.restore();
      ctx.fillStyle="#efda8d0e";ctx.beginPath();
      ctx.moveTo(gx+dx*18*scale,gy-43*scale+dy*18*scale);
      ctx.lineTo(tx-23,ty+4);ctx.lineTo(tx+23,ty+4);ctx.closePath();ctx.fill();ctx.restore();
    } else if(state.id==="rally" && Math.hypot(state.target.x-gx,state.target.y-gy)>2){
      ctx.strokeStyle="#eeb579";ctx.lineWidth=1;ctx.beginPath();
      ctx.ellipse(state.target.x,state.target.y,7,3,0,0,2*Math.PI);ctx.stroke();
    }
    Desk.draw(ctx,state.id,gx,gy,{angle:state.angle,rotor:state.rotor,gap:state.gap,scale});
  }
  function tick(t) {
    const dt=Math.min(.05,(t-last)/1000);last=t;
    motion(dt);
    // Redraw only when a change can be seen on the logical pixel grid.
    const view=[state.id,Math.round(state.x),Math.round(state.y),Math.round(state.angle*1000),
                Math.round(state.gap*1000),Math.round(state.rotor*1000),state.target.x,state.target.y].join(",");
    if(view!==previousView){paint();previousView=view;}
    requestAnimationFrame(tick);
  }
  Desk.load().then(()=>{
    select("lamp");
    document.querySelectorAll(".choice").forEach(b=>{
      const thumb=b.querySelector("canvas");
      Desk.draw(thumb.getContext("2d"),b.dataset.id,44,64,{angle:b.dataset.id==="fan"?-.28:-1.07,scale:b.dataset.id==="rally"?1:.86});
    });
    state.ready=true;document.querySelector("#download").disabled=false;
    requestAnimationFrame(tick);
  }).catch(err=>{document.querySelector("#status").textContent="素材加载失败："+err.message});
  document.querySelector("#download").onclick=async e=>{
    const b=e.currentTarget, id=state.id, status=document.querySelector("#status");
    b.disabled=true;status.textContent="正在生成动作图集…";
    try {
      const blob=await PetExport.pack(id);
      const url=URL.createObjectURL(blob);
      const a=document.createElement("a");a.href=url;a.download="pocket-"+id+".zip";a.click();
      setTimeout(()=>URL.revokeObjectURL(url),30000);
      status.textContent="解压到 ~/.codex/pets/ 后，在 Codex 中选择它。";
    } catch(err){status.textContent="导出失败："+err.message;}
    finally{b.disabled=false;}
  };
  return {state,select,point,paint,motion};
})();

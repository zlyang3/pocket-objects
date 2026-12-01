"use strict";
const bench = (() => {
  const canvas=document.querySelector("#desk"), ctx=canvas.getContext("2d");
  const state={id:"lamp",ready:false};
  const sheets=new Map();
  let entered=false, start=performance.now(), previous=-1;
  function select(id){
    state.id=id;entered=false;start=performance.now();previous=-1;
    for(const button of document.querySelectorAll(".choice")){
      const selected=button.dataset.id===id;
      button.classList.toggle("active",selected);
      button.setAttribute("aria-pressed",String(selected));
      if(selected) document.querySelector("#stageName").textContent=button.querySelector("b").textContent;
    }
    document.querySelector("#status").textContent="";
  }
  document.addEventListener("languagechange",()=>{
    document.querySelector("#stageName").textContent=document.querySelector(".choice.active b").textContent;
    document.querySelector("#status").textContent="";
  });
  function play(hover){
    entered=hover;start=performance.now();previous=-1;
  }
  function pointer(e){
    const r=canvas.getBoundingClientRect();
    const x=(e.clientX-r.left)*400/r.width, y=(e.clientY-r.top)*278/r.height;
    const inside=Math.abs(x-200)<96 && Math.abs(y-139)<104;
    if(inside!==entered)play(inside);
  }
  canvas.onpointermove=pointer;canvas.onpointerdown=pointer;
  canvas.onpointerleave=()=>play(false);
  document.querySelector("#hover").onclick=()=>play(true);
  document.querySelector("#reset").onclick=()=>play(false);
  for(const b of document.querySelectorAll(".choice"))b.onclick=()=>select(b.dataset.id);
  function tick(t){
    const cell=PetExport.previewCell(entered,t-start);
    if(cell!==previous){
      ctx.fillStyle="#203d39";ctx.fillRect(0,0,400,278);ctx.imageSmoothingEnabled=false;
      ctx.drawImage(sheets.get(state.id),cell%8*192,Math.floor(cell/8)*208,192,208,104,35,192,208);
      previous=cell;
    }
    requestAnimationFrame(tick);
  }
  Desk.load().then(()=>{
    for(const b of document.querySelectorAll(".choice")){
      const id=b.dataset.id,sheet=PetExport.atlas(id);
      sheets.set(id,sheet);
      const thumb=b.querySelector("canvas").getContext("2d");
      thumb.imageSmoothingEnabled=false;thumb.drawImage(sheet,0,0,192,208,8,0,72,78);
    }
    state.ready=true;document.querySelector("#download").disabled=false;
    requestAnimationFrame(tick);
  }).catch(err=>document.querySelector("#status").textContent=err.message);
  document.querySelector("#download").onclick=async e=>{
    const b=e.currentTarget, id=state.id, status=document.querySelector("#status");
    b.disabled=true;status.textContent=UI.text("Building the animation sheet…");
    try {
      const blob=await PetExport.pack(id);
      const url=URL.createObjectURL(blob);
      const a=document.createElement("a");a.href=url;a.download="pocket-"+id+".zip";a.click();
      setTimeout(()=>URL.revokeObjectURL(url),30000);
      status.textContent=UI.text("Extract into ~/.codex/pets/ and select it in Codex.");
    } catch(err){status.textContent=UI.text("Export failed: ")+err.message;}
    finally{b.disabled=false;}
  };
  return {state,select};
})();

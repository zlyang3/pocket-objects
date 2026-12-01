"use strict";
(() => {
  const $=id=>document.getElementById(id);
  const data=()=>({name:$("name").value.trim(),prompt:$("prompt").value.trim(),image:source,
    parts:parts.map(p=>({...p})),idle:$("idle").value.trim(),hover:$("hover").value.trim()});
  let source="", parts=[], project=crypto.randomUUID(), revision=null, step=0;
  let sheet=null, mode="idle", clock=0, seq=0, artSeq=0;
  const message=t=>{$("message").textContent=t;};
  function invalidate(){
    revision=null;sheet=null;seq++;
    $("approve").checked=false;$("zip").disabled=true;
  }
  function go(n){
    step=n;message("");
    document.querySelectorAll("[data-step]").forEach(el=>el.hidden=Number(el.dataset.step)!==n);
    document.querySelectorAll(".steps li").forEach((el,i)=>{
      if(i===n)el.setAttribute("aria-current","step");else el.removeAttribute("aria-current");
    });
    const playing=n===2 && sheet!==null;
    $("motion").hidden=!playing;$("playControls").hidden=!playing;
    $("reference").hidden=playing || !source;$("empty").hidden=!!source;
    $("pins").classList.toggle("edit",n===1);
    $("pins").hidden=n===0;
  }
  function paintParts(){
    $("pins").replaceChildren();$("parts").replaceChildren();
    parts.forEach((p,i)=>{
      const pin=document.createElement("span");pin.className="pin";pin.textContent=i+1;
      pin.style.left=(p.x*100)+"%";pin.style.top=(p.y*100)+"%";$("pins").append(pin);
      const line=document.createElement("div");line.className="part";
      const num=document.createElement("b");num.textContent=i+1;
      const field=document.createElement("input");field.type="text";field.value=p.label;
      field.setAttribute("aria-label",UI.text("Part ")+(i+1));field.placeholder=UI.text("Part name, e.g. left reel");
      field.oninput=()=>{p.label=field.value;invalidate();};
      const remove=document.createElement("button");remove.textContent=UI.text("Remove");
      remove.onclick=()=>{parts.splice(i,1);invalidate();paintParts();};
      line.append(num,field,remove);$("parts").append(line);
    });
  }
  $("pins").onclick=e=>{
    if(step!==1)return;
    const r=e.currentTarget.getBoundingClientRect();
    parts.push({x:(e.clientX-r.left)/r.width,y:(e.clientY-r.top)/r.height,label:""});
    invalidate();paintParts();$("parts").lastElementChild.querySelector("input").focus();
  };
  function save(blob,name){
    const a=document.createElement("a");const url=URL.createObjectURL(blob);
    a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
  }
  async function copy(text){
    try{await navigator.clipboard.writeText(text);message(UI.text("Copied. Paste into your Codex chat."));}
    catch{message(UI.text("Copy this text:\n")+text);}
  }
  $("copyArt").onclick=()=>{
    const name=$("name").value.trim(),prompt=$("prompt").value.trim();
    if(!name&&!prompt)return message(UI.text("Describe an object or the change you want first."));
    const lines=[
      source?UI.text("Edit the attached image. Change only the details I specify and preserve the remaining silhouette, colors, and part relationships."):UI.text("Generate one concept image of an object for a desktop pet."),
      name && UI.text("Object: ")+name,
      prompt && UI.text("My instructions: ")+prompt,
      UI.text("Unless I specify another style, draw a retro pixel-art game prop with stepped edges, flat colors, and two or three shades per material. Use a few bright pixels for metal highlights. Avoid photographic textures, realistic product renders, and soft gradients."),
      UI.text("Show the whole object against a contrasting solid background. Choose a view that keeps its main parts recognizable at pet size. Deliver one image and wait for my approval before slicing.")
    ];
    copy(lines.filter(Boolean).join("\n"));
  };
  async function readImage(url){
    if(!/^data:image\/(?:png|jpeg|webp);base64,/i.test(url))throw Error(UI.text("Choose a PNG, JPEG, or WebP image."));
    const image=new Image();image.src=url;await image.decode();return image;
  }
  function asData(file){return new Promise((resolve,reject)=>{
    const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;
    reader.readAsDataURL(file);
  });}
  function onFile(id,action){
    $(id).onchange=async e=>{
      const f=e.target.files[0];e.target.value="";if(!f)return;
      try{await action(f);}catch(err){message(UI.text("Import failed: ")+err.message);}
    };
  }
  onFile("photo",async file=>{
    const token=++artSeq,url=await asData(file);await readImage(url);if(token!==artSeq)return;
    invalidate();parts=[];source=url;$("art").src=url;paintParts();
    if(!$("name").value)$("name").value=file.name.replace(/\.[^.]+$/,"");
    go(0);
  });
  ["name","prompt","idle","hover"].forEach(k=>$(k).oninput=invalidate);
  $("confirmArt").onclick=()=>{
    if(!source || !$("name").value.trim())return message(UI.text("Import the approved image and enter an object name."));
    go(1);
  };
  $("backArt").onclick=()=>go(0);$("backRig").onclick=()=>{seq++;go(1);};
  $("brief").onclick=()=>{
    const work=data();
    if(!work.idle || !work.hover)return message(UI.text("Describe idle and hover motion, including which parts stay fixed."));
    if(parts.some(p=>!p.label.trim()))return message(UI.text("Name each marker or remove the ones you do not need."));
    revision??=crypto.randomUUID();
    const brief={format:"pocket-brief-1",project,revision,...work};
    save(new Blob([JSON.stringify(brief)],{type:"application/json"}),"pocket-brief.json");go(2);
  };
  onFile("resume",async file=>{
    const b=JSON.parse(await file.text());
    if(b.format!=="pocket-brief-1" || !b.project || !b.revision || !Array.isArray(b.parts))
      throw Error(UI.text("Choose a pocket-brief.json downloaded from this studio."));
    await readImage(b.image);artSeq++;invalidate();source=b.image;$("art").src=source;
    for(const k of ["name","idle","hover","prompt"])$(k).value=b[k]||"";
    parts=b.parts;project=b.project;revision=b.revision;paintParts();go(2);
  });
  $("copyBuild").onclick=()=>copy(UI.text("Read the attached pocket-brief.json and prepare the materials using AUTHORING.md in the Pocket Objects repository. ")+
    UI.text("Inspect the approved image, markers, and idle and hover descriptions. Create aligned part slices and a rig, run tools/build_material.py, and return material.json for preview in the studio."));
  async function makeAtlas(m){
    const [w,h,count]=m.size;
    if(![w,h,count].every(v=>Number.isInteger(v)&&v>0) || m.format!=="pocket-material-1")
      throw Error(UI.text("Invalid material format or slice dimensions."));
    const valid=(frames,n)=>Array.isArray(frames)&&frames.length===n&&frames.every(i=>Number.isInteger(i)&&i>=0&&i<m.poses.length);
    if(!valid(m.idle,6)||!valid(m.hover,5))throw Error(UI.text("Provide six idle and five hover pose indices."));
    const poses=await Promise.all(m.poses.map(async url=>{
      const img=await readImage(url);
      if(img.width!==count*w || img.height!==h)throw Error(UI.text("The slice image dimensions do not match the material file."));
      const slices=Array.from({length:count},(_,z)=>{
        const plane=Desk.canvas(w,h);
        plane.getContext("2d").drawImage(img,z*w,0,w,h,0,0,w,h);
        return {z,plane};
      });
      return [{slices,turn:p=>p.angle}];
    }));
    const diameter=Math.hypot(w,h),scale=Math.min(166/diameter,158/(count+diameter*.68));
    const yaw=(m.yaw||0)*Math.PI/180;
    return PetExport.buildAtlas((ctx,row,i,x,y)=>{
      const p=PetExport.poseFor("custom",row,i);
      const index=row===4?m.hover[i]:m.idle[row===0?i:0];
      if(row===0||row===4){p.angle=yaw;p.lift=0;}
      else if(row>=3 && row<9) p.angle+=yaw+.84;
      p.scale=scale;
      Desk.drawParts(ctx,poses[index],x,y+110+(count-1)*scale/2,p);
    });
  }
  onFile("material",async file=>{
    const token=++seq;
    const m=JSON.parse(await file.text());
    if(m.briefId!==revision)throw Error(UI.text("This material belongs to a different brief revision. Import the matching brief or rebuild the material."));
    const next=await makeAtlas(m);
    if(token!==seq || step!==2)return;
    sheet=next;$("approve").checked=false;$("zip").disabled=true;go(2);play("idle");
    message(UI.text("Material loaded. Select a motion or hover over the preview."));
  });
  function play(next){
    mode=next;clock=performance.now();
    $("playIdle").setAttribute("aria-pressed",String(mode==="idle"));
    $("playHover").setAttribute("aria-pressed",String(mode==="hover"));
  }
  $("playIdle").onclick=()=>play("idle");$("playHover").onclick=()=>play("hover");
  $("motion").onpointerenter=()=>play("hover");$("motion").onpointerleave=()=>play("idle");
  let lastSheet=null,lastCell=-1;
  function animate(t){
    if(sheet && step===2){
      const hover=mode==="hover",elapsed=Math.max(0,t-clock);
      const cell=PetExport.previewCell(hover,elapsed);
      if(cell!==lastCell || sheet!==lastSheet){
        const ctx=$("motion").getContext("2d");ctx.clearRect(0,0,192,208);
        ctx.drawImage(sheet,cell%8*192,Math.floor(cell/8)*208,192,208,0,0,192,208);
        lastCell=cell;lastSheet=sheet;
      }
    }
    requestAnimationFrame(animate);
  }
  $("approve").onchange=()=>{$("zip").disabled=!$("approve").checked;};
  $("zip").onclick=async()=>{
    if(!sheet||!$("approve").checked)return;
    const key="pocket-"+project;
    try{save(await PetExport.packSheet(key,$("name").value.trim(),sheet),key+".zip");message(UI.text("ZIP exported. Extract it into ~/.codex/pets/ and select the object in Codex."));}
    catch(err){message(UI.text("Export failed: ")+err.message);}
  };
  document.addEventListener("languagechange",()=>{paintParts();message("");});
  go(0);requestAnimationFrame(animate);
})();

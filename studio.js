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
      field.setAttribute("aria-label","部件 "+(i+1));field.placeholder="部件名称，如左侧卷盘";
      field.oninput=()=>{p.label=field.value;invalidate();};
      const remove=document.createElement("button");remove.textContent="移除";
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
    try{await navigator.clipboard.writeText(text);message("已复制，可粘贴到 Codex 对话。");}
    catch{message("请复制下面的文字：\n"+text);}
  }
  $("copyArt").onclick=()=>{
    const name=$("name").value.trim(),prompt=$("prompt").value.trim();
    if(!name&&!prompt)return message("先写下想做的物件，或希望怎样修改。");
    const lines=[
      source?"请基于我附上的单图修改，只改我点名的部分，保留其余轮廓、配色和部件关系。":"请生成一张适合做桌宠的物件外观单图。",
      name && "物件："+name,
      prompt && "我的要求："+prompt,
      "除非我另行指定画风，采用复古像素游戏道具风：用清楚的阶梯状像素边缘勾出轮廓，用少量平涂色块表现材质。每种材质用两三档明暗，金属高光也收成几块亮色。避免照片质感、写实产品渲染和柔焦渐变。",
      "让物件完整入画，背景用对比清楚的单色。选一个能看清主要部件的角度，缩到桌宠大小仍能一眼认出来。这一步只出一张图，等我确认再做切片。"
    ];
    copy(lines.filter(Boolean).join("\n"));
  };
  async function readImage(url){
    if(!/^data:image\/(?:png|jpeg|webp);base64,/i.test(url))throw Error("请选择 PNG、JPEG 或 WebP 图片。");
    const image=new Image();image.src=url;await image.decode();return image;
  }
  function asData(file){return new Promise((resolve,reject)=>{
    const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=reject;
    reader.readAsDataURL(file);
  });}
  function onFile(id,action){
    $(id).onchange=async e=>{
      const f=e.target.files[0];e.target.value="";if(!f)return;
      try{await action(f);}catch(err){message("未导入："+err.message);}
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
    if(!source || !$("name").value.trim())return message("请先导入定稿单图，并填写物件名称。");
    go(1);
  };
  $("backArt").onclick=()=>go(0);$("backRig").onclick=()=>{seq++;go(1);};
  $("brief").onclick=()=>{
    const work=data();
    if(!work.idle || !work.hover)return message("请写下待机和悬停时的动作，包括哪些部分保持固定。");
    if(parts.some(p=>!p.label.trim()))return message("请给每个标记命名，或移除不需要的标记。");
    revision??=crypto.randomUUID();
    const brief={format:"pocket-brief-1",project,revision,...work};
    save(new Blob([JSON.stringify(brief)],{type:"application/json"}),"pocket-brief.json");go(2);
  };
  onFile("resume",async file=>{
    const b=JSON.parse(await file.text());
    if(b.format!=="pocket-brief-1" || !b.project || !b.revision || !Array.isArray(b.parts))
      throw Error("需要从这里下载的 pocket-brief.json。");
    await readImage(b.image);artSeq++;invalidate();source=b.image;$("art").src=source;
    for(const k of ["name","idle","hover","prompt"])$(k).value=b[k]||"";
    parts=b.parts;project=b.project;revision=b.revision;paintParts();go(2);
  });
  $("copyBuild").onclick=()=>copy("请读取附件 pocket-brief.json，按 Pocket Objects 仓库 AUTHORING.md 准备素材。"+
    "先查看制作单内的定稿图、部件标记和待机/悬停描述。按这些要求制作对齐的部件切片和 rig，运行 tools/build_material.py，交付 material.json 让我回网页预览。");
  async function makeAtlas(m){
    const [w,h,count]=m.size;
    if(![w,h,count].every(v=>Number.isInteger(v)&&v>0) || m.format!=="pocket-material-1")
      throw Error("素材格式或切片尺寸有误。");
    const valid=(frames,n)=>Array.isArray(frames)&&frames.length===n&&frames.every(i=>Number.isInteger(i)&&i>=0&&i<m.poses.length);
    if(!valid(m.idle,6)||!valid(m.hover,5))throw Error("需要 6 个待机姿态和 5 个悬停姿态索引。");
    const poses=await Promise.all(m.poses.map(async url=>{
      const img=await readImage(url);
      if(img.width!==count*w || img.height!==h)throw Error("切片图尺寸与素材声明不一致。");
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
    if(m.briefId!==revision)throw Error("素材对应另一版制作单，请导入匹配的制作单或重新生成素材。");
    const next=await makeAtlas(m);
    if(token!==seq || step!==2)return;
    sheet=next;$("approve").checked=false;$("zip").disabled=true;go(2);play("idle");
    message("素材已载入。可以切换动作，或将鼠标移入预览。");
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
      // The native hover row repeats three times and then returns to idle.
      const active=hover && elapsed<3*840;
      const idleTime=Math.max(0,elapsed-(hover?3*840:0))%6600;
      const cell=active?32+Math.min(4,Math.floor(elapsed%840/140)):
                        [1680,2340,3000,3840,4680,6600].findIndex(end=>idleTime<end);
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
    try{save(await PetExport.packSheet(key,$("name").value.trim(),sheet),key+".zip");message("ZIP 已导出。解压到 ~/.codex/pets/ 后，在 Codex 里选择这个物件。");}
    catch(err){message("导出失败："+err.message);}
  };
  go(0);requestAnimationFrame(animate);
})();

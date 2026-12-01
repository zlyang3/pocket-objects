"use strict";
const PetExport = (() => {
  const counts=[6,8,8,4,5,8,6,6,6,8,8];
  const tau=Math.PI*2;
  function poseFor(id,row,i) {
    const phase=i/counts[row]*tau, swing=Math.sin(phase);
    const pose={angle:id==="fan"?-.28:-.84,scale:id==="rally"?1.98:1.83,lift:0};
    if(id==="fan" && (row===4 || row===7)){
      // Three blades repeat every 120 degrees; five small steps read as forward motion.
      pose.rotor=(i+1)*tau/(3*counts[row]);
      return pose;
    }
    switch(row){
      case 0:
        if (id === "rally") {
          // Compress the body by up to one source pixel; keep the wheel contact patch planted.
          pose.gap = 1 - (1 - Math.cos(phase)) / 44;
        } else {
          pose.angle += .09*swing;
          pose.lift = 1-Math.cos(phase);
        }
        break;
      case 1: case 2:
        pose.angle=(row===1?-1:1)*Math.PI/2+.09*swing;
        pose.lift=(1-Math.cos(phase*2))*2;break;
      case 3: pose.angle+=[0,-.58,.42,0][i];pose.lift=[0,3,2,0][i];break;
      case 4:
        // Finish on the rest pose, which the native hover sequence holds longer.
        // Each part's turn function determines whether it follows this heading.
        if (i < counts[row] - 1) pose.angle += tau * (i + 1) / counts[row];
        break;
      case 5: pose.angle += [0,.08,-.17,.25,-.18,.08,.04,0][i];pose.lift=[0,1,0,-2,-4,-4,-3,-1][i];break;
      case 6: pose.angle += [0,.22,.42,.42,.20,0][i];break;
      case 7: pose.angle += .26*swing;pose.lift=2*(1-Math.cos(phase*2));break;
      case 8: pose.angle += [-.36,-.36,-.04,.37,.37,-.04][i];break;
      default: pose.angle=Math.PI+((row-9)*8+i)*tau/16;
    }
    return pose;
  }
  function atlas(id) {
    return buildAtlas((ctx,row,i,x,y)=>{
      Desk.draw(ctx,id,x,y+(id==="rally"?134:166),poseFor(id,row,i));
    });
  }
  function buildAtlas(drawFrame) {
    const sheet=Desk.canvas(1536,2288),ctx=sheet.getContext("2d");
    counts.forEach((count,row)=>{
      for(let i=0;i<count;i++) drawFrame(ctx,row,i,i*192+96,row*208);
    });
    return sheet;
  }

  // ZIP's stored method keeps the already compressed PNG intact. All names are ASCII.
  const table=Uint32Array.from({length:256},(_,i)=>{
    let v=i;for(let bit=0;bit<8;bit++) v=(v>>>1)^((v&1)?0xedb88320:0);
    return v>>>0;
  });
  function crc(data){
    let v=0xffffffff;for(const b of data)v=(v>>>8)^table[(v^b)&255];
    return (v^0xffffffff)>>>0;
  }
  function zip(files) {
    const content=[],directory=[];
    let offset=0,dirSize=0;
    for(const [name,data] of files){
      const filename=new TextEncoder().encode(name),check=crc(data);
      const local=new Uint8Array(30+filename.length),l=new DataView(local.buffer);
      l.setUint32(0,0x04034b50,true);l.setUint16(4,20,true);l.setUint16(12,33,true);
      l.setUint32(14,check,true);l.setUint32(18,data.length,true);l.setUint32(22,data.length,true);
      l.setUint16(26,filename.length,true);local.set(filename,30);
      content.push(local,data);
      const central=new Uint8Array(46+filename.length),c=new DataView(central.buffer);
      c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(14,33,true);
      c.setUint32(16,check,true);c.setUint32(20,data.length,true);c.setUint32(24,data.length,true);
      c.setUint16(28,filename.length,true);c.setUint32(42,offset,true);central.set(filename,46);
      directory.push(central);dirSize+=central.length;offset+=local.length+data.length;
    }
    const end=new Uint8Array(22),e=new DataView(end.buffer);
    e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);
    e.setUint32(12,dirSize,true);e.setUint32(16,offset,true);
    return new Blob([...content,...directory,end],{type:"application/zip"});
  }
  async function pack(id) {
    const key="pocket-"+id;
    const name={lamp:UI.text("Desk lamp"),rally:UI.text("Rally coupe"),fan:UI.text("Desk fan")}[id];
    return packSheet(key,name,atlas(id));
  }
  async function packSheet(key,name,sheet) {
    const manifest={id:key,displayName:name,description:"Pocket Objects · "+name,
                    spriteVersionNumber:2,spritesheetPath:"spritesheet.png"};
    const img=await new Promise((resolve,reject)=>sheet.toBlob(b=>b?resolve(b):reject(Error("PNG encoding failed")),"image/png"));
    return zip([[key+"/pet.json",new TextEncoder().encode(JSON.stringify(manifest,null,2))],
                [key+"/spritesheet.png",new Uint8Array(await img.arrayBuffer())]]);
  }
  function previewCell(hover,elapsed){
    if(hover && elapsed<2520)return 32+Math.min(4,Math.floor(Math.max(0,elapsed)%840/140));
    const idleTime=Math.max(0,elapsed-(hover?2520:0))%6600;
    return [1680,2340,3000,3840,4680,6600].findIndex(end=>idleTime<end);
  }
  return {pack,atlas,buildAtlas,packSheet,poseFor,previewCell};
})();

"use strict";
const UI = (() => {
  const chinese = {
  "Pocket Objects · Pet workbench": "Pocket Objects · 像素桌宠工作台",
  "Make your own pet": "制作自己的桌宠",
  "Turn everyday objects into pixel companions that respond to you.": "把桌上的小物件，变成会回应你的像素伙伴。",
  "Desk lamp": "折臂台灯",
  "Hover over the object to preview its animation": "将鼠标移到物件上，预览悬停动作",
  "Play hover": "播放悬停",
  "Return to idle": "回到待机",
  "Collection": "物件架",
  "Rally coupe": "拉力小车",
  "Desk fan": "桌面电风扇",
  "Take it to Codex": "带到 Codex",
  "Download the selected object and its animation sheet.": "将选中的物件和动作图集打包。",
  "Export pet": "导出桌宠",
  "Interactive workbench": "互动工作台",
  "Idle and hover preview": "桌宠待机与悬停预览",
  "Make a pet · Pocket Objects": "制作桌宠 · Pocket Objects",
  "Back to collection ↗": "返回物件架 ↗",
  "Refine your image in Codex, then mark the parts, preview the motion, and export your pet here.": "在 Codex 对话里改图，在这里选部件、看动作、导出桌宠。",
  "Approve artwork": "确认单图",
  "Define motion": "指定动作",
  "Preview and export": "预览与导出",
  "Add your reference image": "放入物件单图",
  "Choose the PNG, JPEG, or WebP you approved in Codex.": "选择你在 Codex 中确认的 PNG、JPEG 或 WebP。",
  "Choose image": "选择图片",
  "Approve the design": "确认物件外观",
  "The prompt defaults to retro pixel art. Enter an object name, then add a palette, camera angle, or style if you like.": "提示词默认使用复古像素风。填好物件名称即可复制，也可以补充配色、视角或你想要的画风。",
  "Object name": "物件名称",
  "Image or revision instructions": "出图或改图要求",
  "Copy art prompt for Codex": "复制给 Codex 的提示词",
  "Import or replace image": "导入或更换图片",
  "Approve artwork and select parts →": "确认这张图，选择部件 →",
  "Resume from a saved brief": "已有制作单？从文件继续",
  "Which parts move?": "哪些部件会动？",
  "Click the image to mark parts, or describe their movement, pivots, and what stays still.": "在图上点一下标记部件，或直接用文字描述移动范围、转轴和固定部分。",
  "While idle": "待机时",
  "On hover": "鼠标悬停时",
  "Confirm motion and download brief →": "确认动作，下载制作单 →",
  "← Back to artwork": "← 返回改图",
  "Preview the pet": "预览桌宠动作",
  "Give your brief to Codex to prepare the slices, then import the material.json file it returns.": "把制作单交给 Codex，由它按定稿图准备切片。完成后，在这里导入返回的 material.json。",
  "Copy material instructions": "复制素材制作指令",
  "Import material file": "导入素材文件",
  "Idle": "待机",
  "Hover": "悬停",
  "Move the pointer over the preview to play hover. Move it away to return to idle.": "将鼠标移入画面可试播悬停，移开恢复待机。",
  "I have reviewed the motion and approve this version": "已看过动作，使用此版导出",
  "Export Codex pet ZIP ↓": "导出 Codex 桌宠 ZIP ↓",
  "← Edit motion": "← 返回修改动作",
  "Approved reference image": "当前物件定稿",
  "Hover to preview the animation": "移入查看悬停动作",
  "e.g. Dual cassette deck": "例如：双盘磁带机",
  "e.g. Keep the housing and make both reels orange": "例如：保留机身，把两个卷盘改成橙色",
  "e.g. The housing and reels stay still": "例如：机身静止，卷盘停在原位",
  "e.g. Both reels turn clockwise around their hubs. The housing and buttons stay fixed.": "例如：两个卷盘分别绕中心顺时针转，机身和按键固定",
  "Part ": "部件 ",
  "Part name, e.g. left reel": "部件名称，如左侧卷盘",
  "Remove": "移除",
  "Copied. Paste into your Codex chat.": "已复制，可粘贴到 Codex 对话。",
  "Copy this text:\n": "请复制下面的文字：\n",
  "Describe an object or the change you want first.": "先写下想做的物件，或希望怎样修改。",
  "Edit the attached image. Change only the details I specify and preserve the remaining silhouette, colors, and part relationships.": "请基于我附上的单图修改，只改我点名的部分，保留其余轮廓、配色和部件关系。",
  "Generate one concept image of an object for a desktop pet.": "请生成一张适合做桌宠的物件外观单图。",
  "Object: ": "物件：",
  "My instructions: ": "我的要求：",
  "Unless I specify another style, draw a retro pixel-art game prop with stepped edges, flat colors, and two or three shades per material. Use a few bright pixels for metal highlights. Avoid photographic textures, realistic product renders, and soft gradients.": "除非我另行指定画风，采用复古像素游戏道具风：用清楚的阶梯状像素边缘勾出轮廓，用少量平涂色块表现材质。每种材质用两三档明暗，金属高光也收成几块亮色。避免照片质感、写实产品渲染和柔焦渐变。",
  "Show the whole object against a contrasting solid background. Choose a view that keeps its main parts recognizable at pet size. Deliver one image and wait for my approval before slicing.": "让物件完整入画，背景用对比清楚的单色。选一个能看清主要部件的角度，缩到桌宠大小仍能一眼认出来。这一步只出一张图，等我确认再做切片。",
  "Choose a PNG, JPEG, or WebP image.": "请选择 PNG、JPEG 或 WebP 图片。",
  "Import failed: ": "未导入：",
  "Import the approved image and enter an object name.": "请先导入定稿单图，并填写物件名称。",
  "Describe idle and hover motion, including which parts stay fixed.": "请写下待机和悬停时的动作，包括哪些部分保持固定。",
  "Name each marker or remove the ones you do not need.": "请给每个标记命名，或移除不需要的标记。",
  "Choose a pocket-brief.json downloaded from this studio.": "需要从这里下载的 pocket-brief.json。",
  "Read the attached pocket-brief.json and prepare the materials using AUTHORING.md in the Pocket Objects repository. ": "请读取附件 pocket-brief.json，按 Pocket Objects 仓库 AUTHORING.md 准备素材。",
  "Inspect the approved image, markers, and idle and hover descriptions. Create aligned part slices and a rig, run tools/build_material.py, and return material.json for preview in the studio.": "先查看制作单内的定稿图、部件标记和待机/悬停描述。按这些要求制作对齐的部件切片和 rig，运行 tools/build_material.py，交付 material.json 让我回网页预览。",
  "Invalid material format or slice dimensions.": "素材格式或切片尺寸有误。",
  "Provide six idle and five hover pose indices.": "需要 6 个待机姿态和 5 个悬停姿态索引。",
  "The slice image dimensions do not match the material file.": "切片图尺寸与素材声明不一致。",
  "This material belongs to a different brief revision. Import the matching brief or rebuild the material.": "素材对应另一版制作单，请导入匹配的制作单或重新生成素材。",
  "Material loaded. Select a motion or hover over the preview.": "素材已载入。可以切换动作，或将鼠标移入预览。",
  "ZIP exported. Extract it into ~/.codex/pets/ and select the object in Codex.": "ZIP 已导出。解压到 ~/.codex/pets/ 后，在 Codex 里选择这个物件。",
  "Export failed: ": "导出失败：",
  "Building the animation sheet…": "正在生成动作图集…",
  "Extract into ~/.codex/pets/ and select it in Codex.": "解压到 ~/.codex/pets/ 后，在 Codex 中选择它。"
};
  const picker=document.getElementById("language");
  const key="pocket-objects-language";
  let saved;
  try{saved=localStorage.getItem(key);}catch{}
  const requested=new URL(location.href).searchParams.get("lang") || saved;
  let lang=requested==="zh-CN"?"zh-CN":"en";
  function text(en){return lang==="zh-CN"?(chinese[en]??en):en;}
  function apply(){
    document.documentElement.lang=lang;
    picker.value=lang;
    for(const el of document.querySelectorAll("[data-i18n]"))el.textContent=text(el.dataset.i18n);
    for(const attr of ["aria-label","alt","placeholder"]){
      for(const el of document.querySelectorAll("[data-i18n-"+attr+"]")){
        el.setAttribute(attr,text(el.getAttribute("data-i18n-"+attr)));
      }
    }
    for(const link of document.querySelectorAll('a[href*=".html"]')){
      const url=new URL(link.href);
      url.searchParams.set("lang",lang);
      link.href=url.href;
    }
    document.dispatchEvent(new Event("languagechange"));
  }
  picker.onchange=()=>{
    lang=picker.value;
    try{localStorage.setItem(key,lang);}catch{}
    const url=new URL(location.href);
    url.searchParams.set("lang",lang);
    try{history.replaceState(null,"",url);}catch{}
    apply();
  };
  apply();
  return {text};
})();

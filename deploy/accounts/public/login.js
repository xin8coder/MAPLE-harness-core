"use strict";

(() => {
  const $ = (id) => document.getElementById(id);
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ---------------------------------------------------------------- language
  const I18N = {
    zh: {
      title: "澜筹·通用运筹智能体 · 登录", skip: "跳到登录", homeLabel: "澜筹首页", navLabel: "站点导航", langLabel: "界面语言",
      brand:"澜筹",brandSub:"lanchou",poweredChip:"MAPLE 算法驱动",
      heroA:"澜筹", heroB:"通用运筹智能体", heroLede:"用自然语言描述需求，对比多种方案，随变化重新规划。",
      loginTitle: "欢迎回来", loginIntro: "登录澜筹，进入你的专属工作区。",
      account: "账号", accountPh: "输入账号", password: "密码", passwordPh: "输入密码",
      showPassword: "显示密码", hidePassword: "隐藏密码", capsLock: "大写锁定已开启",
      submit: "登录", submitting: "正在登录…", needFields: "请输入账号和密码",
      bad_login: "账号或密码错误",
      factAccount: "账号由管理员分配", factWorkspace: "每个账号拥有独立沙箱与默认工作区",
      mapleEyebrow: "核心算法", mapleName: "融合语言、进化与记忆的优化规划",
      mapleCopy: "澜筹由 MAPLE 算法驱动：在连续的自然语言需求更新中维护可执行问题、已采纳方案与进化种群。",
      statScalar: "单目标在线质量", statHv: "帕累托超体积比", statUpdates: "NLDO 需求更新", proofNote: "NLDO 基准 · 15 条任务序列 · 180 次需求更新",
      readPaper: "MAPLE 论文", viewCode: "澜筹源代码",
      demoEyebrow: "公开案例回放", demoTitle: "一次需求变化，看 MAPLE 如何更新方案",
      caseTitle:"服装电商大促",caseMeta:"3 条产线 · 12 款 · 求解回放",speed:"播放速度",pause:"暂停",play:"播放",stageLabel:"切换情景",turn0:"初始排产",turn1:"直播追单",requestLabel:"需求",
      request0:"大促订单共 9,030 件，怎样安排外协和加班，既省钱又让客户满意？",request1:"直播白 T 加单 420 件，发货提前 2 小时，外协仍限 3,000 件。",
      loadingCase:"载入求解记录…",caseError:"回放暂不可用，仍可登录",f1:"增量生产成本（元）",f2:"满意度损失（分）",selected:"选中方案",generation:"迭代代数",
      genTip: (g, f) => `第 ${g} 代 · 可行解 ${f}`,
      scheduleCaption: "各机台的任务加工顺序", priorityUpdated: (j) => `${j} 优先级已更新`,
      chartFront: "候选方案与帕累托方案分布", chartHistory: "各代两个目标的可行种群均值与当代最佳值",
      mechLabel: "MAPLE 核心机制",
      m1: "类型化建模", m1d: "从自然语言与表格构建可执行问题，自动绑定类型化算子。",
      m2: "增量修订", m2d: "定位每次需求涉及的数据与函数，只改必要部分。",
      m3: "状态记忆", m3d: "依据历史事件与已采纳方案，保留你要求保持的决策。",
      m4: "重启选择", m4d: "按变化风险决定复用历史种群或重新搜索。",
      footerA: "澜筹·通用运筹智能体", footerB: "由 MAPLE 算法驱动",
      deviceTitle: "请在电脑上使用澜筹", deviceShort: "工作区目前仅支持电脑浏览器。", deviceHow: "如何在电脑上打开",
      deviceBody: "澜筹的工作区包含建模、帕累托图和方案对比等大屏操作，目前仅支持电脑浏览器。请在电脑上打开下面的网址并登录。",
      copyLink: "复制链接", copied: "已复制", copyFailed: "长按网址即可复制",
      deviceHint: "复制后发送到电脑（例如微信“文件传输助手”），用 Chrome、Edge 或 Safari 打开。", deviceBrowse: "先看看介绍",
      deviceDesktopMode: "也可以在手机浏览器菜单中开启“电脑版网页”（桌面版网站）后刷新本页，直接登录使用。",
    },
    en: {
      title: "lanchou · Sign in", skip: "Skip to sign-in", homeLabel: "lanchou home", navLabel: "Site navigation", langLabel: "Interface language",
      brand:"lanchou",brandSub:"澜筹",poweredChip:"Powered by MAPLE",
      heroA:"lanchou",heroB:"Optimization agent", heroLede:"Plan in plain language, compare trade-offs and adapt to change.",
      loginTitle: "Welcome back", loginIntro: "Sign in to open your own lanchou workspace.",
      account: "Account", accountPh: "Your account", password: "Password", passwordPh: "Your password",
      showPassword: "Show password", hidePassword: "Hide password", capsLock: "Caps Lock is on",
      submit: "Sign in", submitting: "Signing in…", needFields: "Enter your account and password",
      bad_login: "Incorrect account or password",
      factAccount: "Accounts are issued by the administrator", factWorkspace: "Every account has its own sandbox and default workspace",
      mapleEyebrow: "Core algorithm", mapleName: "Memory-Augmented Planning with Language and Evolution",
      mapleCopy: "lanchou is powered by MAPLE, which maintains the executable problem, accepted plans and evolutionary population across continuing natural-language updates.",
      statScalar: "Scalar online quality", statHv: "Pareto hypervolume ratio", statUpdates: "NLDO requirement updates", proofNote: "NLDO benchmark · 15 trajectories · 180 requirement updates",
      readPaper: "MAPLE paper", viewCode: "lanchou source",
      demoEyebrow: "Public case replay", demoTitle: "One requirement change, and how MAPLE updates the plan",
      caseTitle:"Apparel flash sale",caseMeta:"3 lines · 12 styles · Replay",speed:"Playback speed",pause:"Pause",play:"Play",stageLabel:"Scenario",turn0:"Initial plan",turn1:"Rush order",requestLabel:"Task",
      request0:"9,030 pieces. What should we outsource to balance extra costs and satisfaction?",request1:"420 more tees, due two hours earlier. Outsourcing stays capped at 3,000 pieces.",
      loadingCase:"Loading replay…",caseError:"Replay unavailable. Sign-in is still available.",f1:"Production cost Δ (CNY)",f2:"Satisfaction loss (pts)",selected:"Selected",generation:"Generation",
      genTip: (g, f) => `Generation ${g} · ${f} feasible`,
      scheduleCaption: "Job order on each machine", priorityUpdated: (j) => `${j} priority updated`,
      chartFront: "Candidate and Pareto plans", chartHistory: "Mean and best feasible value by generation for each objective",
      mechLabel: "MAPLE mechanisms",
      m1: "Typed modelling", m1d: "Builds an executable problem from text and tables and binds typed operators.",
      m2: "Incremental revision", m2d: "Locates the data and functions each request touches and changes only those.",
      m3: "State memory", m3d: "Uses past events and accepted plans to keep the decisions you asked to keep.",
      m4: "Restart selection", m4d: "Reuses the earlier population or searches afresh, depending on the change.",
      footerA: "lanchou · General-purpose operations research agent", footerB: "Powered by the MAPLE algorithm",
      deviceTitle: "Please use lanchou on a computer", deviceShort: "The workspace currently supports desktop browsers only.", deviceHow: "How to open it on a computer",
      deviceBody: "lanchou's workspace (modelling, Pareto charts and plan comparison) needs a large screen and currently supports desktop browsers only. Open the address below on a computer and sign in.",
      copyLink: "Copy link", copied: "Copied", copyFailed: "Press and hold the address to copy it",
      deviceHint: "Send it to your computer, for example through a chat app's file transfer, and open it in Chrome, Edge or Safari.", deviceBrowse: "Browse the introduction",
      deviceDesktopMode: "Or turn on “Desktop site” in your phone browser's menu and reload this page to sign in here.",
    },
  };
  let lang = document.documentElement.dataset.lang === "en" ? "en" : "zh";
  const t = (key, ...args) => { const value = I18N[lang][key] ?? I18N.zh[key] ?? key; return typeof value === "function" ? value(...args) : value; };
  const formatters = new Map();
  function number(value, digits = 1, locale = lang === "zh" ? "zh-CN" : "en-US") {
    const key = locale + digits;
    if (!formatters.has(key)) formatters.set(key, new Intl.NumberFormat(locale, {maximumFractionDigits: digits}));
    return formatters.get(key).format(value);
  }

  function applyLanguage(next, { persist = false } = {}) {
    lang = next === "en" ? "en" : "zh";
    const root = document.documentElement;
    root.lang = lang === "zh" ? "zh-CN" : "en";
    root.dataset.lang = lang;
    document.title = t("title");
    for (const node of document.querySelectorAll("[data-i18n]")) node.textContent = t(node.dataset.i18n);
    for (const node of document.querySelectorAll("[data-i18n-attr]")) {
      for (const pair of node.dataset.i18nAttr.split(";")) {
        const [attribute, key] = pair.split(":");
        node.setAttribute(attribute, t(key));
      }
    }
    const error = $("login-error");
    if (error.dataset.error) error.textContent = t(error.dataset.error);
    for (const button of document.querySelectorAll("[data-lang-option]")) button.setAttribute("aria-pressed", String(button.dataset.langOption === lang));
    $("lang-field").value = lang;
    if (persist) {
      try { document.cookie = `maple_lang=${lang}; Max-Age=31536000; Path=/; Secure; SameSite=Lax`; } catch { /* cookies blocked */ }
      const url = new URL(location.href);
      url.searchParams.delete("lang");
      window.history.replaceState(null, "", url);
    }
    passwordState();
    playbackLabel();
    updateLabels();
    scheduleRender();
  }

  // ------------------------------------------------------------------- form
  function icon(button, name) {
    const marker = document.createElement("i");
    marker.dataset.lucide = name;
    marker.setAttribute("aria-hidden", "true");
    button.replaceChildren(marker);
    window.lucide?.createIcons();
  }

  function passwordState() {
    const visible = $("password").type === "text";
    const button = $("toggle-password");
    button.setAttribute("aria-pressed", String(visible));
    button.setAttribute("aria-label", t(visible ? "hidePassword" : "showPassword"));
    button.title = button.getAttribute("aria-label");
  }

  $("toggle-password").addEventListener("click", () => {
    const visible = $("password").type === "password";
    $("password").type = visible ? "text" : "password";
    passwordState();
    icon($("toggle-password"), visible ? "eye-off" : "eye");
    $("password").focus();
  });
  for (const field of [$("username"), $("password")]) {
    field.addEventListener("keyup", (event) => { $("caps-hint").hidden = !event.getModifierState?.("CapsLock"); });
    field.addEventListener("input", () => {
      // Leave the main thread free during typing and password-manager fills.
      scheduleTick(550);
      field.closest(".field").classList.remove("invalid");
      const error = $("login-error");
      if (error.dataset.error === "needFields") { error.dataset.error = ""; error.textContent = ""; }
    });
  }
  $("login-form").addEventListener("submit", (event) => {
    const missing = [$("username"), $("password")].filter((field) => !field.value.trim());
    if (missing.length) {
      event.preventDefault();
      for (const field of missing) field.closest(".field").classList.add("invalid");
      const error = $("login-error");
      error.dataset.error = "needFields";
      error.textContent = t("needFields");
      missing[0].focus();
      return;
    }
    const button = $("login-submit");
    button.disabled = true;
    clearTimeout(timer);
    button.classList.add("busy");
    button.querySelector("span").textContent = t("submitting");
  });
  for (const button of document.querySelectorAll("[data-lang-option]")) {
    button.addEventListener("click", () => applyLanguage(button.dataset.langOption, { persist: true }));
  }
  window.addEventListener("pageshow", () => {
    const button = $("login-submit");
    button.disabled = false;
    button.classList.remove("busy");
    button.querySelector("span").textContent = t("submit");
    scheduleTick();
  });
  // ------------------------------------------------------------ phones
  // The workspace is desktop-only. Phones are recognised by user agent (the server marks them
  // too). A phone switched to the browser's desktop-site mode sends a desktop user agent and is
  // let in on purpose; tablets keep the normal page as well.
  const phonePattern = /iPhone|iPod|Android.*Mobile|Windows Phone|HarmonyOS.*Mobile|Mobile.*Firefox|BlackBerry|webOS|Opera Mini/i;
  const phone = document.documentElement.dataset.device === "phone" || phonePattern.test(navigator.userAgent);
  let copyTimer;

  function copyState(key) {
    $("copy-link").querySelector("span").textContent = t(key);
    $("copy-link").dataset.state = key;
    clearTimeout(copyTimer);
    if (key !== "copyLink") copyTimer = setTimeout(() => copyState("copyLink"), 2400);
  }

  async function copyLink() {
    const text = `${location.origin}/`;
    try {
      await navigator.clipboard.writeText(text);
      copyState("copied");
    } catch {
      // No clipboard permission (some in-app browsers): select the address for a manual copy.
      const range = document.createRange();
      range.selectNodeContents($("device-url"));
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      copyState("copyFailed");
    }
  }

  function setDialog(open) {
    $("device-dialog").hidden = !open;
    document.body.classList.toggle("dialog-open", open);
    if (open) $("copy-link").focus({ preventScroll: true });
    else document.querySelector("[data-open-device]")?.focus({ preventScroll: true });
  }

  if (phone) {
    document.documentElement.dataset.device = "phone";
    $("device-url").textContent = location.host;
    $("login-form").hidden = true;
    $("device-card").hidden = false;
    $("copy-link").addEventListener("click", copyLink);
    $("device-browse").addEventListener("click", () => setDialog(false));
    document.querySelector("[data-open-device]").addEventListener("click", () => setDialog(true));
    $("device-dialog").addEventListener("keydown", (event) => {
      if (event.key === "Escape") { event.preventDefault(); setDialog(false); return; }
      if (event.key !== "Tab") return;
      const items = Array.from($("device-dialog").querySelectorAll("button"));
      const index = items.indexOf(document.activeElement);
      const next = event.shiftKey ? (index <= 0 ? items.length - 1 : index - 1) : (index + 1) % items.length;
      event.preventDefault();
      items[next].focus();
    });
    // Keep the interactive replay visible on phones. The desktop handoff opens on demand.
    setDialog(false);
  } else if ($("login-error").textContent.trim()) $("password").focus();
  else if (!$("username").value && window.matchMedia("(min-width: 900px)").matches) $("username").focus({ preventScroll: true });

  // ------------------------------------------------------------ case replay
// Prepare each recorded stage once. Only the cursor and population move during replay.
function prepareStage(frames) {
  const bands=frames.flatMap(frame=>frame.series||[])
  const indices=new Map(bands.map((row,i)=>[row[0],i]))
  const bounds=[0,1].map(dim=>{
    let lo=Infinity,hi=-Infinity
    for(const frame of frames) for(const pair of frame.f){
      lo=Math.min(lo,pair[dim]);hi=Math.max(hi,pair[dim])
    }
    return {lo,hi,min:Math.min(...bands.map(r=>r[dim+1][0])),max:Math.max(...bands.map(r=>r[dim+1][2]))}
  })
  return {frames,bands,indices,bounds}
}
// Display only the feasible population and the recorded solver archive.
function drawFront(canvas, {frames,bounds}, index, names, fraction) {
  const {width:w,height:h}=canvas.getBoundingClientRect()
  if(!frames.length || !w || !h) return
  const ctx=canvas.getContext('2d')
  const dpr=Math.min(devicePixelRatio||1,2)
  if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
    canvas.width=Math.round(w*dpr)
    canvas.height=Math.round(h*dpr)
  }
  ctx.setTransform(dpr,0,0,dpr,0,0)
  ctx.clearRect(0,0,w,h)
  const small=w<510, margin=small?54:72
  const frame=frames[index], first=frames[0]
  const extent=(dim,n)=>{
    let {lo,hi}=bounds[dim]
    if(lo===hi){lo-=1;hi+=1}
    const raw=(hi-lo)/n, unit=10**Math.floor(Math.log10(raw))
    const step=([1,1.5,2,2.5,3,4,5,6,8,10].find(v=>v*unit>=raw)||10)*unit
    return [Math.floor(lo/step)*step,Math.ceil(hi/step)*step,step]
  }
  const [x0,x1,xDelta]=extent(0,small?4:7)
  const [y0,y1,yDelta]=extent(1,h<240?4:6)
  const side=Math.min(w-margin-18,h-70),left=margin,right=left+side,top=28,bottom=top+side
  const x=v=>left+(v-x0)/(x1-x0)*(right-left)
  const y=v=>bottom-(v-y0)/(y1-y0)*(bottom-top)
  const format=v=>v!==0&&(Math.abs(v)<0.001||Math.abs(v)>=1e6)?v.toExponential(1):number(Number(v.toPrecision(6)),5,'en-US')
  const text=(s,a,b,align='center',color='#617577',maxWidth=w)=>{
    ctx.fillStyle=color;ctx.textAlign=align;ctx.fillText(s,a,b,maxWidth)
  }
  ctx.font=(small?'11':'12')+'px system-ui,sans-serif'
  ctx.textBaseline='middle'
  ctx.strokeStyle='#e4eeed'
  ctx.lineWidth=1
  ctx.beginPath()
  for(let k=0;k<20 && x0+k*xDelta<=x1+xDelta/10;k++){
    const v=x0+k*xDelta
    ctx.moveTo(x(v),top);ctx.lineTo(x(v),bottom)
    text(format(v),x(v),bottom+14,'center','#65777b',Math.min(65,x(x0+xDelta)-left-4))
  }
  for(let k=0;k<20 && y0+k*yDelta<=y1+yDelta/10;k++){
    const v=y0+k*yDelta
    ctx.moveTo(left,y(v));ctx.lineTo(right,y(v))
    text(format(v),left-9,y(v),'right','#65777b',left-12)
  }
  ctx.stroke()
  text('F1  '+names[0],(right+left)/2,bottom+33,'center','#344f54',right-left)
  text('F2  '+names[1],left,11,'left','#344f54',w-left)
  const dot=(a,b,r,c)=>{ctx.fillStyle=c;ctx.beginPath();ctx.arc(a,b,r,0,2*Math.PI);ctx.fill()}
  const path=(pairs,color,weight,dash=[])=>{
    ctx.beginPath()
    for(const [a,b] of pairs)ctx.lineTo(x(a),y(b))
    ctx.lineWidth=weight;ctx.strokeStyle=color;ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([])
  }
  ctx.save()
  ctx.beginPath();ctx.rect(left-5,top-6,right-left+10,bottom-top+12);ctx.clip()
  if(index)path(first.f,'#98aeb4',1.6,[4,4])
  for(const [a,b] of frame.p) dot(x(a),y(b),3.3,'#78a0cd99')
  path(frame.f,'#0a857d',1.7)
  for(const [a,b] of frame.f) dot(x(a),y(b),small?1.8:2.6,'#087974')
  const chosen=frame.f[Math.round(fraction*(frame.f.length-1))]
  path([[x0,chosen[1]],chosen,[chosen[0],y0]],'#d78050',1.1,[3,3])
  dot(x(chosen[0]),y(chosen[1]),7,'white')
  dot(x(chosen[0]),y(chosen[1]),5,'#ee713f')
  ctx.restore()
  canvas.pick=(px,py)=>{
    let nearest=Infinity,result=0
    frame.f.forEach(([a,b],i)=>{
      const dist=(px-x(a))**2+(py-y(b))**2
      if(dist<nearest){nearest=dist;result=i}
    })
    return result/Math.max(1,frame.f.length-1)
  }
}
function drawBands(host,{bands,frames,indices,bounds},generation,names,chosen,zh){
  if(!chosen || !host)return
  const index=indices.get(generation)
  if(!bands?.[index]){
    for(const el of host.querySelectorAll('canvas')){
      const ctx=el.getContext('2d'),label=zh?'此记录未保存种群均值':'Population means unavailable'
      el.title=label;el.setAttribute('aria-label',label)
      el.width=Math.max(1,el.clientWidth); el.height=Math.max(1,el.clientHeight)
      ctx.font='12px system-ui';ctx.fillStyle='#617477';ctx.fillText(label,10,28,el.width-20)
      el.pickIndex=null
    }
    return
  }
  const fmt=v=>number(v,Math.abs(v)<0.01?5:2,'en-US')
  host.querySelectorAll('canvas').forEach((el,j)=>{
    const dim=j,name='F'+(dim+1)+'  '+names[dim],salient=chosen[dim]
    if(!Number.isFinite(salient))return
    const [low,mid,high]=bands[index][dim+1]
    const pct=high===low?null:Math.round(100*(salient-low)/(high-low))
    const spot=salient<low||salient>high?(zh?'区间外':'Outside'):pct==null?(zh?'单值':'Single'):pct+'%'
    const interval=fmt(low)+' – '+fmt(high)
    const label=name+(zh?' · 当代最佳 ':' · Generation best ')+fmt(low)+(zh?' · 均值 ':' · Mean ')+fmt(mid)+(zh?' · 选中方案 ':' · Selection ')+fmt(salient)+' · '+interval+' · '+spot
    el.setAttribute('aria-label',label)
    el.title=(zh?'当代最佳 ':'Generation best ')+fmt(low)+' · '+(zh?'可行种群范围 ':'Feasible population range ')+interval+' · '+(zh?'区间位置 ':'Position ')+spot+' · '+(zh?'均值 ':'Mean ')+fmt(mid)
    const ctx=el.getContext('2d'),{width:w,height:h}=el.getBoundingClientRect()
    if(!w||!h)return
    const dpr=Math.min(devicePixelRatio||1,2)
    if(el.width!==Math.round(w*dpr)||el.height!==Math.round(h*dpr)){
      el.width=Math.round(w*dpr);el.height=Math.round(h*dpr)
    }
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h)
    const col=j?'#496eac':'#017b72',accent='#c55520',tiny=w<350||h<160
    const left=tiny?45:61,right=w-14,top=tiny?37:43,base=h-23
    if(base-top<15)return
    const text=(s,x,y,color,align='left',size=11,limit=w,bold=false)=>{
      ctx.fillStyle=color;ctx.textAlign=align;ctx.textBaseline='middle'
      ctx.font=(bold?'600 ':'')+size+'px system-ui, sans-serif'
      ctx.fillText(s,x,y,limit)
    }
    const grey='#617477'
    text(name,4,10,col,'left',tiny?11:13,w*.65,true)
    text(fmt(salient),w-5,10,accent,'right',tiny?11:13,w*.31,true)
    text((zh?'均值 ':'Mean ')+fmt(mid)+(zh?'    最佳 ':'    Best ')+fmt(low),4,tiny?26:30,grey,'left',tiny?10:11,w*.63)
    text((zh?'区间位置 ':'Position ')+spot,w-5,tiny?26:30,accent,'right',tiny?10:11,w*.33)
    const maxG=Math.max(bands.at(-1)[0],1)
    let lo=Math.min(salient,bounds[dim].min)
    let hi=Math.max(salient,bounds[dim].max)
    if(lo===hi){hi+=1;lo-=1}
    const x=g=>left+g/maxG*(right-left)
    const y=v=>base-3-(base-top-6)*(v-lo)/(hi-lo)
    const line=(x0,y0,x1,y1,color,dash=[])=>{
      ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.strokeStyle=color
      ctx.lineWidth=1;ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([])
    }
    for(let value of h<142?[lo,hi]:[lo,(lo+hi)/2,hi]){
      line(left,y(value),right,y(value),'#e0e8eb')
      text(fmt(value),left-6,y(value),grey,'right',tiny?10:11,left-8)
    }
    const trace=(key,list)=>{for(const row of list)ctx.lineTo(x(row[0]),y(row[dim+1][key]))}
    ctx.beginPath();trace(0,bands);trace(2,[...bands].reverse());ctx.closePath()
    ctx.fillStyle=col+'17';ctx.fill()
    // Both Workbench objectives are in minimization coordinates. The
    // per-objective leaders need not be the same individual.
    ctx.beginPath();trace(0,bands);ctx.setLineDash([5,3]);ctx.strokeStyle='#8852a7';ctx.lineWidth=1.6;ctx.stroke();ctx.setLineDash([])
    ctx.beginPath();trace(1,bands);ctx.strokeStyle=col;ctx.lineWidth=1.85;ctx.stroke()
    const g=bands[index][0],px=x(g),py=y(salient)
    line(px,top,px,base,'#d7774a',[3,3]);line(left,py,px,py,'#d7774a',[3,3])
    ctx.beginPath();ctx.arc(px,py,4.6,0,Math.PI*2);ctx.fillStyle='#f16d32';ctx.fill()
    ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.stroke()
    text('0',left,h-9,grey,'center',11)
    text((zh?'第 '+g+' 代':'Generation '+g), (right+left)/2,h-9,accent,'center',tiny?10:11,right-left-52)
    text(String(bands.at(-1)[0]),right+4,h-9,grey,'right',11)
    if(frames)el.pickIndex=px=>frames.reduce((k,row,i)=>Math.abs(x(row.g)-px)<Math.abs(x(frames[k].g)-px)?i:k,0)
  })
}

  let data, timer, turn=0, index=0, fraction=.48, playing=!reducedMotion
  let visible=true, paintId=0
  const canvas=$('front-plot'), slider=$('scrub')
  function updateLabels(){
    document.querySelectorAll("[data-turn]").forEach(b=>b.setAttribute("aria-pressed",String(Number(b.dataset.turn)===turn)))
    $("request-text").textContent=t("request"+turn)
    const legend=lang==='zh'?['初始前沿','可行种群','当前前沿','种群均值','当代最佳','选中方案']:['Initial','Population','Front','Mean','Gen. best','Selection']
    document.querySelectorAll('.lc-legend span').forEach((el,i)=>{if(el.textContent!==legend[i])el.textContent=legend[i]})
    if(data)slider.max=data[turn].frames.length-1
  }
  function playbackLabel(){
    const label=t(playing?"pause":"play")
    $("playback").setAttribute("aria-label",label)
    $("playback").title=label
    $("playback").setAttribute("aria-pressed",String(!playing))
  }
  function playback(next){
    if(playing!==next){
      playing=next
      playbackLabel()
      icon($("playback"),playing?"pause":"play")
    }
    scheduleTick()
  }
  function scheduleTick(delay=0){
    clearTimeout(timer)
    if(!playing||!data||!visible||document.hidden||$("login-submit").disabled)return
    const end=index===data[turn].frames.length-1
    timer=setTimeout(()=>{
      if(end) {turn=1-turn;index=0;updateLabels()}
      else index++
      scheduleRender()
      scheduleTick()
    },Math.max(delay,end?3800:300/Number($("playback-speed").value)))
  }
  function scheduleRender(){
    if(!data||!visible||document.hidden||paintId)return
    paintId=requestAnimationFrame(render)
  }
  function render(){
    paintId=0
    const stage=data[turn], frame=stage.frames[index], point=frame.f[Math.round(fraction*(frame.f.length-1))]
    const names=[t('f1'),t('f2')],last=stage.frames.at(-1).g
    drawFront(canvas,stage,index,names,fraction)
    drawBands($('front-traces'),stage,frame.g,names,point,lang==="zh")
    $("generation-count").textContent=lang==="zh"?"第 "+frame.g+" / "+last+" 代":"Generation "+frame.g+" / "+last
    canvas.setAttribute('aria-label',t('f1')+' × '+t('f2')+' · '+frame.g)
    slider.value=index
    slider.setAttribute('aria-valuetext',$('generation-count').textContent)
    $("selected-f1").textContent=number(point[0],2)
    $("selected-f2").textContent=number(point[1],2)
  }
  canvas.onclick=event=>{
    if(!canvas.pick)return
    playback(false)
    fraction=canvas.pick(event.offsetX,event.offsetY)
    scheduleRender()
  }
  slider.oninput=()=>{playback(false);index=Number(slider.value);scheduleRender()}
  $('playback').onclick=()=>playback(!playing)
  $('playback-speed').onchange=()=>playback(true)
  for(const btn of document.querySelectorAll("[data-turn]"))btn.onclick=()=>{
    turn=Number(btn.dataset.turn);index=0;updateLabels();scheduleRender();playback(!reducedMotion)
  }
  const resize=new ResizeObserver(scheduleRender)
  resize.observe(canvas)
  resize.observe($('front-traces'))
  if('IntersectionObserver' in window){
    new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting
      scheduleRender()
      scheduleTick()
    }).observe($('result-panel'))
  }
  document.addEventListener('visibilitychange',()=>{scheduleRender();scheduleTick()})
  $('front-traces').onclick=e=>{if(e.target.pickIndex){playback(false);index=e.target.pickIndex(e.offsetX);scheduleRender()}}
  window.addEventListener('pagehide',()=>clearTimeout(timer))
  applyLanguage(lang)
  if(!playing)icon($('playback'),'play')
  window.lucide?.createIcons()
  document.documentElement.dataset.loginReady="true"
  fetch("/maple-login/assets/sale.json?v=3").then(r=>r.json()).then(frames=>{
    data=frames.map(prepareStage)
    updateLabels()
    scheduleRender()
    scheduleTick()
  }).catch(()=>{$("chart-error").hidden=false;$("playback").disabled=true})
    .finally(()=>{$("chart-loading").hidden=true})
})();

import $ from "https://esm.sh/jquery";

$(function() {
  const $c = $('#c');
  const c = $c[0];
  const ctx = c.getContext('2d');
  const T = Math.PI * 2;
  
  let particles = [];
  let isMachineLit = false;      
  let isMachineFlashing = true;  
  let syncFlashAlpha = 0;        
  
  let state = "WAIT";            
  let speed = 800;               
  let dotIdx = 0;
  let frameCount = 0;            
  
  const $txt = $('#news-text');
  const dots = ["・　　", "・・　", "・・・"];
  const titles = [
    '社區大樓\n電梯故障墜落　1人當場死亡', '失智老翁失聯多日\n河畔尋獲遺體',
    '清晨發現男子倒臥路旁\n送醫搶救無效', '住宅內傳出異味\n屋主陳屍屋內',
    '小客車失控撞分隔島\n駕駛傷重不治', '民宅凌晨竄火\n屋內2男2女葬身火窟',
    '清晨騎機車自撞路樹\n34歲男子急救後不治', '工廠深夜失火釀1死\n起火原因待查',
    '強風吹落招牌砸中行人\n送醫後宣告不治', '男子登山途中失足墜谷\n遺體已尋獲',
    '建案工人高處墜落\n勞檢勒令即刻停工', '國中生海邊戲水失蹤\n搜救數小時尋獲遺體',
    '食品工廠機具操作不慎\n42歲員工遭捲入死亡', '無照駕駛闖禍\n連環撞擊釀1死3傷',
    '套房深夜竄火\n情侶逃生不及雙雙身亡', '豪雨釀土石崩落\n63歲農民遭掩埋喪命',
    '清洗冷氣室外機觸電\n27歲男子喪命', '2歲男嬰爬窗墜落身亡\n母親刑責待釐清'
  ];
  const finalTitle = '8歲童溪邊戲水失蹤\n家屬岸邊焦急守候';

  function createParticle(relX, relY, size, type = 'body') {
    particles.push({
      rx: relX, ry: relY,
      size: size,
      type: type, 
      prog: Math.random(),
      radius: Math.random() * 2 + 0.3, 
      alpha: type === 'slot' ? 0.2 : 0.6 
    });
  }

  const screenRelW = 0.85, screenRelH = 0.42;
  const screenRelX = (1 - screenRelW) / 2;
  const screenRelY = 0.12;

  // 機身粒子
  for (let i = 0; i < 2200; i++) {
    const rx = Math.random(), ry = Math.random();
    const inScreen = rx > screenRelX && rx < screenRelX + screenRelW && 
                     ry > screenRelY && ry < screenRelY + screenRelH;
    if (!inScreen) createParticle(rx, ry, 1.2, 'body');
  }
  // 邊框粒子
  for (let i = 0; i < 450; i++) {
    const rx = screenRelX + Math.random() * screenRelW;
    const ry = screenRelY + Math.random() * screenRelH;
    const isBorder = rx < screenRelX + 0.02 || rx > screenRelX + screenRelW - 0.02 || 
                     ry < screenRelY + 0.02 || ry > screenRelY + screenRelH - 0.02;
    if (isBorder) createParticle(rx, ry, 1.3, 'border');
  }
  // 飲料口粒子 (寬度 0.7, 高度 0.18)
  for (let i = 0; i < 500; i++) {
    createParticle(0.15 + Math.random() * 0.7, 0.72 + Math.random() * 0.18, 1.6, 'slot');
  }

  function resizeCanvas() {
    const dpr = window.devicePixelRatio || 1;
    c.width = window.innerWidth * dpr;
    c.height = window.innerHeight * dpr;
    ctx.scale(dpr, dpr);
  }
  $(window).on('resize', resizeCanvas);
  resizeCanvas();

  // --- 新聞序列控制 ---
  function runNewsSequence() {
    syncFlashAlpha = 1.0; 

    if (state === "WAIT") {
      $txt.text(dots[dotIdx]);
      dotIdx = (dotIdx + 1) % dots.length;
      if (!window.waitStart) window.waitStart = Date.now();
      
      // 【修改點】等待 5 秒後啟動
      if (Date.now() - window.waitStart > 5000) { 
        state = "ACCEL"; 
        // 【修改點】起始速度設為 2000ms (極慢啟動)
        speed = 2000; 
      }
      setTimeout(runNewsSequence, state === "WAIT" ? 500 : 0);
    } 
    else {
      $txt.text(titles[Math.floor(Math.random() * titles.length)]);
      frameCount++;

      if (state === "ACCEL") {
        // 【修改點】緩慢加速倍率 0.94 (數值越接近 1 加速越慢)
        speed *= 0.94; 
        if (speed < 60) state = "FAST";
      } 
      else if (state === "FAST") {
        if (frameCount > 60) state = "DECEL";
      } 
      else if (state === "DECEL") {
        speed *= 1.18; 
        if (speed > 1000) state = "END";
      }

      if (state === "END") {
        $txt.text(finalTitle).addClass('final');
        isMachineLit = true;      
        isMachineFlashing = false; 
      } else {
        setTimeout(runNewsSequence, speed);
      }
    }
  }

  runNewsSequence();

  // --- 繪圖循環 ---
  gsap.ticker.add(() => {
    const cw = window.innerWidth, ch = window.innerHeight;
    ctx.clearRect(0, 0, cw, ch);

    // 【呼吸感】全局呼吸係數 (0.7 ~ 1.0 之間波動)
    const breath = Math.sin(Date.now() * 0.002) * 0.15 + 0.85;

    const mWidth = Math.min(cw * 0.35, 145); 
    const mHeight = mWidth * 2.2; 
    const mX = (cw - mWidth) / 2; 
    const mY = (ch * 0.75) - (mHeight / 2); 

    syncFlashAlpha *= 0.85; 

    particles.forEach(p => {
      const px = mX + p.rx * mWidth, py = mY + p.ry * mHeight;
      const angle = p.prog * T;
      const x = px + Math.cos(angle) * p.radius;
      const y = py + Math.sin(angle) * p.radius;

      let alpha = p.alpha;
      
      if (p.type === 'body' || p.type === 'border') {
        // 套用呼吸感
        alpha = p.alpha * breath; 
      } 
      else if (p.type === 'slot') {
        if (isMachineLit) {
          alpha = 1.0;
        } else if (isMachineFlashing) {
          const baseBreath = (Math.sin(Date.now() * 0.01) * 0.2 + 0.3);
          alpha = Math.max(baseBreath, syncFlashAlpha);
        }
      }

      ctx.beginPath();
      ctx.arc(x, y, p.size, 0, T);
      ctx.fillStyle = `rgba(255,255,255,${alpha})`;
      ctx.fill();
    });
  });
});
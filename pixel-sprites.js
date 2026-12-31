(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.PixelSprites = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  // 升級為 64×72 高密度原生像素格（較 32×36 提升 4 倍像素量！）＋ 5 欄動作幀
  // 欄位：0: idle, 1: walk1, 2: walk2, 3: action1 (工作中A), 4: action2 (工作中B)
  // 列位：0: south, 1: west, 2: east, 3: north
  const FRAME_W = 64;
  const FRAME_H = 72;
  const COLS = 5;
  const ROWS = 4;
  const DIR_TO_ROW = { south: 0, west: 1, east: 2, north: 3 };
  const DIR8_ORDER = ["S", "SE", "E", "NE", "N", "NW", "W", "SW"];
  const DIR8_TO_IDX = { S: 0, SE: 1, E: 2, NE: 3, N: 4, NW: 5, W: 6, SW: 7 };
  const OUTLINE_HEX = "#1a1224";

  // 19 位專案角色專屬剪影、6 大臉部表情、工作微氣泡與行為劇本
  const SPRITE_PROFILES = {
    "hwaba-principal": {
      shortLabel: "華爸校長",
      emote: "🎩",
      expression: "happy_grin",
      skin: "#ffd7b3",
      skinShade: "#e3a982",
      hair: "#1e293b",
      hairHi: "#475569",
      hairStyle: "sidepart",
      outfit: "#1e3a8a",
      outfitShade: "#172554",
      trim: "#f8fafc",
      pants: "#1e293b",
      style: "principal",
      accessory: "roundglasses",
      prop: "tablet",
      accentHex: "#f59e0b",
      behaviorType: "patrol",
      workBubbles: ["📐 F = ma!", "把魔法留給課堂✨", "大家都好棒!"],
      findClues: ["短髮側分、圓框黑眼鏡、深藍針織背心的華爸！", "拿著發光 F=ma 平板駐守中央廣場的華爸！"]
    },
    "xiaomu-steward": {
      shortLabel: "小Mu總管",
      emote: "⭐",
      expression: "starry_excited",
      skin: "#fef3c7",
      skinShade: "#fde68a",
      hair: "#fef9c3",
      hairHi: "#ffffff",
      hairStyle: "short",
      outfit: "#1e3a8a",
      outfitShade: "#172554",
      trim: "#facc15",
      pants: "#fef3c7",
      style: "robe",
      accessory: "none",
      prop: "starwand",
      accentHex: "#facc15",
      behaviorType: "mascot_plaza",
      workBubbles: ["⭐ 歡迎光臨學院!", "點我看本週更新✨", "許願池在門口喔!"],
      findClues: ["蓬鬆奶油白、戴星空金邊巫師帽的小Mu！", "拿著五角金星魔杖的小Mu 總管！"]
    },
    "physics-tracker": {
      shortLabel: "運動軌跡",
      emote: "⚡",
      expression: "focused_cool",
      skin: "#ffd7b3",
      skinShade: "#e3a982",
      hair: "#1e293b",
      hairHi: "#475569",
      hairStyle: "spiky",
      outfit: "#f1f5f9",
      outfitShade: "#94a3b8",
      trim: "#0284c7",
      pants: "#0f172a",
      style: "scarf",
      accessory: "goggles",
      prop: "camera",
      accentHex: "#0284c7",
      behaviorType: "lab_track",
      workBubbles: ["📸 240FPS!", "y = ½gt²", "g=9.8m/s²!"],
      findClues: ["圍著藍圍巾、拿高速攝影機拍拋物線的小人！", "頭戴青藍護目鏡、用相機追球的小人！"]
    },
    "physics-portal": {
      shortLabel: "物理動畫",
      emote: "🔬",
      expression: "starry_excited",
      skin: "#ffd7b3",
      skinShade: "#e3a982",
      hair: "#334155",
      hairHi: "#64748b",
      hairStyle: "short",
      outfit: "#f8fafc",
      outfitShade: "#cbd5e1",
      trim: "#1d4ed8",
      pants: "#1e293b",
      style: "labvest",
      accessory: "roundglasses",
      prop: "prism",
      accentHex: "#38bdf8",
      behaviorType: "lab_board",
      workBubbles: ["🌈 折射色散!", "🌊 雙波干涉", "凸透鏡成倒像!"],
      findClues: ["手舉發光三稜鏡射出七彩彩虹的小人！", "穿白袍藍背心、會在黑板畫光路圖的小人！"]
    },
    "ampere-right-hand-3d": {
      shortLabel: "安培右手",
      emote: "🧲",
      expression: "wink_cheer",
      skin: "#ffd7b3",
      skinShade: "#e3a982",
      hair: "#292524",
      hairHi: "#57534e",
      hairStyle: "spiky",
      outfit: "#fef3c7",
      outfitShade: "#d97706",
      trim: "#f59e0b",
      pants: "#1e293b",
      style: "labcoat",
      accessory: "goggles",
      prop: "magnet",
      accentHex: "#f59e0b",
      behaviorType: "lab_magnet",
      workBubbles: ["🧲 比出右手!", "⚡ F = I×B", "大拇指指電流!"],
      findClues: ["拿著超大紅藍 U 型磁鐵冒電弧火花的小人！", "穿琥珀黃白袍、刺蝟頭戴護目鏡的小人！"]
    },
    "screen-remote": {
      shortLabel: "無線投屏",
      emote: "📱",
      expression: "focused_cool",
      skin: "#ffd7b3",
      skinShade: "#e3a982",
      hair: "#1e293b",
      hairHi: "#475569",
      hairStyle: "spiky",
      outfit: "#9333ea",
      outfitShade: "#581c87",
      trim: "#38bdf8",
      pants: "#1e1b4b",
      style: "hoodie",
      accessory: "headset",
      prop: "screenwifi",
      accentHex: "#a855f7",
      behaviorType: "stage_tech",
      workBubbles: ["📶 P2P秒連!", "一鍵投上大屏", "無線傳檔中~"],
      findClues: ["穿紫帽T、戴耳機舉著發光 Wi-Fi 螢幕的小人！", "魔術社團裡負責無線投屏的小人！"]
    },
    "classroom-swiss-battle-platform": {
      shortLabel: "課堂對戰",
      emote: "🎮",
      expression: "happy_grin",
      skin: "#ffd7b3",
      skinShade: "#e3a982",
      hair: "#334155",
      hairHi: "#64748b",
      hairStyle: "short",
      outfit: "#4f46e5",
      outfitShade: "#312e81",
      trim: "#facc15",
      pants: "#0f172a",
      style: "jacket",
      accessory: "cap",
      prop: "gamepad",
      accentHex: "#6366f1",
      behaviorType: "stage_gamer",
      workBubbles: ["🎮 瑞士制開戰!", "週期表迷宮!", "連勝+3!"],
      findClues: ["戴著靛藍鴨舌帽、拿電競手把對戰的小人！", "穿靛藍金邊外套在魔術社喊開戰的小人！"]
    },
    "live-stage-interact": {
      shortLabel: "千人互動",
      emote: "🎩",
      expression: "happy_grin",
      skin: "#ffd7b3",
      skinShade: "#e3a982",
      hair: "#1e1b4b",
      hairHi: "#4338ca",
      hairStyle: "bob",
      outfit: "#6b21a8",
      outfitShade: "#3b0764",
      trim: "#facc15",
      pants: "#0f172a",
      style: "tuxedo",
      accessory: "tophat_bunny",
      prop: "wand",
      accentHex: "#9333ea",
      behaviorType: "stage_show",
      workBubbles: ["🐇 變出白兔!", "666! 太神啦", "千人投票中!"],
      findClues: ["戴著超大魔術高帽、帽頂探出小白兔的小人！", "穿皇家紫燕尾服在紅地毯舞台變魔術的小人！"]
    },
    "omr-scanner": {
      shortLabel: "答案卡讀卡",
      emote: "📷",
      expression: "focused_cool",
      skin: "#ffd7b3",
      skinShade: "#e3a982",
      hair: "#0f172a",
      hairHi: "#334155",
      hairStyle: "short",
      outfit: "#f59e0b",
      outfitShade: "#b45309",
      trim: "#10b981",
      pants: "#1e293b",
      style: "vest",
      accessory: "scanband",
      prop: "omrcard",
      accentHex: "#f59e0b",
      behaviorType: "class_scan",
      workBubbles: ["⚡ 0.2秒讀卡!", "💯 全對100分", "嗶! 完成~"],
      findClues: ["額頭戴綠光掃描頭帶、手持大答案卡的小人！", "穿亮琥珀背心、拿綠雷射掃考卷的小人！"]
    },
    "ai-grading": {
      shortLabel: "AI批改",
      emote: "✍️",
      expression: "sweat_to_relief",
      skin: "#ffd7b3",
      skinShade: "#e3a982",
      hair: "#1e293b",
      hairHi: "#475569",
      hairStyle: "sidepart",
      outfit: "#ea580c",
      outfitShade: "#9a3412",
      trim: "#fef08a",
      pants: "#1e293b",
      style: "vest",
      accessory: "glasses",
      prop: "redpen",
      accentHex: "#ea580c",
      behaviorType: "class_grade",
      workBubbles: ["✍️ AI批改中", "💯 滿分星星!", "語意評析完成"],
      findClues: ["穿暖橘紅背心、手拿超大紅金批改筆的小人！", "揮著紅筆幫考卷打星星勾勾的小人！"]
    },
    "makerflow": {
      shortLabel: "自評互評",
      emote: "🛠️",
      expression: "starry_excited",
      skin: "#ffd7b3",
      skinShade: "#e3a982",
      hair: "#1e293b",
      hairHi: "#475569",
      hairStyle: "spiky",
      outfit: "#0d9488",
      outfitShade: "#115e59",
      trim: "#fbbf24",
      pants: "#1e293b",
      style: "apron",
      accessory: "brassgoggles",
      prop: "trophy",
      accentHex: "#0d9488",
      behaviorType: "class_maker",
      workBubbles: ["⭐⭐⭐⭐⭐", "互評防搭便車!", "🏆 作品超棒"],
      findClues: ["戴黃銅護目鏡、手捧發光金色獎盃的小人！", "穿湖水綠創客圍裙、四處巡攤互評的小人！"]
    },
    "Scoring-system": {
      shortLabel: "成績系統",
      emote: "📊",
      expression: "sweat_to_relief",
      skin: "#ffd7b3",
      skinShade: "#e3a982",
      hair: "#1e293b",
      hairHi: "#475569",
      hairStyle: "short",
      outfit: "#e11d48",
      outfitShade: "#9f1239",
      trim: "#fde047",
      pants: "#1e293b",
      style: "vest",
      accessory: "glasses",
      prop: "radarboard",
      accentHex: "#f43f5e",
      behaviorType: "class_score",
      workBubbles: ["💦 考卷好多", "📸 AI一秒登分!", "五維雷達完成"],
      findClues: ["穿玫瑰紅背心、手持五維雷達圖板夾的小人！", "智慧教室裡用 AI 登分分析成績的小人！"]
    },
    "screenclassmanagement": {
      shortLabel: "大屏班務",
      emote: "🖥️",
      expression: "wink_cheer",
      skin: "#ffd7b3",
      skinShade: "#e3a982",
      hair: "#78350f",
      hairHi: "#a16207",
      hairStyle: "bun",
      outfit: "#fb7185",
      outfitShade: "#be123c",
      trim: "#fef9c3",
      pants: "#1e293b",
      style: "jacket",
      accessory: "none",
      prop: "miniboard",
      accentHex: "#e11d48",
      behaviorType: "class_screen",
      workBubbles: ["📋 聯絡簿同步", "🎲 抽到7號!", "座位排好囉"],
      findClues: ["梳著棕色丸子頭、舉著迷你綠黑板的小人！", "穿珊瑚紅外套、管理座位表與聯絡簿的小人！"]
    },
    "ClassLineBot": {
      shortLabel: "導師機器人",
      emote: "🤖",
      expression: "sleepy_to_wake",
      skin: "#ffd7b3",
      skinShade: "#e3a982",
      hair: "#1e293b",
      hairHi: "#475569",
      hairStyle: "bob",
      outfit: "#22c55e",
      outfitShade: "#15803d",
      trim: "#ffffff",
      pants: "#1e293b",
      style: "hoodie",
      accessory: "botheadset",
      prop: "chatbubble",
      accentHex: "#16a34a",
      behaviorType: "class_bot",
      workBubbles: ["💤 充電待機…", "✅ 0.3秒秒回!", "❓家長提問!"],
      findClues: ["穿亮綠帽T、頭頂有發光綠球機器人耳機的小人！", "拿著白色對話氣泡、會打盹再秒彈起來的小人！"]
    },
    "linebot-shcool-notifier": {
      shortLabel: "通報秘書",
      emote: "📢",
      expression: "wink_cheer",
      skin: "#ffd7b3",
      skinShade: "#e3a982",
      hair: "#334155",
      hairHi: "#64748b",
      hairStyle: "short",
      outfit: "#059669",
      outfitShade: "#064e3b",
      trim: "#facc15",
      pants: "#0f172a",
      style: "suit",
      accessory: "glasses",
      prop: "megaphone",
      accentHex: "#059669",
      behaviorType: "office_notify",
      workBubbles: ["📢 公文已彙整", "✉️ 派報寄出!", "附件備份完成"],
      findClues: ["穿翠綠西裝、拿著黃紅大聲公廣播的小人！", "教師辦公室裡用大聲公派報公文的小人！"]
    },
    "liff-checkin": {
      shortLabel: "會議簽到",
      emote: "📡",
      expression: "wink_cheer",
      skin: "#ffd7b3",
      skinShade: "#e3a982",
      hair: "#78350f",
      hairHi: "#b45309",
      hairStyle: "spiky",
      outfit: "#10b981",
      outfitShade: "#047857",
      trim: "#fef08a",
      pants: "#1e293b",
      style: "jacket",
      accessory: "gpsantenna",
      prop: "qrbadge",
      accentHex: "#10b981",
      behaviorType: "office_checkin",
      workBubbles: ["📡 GPS已定位", "✅ 嗶!已簽到", "出席率98%!"],
      findClues: ["頭頂豎著發光綠色 GPS 衛星雷達天線的小人！", "拿著 QR 識別牌幫大家秒速簽到的小人！"]
    },
    "SmartEquipmentLoanSystem": {
      shortLabel: "器材借閱",
      emote: "📦",
      expression: "wink_cheer",
      skin: "#ffd7b3",
      skinShade: "#e3a982",
      hair: "#1e293b",
      hairHi: "#475569",
      hairStyle: "short",
      outfit: "#0f766e",
      outfitShade: "#134e4a",
      trim: "#f59e0b",
      pants: "#1e293b",
      style: "vest",
      accessory: "hardhat",
      prop: "crate",
      accentHex: "#0d9488",
      behaviorType: "office_loan",
      workBubbles: ["📦 掃碼3秒借!", "🔍 條碼登記OK", "記得準時還喔"],
      findClues: ["戴著亮黃色工程帽、抱著木質器材箱的小人！", "教師辦公室裡拿箱子與條碼掃描槍的小人！"]
    },
    "gas-exam-invigilation-system": {
      shortLabel: "段考監考",
      emote: "⏱️",
      expression: "sweat_to_relief",
      skin: "#ffd7b3",
      skinShade: "#e3a982",
      hair: "#334155",
      hairHi: "#64748b",
      hairStyle: "short",
      outfit: "#166534",
      outfitShade: "#14532d",
      trim: "#ef4444",
      pants: "#1e293b",
      style: "vest",
      accessory: "glasses",
      prop: "timer",
      accentHex: "#15803d",
      behaviorType: "office_timer",
      workBubbles: ["⏱️ 還剩5分鐘!", "巡堂排班完成", "鐘點公平算好"],
      findClues: ["手裡抱著超大紅綠番茄鐘計時器的小人！", "穿深森綠背心、管段考倒數與監考表的小人！"]
    },
    "GAS_Quick_Form": {
      shortLabel: "快速報名",
      emote: "📋",
      expression: "starry_excited",
      skin: "#ffd7b3",
      skinShade: "#e3a982",
      hair: "#1e293b",
      hairHi: "#475569",
      hairStyle: "sidepart",
      outfit: "#0ea5e9",
      outfitShade: "#0369a1",
      trim: "#fde047",
      pants: "#0f172a",
      style: "suit",
      accessory: "bowtie",
      prop: "scrollwand",
      accentHex: "#0ea5e9",
      behaviorType: "office_form",
      workBubbles: ["✨ AI一鍵建表", "🧾 收據已蓋章", "自動分班統計"],
      findClues: ["打紅領結、手持青藍魔法杖與長收據卷軸的小人！", "穿天空藍西裝施法自動建表單的小人！"]
    }
  };

  let externalManifest = { version: 1, sprites: {} };
  let manifestLoaded = false;

  function hashString(str) {
    let h = 2166136261;
    const s = String(str || "");
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  }

  function darkenHex(hex, factor) {
    const clean = String(hex || "#38bdf8").replace("#", "");
    const num = parseInt(clean.length === 3 ? clean.replace(/(.)/g, "$1$1") : clean, 16);
    if (isNaN(num)) return "#1e293b";
    const r = Math.max(0, Math.min(255, Math.round(((num >> 16) & 255) * factor)));
    const g = Math.max(0, Math.min(255, Math.round(((num >> 8) & 255) * factor)));
    const b = Math.max(0, Math.min(255, Math.round((num & 255) * factor)));
    return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  function getShortLabel(proj) {
    if (!proj) return "工具";
    const prof = SPRITE_PROFILES[proj.id];
    if (prof && prof.shortLabel) return prof.shortLabel;
    const raw = String(proj.title || proj.id || "工具")
      .replace(/[（(][^）)]*[）)]/g, "")
      .replace(/｜.*$/, "")
      .replace(/\s+/g, "")
      .trim();
    if (raw.length <= 6) return raw || "工具";
    return raw.slice(0, 5);
  }

  function resolveProfile(proj) {
    const p = proj || {};
    const app = p.appearance || {};
    const base = SPRITE_PROFILES[p.id];
    if (base) {
      if (p.isPrincipal && app.persona) {
        if (app.persona === "magician") {
          return Object.assign({}, base, {
            outfit: "#581c87",
            outfitShade: "#2e1065",
            trim: "#ef4444",
            style: "tuxedo",
            accessory: "tophat_bunny",
            prop: "wand",
            emote: "🎩"
          });
        }
        if (app.persona === "engineer") {
          return Object.assign({}, base, {
            outfit: "#0284c7",
            outfitShade: "#0369a1",
            trim: "#fde047",
            style: "hoodie",
            accessory: "headset",
            prop: "screenwifi",
            emote: "💻"
          });
        }
        if (app.persona === "scientist") {
          return Object.assign({}, base, {
            outfit: "#f8fafc",
            outfitShade: "#cbd5e1",
            trim: "#06b6d4",
            style: "labcoat",
            accessory: "goggles",
            prop: "prism",
            emote: "🔬"
          });
        }
      }
      return Object.assign({}, base);
    }

    const h = hashString(p.id || p.title || "tool");
    const palettes = [
      ["#0284c7", "#facc15"],
      ["#7c3aed", "#38bdf8"],
      ["#059669", "#fde047"],
      ["#e11d48", "#fef08a"],
      ["#d97706", "#38bdf8"],
      ["#0d9488", "#fb7185"]
    ];
    const [outfit, trim] = palettes[h % palettes.length];
    const expressions = ["happy_grin", "starry_excited", "wink_cheer", "focused_cool"];
    const hairStyles = ["short", "spiky", "sidepart", "bob", "bun"];
    const props = ["clipboard", "prism", "wand", "camera", "chatbubble", "trophy"];
    const accessories = ["glasses", "roundglasses", "goggles", "cap", "headset"];

    return {
      shortLabel: getShortLabel(p),
      emote: app.defaultEmote || "✨",
      expression: expressions[h % expressions.length],
      skin: "#ffd7b3",
      skinShade: "#e3a982",
      hair: app.hairColor || "#1e293b",
      hairHi: "#475569",
      hairStyle: app.hairStyle || hairStyles[h % hairStyles.length],
      outfit: app.outfitColor || outfit,
      outfitShade: darkenHex(app.outfitColor || outfit, 0.72),
      trim: trim,
      pants: "#1e293b",
      style: app.outfitStyle || "vest",
      accessory: app.accessory && app.accessory !== "none" ? app.accessory : accessories[h % accessories.length],
      prop: props[(h >>> 3) % props.length],
      accentHex: app.outfitColor || outfit,
      behaviorType: "wander",
      workBubbles: ["✨ 工作中!", "歡迎點擊試用"],
      findClues: [`穿著亮色服裝的「${getShortLabel(p)}」小人！`]
    };
  }

  function computeSpriteDirection(facingYaw, camToNpcYaw) {
    let diff = facingYaw - camToNpcYaw;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    const abs = Math.abs(diff);
    if (abs <= Math.PI * 0.25) return "south";
    if (abs >= Math.PI * 0.75) return "north";
    return diff > 0 ? "east" : "west";
  }

  function px(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  }

  function applyPixelOutline(ctx, w, h, hexColor) {
    const img = ctx.getImageData(0, 0, w, h);
    const d = img.data;
    const clean = (hexColor || OUTLINE_HEX).replace("#", "");
    const or = parseInt(clean.slice(0, 2), 16);
    const og = parseInt(clean.slice(2, 4), 16);
    const ob = parseInt(clean.slice(4, 6), 16);

    const alphaCopy = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) {
      alphaCopy[i] = d[i * 4 + 3];
    }

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = y * w + x;
        if (alphaCopy[idx] > 20) continue;
        const nUp = y > 0 && alphaCopy[idx - w] > 20;
        const nDn = y < h - 1 && alphaCopy[idx + w] > 20;
        const nLt = x > 0 && alphaCopy[idx - 1] > 20;
        const nRt = x < w - 1 && alphaCopy[idx + 1] > 20;
        if (nUp || nDn || nLt || nRt) {
          const p = idx * 4;
          d[p] = or;
          d[p + 1] = og;
          d[p + 2] = ob;
          d[p + 3] = 255;
        }
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  // 繪製 6 種一眼可辨的生動像素表情（支援 idle/walk 與 action1/action2 狀態反轉！）
  function drawFaceExpression(ctx, expression, effDir, headY, actionPhase) {
    const isAction = actionPhase > 0;
    const alt = actionPhase === 2;
    const exp = expression || "happy_grin";

    if (effDir === "north") return;

    if (effDir === "east") {
      // 側面清晰眼＋眉＋嘴＋腮紅
      const eyeY = headY + 10;
      if (exp === "sleepy_to_wake" && !isAction) {
        px(ctx, 37, eyeY + 3, 6, 2, "#0f172a");
        px(ctx, 43, headY + 2, 3, 2, "#38bdf8");
      } else {
        px(ctx, 37, eyeY, 6, 8, "#0f172a");
        px(ctx, 40, eyeY + 1, 2, 2, "#ffffff");
        if (exp === "starry_excited") px(ctx, 39, eyeY + 4, 2, 2, "#fde047");
        px(ctx, 35, headY + 17, 4, 2, "#fda4af");
        px(ctx, 40, headY + 19, 3, 1, "#b45309");
      }
      if (exp === "sweat_to_relief" && !isAction) {
        px(ctx, 32, headY + 7, 2, 4, "#38bdf8");
        px(ctx, 32, headY + 11, 2, 1, "#bae6fd");
      }
      return;
    }

    // 正面 (south) 高表現力表情
    const lEyeX = 21;
    const rEyeX = 36;
    const eyeY = headY + 10;

    // 可愛腮紅
    px(ctx, 18, headY + 18, 5, 2, "#fda4af");
    px(ctx, 41, headY + 18, 5, 2, "#fda4af");

    if (exp === "sleepy_to_wake") {
      if (!isAction) {
        // 瞌睡半閉眼 - - ＋ 小 z 漂浮
        px(ctx, lEyeX, eyeY + 4, 7, 2, "#0f172a");
        px(ctx, rEyeX, eyeY + 4, 7, 2, "#0f172a");
        px(ctx, 29, headY + 19, 5, 2, "#64748b");
        px(ctx, 46, headY - 2, 4, 1, "#38bdf8");
        px(ctx, 47, headY - 1, 2, 1, "#38bdf8");
        px(ctx, 46, headY, 4, 1, "#38bdf8");
      } else {
        // 秒醒！發光青綠大眼 O O ＋ 驚喜笑嘴
        px(ctx, lEyeX, eyeY - 1, 7, 9, "#0f172a");
        px(ctx, rEyeX, eyeY - 1, 7, 9, "#0f172a");
        px(ctx, lEyeX + 1, eyeY, 5, 6, "#22c55e");
        px(ctx, rEyeX + 1, eyeY, 5, 6, "#22c55e");
        px(ctx, lEyeX + 2, eyeY + 1, 2, 2, "#ffffff");
        px(ctx, rEyeX + 2, eyeY + 1, 2, 2, "#ffffff");
        px(ctx, 29, headY + 18, 6, 4, "#e11d48");
        px(ctx, 30, headY + 18, 4, 1, "#ffffff");
      }
      return;
    }

    if (exp === "sweat_to_relief") {
      if (!isAction) {
        // 考卷山慌張圓眼＋八字眉＋藍色冷汗滴＋波浪嘴
        px(ctx, lEyeX, eyeY - 2, 6, 1, "#1e293b");
        px(ctx, rEyeX + 1, eyeY - 2, 6, 1, "#1e293b");
        px(ctx, lEyeX, eyeY, 7, 8, "#0f172a");
        px(ctx, rEyeX, eyeY, 7, 8, "#0f172a");
        px(ctx, lEyeX + 2, eyeY + 1, 3, 3, "#ffffff");
        px(ctx, rEyeX + 2, eyeY + 1, 3, 3, "#ffffff");
        // 藍冷汗滴
        px(ctx, 44, headY + 5, 3, 5, "#38bdf8");
        px(ctx, 43, headY + 9, 5, 3, "#38bdf8");
        px(ctx, 44, headY + 7, 1, 2, "#e0f2fe");
        // 波浪緊張嘴
        px(ctx, 28, headY + 19, 2, 1, "#b45309");
        px(ctx, 30, headY + 18, 3, 1, "#b45309");
        px(ctx, 33, headY + 19, 2, 1, "#b45309");
      } else {
        // AI 完成超放鬆彎月眼 ^ ^ ＋ 大紅暈大笑
        px(ctx, lEyeX, eyeY + 3, 2, 2, "#0f172a");
        px(ctx, lEyeX + 2, eyeY + 1, 3, 2, "#0f172a");
        px(ctx, lEyeX + 5, eyeY + 3, 2, 2, "#0f172a");
        px(ctx, rEyeX, eyeY + 3, 2, 2, "#0f172a");
        px(ctx, rEyeX + 2, eyeY + 1, 3, 2, "#0f172a");
        px(ctx, rEyeX + 5, eyeY + 3, 2, 2, "#0f172a");
        px(ctx, 28, headY + 18, 8, 4, "#e11d48");
        px(ctx, 29, headY + 18, 6, 1, "#ffffff");
      }
      return;
    }

    if (exp === "happy_grin") {
      // 眉毛
      px(ctx, lEyeX, eyeY - 3, 6, 1, "#1e293b");
      px(ctx, rEyeX + 1, eyeY - 3, 6, 1, "#1e293b");
      if (isAction && alt) {
        // 笑到瞇眼 ^ ^
        px(ctx, lEyeX, eyeY + 3, 2, 2, "#0f172a");
        px(ctx, lEyeX + 2, eyeY + 1, 3, 2, "#0f172a");
        px(ctx, lEyeX + 5, eyeY + 3, 2, 2, "#0f172a");
        px(ctx, rEyeX, eyeY + 3, 2, 2, "#0f172a");
        px(ctx, rEyeX + 2, eyeY + 1, 3, 2, "#0f172a");
        px(ctx, rEyeX + 5, eyeY + 3, 2, 2, "#0f172a");
      } else {
        px(ctx, lEyeX, eyeY, 7, 8, "#0f172a");
        px(ctx, rEyeX, eyeY, 7, 8, "#0f172a");
        px(ctx, lEyeX + 1, eyeY + 1, 3, 3, "#ffffff");
        px(ctx, rEyeX + 1, eyeY + 1, 3, 3, "#ffffff");
        px(ctx, lEyeX + 4, eyeY + 5, 2, 2, "#bae6fd");
        px(ctx, rEyeX + 4, eyeY + 5, 2, 2, "#bae6fd");
      }
      // 露齒開心大笑嘴
      px(ctx, 27, headY + 18, 10, 4, "#e11d48");
      px(ctx, 28, headY + 18, 8, 2, "#ffffff");
      return;
    }

    if (exp === "focused_cool") {
      // 帥氣斜眉＋自信挑嘴角
      px(ctx, lEyeX, eyeY - 2, 5, 1, "#0f172a");
      px(ctx, lEyeX + 4, eyeY - 1, 3, 1, "#0f172a");
      px(ctx, rEyeX + 2, eyeY - 2, 5, 1, "#0f172a");
      px(ctx, rEyeX, eyeY - 1, 3, 1, "#0f172a");
      px(ctx, lEyeX, eyeY + 1, 7, 7, "#0f172a");
      px(ctx, rEyeX, eyeY + 1, 7, 7, "#0f172a");
      px(ctx, lEyeX + 2, eyeY + 2, 3, 2, "#e0f2fe");
      px(ctx, rEyeX + 2, eyeY + 2, 3, 2, "#e0f2fe");
      // 挑嘴角自信笑
      px(ctx, 28, headY + 19, 5, 1, "#b45309");
      px(ctx, 33, headY + 18, 3, 1, "#b45309");
      return;
    }

    if (exp === "starry_excited") {
      // 閃亮星星眼！
      px(ctx, lEyeX, eyeY, 7, 8, "#0f172a");
      px(ctx, rEyeX, eyeY, 7, 8, "#0f172a");
      // 左眼十字金星
      px(ctx, lEyeX + 3, eyeY + 1, 1, 5, "#fde047");
      px(ctx, lEyeX + 1, eyeY + 3, 5, 1, "#fde047");
      px(ctx, lEyeX + 3, eyeY + 3, 1, 1, "#ffffff");
      // 右眼十字金星
      px(ctx, rEyeX + 3, eyeY + 1, 1, 5, "#fde047");
      px(ctx, rEyeX + 1, eyeY + 3, 5, 1, "#fde047");
      px(ctx, rEyeX + 3, eyeY + 3, 1, 1, "#ffffff");
      // 驚喜張口 D
      px(ctx, 28, headY + 18, 8, 5, "#be123c");
      px(ctx, 29, headY + 18, 6, 1, "#ffffff");
      px(ctx, 30, headY + 21, 4, 2, "#fda4af");
      return;
    }

    // wink_cheer: 動作幀眨單眼 ;)
    if (isAction && alt) {
      px(ctx, lEyeX, eyeY, 7, 8, "#0f172a");
      px(ctx, lEyeX + 2, eyeY + 1, 3, 3, "#ffffff");
      px(ctx, rEyeX, eyeY + 3, 3, 2, "#0f172a");
      px(ctx, rEyeX + 3, eyeY + 1, 2, 2, "#0f172a");
      px(ctx, rEyeX + 5, eyeY + 3, 2, 2, "#0f172a");
      px(ctx, 28, headY + 18, 8, 4, "#e11d48");
      px(ctx, 29, headY + 18, 6, 1, "#ffffff");
    } else {
      px(ctx, lEyeX, eyeY, 7, 8, "#0f172a");
      px(ctx, rEyeX, eyeY, 7, 8, "#0f172a");
      px(ctx, lEyeX + 2, eyeY + 1, 3, 3, "#ffffff");
      px(ctx, rEyeX + 2, eyeY + 1, 3, 3, "#ffffff");
      px(ctx, 28, headY + 19, 8, 2, "#e11d48");
      px(ctx, 29, headY + 19, 6, 1, "#ffffff");
    }
  }

  // 繪製 64×72 專屬誇張大道具＋工作動作特效
  function drawSignatureProp(ctx, prop, dir, bob, actionPhase) {
    const isAction = actionPhase > 0;
    const alt = actionPhase === 2;
    const lift = isAction ? (alt ? -5 : -2) : 0;
    const xBase = dir === "west" ? 4 : 43;
    const yBase = 34 + bob + lift;

    if (dir === "north") {
      if (prop === "starwand" || prop === "wand" || prop === "scrollwand") {
        px(ctx, 50, 15 + bob + lift, 3, 32, "#78350f");
        px(ctx, 47, 9 + bob + lift, 9, 9, prop === "scrollwand" ? "#38bdf8" : "#facc15");
      } else if (prop === "megaphone") {
        px(ctx, 46, 28 + bob + lift, 12, 12, "#facc15");
      } else if (prop === "omrcard") {
        px(ctx, 46, 29 + bob + lift, 12, 16, "#f8fafc");
        px(ctx, 46, 36 + bob + lift, 12, 2, "#22c55e");
      }
      return;
    }

    switch (prop) {
      case "starwand":
        px(ctx, xBase + 6, 20 + bob + lift, 3, 26, "#78350f");
        px(ctx, xBase + 2, 12 + bob + lift, 11, 10, "#facc15");
        px(ctx, xBase + 6, 9 + bob + lift, 3, 16, "#fef08a");
        px(ctx, xBase + 4, 14 + bob + lift, 7, 5, "#ffffff");
        if (isAction) {
          px(ctx, xBase + (alt ? 0 : 14), 8 + bob, 3, 3, "#fde047");
          px(ctx, xBase + (alt ? 15 : 1), 21 + bob, 3, 3, "#f472b6");
          px(ctx, xBase + 6, 3 + bob + (alt ? 0 : 2), 3, 3, "#ffffff");
        }
        break;
      case "wand":
        px(ctx, xBase + 6, 20 + bob + lift, 3, 26, "#1e1b4b");
        px(ctx, xBase + 6, 16 + bob + lift, 3, 6, "#f8fafc");
        px(ctx, xBase + 1, 14 + bob + lift, 3, 3, "#facc15");
        px(ctx, xBase + 12, 17 + bob + lift, 3, 3, "#f472b6");
        if (isAction) {
          px(ctx, xBase + (alt ? 3 : 11), 6 + bob, 4, 4, "#fde047");
          px(ctx, xBase + (alt ? 13 : 0), 10 + bob, 3, 3, "#38bdf8");
          px(ctx, xBase + 7, 3 + bob, 3, 3, "#ffffff");
        }
        break;
      case "camera":
        px(ctx, xBase, yBase + 3, 16, 12, "#1e293b");
        px(ctx, xBase + 2, yBase + 1, 12, 2, "#475569");
        px(ctx, xBase + 4, yBase + 4, 8, 8, "#38bdf8");
        px(ctx, xBase + 5, yBase + 5, 6, 6, "#0284c7");
        px(ctx, xBase + 7, yBase + 6, 2, 2, "#e0f2fe");
        px(ctx, xBase + 12, yBase, 4, 3, "#ef4444");
        px(ctx, xBase + 1, yBase - 4, 3, 3, alt ? "#fde047" : "#f59e0b");
        px(ctx, xBase + 7, yBase - 8, 3, 3, alt ? "#ef4444" : "#fde047");
        px(ctx, xBase + 12, yBase - 4, 3, 3, alt ? "#38bdf8" : "#f59e0b");
        if (isAction && alt) px(ctx, xBase + 2, yBase + 3, 12, 10, "#ffffff");
        break;
      case "prism":
        px(ctx, xBase + 5, yBase, 6, 4, "#e0f2fe");
        px(ctx, xBase + 3, yBase + 4, 10, 5, "#bae6fd");
        px(ctx, xBase, yBase + 9, 16, 4, "#7dd3fc");
        const bw = isAction ? (alt ? 8 : 6) : 5;
        px(ctx, xBase + 11, yBase + 1, bw, 2, "#ef4444");
        px(ctx, xBase + 11, yBase + 3, bw, 2, "#f97316");
        px(ctx, xBase + 11, yBase + 5, bw, 2, "#facc15");
        px(ctx, xBase + 11, yBase + 7, bw, 2, "#22c55e");
        px(ctx, xBase + 11, yBase + 9, bw, 2, "#38bdf8");
        px(ctx, xBase + 11, yBase + 11, bw, 2, "#a855f7");
        break;
      case "magnet":
        px(ctx, xBase + 1, yBase, 14, 5, "#ef4444");
        px(ctx, xBase + 1, yBase + 5, 4, 8, "#ef4444");
        px(ctx, xBase + 11, yBase + 5, 4, 8, "#3b82f6");
        px(ctx, xBase + 1, yBase + 13, 4, 3, "#f8fafc");
        px(ctx, xBase + 11, yBase + 13, 4, 3, "#f8fafc");
        if (isAction) {
          px(ctx, xBase + (alt ? 5 : 7), yBase - 5, 4, 3, "#fde047");
          px(ctx, xBase + (alt ? 4 : 8), yBase - 2, 3, 3, "#ffffff");
          px(ctx, xBase + 6, yBase + 9, 3, 3, "#38bdf8");
        }
        break;
      case "screenwifi":
        px(ctx, xBase, yBase - 1, 16, 13, "#0f172a");
        px(ctx, xBase + 2, yBase + 1, 12, 9, "#38bdf8");
        px(ctx, xBase + 3, yBase + 2, 10, 2, "#e0f2fe");
        px(ctx, xBase + 5, yBase + 5, 6, 3, "#fef08a");
        if (isAction) {
          px(ctx, xBase + 4, yBase - 5, 8, 2, alt ? "#fde047" : "#38bdf8");
          px(ctx, xBase + 1, yBase - 8, 14, 2, alt ? "#38bdf8" : "#fde047");
        }
        break;
      case "gamepad":
        px(ctx, xBase, yBase + 2, 16, 10, "#1e1b4b");
        px(ctx, xBase + 2, yBase + 4, 4, 5, "#475569");
        px(ctx, xBase + 3, yBase + 5, 2, 3, "#facc15");
        px(ctx, xBase + 10, yBase + 4, 2, 2, "#ef4444");
        px(ctx, xBase + 12, yBase + 6, 2, 2, "#22c55e");
        if (isAction) {
          px(ctx, xBase + (alt ? 4 : 9), yBase - 4, 4, 4, "#facc15");
          px(ctx, xBase + 7, yBase - 7, 3, 3, "#38bdf8");
        }
        break;
      case "omrcard":
        px(ctx, xBase + 1, yBase - 4, 13, 20, "#f8fafc");
        px(ctx, xBase + 3, yBase - 2, 4, 4, "#0f172a");
        px(ctx, xBase + 9, yBase - 2, 4, 2, "#475569");
        px(ctx, xBase + 3, yBase + 5, 3, 3, "#0f172a");
        px(ctx, xBase + 8, yBase + 5, 3, 3, "#0f172a");
        px(ctx, xBase + 3, yBase + 10, 3, 3, "#0f172a");
        px(ctx, xBase + 9, yBase + 10, 3, 3, "#0f172a");
        const scanY = isAction ? (alt ? yBase + 12 : yBase + 1) : yBase + 6;
        px(ctx, xBase - 1, scanY, 17, 3, "#22c55e");
        px(ctx, xBase, scanY + 1, 15, 1, "#bbf7d0");
        break;
      case "redpen":
        px(ctx, xBase + 1, yBase, 12, 16, "#fef9c3");
        px(ctx, xBase + 3, yBase + 4, 7, 2, "#ef4444");
        px(ctx, xBase + 3, yBase + 8, 6, 2, "#ef4444");
        px(ctx, xBase + 11, yBase - 5, 4, 16, "#ef4444");
        px(ctx, xBase + 11, yBase + 11, 4, 4, "#facc15");
        if (isAction) {
          px(ctx, xBase + 3, yBase + 11, 3, 3, "#16a34a");
          px(ctx, xBase + 6, yBase + 9, 3, 3, "#16a34a");
          px(ctx, xBase + (alt ? 8 : 12), yBase - 9, 3, 3, "#fde047");
        }
        break;
      case "trophy":
        px(ctx, xBase + 2, yBase - 2, 12, 10, "#facc15");
        px(ctx, xBase, yBase, 2, 6, "#d97706");
        px(ctx, xBase + 14, yBase, 2, 6, "#d97706");
        px(ctx, xBase + 6, yBase + 8, 4, 4, "#d97706");
        px(ctx, xBase + 2, yBase + 12, 12, 4, "#78350f");
        px(ctx, xBase + 4, yBase, 4, 4, "#fef9c3");
        if (isAction) {
          px(ctx, xBase + (alt ? 0 : 14), yBase - 7, 3, 3, "#f472b6");
          px(ctx, xBase + (alt ? 14 : 1), yBase - 8, 3, 3, "#38bdf8");
          px(ctx, xBase + 7, yBase - 11, 3, 3, "#fde047");
        }
        break;
      case "radarboard":
        px(ctx, xBase + 1, yBase - 2, 14, 16, "#92400e");
        px(ctx, xBase + 3, yBase, 10, 12, "#f8fafc");
        px(ctx, xBase + 4, yBase + 2, 8, 5, isAction && alt ? "#fb7185" : "#f43f5e");
        px(ctx, xBase + 7, yBase + 3, 2, 2, "#fef08a");
        px(ctx, xBase + 4, yBase + 8, 8, 2, "#38bdf8");
        if (isAction) px(ctx, xBase + 5, yBase - 6, 5, 3, "#fde047");
        break;
      case "miniboard":
        px(ctx, xBase, yBase - 3, 16, 12, "#065f46");
        px(ctx, xBase + 2, yBase - 1, 12, 8, "#047857");
        px(ctx, xBase + 3, yBase + 1, 8, 2, "#fef08a");
        px(ctx, xBase + 3, yBase + 4, 7, 2, "#bae6fd");
        px(ctx, xBase + 7, yBase + 9, 3, 6, "#78350f");
        if (isAction) px(ctx, xBase + 12, yBase + (alt ? 1 : 4), 3, 3, "#facc15");
        break;
      case "chatbubble":
        px(ctx, xBase, yBase - 4, 16, 12, "#ffffff");
        px(ctx, xBase + 3, yBase + 1, 3, 3, "#22c55e");
        px(ctx, xBase + 7, yBase + 1, 3, 3, "#22c55e");
        px(ctx, xBase + 11, yBase + 1, 3, 3, "#22c55e");
        px(ctx, xBase + 4, yBase + 8, 4, 4, "#ffffff");
        if (isAction) px(ctx, xBase + 5, yBase - 9, 6, 4, alt ? "#22c55e" : "#fde047");
        break;
      case "megaphone":
        px(ctx, xBase + 1, yBase + 4, 5, 7, "#0f172a");
        px(ctx, xBase + 6, yBase + 1, 7, 12, "#facc15");
        px(ctx, xBase + 12, yBase - 1, 4, 16, "#ef4444");
        px(ctx, xBase + 1, yBase + 11, 4, 5, "#64748b");
        if (isAction) {
          px(ctx, xBase + 17, yBase + (alt ? 1 : 3), 3, 3, "#fde047");
          px(ctx, xBase + 17, yBase + (alt ? 8 : 6), 3, 3, "#38bdf8");
        }
        break;
      case "qrbadge":
        px(ctx, xBase + 1, yBase, 14, 14, "#f8fafc");
        px(ctx, xBase + 3, yBase + 2, 4, 4, "#0f172a");
        px(ctx, xBase + 9, yBase + 2, 4, 4, "#0f172a");
        px(ctx, xBase + 3, yBase + 8, 4, 4, "#0f172a");
        px(ctx, xBase + 9, yBase + 8, 3, 3, isAction ? "#22c55e" : "#10b981");
        px(ctx, xBase + 11, yBase + 10, 2, 2, "#0f172a");
        if (isAction) px(ctx, xBase, yBase - 4, 16, 2, alt ? "#bbf7d0" : "#22c55e");
        break;
      case "crate":
        px(ctx, xBase, yBase + 2, 16, 14, "#b45309");
        px(ctx, xBase + 2, yBase + 4, 12, 10, "#d97706");
        px(ctx, xBase, yBase + 8, 16, 2, "#78350f");
        px(ctx, xBase + 6, yBase + 2, 4, 4, "#facc15");
        if (isAction) px(ctx, xBase + 2, yBase - 4, 12, 3, alt ? "#ef4444" : "#facc15");
        break;
      case "timer":
        const jitter = isAction && alt ? 2 : 0;
        px(ctx, xBase + 1 + jitter, yBase, 14, 12, "#ef4444");
        px(ctx, xBase + 4 + jitter, yBase + 3, 8, 7, "#f8fafc");
        px(ctx, xBase + 6 + jitter, yBase + 4, 4, 4, "#16a34a");
        px(ctx, xBase + 5 + jitter, yBase - 4, 6, 4, "#15803d");
        if (isAction) {
          px(ctx, xBase + (alt ? 0 : 14), yBase - 5, 3, 3, "#fde047");
          px(ctx, xBase + (alt ? 14 : 0), yBase - 5, 3, 3, "#fde047");
        }
        break;
      case "scrollwand":
        px(ctx, xBase + 1, yBase + 1, 9, 15, "#fef9c3");
        px(ctx, xBase + 3, yBase + 5, 6, 2, "#0ea5e9");
        px(ctx, xBase + 3, yBase + 9, 6, 2, "#94a3b8");
        px(ctx, xBase + 11, yBase - 8, 4, 20, "#0284c7");
        px(ctx, xBase + 10, yBase - 12, 6, 5, isAction && alt ? "#ffffff" : "#38bdf8");
        if (isAction) px(ctx, xBase + 6, yBase - 13, 3, 3, "#fde047");
        break;
      default:
        px(ctx, xBase + 1, yBase, 12, 15, "#f8fafc");
        px(ctx, xBase + 3, yBase + 3, 8, 2, "#38bdf8");
        px(ctx, xBase + 3, yBase + 7, 8, 2, "#94a3b8");
        break;
    }
  }

  // 繪製單幀 64×72 高細節像素角色
  function drawCharacterFrame(ctx, prof, dir, frameIdx) {
    const isWalk = frameIdx === 1 || frameIdx === 2;
    const actionPhase = frameIdx === 3 ? 1 : (frameIdx === 4 ? 2 : 0);
    const bob = isWalk ? -1 : (actionPhase === 2 ? -3 : (actionPhase === 1 ? -1 : 0));
    const step = frameIdx === 1 ? -3 : (frameIdx === 2 ? 3 : 0);

    ctx.save();
    if (dir === "west") {
      ctx.translate(FRAME_W, 0);
      ctx.scale(-1, 1);
    }
    const effDir = dir === "west" ? "east" : dir;

    // 1. 雙腿與鞋頭高光
    if (effDir === "east") {
      px(ctx, 25 - step, 57, 7, 9, prof.pants);
      px(ctx, 32 + step, 57, 7, 9, prof.pants);
      px(ctx, 24 - step, 65, 8, 4, "#334155");
      px(ctx, 32 + step, 65, 8, 4, "#1e293b");
      px(ctx, 36 + step, 65, 3, 2, "#94a3b8");
    } else {
      const lFootY = step < 0 ? 64 : 65;
      const rFootY = step > 0 ? 64 : 65;
      px(ctx, 22, 56, 8, 10, prof.pants);
      px(ctx, 34, 56, 8, 10, prof.pants);
      px(ctx, 20, lFootY, 10, 4, "#334155");
      px(ctx, 34, rFootY, 10, 4, "#334155");
      px(ctx, 21, lFootY, 4, 2, "#94a3b8");
      px(ctx, 35, rFootY, 4, 2, "#94a3b8");
    }

    // 2. 身體與服裝層次（3 階賽璐珞陰影）
    const bodyX = effDir === "east" ? 21 : 20;
    const bodyW = effDir === "east" ? 22 : 24;
    const bodyY = 40 + bob;
    px(ctx, bodyX, bodyY, bodyW, 17, prof.outfit);
    px(ctx, bodyX, bodyY, bodyW, 2, "#ffffff");
    px(ctx, bodyX, bodyY + 12, bodyW, 5, prof.outfitShade);

    if (effDir !== "north") {
      if (prof.style === "principal") {
        // 華爸校長：白襯衫＋俐落領帶＋口袋
        px(ctx, 28, bodyY, 8, 14, "#ffffff");
        px(ctx, 30, bodyY + 2, 4, 11, prof.trim);
        px(ctx, 29, bodyY, 6, 3, "#e2e8f0");
        px(ctx, 23, bodyY + 8, 4, 4, "#e2e8f0");
      } else if (prof.style === "labcoat" || prof.style === "labvest" || prof.style === "scarf") {
        px(ctx, effDir === "east" ? 29 : 28, bodyY, 8, 16, prof.trim);
        px(ctx, effDir === "east" ? 26 : 24, bodyY + 2, 3, 14, prof.outfitShade);
        if (prof.style === "scarf") {
          px(ctx, bodyX - 1, bodyY, bodyW + 2, 4, "#0284c7");
          px(ctx, bodyX + 3, bodyY + 4, 4, 8, "#38bdf8");
          px(ctx, bodyX + 4, bodyY + 10, 3, 2, "#bae6fd");
        }
      } else if (prof.style === "tuxedo" || prof.style === "suit") {
        px(ctx, effDir === "east" ? 29 : 28, bodyY, 8, 12, "#ffffff");
        px(ctx, effDir === "east" ? 31 : 30, bodyY + 2, 4, 10, prof.trim);
        px(ctx, bodyX + 3, bodyY + 9, 4, 2, "#facc15");
      } else if (prof.style === "apron") {
        px(ctx, bodyX + 4, bodyY + 2, bodyW - 8, 15, "#f8fafc");
        px(ctx, bodyX + 4, bodyY + 8, bodyW - 8, 3, prof.trim);
        px(ctx, bodyX + 8, bodyY + 12, 8, 4, "#cbd5e1");
      } else if (prof.style === "hoodie" || prof.style === "jacket") {
        px(ctx, bodyX + 4, bodyY + 11, bodyW - 8, 5, prof.trim);
        px(ctx, bodyX + 6, bodyY + 1, 2, 7, "#f8fafc");
        px(ctx, bodyX + bodyW - 8, bodyY + 1, 2, 7, "#f8fafc");
      } else {
        px(ctx, effDir === "east" ? 29 : 28, bodyY, 8, 12, "#ffffff");
        px(ctx, bodyX + 3, bodyY + 12, bodyW - 6, 3, prof.trim);
        px(ctx, 31, bodyY + 4, 2, 2, "#334155");
        px(ctx, 31, bodyY + 8, 2, 2, "#334155");
      }
    }

    // 3. 雙臂擺動
    if (effDir === "east") {
      const aLift = actionPhase === 2 ? -5 : (actionPhase === 1 ? -2 : 0);
      px(ctx, 27 + step, bodyY + 3 + aLift, 8, 12, prof.outfitShade);
      px(ctx, 28 + step, bodyY + 12 + aLift, 6, 4, prof.skin);
    } else {
      const lArmY = bodyY + 2 + step;
      const rArmLift = actionPhase === 2 ? -7 : (actionPhase === 1 ? -4 : 0);
      const rArmY = bodyY + 2 - step + rArmLift;
      px(ctx, 14, lArmY, 6, 12, prof.outfit);
      px(ctx, 14, lArmY + 9, 6, 4, prof.skin);
      px(ctx, 44, rArmY, 6, 12, prof.outfit);
      px(ctx, 44, rArmY + 9, 6, 4, prof.skin);
    }

    // 4. Q 版超大頭部（32×24 px，表情清晰無比！）
    const headX = effDir === "east" ? 18 : 16;
    const headW = effDir === "east" ? 28 : 32;
    const headY = 16 + bob;
    const headH = 24;

    px(ctx, headX, headY, headW, headH, effDir === "north" ? prof.hair : prof.skin);
    if (effDir !== "north") {
      px(ctx, headX, headY + headH - 4, headW, 4, prof.skinShade);
    }

    // 髮型與雙層高光（華爸校長維持短髮側分）
    px(ctx, headX - 2, headY - 4, headW + 4, 9, prof.hair);
    px(ctx, headX + 3, headY - 2, headW - 9, 2, prof.hairHi);
    px(ctx, headX + 5, headY - 3, 6, 1, "#64748b");
    if (effDir === "north") {
      px(ctx, headX - 2, headY, headW + 4, 22, prof.hair);
      px(ctx, headX + 5, headY + 5, headW - 12, 3, prof.hairHi);
    } else if (effDir === "east") {
      px(ctx, headX - 2, headY, 8, 17, prof.hair);
      px(ctx, headX + 4, headY + 3, 7, 4, prof.hair);
    } else {
      if (prof.hairStyle === "sidepart") {
        px(ctx, headX, headY + 4, 15, 4, prof.hair);
        px(ctx, headX + 19, headY + 4, 13, 3, prof.hair);
        px(ctx, headX - 2, headY + 4, 4, 11, prof.hair);
        px(ctx, headX + headW - 2, headY + 4, 4, 11, prof.hair);
      } else if (prof.hairStyle === "spiky") {
        px(ctx, headX + 1, headY - 8, 7, 5, prof.hair);
        px(ctx, headX + 12, headY - 11, 8, 8, prof.hair);
        px(ctx, headX + 24, headY - 8, 7, 5, prof.hair);
      } else if (prof.hairStyle === "bob") {
        px(ctx, headX - 4, headY + 3, 6, 21, prof.hair);
        px(ctx, headX + headW - 2, headY + 3, 6, 21, prof.hair);
      } else if (prof.hairStyle === "bun") {
        px(ctx, headX + 8, headY - 12, 16, 9, prof.hair);
        px(ctx, headX + 11, headY - 10, 7, 3, prof.hairHi);
      } else {
        px(ctx, headX - 2, headY + 4, 4, 9, prof.hair);
        px(ctx, headX + headW - 2, headY + 4, 4, 9, prof.hair);
      }
    }

    // 5. 高表現力專屬臉部表情（6 種人格）
    drawFaceExpression(ctx, prof.expression, effDir, headY, actionPhase);

    // 6. 頭飾剪影（眼鏡 / 護目鏡 / 魔術帽白兔 / GPS 天線 / 工程帽）
    const acc = prof.accessory;
    if (effDir !== "north") {
      if (acc === "glasses" || acc === "roundglasses") {
        const gColor = acc === "roundglasses" ? "#334155" : "#0f172a";
        if (effDir === "south") {
          px(ctx, 19, headY + 8, 10, 2, gColor);
          px(ctx, 19, headY + 18, 10, 2, gColor);
          px(ctx, 19, headY + 8, 2, 12, gColor);
          px(ctx, 27, headY + 8, 2, 12, gColor);
          px(ctx, 35, headY + 8, 10, 2, gColor);
          px(ctx, 35, headY + 18, 10, 2, gColor);
          px(ctx, 35, headY + 8, 2, 12, gColor);
          px(ctx, 43, headY + 8, 2, 12, gColor);
          px(ctx, 29, headY + 12, 6, 2, gColor);
          px(ctx, 21, headY + 10, 2, 2, "#e0f2fe");
          px(ctx, 37, headY + 10, 2, 2, "#e0f2fe");
        } else {
          px(ctx, 35, headY + 8, 10, 2, gColor);
          px(ctx, 35, headY + 18, 10, 2, gColor);
          px(ctx, 43, headY + 8, 2, 12, gColor);
        }
      } else if (acc === "goggles" || acc === "brassgoggles") {
        const lens = acc === "brassgoggles" ? "#fde047" : "#38bdf8";
        const frame = acc === "brassgoggles" ? "#92400e" : "#0f172a";
        px(ctx, headX, headY + 2, headW, 6, frame);
        px(ctx, headX + 3, headY + 3, 9, 4, lens);
        px(ctx, headX + headW - 12, headY + 3, 9, 4, lens);
        px(ctx, headX + 4, headY + 3, 3, 2, "#ffffff");
        px(ctx, headX + headW - 11, headY + 3, 3, 2, "#ffffff");
      } else if (acc === "scanband") {
        px(ctx, headX, headY + 2, headW, 4, "#0f172a");
        px(ctx, headX + 12, headY + 2, 8, 4, actionPhase === 2 ? "#bbf7d0" : "#22c55e");
      } else if (acc === "bowtie") {
        px(ctx, 25, 39 + bob, 14, 4, "#ef4444");
        px(ctx, 30, 39 + bob, 4, 4, "#facc15");
      }
    }

    if (acc === "tophat_bunny") {
      const bunnyHop = actionPhase === 2 ? -3 : 0;
      px(ctx, headX - 4, headY - 4, headW + 8, 4, "#18181b");
      px(ctx, headX + 3, headY - 15, headW - 6, 11, "#18181b");
      px(ctx, headX + 3, headY - 8, headW - 6, 4, "#a855f7");
      px(ctx, headX + 8, headY - 23 + bunnyHop, 4, 8, "#ffffff");
      px(ctx, headX + 18, headY - 23 + bunnyHop, 4, 8, "#ffffff");
      px(ctx, headX + 9, headY - 20 + bunnyHop, 2, 4, "#fda4af");
      px(ctx, headX + 19, headY - 20 + bunnyHop, 2, 4, "#fda4af");
    } else if (acc === "cap") {
      px(ctx, headX - 2, headY - 7, headW + 4, 8, prof.outfit);
      px(ctx, effDir === "east" ? headX - 8 : headX + 4, headY - 3, 11, 4, prof.trim);
    } else if (acc === "headset" || acc === "botheadset") {
      px(ctx, headX - 3, headY - 6, headW + 6, 4, "#0f172a");
      px(ctx, headX - 4, headY + 8, 4, 9, "#38bdf8");
      px(ctx, headX + headW, headY + 8, 4, 9, "#38bdf8");
      if (acc === "botheadset") {
        px(ctx, 31, headY - 14, 2, 8, "#475569");
        px(ctx, 28, headY - 18, 8, 5, actionPhase === 2 ? "#bbf7d0" : "#22c55e");
      }
    } else if (acc === "gpsantenna") {
      px(ctx, 31, headY - 16, 3, 12, "#475569");
      px(ctx, 26, headY - 20, 12, 5, actionPhase === 2 ? "#bbf7d0" : "#22c55e");
      px(ctx, 29, headY - 19, 6, 2, "#ffffff");
      if (actionPhase > 0) px(ctx, 22, headY - 23, 20, 2, "#4ade80");
    } else if (acc === "hardhat") {
      px(ctx, headX - 2, headY - 8, headW + 4, 9, "#facc15");
      px(ctx, headX - 4, headY, headW + 8, 4, "#d97706");
      px(ctx, headX + 10, headY - 6, 8, 3, "#fef9c3");
    }

    // 7. 專屬大道具
    drawSignatureProp(ctx, prof.prop, effDir, bob, actionPhase);

    ctx.restore();

    // 8. PixelLab 1px 連續深色外框
    applyPixelOutline(ctx, FRAME_W, FRAME_H, OUTLINE_HEX);
  }

  function createSpriteAtlasCanvas(proj) {
    const prof = resolveProfile(proj);
    const atlas = document.createElement("canvas");
    atlas.width = FRAME_W * COLS;
    atlas.height = FRAME_H * ROWS;
    const ctx = atlas.getContext("2d");
    ctx.imageSmoothingEnabled = false;

    const dirs = ["south", "west", "east", "north"];
    const frameCanvas = document.createElement("canvas");
    frameCanvas.width = FRAME_W;
    frameCanvas.height = FRAME_H;
    const fctx = frameCanvas.getContext("2d", { willReadFrequently: true });
    fctx.imageSmoothingEnabled = false;

    for (let r = 0; r < dirs.length; r++) {
      for (let c = 0; c < COLS; c++) {
        fctx.clearRect(0, 0, FRAME_W, FRAME_H);
        drawCharacterFrame(fctx, prof, dirs[r], c);
        ctx.drawImage(frameCanvas, c * FRAME_W, r * FRAME_H);
      }
    }
    return atlas;
  }

  function createVisitorSpriteAtlasCanvas(visitor, isSelf) {
    const v = visitor || {};
    const h = hashString(v.displayName || v.userId || "visitor");
    const colors = ["#38bdf8", "#a855f7", "#f59e0b", "#fb7185", "#14b8a6"];
    const outfit = isSelf ? "#10b981" : colors[h % colors.length];
    const prof = {
      shortLabel: v.displayName || "訪客",
      expression: isSelf ? "starry_excited" : "happy_grin",
      skin: "#ffd7b3",
      skinShade: "#e3a982",
      hair: isSelf ? "#1e293b" : "#334155",
      hairHi: "#64748b",
      hairStyle: isSelf ? "spiky" : (h % 2 === 0 ? "short" : "bob"),
      outfit: outfit,
      outfitShade: darkenHex(outfit, 0.72),
      trim: isSelf ? "#fde047" : "#ffffff",
      pants: "#1e293b",
      style: isSelf ? "scarf" : "jacket",
      accessory: isSelf ? "cap" : "none",
      prop: isSelf ? "qrbadge" : "chatbubble"
    };
    const atlas = document.createElement("canvas");
    atlas.width = FRAME_W * COLS;
    atlas.height = FRAME_H * ROWS;
    const ctx = atlas.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    const dirs = ["south", "west", "east", "north"];
    const frameCanvas = document.createElement("canvas");
    frameCanvas.width = FRAME_W;
    frameCanvas.height = FRAME_H;
    const fctx = frameCanvas.getContext("2d", { willReadFrequently: true });
    fctx.imageSmoothingEnabled = false;

    for (let r = 0; r < dirs.length; r++) {
      for (let c = 0; c < COLS; c++) {
        fctx.clearRect(0, 0, FRAME_W, FRAME_H);
        drawCharacterFrame(fctx, prof, dirs[r], c);
        ctx.drawImage(frameCanvas, c * FRAME_W, r * FRAME_H);
      }
    }
    return atlas;
  }

  function computeSpriteDirection8(facingYaw, camToNpcYaw) {
    let delta = (facingYaw - camToNpcYaw) % (Math.PI * 2);
    if (delta < 0) delta += Math.PI * 2;
    const sector = Math.round(delta / (Math.PI / 4)) & 7;
    return DIR8_ORDER[sector];
  }

  function getExternalPortraitUrl(projId, basePath) {
    if (!manifestLoaded) return "";
    const entry = externalManifest && externalManifest.sprites && externalManifest.sprites[projId];
    if (!entry || !entry.portrait) return "";
    const root = String(basePath || "./sprites").replace(/\/+$/, "");
    return /^https?:\/\//i.test(entry.portrait) ? entry.portrait : `${root}/${entry.portrait}`;
  }

  function drawPortrait(ctx, proj, cx, cy, size) {
    if (!ctx) return;
    const prof = resolveProfile(proj);
    const frameCanvas = document.createElement("canvas");
    frameCanvas.width = FRAME_W;
    frameCanvas.height = FRAME_H;
    const fctx = frameCanvas.getContext("2d", { willReadFrequently: true });
    fctx.imageSmoothingEnabled = false;
    drawCharacterFrame(fctx, prof, "south", 3);

    ctx.save();
    ctx.imageSmoothingEnabled = false;
    const drawW = size * (FRAME_W / FRAME_H);
    const drawH = size;
    ctx.drawImage(frameCanvas, Math.round(cx - drawW / 2), Math.round(cy - drawH / 2), Math.round(drawW), Math.round(drawH));
    ctx.restore();
  }

  async function loadExternalSpriteManifest(basePath) {
    if (typeof fetch !== "function") return externalManifest;
    const root = String(basePath || "./sprites").replace(/\/+$/, "");
    try {
      const res = await fetch(`${root}/manifest.json`, { cache: "no-cache" });
      if (!res.ok) return externalManifest;
      const data = await res.json();
      if (data && typeof data.sprites === "object") {
        externalManifest = data;
        manifestLoaded = true;
      }
    } catch (_err) {
      // 靜默維持內建程式化像素精靈
    }
    return externalManifest;
  }

  function applyExternalSpriteIfAvailable(projId, onLoaded, basePath) {
    if (typeof Image === "undefined" || !manifestLoaded) return false;
    const entry = externalManifest && externalManifest.sprites && externalManifest.sprites[projId];
    if (!entry) return false;
    const root = String(basePath || "./sprites").replace(/\/+$/, "");

    if (typeof entry === "string" || entry.atlas) {
      const src = typeof entry === "string" ? entry : entry.atlas;
      const url = /^https?:\/\//i.test(src) ? src : `${root}/${src}`;
      const portraitUrl = entry && entry.portrait
        ? (/^https?:\/\//i.test(entry.portrait) ? entry.portrait : `${root}/${entry.portrait}`)
        : "";
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => {
        if (typeof onLoaded === "function") {
          onLoaded({
            image: img,
            mode: (entry && entry.mode) || "4dir",
            cols: (entry && entry.cols) || 3,
            rows: (entry && entry.rows) || 4,
            framesPerDir: (entry && entry.framesPerDir) || 1,
            portrait: portraitUrl
          });
        }
      };
      img.src = url;
      return true;
    }

    if (entry.directions && entry.directions.south) {
      const dirs = ["south", "west", "east", "north"];
      const loaded = {};
      let count = 0;
      dirs.forEach(dir => {
        const src = entry.directions[dir] || entry.directions.south;
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => {
          loaded[dir] = img;
          count++;
          if (count === dirs.length) {
            const w = loaded.south.width || 64;
            const h = loaded.south.height || 64;
            const sheet = document.createElement("canvas");
            sheet.width = w * 3;
            sheet.height = h * 4;
            const sctx = sheet.getContext("2d");
            sctx.imageSmoothingEnabled = false;
            dirs.forEach((dName, rIdx) => {
              for (let c = 0; c < 3; c++) {
                sctx.drawImage(loaded[dName], c * w, rIdx * h, w, h);
              }
            });
            if (typeof onLoaded === "function") {
              onLoaded({ image: sheet, cols: 3, rows: 4 });
            }
          }
        };
        img.src = /^https?:\/\//i.test(src) ? src : `${root}/${src}`;
      });
      return true;
    }
    return false;
  }

  return {
    FRAME_W,
    FRAME_H,
    COLS,
    ROWS,
    DIR_TO_ROW,
    DIR8_ORDER,
    DIR8_TO_IDX,
    OUTLINE_HEX,
    SPRITE_PROFILES,
    getShortLabel,
    resolveProfile,
    computeSpriteDirection,
    computeSpriteDirection8,
    createSpriteAtlasCanvas,
    createVisitorSpriteAtlasCanvas,
    getExternalPortraitUrl,
    drawPortrait,
    loadExternalSpriteManifest,
    applyExternalSpriteIfAvailable
  };
});

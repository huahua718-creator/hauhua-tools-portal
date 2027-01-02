(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.PixelTextures = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const TEXTURE_KEYS = [
    "grass",
    "snowGrass",
    "stonePlaza",
    "corridor",
    "labTile",
    "magicCarpet",
    "woodFloor",
    "officeTile",
    "redBrick",
    "roofTile",
    "wallPlaster",
    "track",
    "woodDesk",
    "treeLeaves",
    "chalkboard",
    "curtain",
    "smartScreen",
    "windowDay",
    "windowNight",
    "bookshelf",
    "pottedPlant",
    "blueShingle",
    "clockStone",
    "cobbleCircle",
    "woodTrim",
    "waterFountain",
    "pixelTreeSprite",
    "lampHalo",
    "contactShadow"
  ];

  // 簡單確定性偽隨機（確保貼圖每次產生一致且像手繪像素磚）
  function seeded(seed) {
    let s = seed >>> 0;
    return function () {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function makeCanvas(w, h) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    const ctx = c.getContext("2d");
    ctx.imageSmoothingEnabled = false;
    return { c, ctx };
  }

  function drawSmartScreen(canvas, modeIdx) {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const w = canvas.width;
    const h = canvas.height;
    ctx.imageSmoothingEnabled = false;
    const mode = ((modeIdx || 0) % 3 + 3) % 3;

    // 外框與深藍底板
    ctx.fillStyle = "#0f172a";
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = mode === 2 ? "#312e81" : "#1e293b";
    ctx.fillRect(2, 2, w - 4, h - 4);
    // 頂部標題條
    ctx.fillStyle = mode === 0 ? "#0284c7" : (mode === 1 ? "#059669" : "#d97706");
    ctx.fillRect(2, 2, w - 4, 6);

    if (mode === 0) {
      // 座位表格子
      for (let r = 0; r < 3; r++) {
        for (let c = 0; c < 5; c++) {
          const x = 6 + c * 11;
          const y = 11 + r * 7;
          ctx.fillStyle = (r + c) % 4 === 0 ? "#fbbf24" : "#38bdf8";
          ctx.fillRect(x, y, 8, 5);
          ctx.fillStyle = "#0f172a";
          ctx.fillRect(x + 2, y + 2, 4, 1);
        }
      }
      ctx.fillStyle = "#e0f2fe";
      ctx.fillRect(10, 4, 18, 2);
    } else if (mode === 1) {
      // 今日聯絡簿條列
      ctx.fillStyle = "#fef08a";
      ctx.fillRect(8, 4, 22, 2);
      for (let i = 0; i < 4; i++) {
        const y = 11 + i * 6;
        ctx.fillStyle = i % 2 === 0 ? "#22c55e" : "#38bdf8";
        ctx.fillRect(6, y, 4, 4);
        ctx.fillStyle = "#f1f5f9";
        ctx.fillRect(12, y + 1, 44 - (i % 2) * 10, 2);
      }
    } else {
      // 幸運抽籤 777
      ctx.fillStyle = "#fde047";
      ctx.fillRect(8, 4, 24, 2);
      for (let i = 0; i < 3; i++) {
        const x = 8 + i * 17;
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(x, 11, 14, 18);
        ctx.fillStyle = "#ef4444";
        ctx.fillRect(x + 3, 14, 8, 3);
        ctx.fillRect(x + 8, 17, 3, 4);
        ctx.fillRect(x + 6, 21, 3, 5);
      }
    }
  }

  function generateTextureCanvas(key) {
    if (key === "chalkboard") {
      const { c, ctx } = makeCanvas(64, 32);
      ctx.fillStyle = "#0b4f3a";
      ctx.fillRect(0, 0, 64, 32);
      const r = seeded(101);
      for (let i = 0; i < 90; i++) {
        ctx.fillStyle = r() > 0.5 ? "#0d5d44" : "#094230";
        ctx.fillRect(Math.floor(r() * 64), Math.floor(r() * 32), 2, 1);
      }
      // 凸透鏡光路圖
      ctx.fillStyle = "#bae6fd";
      ctx.fillRect(18, 6, 2, 18);
      ctx.fillRect(17, 9, 4, 12);
      ctx.fillStyle = "#fef08a";
      ctx.fillRect(4, 10, 14, 1);
      ctx.fillRect(4, 15, 28, 1);
      for (let i = 0; i < 12; i++) {
        ctx.fillRect(20 + i, 10 + Math.floor(i * 0.45), 1, 1);
      }
      // 波動弦波
      ctx.fillStyle = "#86efac";
      for (let x = 35; x < 60; x++) {
        const y = Math.round(12 + Math.sin((x - 35) * 0.55) * 4);
        ctx.fillRect(x, y, 1, 1);
      }
      // 迷你公式條
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(6, 25, 10, 1);
      ctx.fillRect(18, 25, 6, 1);
      ctx.fillRect(36, 24, 16, 1);
      ctx.fillRect(40, 27, 10, 1);
      return c;
    }

    if (key === "smartScreen") {
      const { c } = makeCanvas(64, 36);
      drawSmartScreen(c, 0);
      return c;
    }

    if (key === "contactShadow") {
      const { c, ctx } = makeCanvas(64, 64);
      const grad = ctx.createRadialGradient(32, 32, 3, 32, 32, 30);
      grad.addColorStop(0.0, "rgba(8, 12, 26, 0.78)");
      grad.addColorStop(0.45, "rgba(10, 15, 32, 0.44)");
      grad.addColorStop(0.78, "rgba(10, 15, 32, 0.14)");
      grad.addColorStop(1.0, "rgba(10, 15, 32, 0.0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 64, 64);
      return c;
    }

    if (key === "lampHalo") {
      const { c, ctx } = makeCanvas(64, 64);
      const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 31);
      grad.addColorStop(0.0, "rgba(255, 244, 196, 0.92)");
      grad.addColorStop(0.28, "rgba(251, 191, 36, 0.55)");
      grad.addColorStop(0.62, "rgba(245, 158, 11, 0.16)");
      grad.addColorStop(1.0, "rgba(245, 158, 11, 0.0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 64, 64);
      return c;
    }

    if (key === "pixelTreeSprite") {
      const { c, ctx } = makeCanvas(48, 56);
      // 精緻 JRPG 像素大樹（透明底、多層次樹冠與深色輪廓）
      const putRect = (x, y, w, h, col) => { ctx.fillStyle = col; ctx.fillRect(x, y, w, h); };
      // 樹幹與樹根
      putRect(19, 36, 10, 17, "#451a03");
      putRect(20, 36, 8, 16, "#78350f");
      putRect(21, 36, 3, 16, "#92400e");
      putRect(17, 50, 14, 3, "#451a03");
      putRect(18, 51, 4, 2, "#78350f");
      putRect(26, 51, 4, 2, "#5c2708");
      // 樹冠外輪廓 (深綠藍)
      const blobs = [
        [24, 14, 12], [14, 22, 10], [34, 22, 10], [24, 24, 13], [16, 30, 9], [32, 30, 9], [24, 31, 10]
      ];
      blobs.forEach(([bx, by, br]) => {
        for (let y = -br; y <= br; y++) {
          for (let x = -br; x <= br; x++) {
            if (x * x + y * y <= br * br) putRect(bx + x, by + y, 1, 1, "#14352d");
          }
        }
      });
      // 中層濃綠
      blobs.forEach(([bx, by, br]) => {
        const r = br - 1.5;
        for (let y = -Math.ceil(r); y <= Math.ceil(r); y++) {
          for (let x = -Math.ceil(r); x <= Math.ceil(r); x++) {
            if (x * x + y * y <= r * r) {
              const col = y > 2 ? "#1b5441" : "#25704f";
              putRect(bx + x, by + y, 1, 1, col);
            }
          }
        }
      });
      // 受光層暖青綠亮葉叢
      const hiBlobs = [[21, 10, 7], [28, 12, 6], [13, 19, 6], [24, 18, 7], [33, 20, 5], [19, 25, 4]];
      hiBlobs.forEach(([bx, by, br]) => {
        for (let y = -br; y <= br; y++) {
          for (let x = -br; x <= br; x++) {
            if (x * x + y * y <= br * br && y < 2) {
              putRect(bx + x, by + y, 1, 1, y < -1 ? "#5ec26e" : "#3a945b");
            }
          }
        }
      });
      // 小亮點葉梢與果實/花蕾
      [[19, 8, "#a7f3d0"], [25, 9, "#86efac"], [12, 17, "#86efac"], [32, 17, "#86efac"], [16, 26, "#fde047"], [29, 22, "#fef08a"], [22, 15, "#a7f3d0"]].forEach(([x, y, col]) => putRect(x, y, 2, 2, col));
      return c;
    }

    if (key === "cobbleCircle") {
      const { c, ctx } = makeCanvas(64, 64);
      ctx.fillStyle = "#5c6478";
      ctx.fillRect(0, 0, 64, 64);
      const rc = seeded(777);
      for (let y = 0; y < 64; y += 8) {
        const off = ((y / 8) % 2) * 8;
        for (let x = -8; x < 72; x += 16) {
          const v = Math.floor((rc() - 0.5) * 18);
          ctx.fillStyle = `rgb(${128 + v},${136 + v},${158 + v})`;
          ctx.fillRect(x + off + 1, y + 1, 14, 6);
          ctx.fillStyle = `rgb(${154 + v},${162 + v},${184 + v})`;
          ctx.fillRect(x + off + 1, y + 1, 14, 1);
          ctx.fillStyle = `rgb(${94 + v},${100 + v},${120 + v})`;
          ctx.fillRect(x + off + 1, y + 6, 14, 1);
        }
      }
      return c;
    }

    if (key === "curtain") {
      const { c, ctx } = makeCanvas(32, 32);
      for (let x = 0; x < 32; x++) {
        const stripe = x % 8;
        ctx.fillStyle = stripe < 2 ? "#7f1d1d" : (stripe < 5 ? "#991b1b" : (stripe < 7 ? "#b91c1c" : "#6b1515"));
        ctx.fillRect(x, 0, 1, 32);
      }
      // 金色底邊流蘇
      ctx.fillStyle = "#d97706";
      ctx.fillRect(0, 27, 32, 2);
      for (let x = 0; x < 32; x += 2) {
        ctx.fillStyle = "#facc15";
        ctx.fillRect(x, 29, 1, 3);
      }
      return c;
    }

    const { c, ctx } = makeCanvas(32, 32);
    const rng = seeded(key.length * 7919 + key.charCodeAt(0) * 31);

    switch (key) {
      case "grass":
        ctx.fillStyle = "#4d9c66";
        ctx.fillRect(0, 0, 32, 32);
        for (let i = 0; i < 65; i++) {
          const x = Math.floor(rng() * 32);
          const y = Math.floor(rng() * 32);
          ctx.fillStyle = rng() > 0.45 ? "#438a5a" : "#5fb076";
          ctx.fillRect(x, y, 2, 1);
          if (rng() > 0.72) ctx.fillRect(x, y - 1, 1, 1);
        }
        // 像素小黃花與小白花
        [[5, 7, "#fef08a"], [22, 18, "#ffffff"], [12, 27, "#fde047"], [27, 5, "#fbcfe8"]].forEach(([fx, fy, fc]) => {
          ctx.fillStyle = fc;
          ctx.fillRect(fx, fy, 2, 2);
          ctx.fillStyle = "#365314";
          ctx.fillRect(fx, fy + 2, 1, 1);
        });
        break;

      case "snowGrass":
        ctx.fillStyle = "#cddcef";
        ctx.fillRect(0, 0, 32, 32);
        for (let i = 0; i < 55; i++) {
          ctx.fillStyle = rng() > 0.45 ? "#e2ecf8" : "#b8cbe2";
          ctx.fillRect(Math.floor(rng() * 32), Math.floor(rng() * 32), 2, 1);
        }
        [[8, 9], [24, 21]].forEach(([fx, fy]) => {
          ctx.fillStyle = "#f8fafc";
          ctx.fillRect(fx, fy, 2, 2);
        });
        break;

      case "stonePlaza":
        ctx.fillStyle = "#cbc5b7";
        ctx.fillRect(0, 0, 32, 32);
        for (let row = 0; row < 4; row++) {
          const off = (row % 2) * 8;
          for (let col = -1; col < 3; col++) {
            const bx = col * 16 + off;
            const by = row * 8;
            ctx.fillStyle = (row + col) % 2 === 0 ? "#d9d4c7" : "#cfc9bb";
            ctx.fillRect(bx + 1, by + 1, 14, 6);
            ctx.fillStyle = "#e5e0d4";
            ctx.fillRect(bx + 1, by + 1, 14, 1);
            if (rng() > 0.6) {
              ctx.fillStyle = "#b8b1a1";
              ctx.fillRect(bx + 3 + Math.floor(rng() * 8), by + 3, 2, 1);
            }
          }
        }
        break;

      case "corridor":
        ctx.fillStyle = "#d5c79e";
        ctx.fillRect(0, 0, 32, 32);
        for (let row = 0; row < 4; row++) {
          for (let col = 0; col < 4; col++) {
            ctx.fillStyle = (row + col) % 2 === 0 ? "#ede3c2" : "#e3d6b0";
            ctx.fillRect(col * 8 + 1, row * 8 + 1, 6, 6);
            ctx.fillStyle = "#f5eed6";
            ctx.fillRect(col * 8 + 1, row * 8 + 1, 6, 1);
          }
        }
        break;

      case "labTile":
        for (let row = 0; row < 4; row++) {
          for (let col = 0; col < 4; col++) {
            const alt = (row + col) % 2 === 0;
            ctx.fillStyle = "#9ab8cb";
            ctx.fillRect(col * 8, row * 8, 8, 8);
            ctx.fillStyle = alt ? "#d7e7f2" : "#bfd7e8";
            ctx.fillRect(col * 8, row * 8, 7, 7);
            ctx.fillStyle = alt ? "#e6f1f8" : "#cee1ef";
            ctx.fillRect(col * 8, row * 8, 7, 1);
          }
        }
        break;

      case "magicCarpet":
        ctx.fillStyle = "#d7c9ea";
        ctx.fillRect(0, 0, 32, 32);
        ctx.fillStyle = "#cbb8e4";
        for (let y = 0; y < 32; y += 8) {
          for (let x = 0; x < 32; x += 8) {
            ctx.fillRect(x + 3, y + 1, 2, 6);
            ctx.fillRect(x + 1, y + 3, 6, 2);
            ctx.fillStyle = "#b79ed8";
            ctx.fillRect(x + 3, y + 3, 2, 2);
            ctx.fillStyle = "#cbb8e4";
          }
        }
        ctx.fillStyle = "#e8dff4";
        ctx.fillRect(0, 0, 32, 1);
        ctx.fillRect(0, 16, 32, 1);
        break;

      case "woodFloor":
        ctx.fillStyle = "#b98a63";
        ctx.fillRect(0, 0, 32, 32);
        for (let row = 0; row < 8; row++) {
          const y = row * 4;
          const colors = ["#d8b38c", "#cfa67e", "#dfbda0", "#c89d74"];
          ctx.fillStyle = colors[row % colors.length];
          ctx.fillRect(0, y, 32, 3);
          ctx.fillStyle = "#e8ccb0";
          ctx.fillRect(0, y, 32, 1);
          const seam = (row * 11 + 5) % 28;
          ctx.fillStyle = "#a2734d";
          ctx.fillRect(seam, y, 1, 3);
        }
        break;

      case "officeTile":
        for (let row = 0; row < 2; row++) {
          for (let col = 0; col < 2; col++) {
            const alt = (row + col) % 2 === 0;
            ctx.fillStyle = "#a5c8bc";
            ctx.fillRect(col * 16, row * 16, 16, 16);
            ctx.fillStyle = alt ? "#cbe3da" : "#bcd8ce";
            ctx.fillRect(col * 16 + 1, row * 16 + 1, 14, 14);
            ctx.fillStyle = "#d9ede6";
            ctx.fillRect(col * 16 + 2, row * 16 + 2, 12, 1);
          }
        }
        break;

      case "redBrick":
        ctx.fillStyle = "#e2d4c8"; // 灰泥縫
        ctx.fillRect(0, 0, 32, 32);
        for (let row = 0; row < 4; row++) {
          const off = (row % 2) * 8;
          for (let col = -1; col < 3; col++) {
            const bx = col * 16 + off;
            const by = row * 8;
            const shade = ["#a82f2b", "#b93933", "#9b2724", "#c0443a"][Math.floor(rng() * 4)];
            ctx.fillStyle = shade;
            ctx.fillRect(bx + 1, by + 1, 14, 6);
            ctx.fillStyle = "#d46359";
            ctx.fillRect(bx + 1, by + 1, 14, 1);
          }
        }
        break;

      case "roofTile":
        ctx.fillStyle = "#6e1b1b";
        ctx.fillRect(0, 0, 32, 32);
        for (let row = 0; row < 4; row++) {
          const off = (row % 2) * 4;
          for (let col = -1; col < 5; col++) {
            const tx = col * 8 + off;
            const ty = row * 8;
            ctx.fillStyle = "#8c2424";
            ctx.fillRect(tx + 1, ty + 1, 6, 6);
            ctx.fillStyle = "#aa3737";
            ctx.fillRect(tx + 1, ty + 1, 6, 2);
          }
        }
        break;

      case "wallPlaster":
        ctx.fillStyle = "#f4e6bf";
        ctx.fillRect(0, 0, 32, 32);
        for (let i = 0; i < 40; i++) {
          ctx.fillStyle = rng() > 0.5 ? "#ead9ac" : "#faefcf";
          ctx.fillRect(Math.floor(rng() * 32), Math.floor(rng() * 32), 3, 1);
        }
        ctx.fillStyle = "#e1cc95";
        ctx.fillRect(0, 15, 32, 1);
        ctx.fillRect(0, 31, 32, 1);
        break;

      case "track":
        ctx.fillStyle = "#b04843";
        ctx.fillRect(0, 0, 32, 32);
        for (let i = 0; i < 80; i++) {
          ctx.fillStyle = rng() > 0.5 ? "#9c3b36" : "#c45a54";
          ctx.fillRect(Math.floor(rng() * 32), Math.floor(rng() * 32), 2, 1);
        }
        break;

      case "woodDesk":
        ctx.fillStyle = "#c9893d";
        ctx.fillRect(0, 0, 32, 32);
        for (let y = 0; y < 32; y += 4) {
          ctx.fillStyle = y % 8 === 0 ? "#d99b4e" : "#b87a32";
          ctx.fillRect(0, y, 32, 3);
        }
        ctx.fillStyle = "#e4b26b";
        ctx.fillRect(0, 0, 32, 1);
        break;

      case "treeLeaves":
        ctx.fillStyle = "#1b7a42";
        ctx.fillRect(0, 0, 32, 32);
        for (let i = 0; i < 55; i++) {
          const lx = Math.floor(rng() * 28);
          const ly = Math.floor(rng() * 28);
          ctx.fillStyle = rng() > 0.45 ? "#26a357" : "#156335";
          ctx.fillRect(lx, ly, 4, 3);
          if (rng() > 0.6) {
            ctx.fillStyle = "#4ade80";
            ctx.fillRect(lx, ly, 2, 1);
          }
        }
        break;

      case "windowDay":
        ctx.fillStyle = "#f8fafc";
        ctx.fillRect(0, 0, 32, 32);
        ctx.fillStyle = "#38bdf8";
        ctx.fillRect(3, 3, 26, 26);
        ctx.fillStyle = "#7dd3fc";
        ctx.fillRect(3, 3, 26, 10);
        // 玻璃斜向高光
        for (let i = 0; i < 16; i++) {
          ctx.fillStyle = "#e0f2fe";
          ctx.fillRect(6 + i, 22 - i, 3, 2);
        }
        // 十字白窗框
        ctx.fillStyle = "#f8fafc";
        ctx.fillRect(14, 0, 4, 32);
        ctx.fillRect(0, 14, 32, 4);
        ctx.fillStyle = "#cbd5e1";
        ctx.fillRect(0, 29, 32, 3);
        break;

      case "windowNight":
        ctx.fillStyle = "#451a03";
        ctx.fillRect(0, 0, 32, 32);
        ctx.fillStyle = "#facc15";
        ctx.fillRect(3, 3, 26, 26);
        ctx.fillStyle = "#fef08a";
        ctx.fillRect(4, 4, 24, 10);
        ctx.fillStyle = "#f59e0b";
        ctx.fillRect(3, 22, 26, 7);
        // 十字深木窗框
        ctx.fillStyle = "#451a03";
        ctx.fillRect(14, 0, 4, 32);
        ctx.fillRect(0, 14, 32, 4);
        ctx.fillStyle = "#78350f";
        ctx.fillRect(0, 29, 32, 3);
        break;

      case "bookshelf":
        ctx.fillStyle = "#78350f";
        ctx.fillRect(0, 0, 32, 32);
        [2, 12, 22].forEach((sy, rowIdx) => {
          ctx.fillStyle = "#451a03";
          ctx.fillRect(2, sy, 28, 8);
          const colors = ["#ef4444", "#38bdf8", "#facc15", "#22c55e", "#a855f7", "#f97316", "#ec4899"];
          let bx = 3;
          let bi = rowIdx * 3;
          while (bx < 27) {
            const bw = 2 + (bi % 3);
            const bh = 6 + (bi % 2);
            ctx.fillStyle = colors[bi % colors.length];
            ctx.fillRect(bx, sy + (8 - bh), bw, bh);
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(bx, sy + (8 - bh) + 2, bw, 1);
            bx += bw + 1;
            bi++;
          }
        });
        break;

      case "pottedPlant":
        ctx.fillStyle = "#9a3412";
        ctx.fillRect(0, 0, 32, 32);
        ctx.fillStyle = "#c2410c";
        ctx.fillRect(2, 2, 28, 6);
        ctx.fillStyle = "#7c2d12";
        ctx.fillRect(0, 16, 32, 2);
        ctx.fillStyle = "#16a34a";
        ctx.fillRect(4, 18, 24, 12);
        break;

      case "blueShingle":
        ctx.fillStyle = "#172554";
        ctx.fillRect(0, 0, 32, 32);
        for (let row = 0; row < 4; row++) {
          const off = (row % 2) * 4;
          const by = row * 8;
          for (let col = -1; col < 5; col++) {
            const bx = col * 8 + off;
            ctx.fillStyle = (row + col) % 2 === 0 ? "#1e3a8a" : "#25449c";
            ctx.fillRect(bx + 1, by, 6, 6);
            ctx.fillStyle = "#3b5fc4";
            ctx.fillRect(bx + 1, by, 6, 1);
            ctx.fillStyle = "#111b3d";
            ctx.fillRect(bx, by + 6, 8, 2);
          }
        }
        break;

      case "clockStone":
        ctx.fillStyle = "#64748b";
        ctx.fillRect(0, 0, 32, 32);
        for (let row = 0; row < 4; row++) {
          const off = (row % 2) * 8;
          const by = row * 8;
          for (let col = -1; col < 3; col++) {
            const bx = col * 16 + off;
            const shade = rng() > 0.5 ? "#94a3b8" : "#a3aebc";
            ctx.fillStyle = shade;
            ctx.fillRect(bx + 1, by + 1, 14, 6);
            ctx.fillStyle = "#cbd5e1";
            ctx.fillRect(bx + 1, by + 1, 14, 1);
            ctx.fillStyle = "#475569";
            ctx.fillRect(bx + 1, by + 6, 14, 1);
          }
        }
        break;

      case "woodTrim":
        ctx.fillStyle = "#451a03";
        ctx.fillRect(0, 0, 32, 32);
        for (let x = 0; x < 32; x += 8) {
          ctx.fillStyle = x % 16 === 0 ? "#5c2708" : "#6c300d";
          ctx.fillRect(x, 0, 7, 32);
          ctx.fillStyle = "#361403";
          ctx.fillRect(x + 7, 0, 1, 32);
        }
        break;

      case "waterFountain":
        ctx.fillStyle = "#0ea5e9";
        ctx.fillRect(0, 0, 32, 32);
        for (let i = 0; i < 16; i++) {
          ctx.fillStyle = i % 2 === 0 ? "#38bdf8" : "#7dd3fc";
          ctx.fillRect(Math.floor(rng() * 26), Math.floor(rng() * 30), 6, 1);
          if (rng() > 0.55) {
            ctx.fillStyle = "#e0f2fe";
            ctx.fillRect(Math.floor(rng() * 28), Math.floor(rng() * 30), 3, 1);
          }
        }
        break;

      default:
        ctx.fillStyle = "#cbd5e1";
        ctx.fillRect(0, 0, 32, 32);
        break;
    }
    return c;
  }

  function createPixelMaterial(THREE, key, repeatX, repeatY, opts) {
    const canvas = generateTextureCanvas(key);
    const tex = new THREE.CanvasTexture(canvas);
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.NearestFilter;
    tex.generateMipmaps = false;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    if (repeatX || repeatY) {
      tex.repeat.set(repeatX || 1, repeatY || 1);
    }
    tex.needsUpdate = true;

    const options = opts || {};
    const mat = new THREE.MeshLambertMaterial({
      map: tex,
      emissive: options.emissive || 0x000000,
      emissiveIntensity: options.emissiveIntensity || 0
    });
    return { material: mat, texture: tex, canvas: canvas };
  }

  return {
    TEXTURE_KEYS,
    generateTextureCanvas,
    drawSmartScreen,
    createPixelMaterial
  };
});

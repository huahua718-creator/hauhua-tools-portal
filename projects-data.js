(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory;
  }
  if (root) {
    root.createPortalData = factory;
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function (principalAppearance) {
  "use strict";
        // 推廣素材庫 14 大專案 ＋ 華爸校長（含 LINE Bot 邀約分享與魔術表演聯絡入口）
        const CUSTOM_PROJECTS = [
            {
                id: "hwaba-principal",
                title: "華爸校長 (邀約與客服)",
                category: "teacher",
                accessType: "line",
                scenarios: [],
                isPrincipal: true,
                roleName: "華爸，一位物理老師 × 數位創客 × 魔術師",
                description: "我是這座 HD-2D 像素學院的校長華爸（短黑側分髮、圓框黑眼鏡、白襯衫搭深藍針織背心、手持 F=ma 物理平板），本人是一位物理老師（非真實學校校長職稱），已開發 14+ 免費教學與行政工具！歡迎邀約「研習分享」（AI 工具融入教學／班務自動化／數位魔術）與「魔術表演」（舞台／近距離／校園活動）。",
                highlights: [
                    "🧭 學院導覽與療癒互動：點擊任何小人開啟底部 JRPG 立繪對話框；還能敲鐘（全校同步）、點水晶噴泉、玩酒精燈/三稜鏡、切換☀️陽光晴日↔🌙紫金暮色與校門口許願",
                    "🎤 歡迎邀約「AI 數位教學／班務自動化研習分享」與「專業魔術表演」，請直接透過華爸的 LINE Bot (@386strll) 與我聯絡",
                    "🤖 華爸的 LINE Bot (@386strll) 為專屬客服機器人，專注回答各系統功能與操作問題；安裝設定與原始碼請點擊各專案小人查看 GitHub 網頁"
                ],
                tags: ["研習分享邀約", "魔術表演邀約", "LINE客服機器人", "華爸的數位工具"],
                demoUrl: "https://line.me/R/ti/p/@386strll",
                githubUrl: "https://line.me/R/ti/p/@386strll",
                updatedAt: "LINE ID: @386strll",
                appearance: { ...(principalAppearance || {}) }
            },
            {
                id: "xiaomu-steward",
                title: "小Mu 數位魔法總管",
                category: "teacher",
                accessType: "line",
                scenarios: [],
                isMascot: true,
                roleName: "華爸的數位魔法總管 × AI 導覽小精靈",
                description: "哈囉！我是戴著星空巫師帽與金星斗篷、手持發光五角金星魔杖的小Mu！我與華爸並肩駐守中央水晶噴泉廣場，負責播報本週工具更新、收集大家的許願靈感，並帶你前往 LINE 官方帳號 (@386strll)！",
                highlights: [
                    "⭐ 駐守中央水晶噴泉廣場：點擊我灑出金色星芒，帶你快速逛遍 4 大主題館區與最新工具",
                    "📢 收集校園許願與意見：有想許願的新教學工具或改善建議？歡迎到校門口軟木塞佈告欄留言",
                    "💬 LINE 客服與更新通知：加入「華爸的數位魔法 (@386strll)」，即時查詢工具功能與接收新工具消息"
                ],
                tags: ["數位魔法總管", "本週更新導覽", "工具許願池", "LINE @386strll"],
                demoUrl: "https://line.me/R/ti/p/@386strll",
                githubUrl: "",
                addedAt: "2026-12-30",
                isNew: true,
                updatedAt: "LINE ID: @386strll",
                appearance: {
                    outfitStyle: "wizard",
                    outfitColor: "#1e3a8a",
                    hairStyle: "short",
                    hairColor: "#fef3c7",
                    accessory: "none",
                    handProp: "wand",
                    defaultEmote: "⭐"
                }
            },
            // ================= 🧪 科學實驗室 (animation) =================
            {
                id: "physics-tracker",
                title: "物理運動軌跡分析大屏",
                category: "animation",
                accessType: "instant",
                scenarios: ["physics"],
                roleName: "物理探究實驗室創客",
                description: "運動影片分析總要裝軟體又卡頓？手機掃碼離線追蹤，240FPS 單雙點軌跡、擬合與 5 大感測實驗一次搞定！",
                highlights: [
                    "第 0 頁 QR Code 配對後免重掃同步切換 6 大實驗：離線逐幀慢動作（30～240 FPS）與紅藍雙點（A+B）碰撞落體對比，手機長按浮出 2.6x 放大準心與傾角尺標",
                    "大屏／筆電切換左 1/3 數據表＋右 2/3 圖表做拋物線／線性擬合（反推 g 與 R²）、影像點雙向鎖定，並一鍵匯出 Excel（.xlsx）、含殘影影片（.webm）及專案檔",
                    "整合 5 大手機感測器即時實驗（三軸加速度視重、斜面摩擦與單擺、0.1Hz 頻譜拍頻、聲學碼錶、鏡頭光電閘），最多支援 6 支手機 WebRTC 同台疊圖"
                ],
                tags: ["單雙點軌跡與擬合", "5大感測6機同台", "Excel與影片匯出"],
                demoUrl: "https://physics.huabamagic.com",
                githubUrl: "https://github.com/huahua718-creator/physics-tracker",
                addedAt: "2026-11-19",
                updatedAt: "2026-11-24 大改版 (6大實驗Lab)",
                appearance: {
                    outfitStyle: "labcoat",
                    outfitColor: "#0284c7",
                    hairStyle: "spiky",
                    hairColor: "#1e293b",
                    accessory: "goggles",
                    handProp: "magnet",
                    defaultEmote: "⚡"
                }
            },
            {
                id: "physics-portal",
                title: "物理互動動畫教學大廳",
                category: "animation",
                accessType: "instant",
                scenarios: ["physics"],
                roleName: "物理模擬動畫研究員",
                description: "力學與光學概念難用板書講清？內建 19 款物理模擬動畫與 4 款互動遊戲，大屏平板即開即玩！",
                highlights: [
                    "涵蓋基礎力學（一維碰撞、爆炸質心運動）、幾何與 3D 波動光學、繩波與水波槽干涉繞射等 19 款互動模擬",
                    "內建 4 款物理互動遊戲，並支援關鍵字即時檢索與力學／光學／波動單元分類過濾",
                    "免安裝外掛，支援教室電子白板、電腦、平板與手機直接拖曳參數觀察物理量變化"
                ],
                tags: ["19款物理動畫", "力學光學波動", "互動物理遊戲"],
                demoUrl: "https://lab.huabamagic.com",
                githubUrl: "",
                addedAt: "2026-11-19",
                updatedAt: "線上互動模擬大廳",
                appearance: {
                    outfitStyle: "labcoat",
                    outfitColor: "#38bdf8",
                    hairStyle: "short",
                    hairColor: "#334155",
                    accessory: "glasses",
                    handProp: "flask",
                    defaultEmote: "🔬"
                }
            },
            {
                id: "ampere-right-hand-3d",
                title: "安培右手定律互動實驗室",
                category: "animation",
                accessType: "instant",
                scenarios: ["physics"],
                roleName: "電磁學 3D 體感講師",
                description: "安培右手比半天還是方向搞混？手機陀螺儀連動 3D 透明右手，融合 2D 考題與全班同樂競賽！",
                highlights: [
                    "3D 體感雙模式＋2D 混合舞台：手機陀螺儀即時旋轉大屏 3D 右手（👍握拳／👋開掌），2D 經典題庫支援半透明右手透視與轉視角觀察穿出／穿入立體關係",
                    "紙本試題 10 秒出題：支援剪貼簿貼上或手機拍題 WebRTC 直傳大屏，簡易裁切並點選六向正解（開掌自動計算 F＝I×B 防呆）即刻練習",
                    "大屏同樂多人即時競賽：全班掃碼輸入座號同步作答，手機本地 60fps 判題回傳名次，大屏即時排行並附前三名頒獎台與 CSV 成績匯出"
                ],
                tags: ["3D右手體感教學", "2D與3D融合舞台", "大屏同樂競賽"],
                demoUrl: "https://lab.huabamagic.com",
                githubUrl: "https://github.com/huahua718-creator/ampere-right-hand-3d",
                addedAt: "2026-12-01",
                isNew: true,
                updatedAt: "GitHub 開源＋Vercel",
                appearance: {
                    outfitStyle: "labcoat",
                    outfitColor: "#f59e0b",
                    hairStyle: "spiky",
                    hairColor: "#1e293b",
                    accessory: "goggles",
                    handProp: "magnet",
                    defaultEmote: "🧲"
                }
            },
            // ================= 🎩 互動工具 (interactive) =================
            {
                id: "screen-remote",
                title: "大屏無線投屏助手",
                category: "interactive",
                accessType: "instant",
                scenarios: ["class", "physics"],
                roleName: "無線投屏互動創客",
                description: "教室沒實物投影機、傳檔又要接線？掃 QR 碼 3 秒把手機變無線實物投影、P2P 傳檔與雙向白板！",
                highlights: [
                    "WebRTC 點對點低延遲串流，手機鏡頭直接拍實驗操作、學生考卷或作品直投教室大屏",
                    "支援手機 ⇄ 大屏雙向 P2P 多檔互傳（照片、PDF、簡報），檔案僅駐留記憶體零隱私殘留",
                    "內建網頁雙向推送與雙向同步畫板，支援放大平移下精準雷射筆與畫筆標註"
                ],
                tags: ["WebRTC實物投影", "P2P雙向傳檔", "雙向互動白板"],
                demoUrl: "https://remote.huabamagic.com",
                githubUrl: "https://github.com/huahua718-creator/screen-remote",
                addedAt: "2026-11-15",
                updatedAt: "GitHub 開源專案",
                appearance: {
                    outfitStyle: "hoodie",
                    outfitColor: "#a855f7",
                    hairStyle: "spiky",
                    hairColor: "#1e293b",
                    accessory: "headset",
                    handProp: "board",
                    defaultEmote: "📱"
                }
            },
            {
                id: "classroom-swiss-battle-platform",
                title: "課堂即時多人對戰平台",
                category: "interactive",
                accessType: "instant",
                scenarios: ["class"],
                roleName: "課堂電競對戰設計師",
                description: "課堂搶答總只有少數同學舉手？全班掃碼 1v1 瑞士制對戰不淘汰，貼上試算表秒變電競題庫！",
                highlights: [
                    "瑞士制積分循環配對＋奇數人自動組成「三人混戰桌」，確保全班每位學生從頭參與到尾不發呆",
                    "內建五大玩法：極速搶答、5×6 矩陣連線（含完整元素週期表迷宮）、分類歸納、賓果與序列排序",
                    "支援直接貼上 Google 試算表網址或上傳 Excel (.xlsx)，自動解析轉換為各科專屬對戰題庫"
                ],
                tags: ["瑞士制全班對戰", "元素週期表迷宮", "試算表題庫"],
                demoUrl: "https://games.huabamagic.com",
                githubUrl: "https://github.com/huahua718-creator/classroom-swiss-battle-platform",
                addedAt: "2026-11-16",
                updatedAt: "GitHub 開源專案",
                appearance: {
                    outfitStyle: "hoodie",
                    outfitColor: "#6366f1",
                    hairStyle: "short",
                    hairColor: "#334155",
                    accessory: "cap",
                    handProp: "wand",
                    defaultEmote: "🎮"
                }
            },
            {
                id: "live-stage-interact",
                title: "千人現場即時互動系統",
                category: "interactive",
                accessType: "instant",
                scenarios: ["event"],
                roleName: "千人舞台互動魔術師",
                description: "親師座談或演講台下互動冷場？千人掃碼高併發投票零掉票，動態氣泡圖、天平與彈幕炒熱全場！",
                highlights: [
                    "獨家批次緩衝佇列與原子計數架構，支援 1,000～3,000 人同時掃碼投票、零卡頓零掉票",
                    "六大舞台視覺引擎：動態碰撞氣泡圖、理念拔河天平、迷思翻牌、四象限雷達、共育大樹與漂浮彈幕",
                    "連動 Google 試算表 CSV 一鍵同步題庫，大屏端支援鍵盤快捷鍵與彩排模擬機器人"
                ],
                tags: ["千人高併發投票", "六大舞台視覺", "大屏即時彈幕"],
                demoUrl: "https://stage.huabamagic.com",
                githubUrl: "https://github.com/huahua718-creator/live-stage-interact",
                addedAt: "2026-11-16",
                updatedAt: "GitHub 開源專案",
                appearance: {
                    outfitStyle: "tuxedo",
                    outfitColor: "#9333ea",
                    hairStyle: "bob",
                    hairColor: "#1e293b",
                    accessory: "tophat",
                    handProp: "wand",
                    defaultEmote: "🎩"
                }
            },
            // ================= 🏫 教師工具 (teacher) =================
            {
                id: "omr-scanner",
                title: "OMR 答案卡讀卡系統",
                category: "teacher",
                accessType: "instant",
                scenarios: ["exam"],
                roleName: "極速讀卡與試卷工坊",
                description: "改答案卡改到半夜、還要重打考卷？手機鏡頭免費用 OpenCV 極速讀卡，還支援試卷重排與一鍵推播大屏檢討！",
                highlights: [
                    "雙模式運作：免登入單機版可直接匯出雙工作表 Excel (.xlsx) / CSV；從成績系統開啟自動帶入 ?api= 批次寫回試算表",
                    "試卷匯入與重排：支援 PDF／圖檔匯入、隨機平均或自訂正解順序重排並輸出 A4 PDF，內建 v4 答案卡範本",
                    "跨裝置接力＋免登入大屏檢討：筆電產生 6 碼提取碼 / QR Code 給手機接力讀卡，統計完成可直推 screen-remote / screen-pusher 逐題檢討"
                ],
                tags: ["OMR讀卡", "試卷選項重排", "OpenCV零費用", "大屏檢討"],
                demoUrl: "https://omr.huabamagic.com",
                githubUrl: "https://github.com/huahua718-creator/Scoring-system",
                addedAt: "2026-12-15",
                updatedAt: "Vercel 獨立網頁版",
                appearance: {
                    outfitStyle: "vest",
                    outfitColor: "#f59e0b",
                    hairStyle: "short",
                    hairColor: "#0f172a",
                    accessory: "headset",
                    handProp: "phone",
                    defaultEmote: "⚡"
                }
            },
            {
                id: "ai-grading",
                title: "AI 批改助手",
                category: "teacher",
                accessType: "instant",
                scenarios: ["exam"],
                roleName: "申論批改與語音批註師",
                description: "申論題、手寫作業批改到半夜？BYOK 自備金鑰進行 AI 規準批改、手機無線語音批註與示範重寫，結果直接回存教師成績系統！",
                highlights: [
                    "公開 Demo 免金鑰預覽：內建範例作答（範例姓名，非真實學生）即可體驗完整 Rubric 規準評分、改善建議與示範重寫",
                    "BYOK 隱私優先架構：無自有後端集中存學生資料，教師自備 Gemini API Key 與成績試算表，支援申論文字與手寫照片 OCR",
                    "與成績系統雙向整合：與 OMR、MakerFlow 同一條回存路徑，並提供 Google Docs 側邊欄與手機無線語音批註遙控端"
                ],
                tags: ["AI批改", "申論批改", "語音批註", "串接成績系統"],
                demoUrl: "https://grading.huabamagic.com",
                githubUrl: "https://github.com/huahua718-creator/GAS_AI_Grading_System",
                addedAt: "2026-12-28",
                isNew: true,
                updatedAt: "Vercel 獨立網頁版 (BYOK)",
                appearance: {
                    outfitStyle: "vest",
                    outfitColor: "#7c3aed",
                    hairStyle: "short",
                    hairColor: "#1e293b",
                    accessory: "glasses",
                    handProp: "clipboard",
                    defaultEmote: "📝"
                }
            },
            {
                id: "makerflow",
                title: "MakerFlow 自評互評",
                category: "teacher",
                accessType: "instant",
                scenarios: ["exam", "class"],
                roleName: "分組與自評互評評量師",
                description: "多元選修分組評分、創客市集互評難統合？手機掃碼自評互評、組內貢獻係數防搭便車，評分直接回存教師成績系統！",
                highlights: [
                    "與成績系統 TeacherHub 雙向串接：自動帶入 ?scoreApi= 匯入班級名冊分組，期末可選單欄整合總分或分項多欄寫回試算表",
                    "防灌票與防搭便車：掃碼評分選取名單自動鎖定自評／互評並採 Upsert 覆蓋更新；組內分工互評自動換算建議貢獻係數（0.60–1.20）",
                    "BYOK 隱私架構＋三方雷達圖：支援教師規準評分、自評／互評／教師疊圖雷達圖與 A4 學習歷程列印，資料僅存教師個人試算表"
                ],
                tags: ["自評互評", "分組評分", "組內貢獻係數", "串接成績系統"],
                demoUrl: "https://makerflow.huabamagic.com",
                githubUrl: "https://github.com/huahua718-creator/MakerFlow",
                addedAt: "2026-12-28",
                isNew: true,
                updatedAt: "Vercel 獨立網頁版 (BYOK)",
                appearance: {
                    outfitStyle: "vest",
                    outfitColor: "#0d9488",
                    hairStyle: "spiky",
                    hairColor: "#1e293b",
                    accessory: "glasses",
                    handProp: "clipboard",
                    defaultEmote: "🛠️"
                }
            },
            {
                id: "Scoring-system",
                title: "成績管理系統",
                category: "teacher",
                accessType: "sheet",
                scenarios: ["exam"],
                roleName: "成績 AI 分析導師",
                description: "考完試手動登分算五標熬夜到半夜？拍照 AI 辨識手寫成績單，自動產出雷達圖與家長查詢端！",
                highlights: [
                    "手寫成績單照片 AI 自動辨識座號與分數，自動分流導師總表與科任分頁，省下 90% 登打時間",
                    "自動計算母群五標常模、個人雷達圖、歷史趨勢圖與四色退步預警",
                    "內建家長與學生安全查詢網頁端（支援雲端背景校徽與密碼錯誤鎖定防護）"
                ],
                tags: ["Gemini視覺AI", "成績五標雷達圖", "Google試算表"],
                demoUrl: "https://github.com/huahua718-creator/Scoring-system",
                githubUrl: "https://github.com/huahua718-creator/Scoring-system",
                addedAt: "2026-11-16",
                updatedAt: "GitHub 開源專案",
                appearance: {
                    outfitStyle: "vest",
                    outfitColor: "#f43f5e",
                    hairStyle: "short",
                    hairColor: "#1e293b",
                    accessory: "glasses",
                    handProp: "clipboard",
                    defaultEmote: "📊"
                }
            },
            {
                id: "screenclassmanagement",
                title: "大屏班務系統",
                category: "teacher",
                accessType: "instant",
                scenarios: ["class"],
                roleName: "智慧教室班務長",
                description: "班務瑣事佔滿下課時間？座位表、聯絡簿、缺交一屏搞定，支援 AI 語音辨識與三端同步！",
                highlights: [
                    "一組網址三端同步切換（大屏看板 / 教師手機遙控 / 家長查詢），免設定即可直接線上試用",
                    "口述語音或白板手寫「考、缺」，Gemini AI 自動解析科目日期並登入本週與下週雙欄提醒",
                    "白紙手寫座位拍照由 AI 自動配對全班座位表，內建拉霸抽籤與缺交座號一鍵銷案"
                ],
                tags: ["三端即時同步", "AI語音手寫辨識", "智慧座位表"],
                demoUrl: "https://screen.huabamagic.com",
                githubUrl: "https://github.com/huahua718-design/screenclassmanagement",
                addedAt: "2026-11-17",
                updatedAt: "GitHub 開源專案",
                appearance: {
                    outfitStyle: "vest",
                    outfitColor: "#e11d48",
                    hairStyle: "bun",
                    hairColor: "#78350f",
                    accessory: "none",
                    handProp: "pointer",
                    defaultEmote: "🖥️"
                }
            },
            {
                id: "ClassLineBot",
                title: "導師自動回覆機器人",
                category: "teacher",
                accessType: "line",
                scenarios: ["class"],
                roleName: "親師溝通 AI 導師助教",
                description: "下班假日家長重複問校務訊息？GAS 零伺服器 0.5 秒快取秒回，自動同步行事曆與公告！",
                highlights: [
                    "雙軌極速回應：常見問題透過記憶體快取 0.5 秒秒回，開放式語音或文字提問交由 Gemini AI 親切解答",
                    "自動定時同步 Google 日曆行程與學校官網最新公告，導師可直接在 LINE 對話框輸入指令新增 QA",
                    "家長首次傳訊輸入學生姓名即可自動完成身分綁定與名冊建檔，24 小時自動分流親師溝通"
                ],
                tags: ["LINE智慧助教", "行事曆公告同步", "GAS零伺服器"],
                demoUrl: "https://line.me/R/ti/p/@386strll",
                githubUrl: "https://github.com/huahua718-creator/ClassLineBot",
                addedAt: "2026-11-17",
                updatedAt: "GitHub 開源專案",
                appearance: {
                    outfitStyle: "vest",
                    outfitColor: "#fb7185",
                    hairStyle: "bob",
                    hairColor: "#1e293b",
                    accessory: "headset",
                    handProp: "pointer",
                    defaultEmote: "🤖"
                }
            },
            // ================= 🗂️ 行政工具 (admin) =================
            {
                id: "linebot-shcool-notifier",
                title: "學校召集人通報秘書",
                category: "admin",
                accessType: "line",
                scenarios: ["event"],
                roleName: "校務派報行政專員",
                description: "行政群組公文與附件常被洗版？AI 每日兩次過濾閒聊統整摘要，備份附件並批次寄發日報！",
                highlights: [
                    "自動將群組傳送的 PDF、Word、圖片備份至 Google Drive 並附上雲端連結，重要公文永不過期",
                    "管理員可在手機 LINE 預覽當日待發清單、一鍵剔除無關訊息、先試寄給自己確認再全體派報",
                    "嚴格區分群組靜默蒐集與 1 對 1 私訊互動，教師同仁可自助透過 LINE 綁定或更新接收信箱"
                ],
                tags: ["群組公文彙整", "AI定時派報", "附件自動備份"],
                demoUrl: "https://github.com/huahua718-creator/linebot-shcool-notifier",
                githubUrl: "https://github.com/huahua718-creator/linebot-shcool-notifier",
                addedAt: "2026-11-18",
                updatedAt: "GitHub 開源專案",
                appearance: {
                    outfitStyle: "suit",
                    outfitColor: "#059669",
                    hairStyle: "short",
                    hairColor: "#334155",
                    accessory: "glasses",
                    handProp: "clipboard",
                    defaultEmote: "📩"
                }
            },
            {
                id: "liff-checkin",
                title: "會議簽到系統",
                category: "admin",
                accessType: "instant",
                scenarios: ["event"],
                roleName: "極速會議簽到專員",
                description: "會議簽到還在傳紙本排隊？掃 QR 碼結合 GPS 定位秒速簽到，即時統計出席率與未簽到名單！",
                highlights: [
                    "突破傳統網頁載入瓶頸，首次綁定後再次開啟僅需 0.01 秒，千人校務會議入場不塞車",
                    "支援「相機掃描 QR Code」與「輸入 4 位數動態驗證碼」雙軌備援，並透過光學鎖定防重複刷條碼",
                    "行政管理員可在 LINE 直接輸入指令查詢即時出席率與未簽到名單，試算表一鍵產出完整報表"
                ],
                tags: ["LINE_LIFF秒開", "雙軌掃碼簽到", "即時出席報表"],
                demoUrl: "https://huahua718-creator.github.io/liff-checkin/",
                githubUrl: "https://github.com/huahua718-creator/liff-checkin",
                addedAt: "2026-11-18",
                updatedAt: "GitHub 開源專案",
                appearance: {
                    outfitStyle: "suit",
                    outfitColor: "#10b981",
                    hairStyle: "spiky",
                    hairColor: "#78350f",
                    accessory: "antenna",
                    handProp: "board",
                    defaultEmote: "📡"
                }
            },
            {
                id: "SmartEquipmentLoanSystem",
                title: "智慧型器材借閱管理系統",
                category: "admin",
                accessType: "sheet",
                scenarios: ["event"],
                roleName: "校園器材資產管理師",
                description: "器材借還靠紙本漏填又怕催還尷尬？手機掃碼 3 秒借出、PIN 碼分流點收與逾期自動寄信！",
                highlights: [
                    "借用端與管理端雙網頁分流：老師手機連續掃碼搭配預建名單 3 秒借出；歸還由管理人員輸入 PIN 碼點收確認後銷案",
                    "每日早上自動巡檢逾期未還器材，自動寄發逾期提醒信給借閱人與管理員彙整報表，省去人工催還尷尬",
                    "管理後台內建 QR Code 貼紙批量印製工具，可依試算表設備清單或連續序號一鍵排版列印器材貼紙與門口借閱海報"
                ],
                tags: ["手機掃碼借物", "PIN碼點收歸還", "逾期自動寄信"],
                demoUrl: "https://github.com/huahua718-creator/SmartEquipmentLoanSystem",
                githubUrl: "https://github.com/huahua718-creator/SmartEquipmentLoanSystem",
                addedAt: "2026-11-20",
                isNew: true,
                updatedAt: "GitHub 開源專案",
                appearance: {
                    outfitStyle: "suit",
                    outfitColor: "#0d9488",
                    hairStyle: "short",
                    hairColor: "#1e293b",
                    accessory: "glasses",
                    handProp: "clipboard",
                    defaultEmote: "📦"
                }
            },
            {
                id: "gas-exam-invigilation-system",
                title: "學校段考與監考智慧管理系統",
                category: "admin",
                accessType: "sheet",
                scenarios: ["exam"],
                roleName: "教學試務排班管理師",
                description: "段考算鐘點、避外務、排樓層監考表好燒腦？試算表自動分階段排班、點擊對調並附番茄鐘看板！",
                highlights: [
                    "單雙週課表轉譯＋兩階段外務排除：依開學日推算單雙週並只計實際排考堂次鐘點，步驟一勾外務師、步驟二個別取消請假節次，零鐘點人員自動排除",
                    "主控台分階段排班＋點擊對調：依巡堂（每節 2 位計鐘點）→ 指定導師自習 → 隨機補自習 → 正考高樓層錯開排班，支援 Ctrl 選兩格一鍵互換教師",
                    "三端連動網頁＋AI 部署手冊：教師查課表匯出 .ics 與填範圍、組長催繳考卷、考場免登入開 5 分鐘番茄鐘倒數看板，內附 AI_DEPLOY_GUIDE.md 一鍵引導部署"
                ],
                tags: ["單雙週鐘點排班", "高樓層錯開對調", "番茄鐘考場看板"],
                demoUrl: "https://github.com/huahua718-creator/gas-exam-invigilation-system",
                githubUrl: "https://github.com/huahua718-creator/gas-exam-invigilation-system",
                addedAt: "2026-11-30",
                isNew: true,
                updatedAt: "GitHub 開源＋AI部署手冊",
                appearance: {
                    outfitStyle: "vest",
                    outfitColor: "#059669",
                    hairStyle: "short",
                    hairColor: "#334155",
                    accessory: "glasses",
                    handProp: "clipboard",
                    defaultEmote: "⏱️"
                }
            },
            {
                id: "GAS_Quick_Form",
                title: "校園快速報名表單",
                category: "admin",
                accessType: "sheet",
                scenarios: ["event"],
                roleName: "AI 表單報名與收據專員",
                description: "辦活動做報名表、算折扣印收據太繁瑣？貼上公告 AI 自動建表，支援學號預帶與批次印章收據！",
                highlights: [
                    "🤖 AI 表單指揮官（側邊欄）：內建免費公用中繼站開箱即用（可填個人 Key 覆蓋且金鑰不外洩），貼上活動公告即可自動拆解 8 種題型、價格折扣與總計公式",
                    "學號驗證預帶＋自動分班同步：學生輸入學號自動帶出班級座號姓名（支援重複報名覆蓋修改），一鍵建置各班分頁並寄信給導師動態同步更新",
                    "班級收據批次列印＋電子單位印章：依班級座號產生標楷體收費明細收據，支援上傳電子印章去白底套用，列印或轉存 PDF 自動附裁切虛線"
                ],
                tags: ["AI對話建表", "學號報名算金額", "批次印章收據"],
                demoUrl: "https://docs.google.com/spreadsheets/d/1vlzrULmbT8QX8wLcdEp2D6s8C3zoTdTqT4jir5-LVAo/copy",
                githubUrl: "https://github.com/huahua718-creator/GAS_Quick_Form",
                addedAt: "2026-12-09",
                isNew: true,
                updatedAt: "試算表一鍵副本＋AI助理",
                appearance: {
                    outfitStyle: "suit",
                    outfitColor: "#0ea5e9",
                    hairStyle: "short",
                    hairColor: "#1e293b",
                    accessory: "glasses",
                    handProp: "clipboard",
                    defaultEmote: "📋"
                }
            }
        ];

        // 校園最近更新日誌（結合新功能里程碑與新進駐專案）
        const CAMPUS_UPDATES = [
            {
                date: "2026-12-30",
                tag: "HD-2D 視覺升級",
                badgeClass: "bg-indigo-300 text-slate-900",
                title: "HD-2D 3D 日式 RPG 校園改版＆小Mu 正式入駐中央廣場",
                detail: "全面升級藍瓦斜屋頂紅磚校舍、中央發光水晶噴泉與 2.5D 像素大樹，支援☀️陽光晴日 ↔ 🌙紫金暮色一鍵切換；華爸與數位魔法總管小Mu 等 7 位主力角色率先導入 8 向轉面精靈與底部紫金雕花立繪對話框！",
                projectId: "xiaomu-steward"
            },
            {
                date: "2026-12-28",
                tag: "新夥伴進駐",
                badgeClass: "bg-teal-300 text-slate-900",
                title: "新夥伴「MakerFlow 自評互評」獨立工具上線",
                detail: "支援多元選修與創客課程分組評分、QR 掃碼同儕互評防灌票、組內分工貢獻係數防搭便車、教師規準評分與三方雷達圖，並可由成績系統 TeacherHub 一鍵串接雙向同步！",
                projectId: "makerflow"
            },
            {
                date: "2026-12-15",
                tag: "新夥伴進駐",
                badgeClass: "bg-amber-300 text-slate-900",
                title: "新夥伴「OMR 極速答案卡讀卡」獨立工具上線",
                detail: "支援免登入單機讀卡匯出 Excel / CSV、GAS 成績系統 ?api= 連線寫回、試卷選項重排輸出 A4 PDF、Vercel Blob 6 碼跨裝置接力與免登入逐題檢討直推教室大屏！",
                projectId: "omr-scanner"
            },
            {
                date: "2026-12-09",
                tag: "新夥伴進駐",
                badgeClass: "bg-emerald-300 text-slate-900",
                title: "新夥伴「AI 快速報名與收據系統」進駐教師辦公室",
                detail: "整合「AI 表單指揮官」側邊欄與安全公用中繼站（開箱即用不洩露金鑰），貼上活動公告自動生成計費表單、學號預帶報名、導師試算表動態同步與電子印章收據批次列印！",
                projectId: "GAS_Quick_Form"
            },
            {
                date: "2026-12-01",
                tag: "新夥伴進駐",
                badgeClass: "bg-sky-300 text-slate-900",
                title: "新夥伴「安培右手定律互動實驗室」進駐科學實驗室",
                detail: "手機掃碼秒變 3D 右手體感遙控器（握拳／開掌雙模式），支援 16 題 2D 題目背景×半透明 3D 右手融合舞台、紙本 10 秒拍題自訂與全班大屏同樂即時競賽排行榜！",
                projectId: "ampere-right-hand-3d"
            },
            {
                date: "2026-11-30",
                tag: "新夥伴進駐",
                badgeClass: "bg-emerald-300 text-slate-900",
                title: "新夥伴「學校段考與監考智慧管理系統」進駐教師辦公室",
                detail: "支援單雙週鐘點計算、兩階段外務勾選、巡堂／高樓層錯開排班、Ctrl 點擊對調、審題收卷催繳，以及教室免登入 5 分鐘一格番茄鐘倒數看板，並附 AI 部署手冊！",
                projectId: "gas-exam-invigilation-system"
            },
            {
                date: "2026-11-24",
                tag: "重大升級",
                badgeClass: "bg-sky-300 text-slate-900",
                title: "「物理運動軌跡分析大屏」升級 6 大物理探究實驗室",
                detail: "新增第 0 頁掃碼切換 Hub、紅藍雙點 (A+B) 比較追蹤、2.6 倍放大準心與傾角尺標、雙欄曲線擬合與 Excel／分析影片匯出，並整合三軸加速度、斜面單擺、頻譜、聲學碼錶與鏡頭光電閘（支援最多 6 支手機同步疊圖）！",
                projectId: "physics-tracker"
            },
            {
                date: "2026-11-22",
                tag: "點名簿升級",
                badgeClass: "bg-amber-300 text-slate-900",
                title: "點名簿新增「最近更新 & 最新夥伴」專頁",
                detail: "點名簿新增專屬分頁，可一次查看最新進駐的工具小人、線上同逛夥伴與各 GitHub 專案最近更新時間。",
                projectId: ""
            },
            {
                date: "2026-11-21",
                tag: "LINE LIFF 多人互動",
                badgeClass: "bg-emerald-300 text-slate-900",
                title: "鏡頭跟隨逛校園、互動表情氣泡 & 全校鐘聲同步",
                detail: "從「華爸的數位魔法 (@386strll)」LINE 開啟可帶頭像進校門，點擊頭像可鏡頭跟隨選 8 大地點導覽、發送 8 款經典 3D 表情氣泡，並支援一人敲鐘全校即時響鐘同步！",
                projectId: "hwaba-principal"
            },
            {
                date: "2026-11-20",
                tag: "新夥伴進駐",
                badgeClass: "bg-teal-300 text-slate-900",
                title: "新夥伴「智慧型器材借閱管理系統」進駐教師辦公室",
                detail: "手機免裝 App 掃碼 3 秒批次借出、管理端 PIN 碼分流點收歸還、每日逾期自動寄信提醒與一鍵批量列印 QR Code 貼紙。",
                projectId: "SmartEquipmentLoanSystem"
            },
            {
                date: "2026-11-20",
                tag: "校園 v3.0 互動",
                badgeClass: "bg-pink-300 text-slate-900",
                title: "校門口 3D 許願池、Top 3 金色皇冠與實驗室彩蛋",
                detail: "新增校門軟木塞許願佈告欄（含完工 LINE 推播）、專案「實用推推」愛心與 Top 3 皇冠、魔術帽隨機抽卡、酒精燈變色、三稜鏡彩虹與日夜星空切換。",
                projectId: ""
            },
            {
                date: "2026-11-19",
                tag: "新夥伴進駐",
                badgeClass: "bg-sky-300 text-slate-900",
                title: "科學實驗室新增「物理運動軌跡分析」與「物理動畫大廳」",
                detail: "一口氣擴充 19 款互動式物理模擬動畫、4 款物理遊戲與手機配對大屏的離線高幀率運動軌跡／速度加速度向量分析工具。",
                projectId: "physics-tracker"
            }
        ];

        /**************************************************************************
         * 【區塊 2：3D 校園座標系統定義 (3D CAMPUS ZONES)】
         **************************************************************************/
        const WORLD_SIZE_X = 96;
        const WORLD_SIZE_Z = 78;


  return { CUSTOM_PROJECTS, CAMPUS_UPDATES };
});

# PixelLab 外部精靈圖替換說明

入口網站目前採 **HD-2D 混合架構**，內建 18 位高辨識度程式化像素精靈（`pixel-sprites.js`，含 1px 深色外框、1:2 Q 版比例、4 方向 × 3 幀走路動畫）。

若日後希望把特定角色無縫替換為 **PixelLab.ai** 匯出的精靈圖，只需兩步驟即可熱替換，免改程式碼：

## 步驟一：放入透明背景 PNG
將 PixelLab 匯出的 PNG 放到本資料夾（建議 `48×48` 或 `64×64` 原生像素尺寸，透明背景，含 1px 深色外框）。

支援兩種格式：
1. **精靈圖集（Atlas）**：例如 `hwaba-principal.png`（預設 3 欄 × 4 列，列順序由上到下為 `south`、`west`、`east`、`north`）。
2. **四張獨立方向圖**：例如 `hwaba-principal_south.png`、`west`、`east`、`north`。

## 步驟二：在 `manifest.json` 登錄
```json
{
  "version": 1,
  "sprites": {
    "hwaba-principal": {
      "atlas": "hwaba-principal.png",
      "cols": 3,
      "rows": 4
    },
    "omr-scanner": {
      "directions": {
        "south": "omr_south.png",
        "west": "omr_west.png",
        "east": "omr_east.png",
        "north": "omr_north.png"
      }
    }
  }
}
```

存檔後重新整理網頁，系統會自動以 `THREE.NearestFilter`（無模糊銳利像素）套用至 3D 校園中的對應角色；未登錄的角色則繼續使用內建 HD-2D 像素精靈。

# earlier-window

An earlier employment, read only

Source: `screens/personal-info-employment/export/QF09-EarlierWindow.html` (picture `screens/personal-info-employment/images/QF09-EarlierWindow.png`). Crop at 2×: `components/earlier-window@2x.png`.

## Computed (final values)

```
div.ew — 560×588 · bg rgb(255, 255, 255) · radius 24px · padding 40px · shadow rgba(11, 11, 12, 0.14) 0px 8px 32px 0px
  h3 — 480×28 · "Product designer" Inter Tight 22px/28px 600 rgb(11, 11, 12)
  p — 480×20 · "12 Jun 2023 – 31 Dec 2026 (3y 6m) · Ended by a promotion" Inter 14px/20px 400 rgb(69, 69, 74)
  div.zzr — 480×44 · gap 16px
    span — 210×22 · "Job" Inter 15px/22px 400 rgb(69, 69, 74)
    span — 254×22 · "Product designer" Inter 15px/22px 500 rgb(11, 11, 12) · gap 6px
  div.zzr — 480×44 · gap 16px
    span — 210×22 · "Level" Inter 15px/22px 400 rgb(69, 69, 74)
    span — 254×22 · "Senior" Inter 15px/22px 500 rgb(11, 11, 12) · gap 6px
  div.zzr — 480×44 · gap 16px
    span — 210×22 · "Department" Inter 15px/22px 400 rgb(69, 69, 74)
    span — 254×22 · "Product" Inter 15px/22px 500 rgb(11, 11, 12) · gap 6px
  div.zzr — 480×44 · gap 16px
    span — 210×22 · "Team" Inter 15px/22px 400 rgb(69, 69, 74)
    span — 254×26 · gap 6px
      span.zztag — 65×26 · "Design" Inter 13px/18px 500 rgb(11, 11, 12) · bg rgb(255, 255, 255) · border 1px solid rgb(218, 218, 223) · radius 999px · padding 0px 10px
      span.zztag — 114×26 · "Design system" Inter 13px/18px 500 rgb(11, 11, 12) · bg rgb(255, 255, 255) · border 1px solid rgb(218, 218, 223) · radius 999px · padding 0px 10px
  div.zzr — 480×44 · gap 16px
    span — 210×22 · "Manager" Inter 15px/22px 400 rgb(69, 69, 74)
    span — 254×22 · "Mary Johnson" Inter 15px/22px 500 rgb(11, 11, 12) · gap 6px
      span.av.t-plum.piav — 22×22 · "MJ" Inter 9px/22px 600 rgb(68, 31, 86) · bg rgb(236, 230, 239) · radius 999px
  div.zzr — 480×44 · gap 16px
    span — 210×22 · "Office" Inter 15px/22px 400 rgb(69, 69, 74)
    span — 254×22 · "Vilnius" Inter 15px/22px 500 rgb(11, 11, 12) · gap 6px
  div.zzr — 480×44 · gap 16px
    span — 210×22 · "Legal entity" Inter 15px/22px 400 rgb(69, 69, 74)
    span — 254×22 · "Acme UAB" Inter 15px/22px 500 rgb(11, 11, 12) · gap 6px
  div.zzr — 480×44 · gap 16px
    span — 210×22 · "Employment type" Inter 15px/22px 400 rgb(69, 69, 74)
    span — 254×22 · "Full-time" Inter 15px/22px 500 rgb(11, 11, 12) · gap 6px
  div.zeft — 480×36 · gap 8px
    span.g — 404×0
    button.btn.sec — 68×36 · "Close" Inter 14px/20px 500 rgb(11, 11, 12) · bg rgb(255, 255, 255) · border 1px solid rgb(218, 218, 223) · radius 8px · padding 0px 14px · gap 8px
```

## CSS rules for these classes (docs.css + the frame's own styles, cascade order)

```css
.t-plum{background:var(--tag-plum-bg);color:var(--tag-plum-text)}
.piav{width:22px;height:22px;font-size:9px}
.zzr{display:grid;grid-template-columns:210px 1fr;gap:16px;align-items:center;min-height:44px;font:400 15px/22px var(--font-text)}
.zzr.top{align-items:start;padding:11px 0}
.zzr>span:first-child{color:var(--text-secondary)}
.zzr>span:first-child b{display:block;color:var(--text-primary);font-weight:500}
.zzr>div,.zzr>span+span{font-weight:500;min-width:0}
.zzr>span+span{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.zzr small{display:block;font:400 13px/20px var(--font-text);color:var(--text-secondary)}
.zztag{display:inline-flex;align-items:center;height:26px;padding:0 10px;border-radius:999px;border:1px solid var(--border-field);font:500 13px/18px var(--font-text);background:#fff}
.ew{width:640px;background:#fff;border-radius:24px;box-shadow:var(--shadow-3);padding:40px;box-sizing:border-box}
.ew h3{margin:0 0 8px;font:600 22px/28px var(--font-heading)}
.ew p{margin:0 0 28px;font:400 14px/20px var(--font-text);color:var(--text-secondary)}
.ew .zegrid{display:grid;grid-template-columns:1fr 1fr;gap:20px 20px}
.ew label{display:block;font:500 13px/18px var(--font-text);margin-bottom:8px}
.ew .zvf{width:100%;height:44px;box-sizing:border-box}
.ew .zeft{display:flex;align-items:center;gap:8px;margin-top:36px}
.ew .zeft .g{flex:1}
.ew .btn{margin:0}
.ew .zesp{height:28px}
.ew .zseg span{height:36px}
.ew .zerr{border-color:var(--danger)}
.ew small.e{display:block;margin-top:6px;font:400 13px/18px var(--font-text);color:var(--danger)}
```

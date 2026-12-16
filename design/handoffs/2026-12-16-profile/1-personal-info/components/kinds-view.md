# kinds-view

Every kind of field as people see it (part 1)

Source: `screens/personal-info-sections/export/QK16-KindsView.html` (picture `screens/personal-info-sections/images/QK16-KindsView.png`). Crop at 2×: `components/kinds-view@2x.png`.

## Computed (final values)

```
div.zxb.soft — 680×531 · bg rgb(255, 255, 255) · border 1px solid rgb(234, 234, 236) · radius 24px · shadow rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.06) 0px 2px 6px 0px
  div.hd — 678×68 · bg color(srgb 0.977255 0.963451 0.967529) · padding 16px 28px
    div.zxh — 622×36 · "Kinds of fields · 1" Inter Tight 20px/26px 600 rgb(11, 11, 12) · gap 12px
      span.t — 36×36 · bg rgb(255, 255, 255) · radius 12px · shadow rgba(11, 11, 12, 0.05) 0px 1px 2px 0px
        svg — 18×18 · icon rgb(110, 22, 48)
  div.bd — 678×461 · padding 12px 28px 14px
    div.zzr — 622×44 · gap 16px
      span — 210×22 · "Text" Inter 15px/22px 400 rgb(69, 69, 74)
      span — 396×22 · "Wilson" Inter 15px/22px 500 rgb(11, 11, 12) · gap 6px
    div.zzr.top — 622×66 · padding 11px 0px · gap 16px
      span — 210×22 · "Long text" Inter 15px/22px 400 rgb(69, 69, 74)
      div — 396×44 · "Works from Vilnius, in the office on Tuesdays and Thursdays." Inter 15px/22px 500 rgb(11, 11, 12)
    div.zzr — 622×44 · gap 16px
      span — 210×22 · "Number" Inter 15px/22px 400 rgb(69, 69, 74)
      span — 396×22 · "30 days" Inter 15px/22px 500 rgb(11, 11, 12) · gap 6px
    div.zzr — 622×44 · gap 16px
      span — 210×22 · "Date" Inter 15px/22px 400 rgb(69, 69, 74)
      span — 396×22 · "12 Jun 2023" Inter 15px/22px 500 rgb(11, 11, 12) · gap 6px
    div.zzr — 622×44 · gap 16px
      span — 210×22 · "Date and time" Inter 15px/22px 400 rgb(69, 69, 74)
      span — 396×22 · "Today, 09:12" Inter 15px/22px 500 rgb(11, 11, 12) · gap 6px
    div — 622×1 · bg rgb(234, 234, 236)
    div.zzr — 622×44 · gap 16px
      span — 210×22 · "Single choice" Inter 15px/22px 400 rgb(69, 69, 74)
      span — 396×22 · "Permanent" Inter 15px/22px 500 rgb(11, 11, 12) · gap 6px
    div.zzr — 622×44 · gap 16px
      span — 210×22 · "Multiple choice" Inter 15px/22px 400 rgb(69, 69, 74)
      span — 396×26 · gap 6px
        span.zztag — 77×26 · "Climbing" Inter 13px/18px 500 rgb(11, 11, 12) · bg rgb(255, 255, 255) · border 1px solid rgb(218, 218, 223) · radius 999px · padding 0px 10px
        span.zztag — 81×26 · "Ceramics" Inter 13px/18px 500 rgb(11, 11, 12) · bg rgb(255, 255, 255) · border 1px solid rgb(218, 218, 223) · radius 999px · padding 0px 10px
    div.zzr — 622×44 · gap 16px
      span — 210×22 · "Yes / No" Inter 15px/22px 400 rgb(69, 69, 74)
      span — 396×22 · "Yes" Inter 15px/22px 500 rgb(11, 11, 12) · gap 6px
    div.zzr — 622×44 · gap 16px
      span — 210×22 · "Status" Inter 15px/22px 400 rgb(69, 69, 74)
      span — 396×24 · gap 6px
        span.piok — 80×24 · "Passed" Inter 12px/16px 500 rgb(19, 92, 58) · bg rgb(230, 244, 236) · radius 999px · padding 0px 10px · gap 6px
          svg — 12×12 · icon rgb(19, 92, 58)
```

## CSS rules for these classes (docs.css + the frame's own styles, cascade order)

```css
.att .hd{display:flex;align-items:center;gap:8px;margin-bottom:8px}
.att .hd h2{margin:0;font:var(--type-section);letter-spacing:-.01em}
.dcard .top{display:flex;align-items:center;gap:12px}
.dcard .top .tl{width:36px;height:36px;border-radius:10px;display:grid;place-items:center}
.dc2 .top{display:flex;align-items:center;gap:12px}
.dc2 .top .tl{width:36px;height:36px;border-radius:10px;display:grid;place-items:center}
.dkf .hd{display:flex;align-items:flex-start;gap:12px}
.dg .hd{display:flex;align-items:flex-start;gap:12px}
.dg .hd h2{margin:0;font:600 18px/26px var(--font-heading);flex:1}
.dg .hd .btn{margin:0;color:var(--text-tertiary)}
.piok{display:inline-flex;align-items:center;gap:6px;height:24px;padding:0 10px;border-radius:999px;background:var(--status-approved-bg);color:var(--status-approved-text);font:500 12px/16px var(--font-text)}
.zxh{margin:0 0 10px;font:600 20px/26px var(--font-heading);display:flex;align-items:center;gap:12px}
.zxh .t{width:36px;height:36px;border-radius:12px;background:#fff;color:var(--accent-text);display:grid;place-items:center;box-shadow:var(--shadow-0)}
.zxb{background:#fff;border:1px solid var(--border-divider);border-radius:24px;box-shadow:var(--shadow-1);overflow:hidden;margin-bottom:16px}
.zxb .hd{background:var(--accent-subtle);padding:16px 28px}
.zxb .hd .zxh{margin:0}
.zxb .bd{padding:12px 28px 14px}
.zzr{display:grid;grid-template-columns:210px 1fr;gap:16px;align-items:center;min-height:44px;font:400 15px/22px var(--font-text)}
.zzr.top{align-items:start;padding:11px 0}
.zzr>span:first-child{color:var(--text-secondary)}
.zzr>span:first-child b{display:block;color:var(--text-primary);font-weight:500}
.zzr>div,.zzr>span+span{font-weight:500;min-width:0}
.zzr>span+span{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.zzr small{display:block;font:400 13px/20px var(--font-text);color:var(--text-secondary)}
.zztag{display:inline-flex;align-items:center;height:26px;padding:0 10px;border-radius:999px;border:1px solid var(--border-field);font:500 13px/18px var(--font-text);background:#fff}
.zxb.soft .hd{background:color-mix(in srgb,var(--accent-subtle) 50%,#fff)}
.zxb.none .hd{background:#fff;border-bottom:1px solid var(--border-divider);padding:16px 28px}
.zxb.none .zxh .t{background:var(--accent-subtle);box-shadow:none}
.zxb.soft .hd{background:color-mix(in srgb,var(--accent) 4%,#fff)}
.zxb{margin-bottom:20px}
.qe.top{align-items:start;padding:8px 0}
.qe.top>span:first-child{padding-top:9px}
```

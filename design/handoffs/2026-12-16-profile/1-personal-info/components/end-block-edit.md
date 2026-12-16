# end-block-edit

The block after Edit: every field editable, Remove last day

Source: `screens/personal-info-employment/export/QE5d-EndingEdit.html` (picture `screens/personal-info-employment/images/QE5d-EndingEdit.png`). Crop at 2×: `components/end-block-edit@2x.png`.

## Computed (final values)

```
div — 682×338 · bg rgb(255, 243, 223) · radius 16px · padding 14px 20px 8px
  div — 642×22 · "Employment ends on 31 Dec 2026" Inter Tight 15px/22px 600 rgb(122, 72, 0) · gap 8px
    svg — 18×18 · icon rgb(122, 72, 0)
  div.qe — 642×56 · gap 16px
    span — 210×22 · "Last day" Inter 15px/22px 400 rgb(69, 69, 74) · gap 8px
      b — 8×22 · "*" Inter 15px/22px 600 rgb(110, 22, 48)
    div — 416×40
      span.zvf — 416×40 · "31 Dec 2026" Inter 15px/22px 400 rgb(11, 11, 12) · bg rgb(255, 255, 255) · border 1px solid rgb(218, 218, 223) · radius 8px · padding 0px 12px · gap 8px
        span.g — 269×0
        svg — 16×16 · icon rgb(107, 107, 112)
  div.qe — 642×56 · gap 16px
    span — 210×22 · "Notice given on" Inter 15px/22px 400 rgb(69, 69, 74) · gap 8px
    div — 416×40
      span.zvf — 416×40 · "1 Dec 2026" Inter 15px/22px 400 rgb(11, 11, 12) · bg rgb(255, 255, 255) · border 1px solid rgb(218, 218, 223) · radius 8px · padding 0px 12px · gap 8px
        span.g — 278×0
        svg — 16×16 · icon rgb(107, 107, 112)
  div.qe — 642×56 · gap 16px
    span — 210×22 · "Type" Inter 15px/22px 400 rgb(69, 69, 74) · gap 8px
    div — 416×38
      span.zseg — 360×38 · bg rgb(243, 243, 245) · radius 10px · padding 3px · gap 2px
        span.on — 100×32 · "Voluntary" Inter 14px/20px 500 rgb(11, 11, 12) · bg rgb(255, 255, 255) · radius 8px · padding 0px 18px · shadow rgba(11, 11, 12, 0.05) 0px 1px 2px 0px
        span — 111×32 · "Involuntary" Inter 14px/20px 500 rgb(69, 69, 74) · radius 8px · padding 0px 18px
        span — 139×32 · "End of contract" Inter 14px/20px 500 rgb(69, 69, 74) · radius 8px · padding 0px 18px
  div.qe — 642×56 · gap 16px
    span — 210×22 · "Can be re-hired" Inter 15px/22px 400 rgb(69, 69, 74) · gap 8px
    div — 416×38
      span.zseg — 123×38 · bg rgb(243, 243, 245) · radius 10px · padding 3px · gap 2px
        span — 60×32 · "Yes" Inter 14px/20px 500 rgb(69, 69, 74) · radius 8px · padding 0px 18px
        span — 55×32 · "No" Inter 14px/20px 500 rgb(69, 69, 74) · radius 8px · padding 0px 18px
  div.qe — 642×64 · gap 16px
    span — 210×22 · "Reason" Inter 15px/22px 400 rgb(69, 69, 74) · gap 8px
    div — 416×64
      span.zvf — 416×64 · bg rgb(255, 255, 255) · border 1px solid rgb(218, 218, 223) · radius 8px · padding 9px 12px · gap 8px
```

## CSS rules for these classes (docs.css + the frame's own styles, cascade order)

```css
.zvf{height:40px;border-radius:var(--radius-control);background:#fff;border:1px solid var(--border-field);padding:0 12px;display:flex;align-items:center;gap:8px;font:400 15px/22px var(--font-text);box-sizing:border-box;color:var(--text-primary)}
.zvf .g{flex:1}
.zvf>svg{color:var(--text-tertiary)}
.zvf.on{border-color:var(--accent);box-shadow:0 0 0 3px var(--accent-subtle)}
.zvf.add{color:var(--text-tertiary)}
.zvf .zsc{background:var(--surface-subtle);box-shadow:none}
.qe{display:grid;grid-template-columns:210px 1fr;gap:16px;align-items:center;min-height:56px;font:400 15px/22px var(--font-text)}
.qe.top{align-items:start;padding:8px 0}
.qe.top>span:first-child{padding-top:9px}
.qe>span:first-child{color:var(--text-secondary);display:flex;align-items:center;gap:8px}
.qe .zvf{width:100%}
.qe .err{border-color:var(--danger)}
.zvf.chg{border-color:var(--accent);box-shadow:inset 0 0 0 1px var(--accent)}
.zvf.ta{height:auto;min-height:76px;align-items:flex-start;padding:9px 12px}
.zseg{display:inline-flex;gap:2px;padding:3px;border-radius:10px;background:var(--surface-mist)}
.zseg span{display:inline-flex;align-items:center;height:32px;padding:0 18px;border-radius:8px;font:500 14px/20px var(--font-text);color:var(--text-secondary)}
.zseg span.on{background:#fff;color:var(--text-primary);box-shadow:var(--shadow-0)}
.qe small.e{display:block;margin-top:6px;font:400 13px/18px var(--font-text);color:var(--danger-text)}
.ew .zvf{width:100%;height:44px;box-sizing:border-box}
.ew .zseg span{height:36px}
```

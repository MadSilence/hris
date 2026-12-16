# end-block-short

The same block with only the last day filled: empty rows show a dash

Source: `screens/personal-info-employment/export/QE5c-EndingShort.html` (picture `screens/personal-info-employment/images/QE5c-EndingShort.png`). Crop at 2×: `components/end-block-short@2x.png`.

## Computed (final values)

```
div — 682×164 · bg rgb(255, 243, 223) · radius 16px · padding 14px 20px 10px
  div — 642×22 · "Employment ends on 31 Dec 2026" Inter Tight 15px/22px 600 rgb(122, 72, 0) · gap 8px
    svg — 18×18 · icon rgb(122, 72, 0)
  div.zzr — 642×28 · gap 16px
    span — 210×22 · "Notice given on" Inter 15px/22px 400 rgb(69, 69, 74)
    span — 416×22 · gap 6px
      span.zaddv — 29×22 · "Add" Inter 15px/22px 500 rgb(110, 22, 48)
  div.zzr — 642×28 · gap 16px
    span — 210×22 · "Type" Inter 15px/22px 400 rgb(69, 69, 74)
    span — 416×22 · gap 6px
      span.zaddv — 29×22 · "Add" Inter 15px/22px 500 rgb(110, 22, 48)
  div.zzr — 642×28 · gap 16px
    span — 210×22 · "Can be re-hired" Inter 15px/22px 400 rgb(69, 69, 74)
    span — 416×22 · gap 6px
      span.zaddv — 29×22 · "Add" Inter 15px/22px 500 rgb(110, 22, 48)
  div.zzr — 642×28 · gap 16px
    span — 210×22 · "Reason" Inter 15px/22px 400 rgb(69, 69, 74)
    span — 416×22 · gap 6px
      span.zaddv — 29×22 · "Add" Inter 15px/22px 500 rgb(110, 22, 48)
```

## CSS rules for these classes (docs.css + the frame's own styles, cascade order)

```css
.zzr{display:grid;grid-template-columns:210px 1fr;gap:16px;align-items:center;min-height:44px;font:400 15px/22px var(--font-text)}
.zzr.top{align-items:start;padding:11px 0}
.zzr>span:first-child{color:var(--text-secondary)}
.zzr>span:first-child b{display:block;color:var(--text-primary);font-weight:500}
.zzr>div,.zzr>span+span{font-weight:500;min-width:0}
.zzr>span+span{display:flex;align-items:center;gap:6px;flex-wrap:wrap}
.zzr small{display:block;font:400 13px/20px var(--font-text);color:var(--text-secondary)}
```

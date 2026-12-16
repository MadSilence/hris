# teams-tooltip

Profile header facts with "3 teams" and the open tooltip

Source: `screens/profile-header-teams/export/UV3-TeamsCount.html` (picture `screens/profile-header-teams/images/UV3-TeamsCount.png`). Crop at 2×: `components/teams-tooltip@2x.png`.

## Computed (final values)

```
div.r0-fs — 432×38 · gap 48px
  div.r0-f.r0-i — 144×38 · gap 12px
    span.av.t-plum.r0-ia — 36×36 · "MJ" Inter 12px/16px 400 rgb(107, 107, 112) · bg rgb(236, 230, 239) · radius 999px
    div — 96×38 · gap 2px
      span — 96×16 · "Manager" Inter 12px/16px 400 rgb(107, 107, 112)
      b — 96×20 · "Mary Johnson" Inter 14px/20px 500 rgb(11, 11, 12)
  div.r0-f.r0-i — 101×38 · gap 12px
    span.r0-ic — 36×36 · bg rgb(243, 243, 245) · radius 999px
      svg.i16 — 16×16 · icon rgb(107, 107, 112)
    div — 53×38 · gap 2px
      span — 53×16 · "Teams" Inter 12px/16px 400 rgb(107, 107, 112)
      b — 53×20 · "3 teams" Inter 14px/20px 500 rgb(11, 11, 12)
        span — 218×82 · bg rgb(255, 255, 255) · border 1px solid rgb(234, 234, 236) · radius 10px · padding 10px 14px · gap 6px · shadow rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.08) 0px 4px 12px 0px
          span — 188×16 · "Design systems and accessibility" Inter 12px/16px 400 rgb(107, 107, 112)
          span — 188×16 · "Brand" Inter 12px/16px 400 rgb(107, 107, 112)
          span — 188×16 · "Growth" Inter 12px/16px 400 rgb(107, 107, 112)
  div.r0-f.r0-i — 91×38 · gap 12px
    span.r0-ic — 36×36 · bg rgb(243, 243, 245) · radius 999px
      svg.i16 — 16×16 · icon rgb(107, 107, 112)
    div — 43×38 · gap 2px
      span — 43×16 · "With us" Inter 12px/16px 400 rgb(107, 107, 112)
      b — 43×20 · "3y 5m" Inter 14px/20px 500 rgb(11, 11, 12)
```

## CSS rules for these classes (docs.css + the frame's own styles, cascade order)

```css
.t-plum{background:var(--tag-plum-bg);color:var(--tag-plum-text)}
```

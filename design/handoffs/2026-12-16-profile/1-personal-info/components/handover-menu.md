# handover-menu

A handover row's menu: people with avatars, manager first and ticked; under the divider "Keep with Kate"

Source: `screens/personal-info-employment/export/QH02-EndHandoverMenu.html` (picture `screens/personal-info-employment/images/QH02-EndHandoverMenu.png`). Crop at 2×: `components/handover-menu@2x.png`.

## Computed (final values)

```
div.menu — 290×203 · bg rgb(255, 255, 255) · border 1px solid rgb(234, 234, 236) · radius 10px · padding 6px · shadow rgba(11, 11, 12, 0.06) 0px 1px 2px 0px, rgba(11, 11, 12, 0.08) 0px 4px 12px 0px
  div.mi — 276×36 · radius 8px · padding 0px 10px · gap 10px
    span — 226×22 · "Mary Johnson" Inter 14px/20px 400 rgb(11, 11, 12) · gap 8px
      span.av.t-plum.piav — 22×22 · "MJ" Inter 9px/20px 600 rgb(68, 31, 86) · bg rgb(236, 230, 239) · radius 999px
      span — 93×20 · "· line manager" Inter 14px/20px 400 rgb(107, 107, 112)
    svg — 16×16 · icon rgb(11, 11, 12)
  div.mi — 276×36 · "Peter Clark" Inter 14px/20px 400 rgb(11, 11, 12) · radius 8px · padding 0px 10px · gap 10px
    span.av.t-ocean.piav — 22×22 · "PC" Inter 9px/20px 600 rgb(20, 66, 107) · bg rgb(228, 235, 242) · radius 999px
  div.mi — 276×36 · "Emma Brown" Inter 14px/20px 400 rgb(11, 11, 12) · radius 8px · padding 0px 10px · gap 10px
    span.av.t-teal.piav — 22×22 · "EB" Inter 9px/20px 600 rgb(10, 76, 81) · bg rgb(226, 237, 238) · radius 999px
  div.mi — 276×36 · "Anna Lee" Inter 14px/20px 400 rgb(11, 11, 12) · radius 8px · padding 0px 10px · gap 10px
    span.av.t-bronze.piav — 22×22 · "AL" Inter 9px/20px 600 rgb(88, 60, 12) · bg rgb(239, 234, 226) · radius 999px
  div.msep — 264×1 · bg rgb(234, 234, 236)
  div.mi — 276×36 · "Keep with Kate" Inter 14px/20px 400 rgb(11, 11, 12) · radius 8px · padding 0px 10px · gap 10px
```

## CSS rules for these classes (docs.css + the frame's own styles, cascade order)

```css
.t-ocean{background:var(--tag-ocean-bg);color:var(--tag-ocean-text)}
.t-plum{background:var(--tag-plum-bg);color:var(--tag-plum-text)}
.t-teal{background:var(--tag-teal-bg);color:var(--tag-teal-text)}
.t-bronze{background:var(--tag-bronze-bg);color:var(--tag-bronze-text)}
.menu{position:absolute;z-index:5;background:var(--surface-overlay);border:1px solid var(--border-divider);border-radius:var(--radius-popover);box-shadow:var(--shadow-2);padding:4px;min-width:220px}
.mi{display:flex;align-items:center;gap:10px;height:32px;padding:0 10px;border-radius:var(--radius-control);color:var(--text-primary);white-space:nowrap}
.mi .i16{color:var(--text-tertiary)}
.mi.hl{background:var(--accent-subtle);color:var(--accent-text)}
.mi.hl .i16{color:var(--accent-text)}
.mi .end{margin-left:auto;color:var(--text-tertiary);display:inline-flex}
.mi.red{color:var(--danger-text)}
.mi.red .i16{color:var(--danger)}
.mi .ck{margin-left:auto;color:var(--accent-text)}
.mi .sub{font:var(--type-hint);color:var(--text-tertiary)}
.msep{height:1px;background:var(--border-divider);margin:4px 6px}
.mi.dis{color:var(--text-disabled)}
.mi.dis .i16{color:var(--text-disabled)}
.menu .mi .cbx{flex:none}
.mnu .mi{height:32px;border-radius:8px;display:flex;align-items:center;gap:10px;padding:0 10px;font:400 14px/20px var(--font-text)}
.mnu .mi.r{color:var(--status-declined-text,#B42318)}
.mnu .mi .i16{color:var(--text-tertiary)}
.piav{width:22px;height:22px;font-size:9px}
```

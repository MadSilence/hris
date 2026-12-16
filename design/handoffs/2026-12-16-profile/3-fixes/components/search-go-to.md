# search-go-to

Search, nothing typed: "Go to" with each page's own sidebar icon

Source: `screens/search-go-to/export/UZ6-SearchGoTo.html` (picture `screens/search-go-to/images/UZ6-SearchGoTo.png`). Crop at 2×: `components/search-go-to@2x.png`.

## Computed (final values)

```
div.sx-dlg — 560×468 · bg rgb(255, 255, 255) · radius 20px · shadow rgba(11, 11, 12, 0.14) 0px 8px 32px 0px
  div.sx-in — 560×48 · padding 0px 12px · gap 8px
    svg — 16×16 · icon rgb(107, 107, 112)
    span.ph — 46×20 · "Search" Inter 14px/20px 400 rgb(107, 107, 112) · gap 20px
  div.sx-g — 560×420 · padding 4px 8px
    div.sx-h — 544×28 · "Go to" Inter 12px/16px 500 rgb(107, 107, 112) · padding 6px 8px
    div.sx-i.on — 544×36 · "Home" Inter 14px/20px 400 rgb(11, 11, 12) · bg color(srgb 0.965882 0.945176 0.951294) · radius 8px · padding 8px · gap 8px
      svg.i — 16×16 · icon rgb(69, 69, 74)
    div.sx-i — 544×36 · "Chat" Inter 14px/20px 400 rgb(11, 11, 12) · radius 8px · padding 8px · gap 8px
      svg.i — 16×16 · icon rgb(69, 69, 74)
    div.sx-i — 544×36 · "Inbox" Inter 14px/20px 400 rgb(11, 11, 12) · radius 8px · padding 8px · gap 8px
      svg.i — 16×16 · icon rgb(69, 69, 74)
    div.sx-i — 544×36 · "Tasks" Inter 14px/20px 400 rgb(11, 11, 12) · radius 8px · padding 8px · gap 8px
      svg.i — 16×16 · icon rgb(69, 69, 74)
    div.sx-i — 544×36 · "Organization" Inter 14px/20px 400 rgb(11, 11, 12) · radius 8px · padding 8px · gap 8px
      svg.i — 16×16 · icon rgb(69, 69, 74)
    div.sx-i — 544×36 · "Calendar" Inter 14px/20px 400 rgb(11, 11, 12) · radius 8px · padding 8px · gap 8px
      svg.i — 16×16 · icon rgb(69, 69, 74)
    div.sx-i — 544×36 · "Attendance" Inter 14px/20px 400 rgb(11, 11, 12) · radius 8px · padding 8px · gap 8px
      svg.i — 16×16 · icon rgb(69, 69, 74)
    div.sx-i — 544×36 · "Salary" Inter 14px/20px 400 rgb(11, 11, 12) · radius 8px · padding 8px · gap 8px
      svg.i — 16×16 · icon rgb(69, 69, 74)
    div.sx-i — 544×36 · "Reports" Inter 14px/20px 400 rgb(11, 11, 12) · radius 8px · padding 8px · gap 8px
      svg.i — 16×16 · icon rgb(69, 69, 74)
    div.sx-i — 544×36 · "Company hub" Inter 14px/20px 400 rgb(11, 11, 12) · radius 8px · padding 8px · gap 8px
      svg.i — 16×16 · icon rgb(69, 69, 74)
    div.sx-i — 544×36 · "Documents" Inter 14px/20px 400 rgb(11, 11, 12) · radius 8px · padding 8px · gap 8px
      svg.i — 16×16 · icon rgb(69, 69, 74)
```

## CSS rules for these classes (docs.css + the frame's own styles, cascade order)

```css
.ph{display:flex;align-items:center;gap:20px}
.ph h1{margin:0;font:var(--type-page);letter-spacing:-.02em}
.ph .sub{color:var(--text-secondary);margin-top:4px}
.ph .meta{display:flex;gap:16px;color:var(--text-tertiary);font:var(--type-hint);margin-top:8px}
.ph .meta a{color:var(--accent-text);text-decoration:none}
.ph .acts{margin-left:auto;display:flex;gap:8px;align-self:flex-start}
.inp .ph{color:var(--text-tertiary)}
.sgp .ph{display:flex;align-items:center;gap:10px;justify-content:space-between}
.sgp .ph .pill{flex:none}
.sgp2 .ph{display:flex;align-items:center;justify-content:space-between;gap:10px}
.sgp2 .ph .grow{flex:1}
.sgp2 .ph .bk{width:28px;height:28px;display:grid;place-items:center;border-radius:var(--radius-control);color:var(--text-secondary);margin-left:-6px}
.at-in.ph{color:var(--text-tertiary)}
.f .in .ph{color:var(--text-tertiary)}
.sx-dlg{position:fixed;left:50%;top:133px;width:560px;margin-left:-280px;background:#fff;border-radius:20px;box-shadow:0 8px 32px rgba(11,11,12,.14);overflow:hidden;z-index:31;font:400 14px/20px var(--font-text);color:var(--text-primary)}
.sx-in{height:48px;display:flex;align-items:center;gap:8px;padding:0 12px;border-bottom:1px solid var(--border-divider)}
.sx-in svg{color:var(--text-tertiary)}
.sx-in .ph{color:var(--text-tertiary)}
.sx-g{padding:4px 8px}
.sx-h{padding:6px 8px;font:500 12px/16px var(--font-text);color:var(--text-tertiary)}
.sx-i{min-height:36px;display:flex;align-items:center;gap:8px;padding:8px;border-radius:8px;box-sizing:border-box}
.sx-i.on{background:var(--accent-subtle)}
.sx-i em{font-style:normal;margin-left:auto;font:400 12px/16px var(--font-text);color:var(--text-tertiary)}
.sx-i svg{width:16px;height:16px;color:var(--text-secondary);flex:none}
```

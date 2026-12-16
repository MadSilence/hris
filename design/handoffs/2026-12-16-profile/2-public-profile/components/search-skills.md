# search-skills

Search (⌘K) with the new Skills group

Source: `screens/people-by-skill/export/UZ5-SearchSkill.html` (picture `screens/people-by-skill/images/UZ5-SearchSkill.png`). Crop at 2×: `components/search-skills@2x.png`.

## Computed (final values)

```
div.sx-dlg — 560×160 · bg rgb(255, 255, 255) · radius 20px · shadow rgba(11, 11, 12, 0.14) 0px 8px 32px 0px
  div.sx-in — 560×48 · "figma" Inter 14px/20px 400 rgb(11, 11, 12) · padding 0px 12px · gap 8px
    svg — 16×16 · icon rgb(107, 107, 112)
  div.sx-g — 560×108 · padding 4px 8px
    div.sx-h — 544×28 · "Skills" Inter 12px/16px 500 rgb(107, 107, 112) · padding 6px 8px
    div.sx-i.on — 544×36 · "Figma" Inter 14px/20px 400 rgb(11, 11, 12) · bg color(srgb 0.965882 0.945176 0.951294) · radius 8px · padding 8px · gap 8px
      em — 50×16 · "6 people" Inter 12px/16px 400 rgb(107, 107, 112)
    div.sx-i — 544×36 · "FigJam" Inter 14px/20px 400 rgb(11, 11, 12) · radius 8px · padding 8px · gap 8px
      em — 49×16 · "2 people" Inter 12px/16px 400 rgb(107, 107, 112)
  div — 560×4
```

## CSS rules for these classes (docs.css + the frame's own styles, cascade order)

```css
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

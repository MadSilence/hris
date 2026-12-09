# calendar-person-title

The people column's title: UserIcon 14 + Person

Source: `screens/company-calendar/export/N01b-PersonTitle.html` (picture `screens/company-calendar/images/N01b-PersonTitle.png`). Crop at 2×: `components/calendar-person-title@2x.png`.

## Computed (final values, after all CSS layers)

```
div.pc.phd — 232×45 · padding 0px 12px 10px 32px · gap 6px
  svg.i14 — 14×14 · icon rgb(107, 107, 112)
  span — 44×18 · "Person" Inter 13px/18px 500 rgb(107, 107, 112)
```

## Board CSS rules for these classes (from docs.css, in cascade order — later rules win)

```css
.k-row .pc{display:flex;align-items:center;gap:10px;padding:0 12px 0 32px;min-width:0}
.k-row .pc .av{width:28px;height:28px;font-size:11px}
.k-row .pc b{font:500 14px/20px var(--font-text);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.k-row .pc span.s{font:400 12px/16px var(--font-text);color:var(--text-tertiary);display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.k-row .pc .t{display:flex;flex-direction:column;min-width:0}
.k-hd .pc{font:500 12px/16px var(--font-text);color:var(--text-tertiary)}
.k-row.k-grp .pc{gap:8px;font:600 13px/18px var(--font-text)}
.k-row.k-grp .pc .i16{color:var(--text-tertiary)}
.k-row.k-grp .pc b{font-weight:600}
.hvs .k-board .k-row .pc{padding-left:18px}
.k-row.k-grp2 .pc{gap:8px;font:600 14px/20px var(--font-heading);color:var(--text-primary);padding-left:24px}
.k-row.k-grp2 .pc .i16{color:var(--text-secondary)}
.k-row.k-grp2 .pc b{font-weight:600}
.k-row.k-grp2 .pc .gn{font:400 13px/18px var(--font-text);color:var(--text-tertiary)}
.k-row.k-grp3 .pc{gap:8px;padding-left:24px;font:600 13px/18px var(--font-text);color:var(--text-primary)}
.k-row.k-grp3 .pc .i16{color:var(--text-secondary);width:14px;height:14px}
.k-row.k-grp3 .pc b{font-weight:600}
.k-row.k-grp3.ga .pc{color:var(--accent-text)}
.k-row.k-grp3.ga .pc .i16{color:var(--accent-text)}
.k-row.k-grp3 .pc{color:var(--accent-text)}
.k-row.k-grp3.gg .pc{align-self:end;height:32px}
```

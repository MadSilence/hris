# contents

Contents on the right: quiet outline, thin line, the active section in the accent

Source: `screens/personal-info-sections/export/QA01-Opens.html` (picture `screens/personal-info-sections/images/QA01-Opens.png`). Crop at 2×: `components/contents@2x.png`.

## Computed (final values)

```
div.zto — 200×266
  div — 200×266
    a.on — 200×38 · "Employment" Inter 14px/20px 600 rgb(110, 22, 48) · padding 0px 0px 0px 16px
    a — 200×38 · "Personal" Inter 14px/20px 500 rgb(69, 69, 74) · padding 0px 0px 0px 16px
    a — 200×38 · "Emergency contacts" Inter 14px/20px 500 rgb(69, 69, 74) · padding 0px 0px 0px 16px
    a — 200×38 · "Payroll" Inter 14px/20px 500 rgb(69, 69, 74) · padding 0px 0px 0px 16px
    a — 200×38 · "Bank details" Inter 14px/20px 500 rgb(69, 69, 74) · padding 0px 0px 0px 16px
    a — 200×38 · "Qualifications" Inter 14px/20px 500 rgb(69, 69, 74) · padding 0px 0px 0px 16px
    a — 200×38 · "Account" Inter 14px/20px 500 rgb(69, 69, 74) · padding 0px 0px 0px 16px
```

## CSS rules for these classes (docs.css + the frame's own styles, cascade order)

```css
.zto{position:sticky;top:0;margin-top:58px}
.zto small{display:block;font:500 12px/16px var(--font-text);color:var(--text-tertiary);margin:0 0 10px 18px}
.zto div{display:flex;flex-direction:column;border-left:2px solid var(--border-divider)}
.zto a{height:38px;display:flex;align-items:center;padding-left:16px;margin-left:-2px;border-left:2px solid transparent;font:500 14px/20px var(--font-text);color:var(--text-secondary)}
.zto a.on{border-left-color:var(--accent);color:var(--accent-text);font-weight:600}
.zto{margin-top:0}
```

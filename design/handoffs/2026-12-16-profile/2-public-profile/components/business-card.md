# business-card

Business card (colour look): accent fill, shadow in its own colour, one quiet ring cut by the corner; preferred name, pronouns, sound pill, job · team, contacts

Source: `screens/public-profile-page/export/UR1-StageLaconic.html` (picture `screens/public-profile-page/images/UR1-StageLaconic.png`). Crop at 2×: `components/business-card@2x.png`.

## Computed (final values)

```
div — 560×310 · bg rgb(110, 22, 48) · radius 24px · padding 30px 34px · shadow color(srgb 0.431373 0.0862745 0.188235 / 0.55) 0px 34px 60px -22px, color(srgb 0.431373 0.0862745 0.188235 / 0.35) 0px 8px 18px -8px
  span — 300×300 · border 34px solid rgba(255, 255, 255, 0.07) · radius 999px
  div — 492×64
    div — 492×40 · gap 10px
      b — 189×40 · "Kate Wilson" Inter Tight 34px/40px 600 rgb(255, 255, 255)
      span — 51×20 · "she/her" Inter 14px/20px 400 rgb(255, 255, 255)
      span — 67×28 · "0:02" Inter 12px/16px 500 rgb(255, 255, 255) · border 1px solid rgba(255, 255, 255, 0.4) · radius 999px · padding 0px 10px 0px 8px · gap 6px
        svg — 14×14 · icon rgb(255, 255, 255)
    div — 492×20 · "Product designer · Design team" Inter 14px/20px 400 rgb(255, 255, 255)
  div — 492×48
    div — 492×48 · gap 8px 28px
      span.uct — 184×20 · "kate.wilson@acme.com" Inter 14px/20px 500 rgb(255, 255, 255) · gap 8px
        span — 16×16
          svg — 16×16 · icon rgb(255, 255, 255)
      span.uct — 137×20 · "+370 612 34 567" Inter 14px/20px 500 rgb(255, 255, 255) · gap 8px
        span — 16×16
          svg — 16×16 · icon rgb(255, 255, 255)
      span.uct — 184×20 · "katewilson" Inter 14px/20px 500 rgb(255, 255, 255) · gap 8px
        span — 16×16
          svg — 16×16 · icon rgb(255, 255, 255)
      span.uct — 137×20 · "katewilson" Inter 14px/20px 500 rgb(255, 255, 255) · gap 8px
        span — 16×16
          svg — 16×16 · icon rgb(255, 255, 255)
```

## CSS rules for these classes (docs.css + the frame's own styles, cascade order)

```css
.uct{display:flex;gap:8px;align-items:center;font:500 14px/20px var(--font-text)}
```

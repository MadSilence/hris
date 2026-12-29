# phone-top-bar

The bar on top: menu button, page title, Inbox. From `screens/phone-menu/export/PM-1-Closed.html`. Crop at 2×: `phone-top-bar@2x.png`. x,y from the component's top left.

- `header` 0,0 390×57 · bg rgb(255, 255, 255) (--surface-page) · border T 0 / R 0 / B 1px solid rgb(234, 234, 236) (--border-divider) / L 0 · padding 0px 8px · gap 4px
- `header > a` 8,6 44×44 · radius 10px
- `header > a > svg` 19,17 22×22 · icon Menu01Icon · color rgb(11, 11, 12) (--text-primary)
- `header > span` 56,18 278×20 · “Home” · font Inter Tight 17px/normal 600 · color rgb(11, 11, 12) (--text-primary)
- `header > a` 338,6 44×44
- `header > a > svg` 350,18 20×20 · icon InboxIcon · color rgb(11, 11, 12) (--text-primary)
- `header > a > span` 362,14 13×13 · bg rgb(110, 22, 48) (--sidebar-focus) · border 2px solid rgb(255, 255, 255) (--accent-on-dark) · radius 50%

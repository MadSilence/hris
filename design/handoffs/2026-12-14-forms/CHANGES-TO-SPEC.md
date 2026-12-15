# Forms — changes to SPEC (all approved by Ulia, 14 Dec 2026)

## 1. Form colours — an exception to § 4.7, "as drawn"
A form's colour is not from the tag palette (Ulia: the tag palette is too dark and serves another purpose). Look offers 12 swatches in one row:
1. the company's accent (`--accent`) — always first, and the default of a new form;
2. `#D2559A` · 3. `#8467CF` · 4. `#C46BC6` · 5. `#6E6FE0` · 6. `#5B8FE0` · 7. `#2FA898` · 8. `#8AA53A` · 9. `#C9A800` · 10. `#D99A2B` · 11. `#F08A3E` · 12. `#B07A5E`.
Where the colour shows: the form's icon (on a white bordered tile) on cards, rows and headers; the header band; the page tint in the editor, preview and fill-in. Nowhere as text.

## 2. The required star
A required question carries a star after its text: "*", Inter 600, colour Wine `#6E1630` — fixed, it does not follow the company accent and is never the error red; 4 px from the text. Questions that are not required carry no mark. (Product-wide rule: `claude/design-fixes-next/REQUIRED-STAR-PRODUCT-WIDE` — its colour is now settled as Wine.)

## 3. The form's page is tinted
Editor, preview and fill-in: the page behind the cards is always a light tint of the form's colour; there is no white option.
- form colour = company accent: band `--accent-muted` (15 %), page `--accent-subtle` (6 %);
- any of the 11 colours: band = the colour 23 % on white, page = the colour 8 % on white (drawn: `#2FA898` → band `#CFF1EC`, page `#EEF9F7`).
Header "None": no band, the tint stays. Header "Image": the picture fills the band.

## 4. Window style
The Send window is the style model for windows across the product (roomy, soft, few hints). Footer rule, product-wide: "Cancel · main action" together on the right; extra actions on the left.

## 5. Form icons (Look)
Sixteen, Hugeicons Stroke Rounded, in this order: `Task01Icon`, `WavingHand01Icon`, `Calendar03Icon`, `LaptopIcon`, `Logout03Icon`, `FavouriteIcon`, `BubbleChatIcon`, `StarIcon`, `GiftIcon`, `PineTreeIcon`, `TreePalmIcon`, `Airplane01Icon`, `Home01Icon`, `Shield01Icon`, `Mortarboard02Icon`, `PackageIcon`. Default: `Task01Icon`. A form's icon is always one of these.

Names: Hugeicons keeps several names for one drawing (`Task01Icon` = `TaskIcon`, `Home01Icon` = `HomeIcon`, `FavouriteIcon` = `HeartIcon`, `WavingHand01Icon` = `WavingHandIcon`…). The measurements print the shortest one; either name is the same icon.

## 6. Send icon
Every send button carries the paper plane `SentIcon`: "Send", "Send a form", "Send to {n} people", the card menu's Send. The AI field's own send arrow is unchanged.

## 7. Emails
The email button is now fully round, 52 high, padding 0 32, on the left — in every noddo email (was radius 8, 48 high). A third picture for the document-style email: the form picture (`screens/forms-emails/spec.md`).

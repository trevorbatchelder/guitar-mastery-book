# Header sections as text tabs (pwa/src/frame.css, or wherever .top/.nav live)

Built file only. One CSS block (KOA-SESSION PORT) after the `@media (max-height:460px)` header rule:
- `.nav`: no outline, padding or radius, `align-self:stretch`.
- `.nav button`: no pill, muted 700-weight text, 44px tall (40px on a phone).
- `.nav button.on`: ink at 800 weight, plus an `::after` bar 3.5px tall in `var(--acc)` sitting on the header's bottom rule.
- `.top`: no vertical padding, min-height 48px (4px top padding on a phone). `.top .icon` is 36px.

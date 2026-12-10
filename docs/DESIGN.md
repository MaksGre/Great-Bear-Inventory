# Design
Approved artwork: eight textured, painterly survival item illustrations on transparent background. Preserve original colors and proportions. Production format: 256×256 WebP with transparent padding. Keep artwork within a reserved area, separate from counters and labels. Do not substitute simplified SVG artwork. Approved originals are stored in assets/originals/approved-items.png and approved-items.webp. Production WebP files are stored in public/icons/items/.

- Location backgrounds: approved Spence artwork at public/backgrounds/old-spence.webp; original at assets/originals/old-spence.png. Only selected shelter uses this artwork; region/island retain neutral background until their own art is approved. Dark overlay preserves readability.

- Default island artwork: public/backgrounds/island-default.webp. Artwork viewer displays entire image using contain, no overlay; Escape/return closes it, optional browser fullscreen. Spence remains the temporary Muskeg fallback.

- Continuous location artwork spans header, sidebar and main inventory; translucent navigation preserves legibility. Approved item artwork remains unchanged pending individual approval.

- 0.11.0: independent inventory, statistics and guide tabs; location buttons retained. Statistics use approved observations only; condition counts storage entries. Guide awaits approved source text and dedicated art.


## Location maps — approved rules

- Original hand-drawn aged-paper and charcoal artwork, not a screenshot or UI mockup.
- Preserve source screenshot geography, relative marker positions, railway bends and explored-area silhouette. Do not invent routes, waterways or points of interest.
- Unexplored areas remain fogged; optional Civilization VI-like decorative wildlife and mountain sketches are non-geographic.
- Highlight selected shelter in orange; use consistent map symbols across maps and code-rendered legend.
- No baked legend, labels, compass rose or scale. No spoilers.
- Standalone WebP in public/backgrounds/<placeId>-map.webp; user approval before publication. Compare against source screenshot before approval.

### Карты: туман войны и выходы
В тумане войны использовать приглушённые декоративные силуэты характерных для The Long Dark животных и предметов, не раскрывая реальное расположение объектов на неисследованной территории. Все видимые на исходном игровом скриншоте выходы и переходы сохранять на исходных местах и с исходной ориентацией стрелок. Не добавлять вымышленные выходы.

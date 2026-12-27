# Step 55 HTML and CSS Engineering

## HTML module

The HTML engineering module covers semantic structure, forms, native controls, tables, media, metadata, SEO, accessible markup, custom data attributes, custom elements, Shadow DOM, templates, slots, and parser error recovery.

The teaching point is that HTML owns document meaning. A page should remain useful when script is late. Parser recovery is a safety net. It is not a reason to ship broken structure.

## CSS module

The CSS engineering module covers cascade, specificity, inheritance, the box model, formatting contexts, Flexbox, Grid, positioning, stacking contexts, containing blocks, responsive design, container queries, media queries, custom properties, design tokens, selectors, pseudo-elements, animation, CSS architecture, modules, and rendering cost.

Common bugs named in the module include margin collapse, overflow from a long unbroken string, a flex item that will not shrink because min-width defaults to auto, and a z-index that cannot escape its stacking context.

## Laboratories

- HTML parsing explorer: tokenizes a small HTML subset and reports recovered unclosed or stray tags.
- CSS cascade and specificity calculator: compares selector weight and source order.
- Box model visualizer: compares content-box and border-box used widths.
- Flexbox layout workbench: shows wrap and overflow for a bounded item set.
- CSS Grid workbench: places a bounded item set and reports overflow.

These laboratories are educational models. The HTML parser is a subset. It is not a browser HTML parser.

## Limits

The laboratories do not open DevTools, measure a live layout, or claim browser compatibility results.

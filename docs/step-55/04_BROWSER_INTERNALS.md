# Step 55 Browser Internals

## Module

The browser internals module covers browser process architecture, the browser process versus the renderer process, the main thread, the compositor thread, rasterization, the GPU process, DOM construction, CSSOM construction, the render tree, style calculation, layout, paint, compositing, reflow, repaint, layer promotion, frame scheduling, requestAnimationFrame, layout thrashing, the critical rendering path, resource prioritization, browser caching, and the navigation lifecycle.

The module separates process roles. The browser process owns UI and navigation. A renderer process parses and renders a page. The compositor can often scroll and animate transform or opacity without waiting for the main thread. The GPU process helps composite layers.

## Diagram

The module diagram is:

HTML and CSS -> DOM and CSSOM -> Style -> Layout -> Paint -> Composite

The Learn section renders that chain as scrollable text.

## Laboratories

- DOM construction explorer: builds a tree from the HTML subset parser.
- CSSOM construction explorer: attaches specificity and source order to teaching declarations.
- Browser rendering pipeline simulator: advances bytes, DOM, CSSOM, style, layout, paint, and composite, and names the work at the current stage, including rasterization before composite.
- Reflow and repaint explorer: classifies transform, color, and width changes.

## Limits

These laboratories name stages. They do not embed Chromium, WebKit, or Gecko. They do not rasterize pixels or talk to a GPU process.

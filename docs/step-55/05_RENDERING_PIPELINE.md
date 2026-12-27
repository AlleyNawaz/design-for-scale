# Step 55 Rendering Pipeline

## Teaching path

The rendering pipeline is taught in the browser internals module and practiced in the Browser section of the Frontend route.

A page starts as bytes. HTML parsing builds the DOM. CSS parsing builds the CSSOM. Style calculation matches rules. Layout computes geometry. Paint records drawing. Compositing assembles layers into a frame.

Script can block parsing. CSS can block rendering because style is needed before layout. Layout thrashing happens when script reads geometry and then writes style in a loop.

## Classification rules in the laboratory

- `transform` and `opacity` are classified as compositor work when the teaching model allows it.
- `color`, `background-color`, and `box-shadow` are classified as paint work because geometry is unchanged.
- Width, height, margin, or content changes are classified as layout work, then paint, then composite.

## Related lessons and cases

LES-076 remains the published rendering lesson. The hypothetical dashboard case `ecs-frontend-dashboard-render-hypothetical` asks the learner to batch layout reads and writes.

## Limits

The pipeline simulator advances named stages. It does not schedule real frames, measure Interaction to Next Paint, or claim a layout timing.

# Step 59 Graphics and Rendering Coverage

## Computer graphics fundamentals

The graphics module covers raster and vector graphics, 2D and 3D scenes, local, world, view, and clip space, vectors, matrices, translation, rotation, scaling, cameras, perspective and orthographic projection, viewports, clipping, depth buffers, Z-fighting, and back-face culling.

Teaching transform order for the 2D laboratory is scale, then rotate, then translate. Point (1, 0), scale 2, rotate 90 degrees, translate (3, 4) yields (3, 6).

Teaching 3D order is uniform scale, then yaw around Y, then translate. A 90 degree yaw of local (1, 0, 0) yields (0, 0, -1) in this right-handed convention.

The projection laboratory uses a symmetric teaching model: yScale = 1 / tan(fov/2), xScale = yScale / aspect, then divide by view Z. Point (0, 0, 1) with FOV 90 and aspect 1 yields NDC (0, 0). Z less than or equal to 0.05 and a point outside the clip volume are rejected. This is not a full GPU clip-space matrix.

## Rendering pipeline

The pipeline module separates CPU submission from GPU vertex, assembly, raster, fragment, depth, stencil, and blend work. It covers framebuffers, draw calls, batching, instancing, render queues, forward rendering, deferred rendering, and frame graphs.

The pipeline laboratory walks named stages. The fragment stage reports `vertex -> assemble -> rasterize -> fragment`. An unknown stage is rejected.

The shader laboratory passes clip X through and writes a constant tint. Vertex 0.5 and tint 0.25 yield `clip X 0.5, fragment 0.25`. Tint outside 0 to 1 is rejected. The laboratory does not compile GLSL, HLSL, or SPIR-V.

The depth laboratory uses a less-than test. Stored 0.6 and incoming 0.2 keep 0.2. Equal depths fail.

The draw-call laboratory counts one call per unbatched object and one call per 100 batched objects. 200 batched objects yield 2 draw calls. 5001 unbatched objects are rejected.

## GPU programming and graphics APIs

The GPU module explains shader languages, compilation, OpenGL, Vulkan, Direct3D, Metal, command buffers, barriers, descriptor sets, GPU memory, and compute shaders. It states that the APIs are not interchangeable wrappers.

## Materials, lighting, assets, and audio

The materials module covers textures, UVs, filtering, mipmaps, normal maps, PBR ideas, light types, shadow mapping, ambient occlusion, probes, tone mapping, and gamma correction. The lighting laboratory computes Lambert `max(0, N dot L) * albedo`. N dot L 0.5 and albedo 0.8 yield Lambert 0.4. A negative dot product yields Lambert 0.

The texture laboratory samples UVs in 0 to 1 and rejects a UV outside that range.

The asset module covers meshes, topology, normals, tangents, UVs, LOD, atlases, import, compression, and polygon budgets. Example: a 20,000 triangle hero and twenty 1,000 triangle props use 40,000 triangles before LOD.

The audio module covers sample rate, bit depth, channels, spatial audio, attenuation, Doppler, buses, mixing, and voice chat. The attenuation laboratory uses `reference / max(distance, reference)`. Distance 4 and reference 2 yield gain 0.5. The laboratory does not play audio. The audio laboratory is placed in the AI section of the route.

## Diagrams

Each of these modules includes a numbered teaching sequence. The graphics sequences are:

- Local, World, View, Clip, Viewport
- CPU submit, Vertex, Rasterize, Fragment, Output merge
- Record commands, Barrier, Submit, GPU execute, Present
- Mesh, Material, Light, Shade, Output

No new SVG StructuredDiagram records were added. There is no dedicated diagram validator in `package.json`.

## Limits

Laboratories do not draw with a graphics API, compile a shader, or capture a GPU frame. Projection, shaders, lighting, and draw calls are bounded teaching models.

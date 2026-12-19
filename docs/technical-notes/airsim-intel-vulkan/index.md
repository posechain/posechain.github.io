---
title: "Project AirSim on Intel GPUs: Fixing Vulkan Camera Artifacts in Unreal Engine 5.7"
description: "How disabling depth of field cleared eight-pixel vertical bands and false colors in Project AirSim on Intel N100 and UHD 620 under Linux Vulkan."
---

# Project AirSim on Intel GPUs: Fixing Vulkan Camera Artifacts in Unreal Engine 5.7

*Jason Force · 18 December 2026*

A simulated aircraft turned through 80°, yet a strong set of vertical edges moved less than a tenth of a pixel relative to the camera. Those edges were the clue that led me from visual-inertial odometry back into Unreal Engine’s renderer.

On two Intel integrated GPUs running Linux and Vulkan, **setting `r.DepthOfFieldQuality=0` cleared the eight-pixel bands and color corruption in the Project AirSim front camera**. This disables a visual effect. It also changes the appearance of out-of-focus objects, which matters if lens blur is part of the experiment.

## What the camera recorded

![Dark vertical bands obscure the colored blocks and floor in the N100 front camera.](probe.png)

*Intel N100, depth-of-field quality 2. The pattern crosses the sky, walls and floor.*

![The blocks, floor and sky are visible with the vertical bands gone.](clean.png)

*Intel N100, quality 0. Both images are original 640 × 480 camera PNGs at 3.20 seconds from separate runs of the same instrumented Blocks build. The dark shapes at the sides remain visible.*

## Why I looked at motion first

I was testing whether camera and inertial measurements from Project AirSim could drive OpenVINS. The first 30-second recording had all 600 images and 6,000 IMU samples. OpenVINS processed every image without producing an initialized state.

A single frame showed obvious stripes. A turn made it possible to measure what they were doing. I compared the horizontal position of the repeating pattern across frames. The typical shift was about 0.09 pixels over a turn of roughly 80°. The scene moved underneath the pattern. In the strongest striped regions, about 78% of matched features appeared stationary.

That is a particularly bad failure for a visual tracker. A sharp, repeatable edge can be easy to track even when it tells us nothing about motion through the world.

## Following the pixels upstream

I compared the same exposure at successive points in the rendering pipeline.

| Check | Observation | What it established |
| --- | --- | --- |
| Windowed and offscreen rendering | Both showed bands roughly eight pixels apart. | Switching display modes would not solve the problem. |
| Decoded PNG and CPU color buffer | The pixels agreed. | The corruption was present before PNG encoding. |
| GPU sample and CPU readback | The stripes were already visible on the GPU. | The transfer to CPU memory was downstream of the failure. |
| Intermediate render targets | Corruption was visible before tone mapping, in the depth-of-field path. | I could test that path by disabling one effect. |

The most useful check was the GPU sample. It ruled out several plausible explanations at once, including a row-stride error during CPU readback.

## Repeating the test

I kept the instrumented Unreal Engine 5.7.4 build, Vulkan backend and camera configuration fixed. The test build already had PSO precaching and the transient allocator disabled. I kept those settings in place and set depth-of-field quality to zero. This is the combined Unreal launch argument.

```bash
'-ini:Engine:[SystemSettings]:r.PSOPrecaching=0,[SystemSettings]:r.RDG.TransientAllocator=0,[SystemSettings]:r.DepthOfFieldQuality=0'
```

I queried `r.DepthOfFieldQuality` in the engine log and checked that Vulkan selected the physical Intel GPU. A software renderer can also produce a clean image.

The five-second test included a stationary interval, forward motion and a turn. I checked for scene motion, repeated frames, timestamp gaps, stripes and magenta/green corruption.

| Hardware · Ubuntu 24.04.5 · Mesa 25.2.8 | Kernel | Camera / IMU samples | Wall time for 5 s |
| --- | --- | ---: | ---: |
| Intel N100 · ADL-N | 6.8.0-151 | 100 / 1,000 | 44.30 s |
| Core i7-8550U · UHD 620 | 7.0.0-44 | 100 / 1,000 | 41.77 s |

Both cameras passed. The i7 had also encountered a separate failure on kernel 6.8.0-155. Vulkan reported `VK_ERROR_DEVICE_LOST` before the first frame. The same test ran after a kernel upgrade. A failure before frame zero needs its own diagnosis because there is no image to evaluate.

## What a clean image buys us

The longer hardware captures each delivered 600 images and 6,000 IMU samples. On the i7 recording, OpenVINS initialized automatically and produced 491 state rows over the replay. On the N100, OpenVINS initialized at 5.50 seconds, then diverged badly. Its reported final position error was 428 m.

I now use two separate acceptance tests. The camera must deliver a moving scene with continuous timestamps and no screen-fixed bands. The estimator must independently reproduce the measured trajectory. So far the workaround passes the first test. The underlying renderer defect and the source of the trajectory error remain open.

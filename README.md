# FloraGali
# FloraGali

An interactive mathematical generative-graphics studio built with HTML5 `<canvas>`, CSS3, and vanilla JavaScript (ES6+). FloraGali synthesizes real-time botanical-inspired blooms, harmonic petal curves, orbital trails, and drifting particles from parametric trigonometric equations.

## Features

* **Parametric Harmonic Bloom Engine:** Generates multi-layered petal structures, internal filament rays, stamen tendrils, and sweeping stems driven by real-time mathematical parameters ($r = a\cos(k\theta)$, phase offsets, and sinusoidal wave ripples).
* **Orbital Arcs & Luminous Nodes:** Renders tilted elliptical orbits with traveling glowing nodes, drifting petal wisps, and twinkling dust motes on a dark obsidian canvas.
* **Additive Light Compositing (`lighter`):** Uses HTML5 Canvas additive blending and radial gradients so overlapping filaments and curves build natural luminous highlights.
* **Live Parameter Controls & Presets:** Includes a **Refresh for a new bloom** generator alongside an expandable **Controls** drawer to tune petal lobes ($k$), bloom scale ($a$), orbital rings ($m$), and luminosity.
* **Snapshot Persistence & PNG Export:** Saves parameter snapshots to `localStorage` and exports high-resolution `.png` renders directly in the browser with zero backend required.
* **Retina / High-DPI Scaling:** Adapts dynamically to viewport resizing and `window.devicePixelRatio` via `requestAnimationFrame`.

## Project Structure

```text
floragali/
├── index.html   # Studio layout, SVG emblem, and HUD/drawer structure
├── style.css    # Dark-canvas styling, glassmorphic HUD, and responsive layout
├── app.js       # Parametric math engine, canvas renderer, state, and export logic
└── README.md

# Item 89: Atlas Three (Agent Galaxy, Watch Dive, Ocean Barrel)

Built from the unbuilt "ten scene ideas" carousel (`DhX_A3hJSUu` by `@julian.goldie_`) in Item 89 of `MASTER_TODO.md`, crafted as a full-bleed Three.js `r169` and GLSL WebGL showcase with quiet editorial chrome (following `unslop` and `frontend-design` principles).

## What is inside

1. **01 Agent Galaxy**: 12,000-star logarithmic spiral galaxy with 22 clickable orbiting agent nodes (`CEO`, `Chief of Staff`, `Research`, `Scout`, `Doctor`, `Director`, etc.).
2. **02 Dive Through a Watch**: procedural mechanical watch movement (brushed steel, gold, synthetic ruby pivot jewels, PMREM studio reflections) with 7 interlocking toothed gears, an oscillating balance wheel, and a depth dive straight through the clockwork into a lit night city below.
3. **03 Ride Inside a Wave**: real-time GLSL curling ocean barrel shader with sunlit turquoise subsurface scattering, animated seafoam streaks, and pointer steering.

## Controls

- Keys `1`, `2`, `3`: switch scenes
- `Space`: pause or resume motion
- Mouse drag: orbit (in Galaxy and Watch) or steer (in Wave)
- Depth slider in Watch Dive: scrub from the gears down into the night city

## How to run it

```bash
python3 -m http.server 8089 --directory /Users/ishu_mac/Documents/Antigravity_Lab/89-ten-scenes-3d
```

Open `http://127.0.0.1:8089` in a browser.

# Pocket Objects

[Read in Chinese](README.zh-CN.md)

Turn everyday objects into pixel-art pets for Codex. Hover over the rally coupe and it spins in place. Hover over the desk lamp and its shade turns while the base stays planted.

![Native Codex recording of the coupe and lamp responding to hover](assets/native-hover.gif)

Recorded from the Windows Codex pet overlay. The arrow marks the mouse position sampled during recording.

## Try a pet

Download or clone the repository and open [index.html](index.html) locally in a browser. The workbench and Object Studio open in English. Use the language selector to switch to Chinese. Pick an object and hover over it, or use the hover playback button. The workbench plays the idle and hover frames from the same sprite sheet that goes into the ZIP.

| Pet | Hover animation |
| --- | --- |
| Rally coupe | The car turns in place and returns to its parked heading. |
| Desk lamp | The arm and shade swivel together above a fixed base. |
| Desk fan | Three blades spin behind a stationary grille. |

Choose **Export pet** to download the selected pet. Extract the pet folder into `~/.codex/pets/` (or the `pets/` directory under your custom Codex home), then select it in Codex. Each ZIP includes a manifest and a transparent v2 sprite sheet with nine animation states and sixteen directional poses. Codex controls when these play. On the tested Windows build, hovering selects the five-frame action in the `jumping` row. [Windows cursor behavior](https://github.com/openai/codex/issues/33224)

## Make your own

1. Describe an object in Codex. Generate a single pixel-art reference and refine it until you like its appearance.
2. Open [Object Studio](studio.html) locally. Import the approved image, mark the moving parts or describe them, and specify what happens during idle and hover. Download the brief.
3. Give the brief to Codex to prepare aligned slices and a rig. Import the resulting `material.json` into Studio. [Material authoring guide (Chinese)](AUTHORING.md)
4. Preview idle and hover, approve the motion, then export the ZIP. To resume later, reopen the saved brief.

The earbud case went through this workflow and was checked in Codex. Its indicator pulses while the case is closed. On hover, the lid opens and the earbuds rise and spin.

## How it works

The renderer draws horizontal pixel slices from bottom to top. Parts can have independent pivots: the coupe turns as one stack, the lamp turns at its support, and the fan changes the blade slices around a horizontal axle. These poses are baked into the exported atlas. [Renderer](render.js) · [Fan example](fan.js) · [Atlas exporter](export.js) · [Sprite stacking technique](https://www.spritecook.ai/blog/sprite-stacking-pixel-art)

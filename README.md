# Canvas Flame

An interactive fire background for Framer, drawn on a canvas. The flame follows the cursor (or finger), with sparks, a glowing halo, optional texture overlay and an optional center image.

By Mehul Chauhan. Free and open source (MIT).

## Use it in Framer

1. In your Framer project, open **Assets > Code > New File** and name it `CanvasFlame`.
2. Paste the contents of `CanvasFlame.tsx` into the file.
3. Drag the component onto the canvas and resize it to fill a section or hero.

No extra dependencies.

## Features

- 10 color presets plus a Custom mode (base fill, halo color, intensity)
- Follows the mouse or touch; pauses when idle to save power
- Performance modes: Auto, Low, Balanced, High, plus a render scale control
- Optional tiled texture overlay with blend mode, opacity and scale
- Optional center image

## Property controls

| Control | Type | Description |
| --- | --- | --- |
| Preset | Enum | Original Fire, White Flame, Blue Flame, Inferno Lava, Metallic Fire, Molten Red Steel, Silver Chrome Fire, Neon-Fire Hybrid, Ice-Metal Fire, Black Metal Fire, Custom |
| Performance | Enum | Auto, Low, Balanced, High |
| Render Scale | Number | 0.35 to 1 |
| Idle Pause / Idle After | Boolean / Number | Stop emitting flames when the pointer is still |
| Follow Mouse | Boolean | Flame follows the pointer |
| Texture, Tex Opacity, Tex Blend, Tex Scale | Image / Number / Enum | Optional tiled overlay |
| Center Image / Image | Boolean / Image | Show an image in the middle |
| Base Fill, Halo, Intensity | Color / Number | Used when Preset is Custom |

## Follow / Connect

- X (Twitter): [@just_minal](https://x.com/just_minal) and [@justmehul](https://x.com/justmehul)
- Store: [justminal.getly.page](https://justminal.getly.page)

## License

MIT © 2026 Mehul Chauhan. See [LICENSE](LICENSE).

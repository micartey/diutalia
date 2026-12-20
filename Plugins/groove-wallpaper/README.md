# Groove Wallpaper

![Groove Wallpaper at the start of its animation](preview.png)

Groove draws a full-screen animation of liquid light. Cobalt and crimson folds
move through bands of gold, violet and pink. The GPU generates every frame
without an input image or video.

## Usage

1. Restart Diutalia from this build with wallpaper enabled.
2. Enable **Groove Wallpaper** in **Settings → Plugins**.
3. Open its settings to preview speed, brightness and zoom. Click **Apply** to
   save the changes. Set speed to **0×** to hold the current desktop frame.

Groove renders in Diutalia's wallpaper layer, behind desktop widgets, on each
monitor. The composition rotates for portrait displays. At 1× speed the loop
lasts three minutes. Animation pauses while locked or in performance mode.
For sharp highlights like the preview, set desktop wallpaper blur to zero.

Disabling Groove restores Diutalia's selected wallpaper. That selection still
supplies colors for wallpaper-based themes.

## Shader

The plugin includes a compiled Qt 6 shader and requires a GPU-backed Qt Quick
renderer. After editing the GLSL, rebuild it from this directory:

```sh
qsb --qt6 --qsbversion 64 -o shaders/groove.frag.qsb shaders/groove.frag
```

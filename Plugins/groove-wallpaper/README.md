# Groove Wallpaper

![Groove Wallpaper at the start of its animation](preview.png)

Groove draws a full-screen animation of light flowing across satin folds.
The GPU generates every frame without an input image or video.

## Usage

1. Restart Diutalia from this build with wallpaper enabled.
2. Enable **Groove Wallpaper** in **Settings → Plugins**.
3. Open its settings and use **Shader** to preview Black & White (default),
   Glacier (blue and cyan), Aurora (violet and mint), Amethyst (purple and
   rose), Ember (crimson and gold) or Stage Lights (cobalt, red and pink).
4. Adjust speed, brightness and zoom. Click **Apply** to save the selection
   for all monitors. Set speed to **0×** to hold the current desktop frame.

Groove renders in Diutalia's wallpaper layer, behind desktop widgets, on each
monitor. The composition rotates for portrait displays. At 1× speed the loop
lasts three minutes. Animation pauses while locked or in performance mode.
For sharp highlights like the preview, set desktop wallpaper blur to zero.

Disabling Groove restores Diutalia's selected wallpaper. That selection still
supplies colors for wallpaper-based themes.

## Shader

The plugin requires a GPU-backed Qt Quick renderer. Both Qt 6 shaders share
the same motion. After editing the GLSL, rebuild both from this directory:

```sh
qsb --qt6 --qsbversion 64 -o shaders/groove.frag.qsb shaders/groove.frag
qsb --qt6 --qsbversion 64 -D GROOVE_COLOR -o shaders/groove-color.frag.qsb shaders/groove.frag
```

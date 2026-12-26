# Groove Wallpaper

![Groove Wallpaper at the start of its animation](preview.png)

Groove draws a full-screen animation of light flowing across satin folds.
The GPU generates every frame without an input image or video.

## Usage

1. Restart Diutalia from this build with wallpaper enabled.
2. Enable **Groove Wallpaper** in **Settings → Plugins**.
3. Open its settings and use **Shader** to preview Current theme (follows the
   active color scheme, including wallpaper-generated colors), Black & White
   (default), Glacier (blue and cyan), Aurora (violet and mint), Amethyst (purple and
   rose), Ember (crimson and gold), Stage Lights (cobalt, red and pink), or
   palettes inspired by Catppuccin, Dracula, Nord, Gruvbox, Rosé Pine and
   Everforest.
4. Adjust speed, brightness and zoom. Click **Apply** to save the selection
   for all monitors. Set speed to **0×** to hold the current desktop frame.

Groove renders in Diutalia's wallpaper layer, behind desktop widgets, on each
monitor, and replaces the static image on the lock screen. The composition
rotates for portrait displays. At 1× speed the loop lasts three minutes.
While locked, only the lock screen animates; the hidden desktop pauses.
Performance mode pauses both. For sharp highlights like the preview, set
desktop and lock screen blur to zero.

Disabling Groove restores Diutalia's selected wallpaper. That selection still
supplies colors for wallpaper-based themes.

## Optional GPU savings

Both settings default to full quality. Render resolution also applies to the
lock screen; pause when covered applies only to the desktop.

- **Pause when covered** freezes each monitor independently and resumes from
  the same frame. On Hyprland, visible window bounds must cover at least 80%
  of that monitor, allowing for tiling gaps and bars. Overlaps count once.
  Other compositors use fullscreen or maximized windows reported by Wayland.
- **Render resolution** scales both dimensions of the shader texture from
  100% (native) down to 10%, then stretches it to full size. Pixel cost falls
  with the square: 50% shades 75% fewer pixels. With desktop blur on, the
  scaled texture feeds the blur directly, so low values cost no extra pass.

## Shader

The plugin requires a GPU-backed Qt Quick renderer. Both Qt 6 shaders share
the same motion. After editing the GLSL, rebuild both from this directory:

```sh
qsb --qt6 --qsbversion 64 -o shaders/groove.frag.qsb shaders/groove.frag
qsb --qt6 --qsbversion 64 -D GROOVE_COLOR -o shaders/groove-color.frag.qsb shaders/groove.frag
```

.pragma library

// Shadow, reflected light and rim colors. Monochrome uses its own shader.
const colors = {
  mono: null,
  glacier: ["#152e65", "#508ac8", "#85ebff"],
  aurora: ["#36186a", "#098880", "#8dffbd"],
  amethyst: ["#38195a", "#9351bb", "#ffadd9"],
  ember: ["#551121", "#c94819", "#ffbd55"],
  stage: ["#1111db", "#fa2610", "#ff2095"],
  // Accents from popular editor palettes; shadows are deepened accents so folds keep their hue.
  catppuccin: ["#26386e", "#cba6f7", "#f5c2e7"],
  dracula: ["#3a2466", "#ff79c6", "#8be9fd"],
  nord: ["#263a5c", "#81a1c1", "#8fbcbb"],
  gruvbox: ["#1f3b2b", "#d65d0e", "#fabd2f"],
  rosePine: ["#1f4a5c", "#c4a7e7", "#ebbcba"],
  everforest: ["#24402e", "#83c092", "#dbbc7f"]
};

// "theme" follows the active color scheme, so Groove.qml resolves its colors at runtime.
const keys = ["theme"].concat(Object.keys(colors));

function normalize(key) {
  return keys.includes(key) ? key : "mono";
}

// Darken an accent but keep its hue saturated, matching the hand-picked shadows above.
function deepen(color) {
  const saturation = color.hsvSaturation < 0.1 ? color.hsvSaturation : Math.max(0.55, color.hsvSaturation);
  return Qt.hsva(Math.max(0, color.hsvHue), saturation, 0.42, 1);
}

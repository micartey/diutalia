.pragma library

// Shadow, reflected light and rim colors. Monochrome uses its own shader.
const colors = {
  mono: null,
  glacier: ["#152e65", "#508ac8", "#85ebff"],
  aurora: ["#36186a", "#098880", "#8dffbd"],
  amethyst: ["#38195a", "#9351bb", "#ffadd9"],
  ember: ["#551121", "#c94819", "#ffbd55"],
  stage: ["#1111db", "#fa2610", "#ff2095"]
};

const keys = Object.keys(colors);

function normalize(key) {
  return keys.includes(key) ? key : "mono";
}

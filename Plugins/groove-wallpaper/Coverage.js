.pragma library

// Hyprland reports window bounds in the same logical coordinates as ShellScreen.
function isCovered(screen, windows) {
  const area = screen.width * screen.height;
  if (area <= 0)
    return false;

  const rects = [];
  const edges = [];
  for (const window of windows) {
    const data = window.lastIpcObject;
    if (!data?.at || !data.size || data.hidden || data.mapped === false || window.wayland?.minimized)
      continue;
    if (!window.workspace?.active && !data.pinned)
      continue;

    const left = Math.max(screen.x, data.at[0]);
    const top = Math.max(screen.y, data.at[1]);
    const right = Math.min(screen.x + screen.width, data.at[0] + data.size[0]);
    const bottom = Math.min(screen.y + screen.height, data.at[1] + data.size[1]);
    if (right > left && bottom > top) {
      rects.push({ left, top, right, bottom });
      edges.push(left, right);
    }
  }

  // Merge vertical spans in each strip so overlapping windows count only once.
  edges.sort((a, b) => a - b);
  rects.sort((a, b) => a.top - b.top);
  let covered = 0;
  for (let i = 1; i < edges.length; i++) {
    const x = edges[i - 1];
    if (x === edges[i])
      continue;
    let bottom = screen.y;
    for (const rect of rects) {
      if (x < rect.left || x >= rect.right || rect.bottom <= bottom)
        continue;
      covered += (edges[i] - x) * (rect.bottom - Math.max(bottom, rect.top));
      bottom = rect.bottom;
    }
  }
  // Allow for panels and gaps around tiled windows.
  return covered >= area * 0.8;
}

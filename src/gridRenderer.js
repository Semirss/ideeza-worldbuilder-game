import { state } from './state';

let canvas, ctx;
const CELL_SIZE = 100;

export function initCanvas(canvasElement) {
  canvas = canvasElement;
  ctx = canvas.getContext('2d', { alpha: false }); // Optimize for no transparency on background
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);
  requestAnimationFrame(renderLoop);
}

export function resizeCanvas() {
  if (!canvas) return;
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

function renderLoop() {
  if (!ctx || !canvas) return;

  const { width, height } = canvas;
  const { x: viewX, y: viewY, zoom } = state.view;

  // Clear screen
  ctx.fillStyle = '#1a1a1a'; // Match Tailwind bg
  ctx.fillRect(0, 0, width, height);

  // Apply Transform
  ctx.save();
  ctx.translate(width / 2, height / 2); // Center origin
  ctx.scale(zoom, zoom);
  ctx.translate(-viewX, -viewY);

  // Calculate visible grid bounds (optimization)
  // We need to know which grid lines intersect with the viewport
  // Viewport in world coords:
  const left = viewX - (width / 2) / zoom;
  const right = viewX + (width / 2) / zoom;
  const top = viewY - (height / 2) / zoom;
  const bottom = viewY + (height / 2) / zoom;

  const startCol = Math.floor(left / CELL_SIZE) - 1;
  const endCol = Math.ceil(right / CELL_SIZE) + 1;
  const startRow = Math.floor(top / CELL_SIZE) - 1;
  const endRow = Math.ceil(bottom / CELL_SIZE) + 1;

  // Draw Grid Lines
  ctx.strokeStyle = '#333';
  ctx.lineWidth = 1 / zoom; // Keep lines crisp

  ctx.beginPath();
  for (let c = startCol; c <= endCol; c++) {
    ctx.moveTo(c * CELL_SIZE, top);
    ctx.lineTo(c * CELL_SIZE, bottom);
  }
  for (let r = startRow; r <= endRow; r++) {
    ctx.moveTo(left, r * CELL_SIZE);
    ctx.lineTo(right, r * CELL_SIZE);
  }
  ctx.stroke();

  // Draw Tiles
  // Optimization: Iterate only through visible range?
  // Since state.tiles is a Map (sparse), iterating it is O(N_total_tiles). 
  // If N is huge, spatial indexing is better. For <5000 tiles, simple iteration is fine.
  // We can do a quick bounds check per tile.
  
  state.tiles.forEach(tile => {
    const tileX = tile.x * CELL_SIZE;
    const tileY = tile.y * CELL_SIZE;

    // Visibility Check
    if (tileX + CELL_SIZE < left || tileX > right || tileY + CELL_SIZE < top || tileY > bottom) {
      return;
    }

    if (tile.imageObject && tile.imageObject.complete) {
      ctx.drawImage(tile.imageObject, tileX, tileY, CELL_SIZE, CELL_SIZE);
    } else {
      // Loading placeholder
      ctx.fillStyle = '#222';
      ctx.fillRect(tileX, tileY, CELL_SIZE, CELL_SIZE);
    }
  });

  // Draw Hover Highlight
  if (state.hoveredCell) {
    ctx.fillStyle = 'rgba(100, 108, 255, 0.2)'; // Brand accent transparent
    ctx.fillRect(
      state.hoveredCell.x * CELL_SIZE, 
      state.hoveredCell.y * CELL_SIZE, 
      CELL_SIZE, 
      CELL_SIZE
    );
    
    ctx.strokeStyle = '#646cff';
    ctx.lineWidth = 2 / zoom;
    ctx.strokeRect(
      state.hoveredCell.x * CELL_SIZE, 
      state.hoveredCell.y * CELL_SIZE, 
      CELL_SIZE, 
      CELL_SIZE
    );
  }

  // Draw Coordinates (Debug/Helper) at cursor
  /*
  if (state.hoveredCell) {
    ctx.fillStyle = 'white';
    ctx.font = `${12 / zoom}px sans-serif`;
    ctx.fillText(`${state.hoveredCell.x}, ${state.hoveredCell.y}`, 
      state.hoveredCell.x * CELL_SIZE + 5, 
      state.hoveredCell.y * CELL_SIZE + 15
    );
  }
  */

  ctx.restore();
  requestAnimationFrame(renderLoop);
}

// Convert Screen Coordinates to Grid Coordinates
export function screenToGrid(screenX, screenY) {
  if (!canvas) return { x: 0, y: 0 };
  const { width, height } = canvas;
  const { x: viewX, y: viewY, zoom } = state.view;

  // Reverse the transform
  // 1. Untranslate origin
  const centeredX = screenX - width / 2;
  const centeredY = screenY - height / 2;
  
  // 2. Unscale
  const unscaledX = centeredX / zoom;
  const unscaledY = centeredY / zoom;
  
  // 3. Untranslate view
  const worldX = unscaledX + viewX;
  const worldY = unscaledY + viewY;

  return {
    x: Math.floor(worldX / CELL_SIZE),
    y: Math.floor(worldY / CELL_SIZE)
  };
}

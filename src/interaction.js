import { state } from './state';
import { screenToGrid } from './gridRenderer';

export function initInteraction(canvas) {
  canvas.addEventListener('mousedown', onMouseDown);
  window.addEventListener('mousemove', onMouseMove);
  window.addEventListener('mouseup', onMouseUp);
  canvas.addEventListener('wheel', onWheel);
  
  // Touch support for basic panning
  canvas.addEventListener('touchstart', onTouchStart, { passive: false });
  canvas.addEventListener('touchmove', onTouchMove, { passive: false });
  canvas.addEventListener('touchend', onTouchEnd);
}

let dragStart = { x: 0, y: 0 };
let viewStart = { x: 0, y: 0 };
let isDragGesture = false;

function onMouseDown(e) {
  state.isDragging = true;
  isDragGesture = false; // Reset, assume click until moved significantly
  dragStart = { x: e.clientX, y: e.clientY };
  viewStart = { ...state.view };
}

function onMouseMove(e) {
  if (state.isDragging) {
    const dx = e.clientX - dragStart.x;
    const dy = e.clientY - dragStart.y;

    if (Math.abs(dx) > 5 || Math.abs(dy) > 5) {
      isDragGesture = true;
    }

    // Panning logic
    // Movement needs to be scaled by zoom level to feel 1:1
    state.view.x = viewStart.x - dx / state.view.zoom;
    state.view.y = viewStart.y - dy / state.view.zoom;
  }

  // Hover logic
  const gridPos = screenToGrid(e.clientX, e.clientY);
  
  // Only update if changed
  if (!state.hoveredCell || gridPos.x !== state.hoveredCell.x || gridPos.y !== state.hoveredCell.y) {
    state.hoveredCell = gridPos;
  }
}

function onMouseUp(e) {
  if (state.isDragging && !isDragGesture) {
    // Click event (not drag)
    if (state.user) {
        // Trigger upload modal opening via CustomEvent
        const event = new CustomEvent('grid-click', { detail: state.hoveredCell });
        window.dispatchEvent(event);
    } else {
        alert("Please log in to build.");
    }
  }
  state.isDragging = false;
}

function onWheel(e) {
  e.preventDefault();
  
  const zoomIntensity = 0.1;
  const wheel = e.deltaY < 0 ? 1 : -1;
  const zoomFactor = Math.exp(wheel * zoomIntensity);
  
  const newZoom = Math.min(state.view.maxZoom, Math.max(state.view.minZoom, state.view.zoom * zoomFactor));
  
  // Zoom towards mouse pointer logic
  // 1. Get world coordinate of mouse before zoom
  // (We use a simplified center-zoom for now to keep code clean, or implement offset-zoom)
  
  state.view.zoom = newZoom;
}

// Basic Touch implementation (Single finger pan)
function onTouchStart(e) {
    if(e.touches.length === 1) {
        state.isDragging = true;
        isDragGesture = false;
        dragStart = { x: e.touches[0].clientX, y: e.touches[0].clientY };
        viewStart = { ...state.view };
    }
}

function onTouchMove(e) {
    if(state.isDragging && e.touches.length === 1) {
        e.preventDefault();
        const dx = e.touches[0].clientX - dragStart.x;
        const dy = e.touches[0].clientY - dragStart.y;
        
        if (Math.abs(dx) > 5 || Math.abs(dy) > 5) isDragGesture = true;

        state.view.x = viewStart.x - dx / state.view.zoom;
        state.view.y = viewStart.y - dy / state.view.zoom;
    }
}

function onTouchEnd(e) {
    if (state.isDragging && !isDragGesture) {
         // Touch click
         // Logic same as mouse click
         if (state.user) {
            const touch = e.changedTouches[0]; // Use changedTouches for touchend
            const gridPos = screenToGrid(touch.clientX, touch.clientY);
            const event = new CustomEvent('grid-click', { detail: gridPos });
            window.dispatchEvent(event);
         }
    }
    state.isDragging = false;
}

export const state = {
  user: null, // { username, id }
  tiles: new Map(), // Key: "x,y", Value: { image_path, owner_username, imageObject }
  view: {
    x: 0,
    y: 0,
    zoom: 1, // 1 = 100px per cell
    minZoom: 0.1,
    maxZoom: 5
  },
  isDragging: false,
  lastMouse: { x: 0, y: 0 },
  hoveredCell: null, // { x, y }
  uploading: false
};

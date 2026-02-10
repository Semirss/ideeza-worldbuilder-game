
import { initCanvas, resizeCanvas } from './gridRenderer';
import { initInteraction } from './interaction';
import { loginOrSignup, checkSession, logout } from './auth';
import { fetchAllTiles, subscribeToTiles } from './tileManager';
import { uploadImage } from './uploadHandler';
import { state } from './state';

// DOM Elements
const loginModal = document.getElementById('login-modal');
const loginForm = document.getElementById('login-form');
const hud = document.getElementById('hud');
const hudUsername = document.getElementById('hud-username');
const logoutBtn = document.getElementById('logout-btn');
const uploadModal = document.getElementById('upload-modal');
const uploadForm = document.getElementById('upload-form');
const uploadCoords = document.getElementById('upload-coords');
const fileInput = document.getElementById('file-input');
const fileLabel = document.getElementById('file-label');
const closeUploadBtn = document.getElementById('close-upload');
const canvas = document.getElementById('world-canvas');

let selectedCell = null;

async function init() {
  // 1. Initialize Canvas & Interaction
  initCanvas(canvas);
  initInteraction(canvas); // Need to pass canvas to interaction
  // Correcting interaction logic to attach events
  
  // 2. Check Session
  const user = checkSession();
  if (user) {
    onLoginSuccess(user);
  }

  // 3. Global Event Listeners
  window.addEventListener('resize', resizeCanvas);
  
  // Custom event from interaction.js
  window.addEventListener('grid-click', (e) => {
    if (!state.user) return;
    selectedCell = e.detail;
    openUploadModal(selectedCell);
  });
}

function onLoginSuccess(user) {
  loginModal.classList.add('hidden');
  hud.classList.remove('hidden');
  hudUsername.textContent = user.username;
  
  // Fetch & Subscribe
  fetchAllTiles();
  subscribeToTiles();
}

// --- Event Handlers ---

loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const username = document.getElementById('username').value;
  const password = document.getElementById('password').value;
  
  try {
    const user = await loginOrSignup(username, password);
    onLoginSuccess(user);
  } catch (err) {
    alert(err.message);
  }
});

logoutBtn.addEventListener('click', logout);

function openUploadModal(cell) {
  // Check if cell is occupied locally first (visual feedback)
  const key = `${cell.x},${cell.y}`;
  if (state.tiles.has(key)) {
    // Optional: Allow overwriting? Or show info?
    // Requirement says "No two users can place images in the same cell"
    // We can block it here or let the DB unique constraint handle it.
    // Let's block it for better UX.
    alert("This tile is already occupied!");
    return;
  }

  uploadCoords.textContent = `${cell.x}, ${cell.y}`;
  uploadModal.classList.remove('hidden');
  fileInput.value = ''; // Reset
  fileLabel.textContent = "Click or Drag Image Here";
}

closeUploadBtn.addEventListener('click', () => {
  uploadModal.classList.add('hidden');
});

fileInput.addEventListener('change', (e) => {
  if (e.target.files[0]) {
    fileLabel.textContent = e.target.files[0].name;
  }
});

uploadForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const file = fileInput.files[0];
  if (!file) return;

  const btn = document.getElementById('upload-btn');
  const originalText = btn.textContent;
  btn.textContent = "Uploading...";
  btn.disabled = true;

  try {
    await uploadImage(file, selectedCell.x, selectedCell.y);
    uploadModal.classList.add('hidden');
    // Tile will appear via Realtime subscription
  } catch (err) {
    alert("Upload failed: " + err.message);
  } finally {
    btn.textContent = originalText;
    btn.disabled = false;
  }
});

// Zoom Controls
document.getElementById('zoom-in').addEventListener('click', () => {
  state.view.zoom = Math.min(state.view.maxZoom, state.view.zoom * 1.2);
});
document.getElementById('zoom-out').addEventListener('click', () => {
  state.view.zoom = Math.max(state.view.minZoom, state.view.zoom / 1.2);
});

// Start
init();

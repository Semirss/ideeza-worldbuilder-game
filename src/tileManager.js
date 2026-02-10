import { supabase } from './supabaseClient';
import { state } from './state';

const STORAGE_URL = import.meta.env.VITE_SUPABASE_URL + '/storage/v1/object/public/world-images/';

export async function fetchAllTiles() {
  const { data, error } = await supabase
    .from('world_tiles')
    .select('*');

  if (error) {
    console.error('Error fetching tiles:', error);
    return;
  }

  data.forEach(tile => {
    addTileToState(tile);
  });
}

export function subscribeToTiles() {
  supabase
    .channel('world_updates')
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'world_tiles' },
      (payload) => {
        addTileToState(payload.new);
      }
    )
    .subscribe();
}

function addTileToState(tile) {
  const key = `${tile.x},${tile.y}`;
  
  // Preload image object for canvas
  const img = new Image();
  img.src = STORAGE_URL + tile.image_path;
  
  state.tiles.set(key, {
    ...tile,
    imageObject: img
  });
}

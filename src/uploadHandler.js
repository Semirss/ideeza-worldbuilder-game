import { supabase } from './supabaseClient';
import { state } from './state';

export async function uploadImage(file, x, y) {
  if (!state.user) throw new Error("Not logged in");
  
  const maxSize = 2 * 1024 * 1024; // 2MB
  if (file.size > maxSize) {
    throw new Error("File too large (Max 2MB)");
  }

  if (!file.type.startsWith('image/')) {
    throw new Error("Invalid file type");
  }

  // 1. Generate path: username/timestamp_x_y.ext
  const ext = file.name.split('.').pop();
  const path = `${state.user.username}/${Date.now()}_${x}_${y}.${ext}`;

  state.uploading = true;

  try {
    // 2. Upload to Storage
    const { error: uploadError } = await supabase.storage
      .from('world-images')
      .upload(path, file);

    if (uploadError) throw uploadError;

    // 3. Insert into Database
    const { error: dbError } = await supabase
      .from('world_tiles')
      .insert([{
        x,
        y,
        image_path: path,
        owner_username: state.user.username
      }]);

    if (dbError) {
      // Cleanup storage if DB fails (optional, but good practice)
      await supabase.storage.from('world-images').remove([path]);
      throw dbError;
    }

    return true;

  } catch (err) {
    console.error(err);
    throw err;
  } finally {
    state.uploading = false;
  }
}

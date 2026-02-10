import { supabase } from './supabaseClient';
import { state } from './state';

export async function loginOrSignup(username, password) {
  if (!username || !password) throw new Error("Username and password required");

  // 1. Check if user exists
  const { data: existingUsers, error: fetchError } = await supabase
    .from('users')
    .select('*')
    .eq('username', username)
    .single();

  if (fetchError && fetchError.code !== 'PGRST116') { // PGRST116 is "not found"
    throw fetchError;
  }

  if (existingUsers) {
    // 2. Login: Simple password check
    if (existingUsers.password === password) {
      state.user = existingUsers;
      localStorage.setItem('ideeza_user', JSON.stringify(existingUsers));
      return existingUsers;
    } else {
      throw new Error("Incorrect password for this username.");
    }
  } else {
    // 3. Signup: Create new user
    const { data: newUser, error: createError } = await supabase
      .from('users')
      .insert([{ username, password }])
      .select()
      .single();

    if (createError) throw createError;

    state.user = newUser;
    localStorage.setItem('ideeza_user', JSON.stringify(newUser));
    return newUser;
  }
}

export function checkSession() {
  const stored = localStorage.getItem('ideeza_user');
  if (stored) {
    state.user = JSON.parse(stored);
    return state.user;
  }
  return null;
}

export function logout() {
  state.user = null;
  localStorage.removeItem('ideeza_user');
  window.location.reload();
}

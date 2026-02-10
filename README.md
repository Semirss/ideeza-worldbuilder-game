# Ideeza WorldBuilder Game

A collaborative, infinite, zoomable grid world where users can place images. Built with **Vite (Vanilla JS)**, **Tailwind CSS**, and **Supabase** (Database, Storage, Realtime).

## 🚀 Features

*   **Infinite Canvas**: Zoomable and pannable grid system (HTML5 Canvas).
*   **Collaborative**: Realtime updates via Supabase (see other users build in real-time).
*   **Lightweight Auth**: No emails required. Just pick a username and a "password" (simple identification).
*   **Scalable**: Virtualized rendering (only draws what's visible).

## 🛠️ Setup Instructions

### 1. Supabase Setup (Crucial)

Since this project relies on a backend, you must set up a Supabase project.

1.  Go to [Supabase](https://supabase.com) and create a new project.
2.  Go to the **SQL Editor** in your Supabase dashboard.
3.  Open the file `SUPABASE_SETUP.sql` from this repository, copy its content, and paste it into the SQL Editor. Run it.
    *   This creates the `users` and `world_tiles` tables.
    *   It sets up Row Level Security (RLS) for public access (as per requirements).
4.  **Storage Bucket**:
    *   Go to **Storage** in Supabase.
    *   Create a new bucket named `world-images`.
    *   **IMPORTANT**: Make sure it is a **Public Bucket**.
5.  **Get Credentials**:
    *   Go to **Project Settings** -> **API**.
    *   Copy the `Project URL` and `anon` public key.

### 2. Local Development

1.  Clone/Download this folder.
2.  Copy `.env.example` to `.env`:
    ```bash
    cp .env.example .env
    ```
3.  Edit `.env` and paste your Supabase URL and Key.
4.  Install dependencies and start:
    ```bash
    npm install
    npm run dev
    ```
5.  Open `http://localhost:5173`.

### 3. Deploying to Vercel

1.  Push this code to a GitHub repository.
2.  Log in to [Vercel](https://vercel.com) and click **"Add New Project"**.
3.  Import your GitHub repository.
4.  **Build Settings**: Vercel should detect Vite automatically.
    *   Framework Preset: `Vite`
    *   Build Command: `npm run build`
    *   Output Directory: `dist`
5.  **Environment Variables** (Important!):
    *   Add `VITE_SUPABASE_URL` with your value.
    *   Add `VITE_SUPABASE_ANON_KEY` with your value.
6.  Click **Deploy**.

## 🏗️ Architecture Notes

*   **Rendering**: Uses HTML5 Canvas for performance (60fps panning/zooming).
*   **State**: Local state stores a `Map` of tiles for O(1) lookup.
*   **Scalability**:
    *   **Rendering**: Only visible tiles are drawn (View Culling).
    *   **Networking**: Currently fetches all tiles on load (efficient for <5,000 tiles). For >100,000 tiles, modify `tileManager.js` to fetch based on viewport coordinates (`min_x`, `max_x`, etc.).

# Frontend Setup

This document outlines the steps to clone the repository, create a local branch, and set up the frontend for development.

## Cloning the Repository and Working with Branches

1. Clone the repository:
   ```bash
   git clone <repository-url>
   ```

2. Create and switch to a new local branch based on an existing remote branch:
   ```bash
   git checkout -b <local-branch-name> origin/<remote-branch-name>
   ```

3. After making changes, push them to the corresponding branch:
   ```bash
   git push origin <remote-branch-name>
   ```

## Setting Up the Frontend

1. Install dependencies:
   ```bash
   npm install
   ```
2. Create a .env file:
   ```bash
   touch .env
   ```
3. Add your environment variables to the .env file:
   ```bash
   VITE_SUPABASE_URL=<your-supabase-url>
   VITE_SUPABASE_ANON_KEY=<your-supabase-anon-key>
   VITE_SUPABASE_IMAGE_BUCKET=<your-supabase-image-bucket>
   VITE_BASE_URL_BACKEND_SERVER=<your-backend-server-url>
 
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

3. Access the frontend at http://localhost:5173

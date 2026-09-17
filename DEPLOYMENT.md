# Deployment Guide: AI Resume Builder (MERN)

This guide walks you through deploying your Resume Builder full-stack application.

---

## 1. Backend Deployment (Render.com - Recommended Free Tier)

1. **Push your code to GitHub**:
   - Make sure `.env` is NOT pushed to GitHub (it is already included in `.gitignore`).
   
2. **Create a new Web Service on Render**:
   - Go to [render.com](https://render.com) and log in.
   - Click **New +** -> **Web Service**.
   - Connect your GitHub repository: `Resume_AI_builder`.
   - Set the following settings:
     - **Name**: `resume-builder-api` (or any name you prefer)
     - **Root Directory**: `server`
     - **Environment**: `Node`
     - **Build Command**: `npm install`
     - **Start Command**: `npm start`
     - **Instance Type**: Free

3. **Add Environment Variables in Render**:
   Under the **Environment** tab, add the following variables:
   - `PORT`: `3000`
   - `JWT_SECRET`: `your_jwt_secret_here`
   - `MONGODB_URI`: `your_mongodb_atlas_connection_string`
   - `IMAGEKIT_PRIVATE_KEY`: `your_imagekit_private_key`
   - `OPENAI_API_KEY`: `your_gemini_api_key`
   - `OPENAI_BASE_URL`: `https://generativelanguage.googleapis.com/v1beta/openai/`
   - `OPENAI_MODEL`: `gemini-3.6-flash`
   - `CLIENT_URL`: `https://your-frontend.vercel.app` (Add after deploying frontend)

4. **Deploy**:
   - Click **Deploy Web Service**.
   - Render will provide a backend URL (e.g., `https://resume-builder-api-xxxx.onrender.com`).
   - Test by opening `https://resume-builder-api-xxxx.onrender.com` in your browser. It should respond: `Server is live...`.

---

## 2. Frontend Deployment (Vercel)

1. **Connect to Vercel**:
   - Go to [vercel.com](https://vercel.com) and log in.
   - Click **Add New...** -> **Project**.
   - Import your GitHub repository: `Resume_AI_builder`.

2. **Configure Project Settings**:
   - **Framework Preset**: `Vite`
   - **Root Directory**: Click edit and select `client`.
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Install Command**: `npm install`

3. **Environment Variables**:
   - Add variable:
     - `VITE_BASE_URL`: `https://resume-builder-api-xxxx.onrender.com` (Your Render backend URL from step 1, **no trailing slash**).

4. **Deploy**:
   - Click **Deploy**.
   - Your frontend will be live at `https://ai-resume-builder-xxxx.vercel.app`.

5. **Final Step - Link Frontend URL in Backend**:
   - Go back to Render -> **Environment Variables**.
   - Set `CLIENT_URL` to your Vercel URL (e.g., `https://ai-resume-builder-xxxx.vercel.app`).
   - Save changes (Render will automatically redeploy).

---

## 3. Local Development

To run locally:
1. **Start Backend**:
   ```bash
   cd server
   npm run server
   ```
2. **Start Frontend**:
   ```bash
   cd client
   npm run dev
   ```

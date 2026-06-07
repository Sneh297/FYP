# RoadGuard - AI Pothole Detection System

RoadGuard is a full-stack application for detecting and managing potholes using YOLOv8 AI.

## Project Structure
- **ai_service/**: FastAPI service running YOLO inference.
- **backend/**: Node.js/Express backend for data management.
- **frontend/**: React + Tailwind CSS client.

## prerequisites
- Node.js (v18+)
- Python (v3.9+)
- MongoDB (Running locally or Atlas URI)
- **Important**: You must place your trained `best.pt` model file in `ai_service/best.pt`.

## Setup Instructions

### 1. AI Service (Python)
```bash
cd ai_service
pip install -r requirements.txt
# Place your best.pt file in this directory
python main.py
```
Runs on `http://localhost:8000`.

### 2. Backend (Node.js)
```bash
cd backend
npm install
# Ensure MongoDB is running
npm start
```
Runs on `http://localhost:5000`.

### 3. Frontend (React)
```bash
cd frontend
npm install
npm run dev
```
Runs on `http://localhost:5173`.

## Usage
1. Open the Frontend URL.
2. Upload a pothole image (Lat/Lng is auto-detected or defaults).
3. Monitor the backend logs and AI service logs.
4. Go to **Admin Dashboard** to view results sorted by severity (bounding box area).

## Tech Stack
- **Frontend**: React, Tailwind, Vite, Axios
- **Backend**: Express, Mongoose, Multer
- **AI**: FastAPI, Ultralytics YOLOv8

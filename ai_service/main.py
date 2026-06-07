from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from ultralytics import YOLO
from PIL import Image
import io
import base64
import numpy as np
import uvicorn

app = FastAPI(title="RoadGuard AI Service")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load Model
try:
    model = YOLO("best.pt")
    print("YOLO model loaded successfully.")
except Exception as e:
    print(f"Error loading YOLO model: {e}")
    model = None

@app.get("/")
def health_check():
    return {"status": "running", "model_loaded": model is not None}

@app.post("/detect-pothole")
async def detect_pothole(file: UploadFile = File(...)):
    if not model:
        raise HTTPException(status_code=503, detail="Model not loaded")

    try:
        # Read image
        image_data = await file.read()
        image = Image.open(io.BytesIO(image_data))

        # Inference
        results = model(image)
        
        detections = []
        detected = False

        for result in results:
            # Generate annotated image using plot()
            # plot() returns a numpy array (BGR)
            im_array = result.plot()
            im = Image.fromarray(im_array[..., ::-1]) # RGB from BGR
            
            # Convert to base64
            buffered = io.BytesIO()
            im.save(buffered, format="JPEG")
            img_str = base64.b64encode(buffered.getvalue()).decode("utf-8")

            for box in result.boxes:
                detected = True
                x1, y1, x2, y2 = box.xyxy[0].tolist()
                w = x2 - x1
                h = y2 - y1
                area = w * h
                conf = float(box.conf[0])
                
                detections.append({
                    "bbox": {
                        "x": x1,
                        "y": y1,
                        "width": w,
                        "height": h
                    },
                    "area_px": area,
                    "confidence": conf
                })

        return {
            "detected": detected,
            "detections": detections,
            "annotated_image": img_str if detected else None
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)

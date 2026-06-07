const express = require('express');
const router = express.Router();
const multer = require('multer');
const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');
const Pothole = require('../models/Pothole');

// API URL (FastAPI)
const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';

// Multer setup
const upload = multer({ dest: 'uploads/' });

// POST /api/pothole/report
router.post('/report', upload.single('image'), async (req, res) => {
    try {
        const { lat, lng } = req.body;
        const file = req.file;

        if (!file) {
            return res.status(400).json({ error: 'Image is required' });
        }

        // 1. Send to AI Service
        const formData = new FormData();
        formData.append('file', fs.createReadStream(file.path));

        let aiResponse;
        try {
            aiResponse = await axios.post(`${AI_SERVICE_URL}/detect-pothole`, formData, {
                headers: {
                    ...formData.getHeaders()
                }
            });
        } catch (error) {
            console.error("AI Service Error:", error.message);
            // Fallback if AI service is down or fails? 
            // For now, we propagate error or save as undetected.
            // Let's return error to keep it simple as per requirements.
            return res.status(503).json({ error: 'AI Service unavailable' });
        }

        const { detected, detections, annotated_image } = aiResponse.data;

        // 1. Filter: If no detection, delete file and return
        if (!detected) {
            fs.unlink(file.path, (err) => {
                if (err) console.error("Error deleting file:", err);
            });
            return res.status(200).json({ detected: false, message: "No pothole detected" });
        }

        // 2. Save Annotated Image (overwrite original)
        if (annotated_image) {
            const buffer = Buffer.from(annotated_image, 'base64');
            fs.writeFileSync(file.path, buffer);
        }

        // 3. Process Best Detection (Largest Area)
        let bestDetection = {
            bbox: { x: 0, y: 0, width: 0, height: 0 },
            area_px: 0,
            confidence: 0
        };

        if (detections.length > 0) {
            bestDetection = detections.reduce((prev, current) => {
                return (prev.area_px > current.area_px) ? prev : current;
            });
        }

        // 4. Save to MongoDB
        const newPothole = new Pothole({
            imageUrl: file.path,
            location: { lat, lng },
            bbox: bestDetection.bbox,
            areaPx: bestDetection.area_px,
            confidence: bestDetection.confidence,
            detected: detected
        });

        await newPothole.save();

        res.status(201).json(newPothole);

    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Server Error' });
    }
});

// GET /api/pothole/all
router.get('/all', async (req, res) => {
    try {
        // Sort by areaPx DESC (Priority)
        const potholes = await Pothole.find().sort({ areaPx: -1 });
        res.json(potholes);
    } catch (error) {
        res.status(500).json({ error: 'Server Error' });
    }
});


// POST /api/pothole/check-proximity
router.post('/check-proximity', async (req, res) => {
    try {
        const { lat, lng } = req.body;

        if (!lat || !lng) {
            return res.status(400).json({ error: 'Latitude and Longitude are required' });
        }

        // 100 meters in degrees (approx)
        // 1 degree lat ~= 111km -> 100m = 0.0009 degrees
        const RADIUS_DEGREES = 0.0009;

        // Find potholes within the bounding box of +/- 0.0009 degrees
        // ideally we use geospatial queries ($near), but simple box check works for small scale
        const potholes = await Pothole.find({
            "location.lat": { $gte: lat - RADIUS_DEGREES, $lte: lat + RADIUS_DEGREES },
            "location.lng": { $gte: lng - RADIUS_DEGREES, $lte: lng + RADIUS_DEGREES }
        });

        if (potholes.length > 0) {
            return res.json({ alert: true, count: potholes.length, potholes });
        } else {
            return res.json({ alert: false });
        }

    } catch (error) {
        console.error("Proximity Check Error:", error);
        res.status(500).json({ error: 'Server Error' });
    }
});

module.exports = router;

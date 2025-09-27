// server.js (Corrected)
const express = require('express');
const cors = require('cors');
require('dotenv').config(); 
const multer = require('multer');
const { createWorker } = require('tesseract.js');
const { processMedicalReport } = require('./reportProcessor');
const { GoogleGenerativeAI } = require("@google/generative-ai");
const app = express();
const port = 5001;


// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Setup multer for file uploads
const upload = multer({ storage: multer.memoryStorage() });

// Helper function for OCR using the new Tesseract.js API
async function ocrFromImage(imageBuffer) {
    // 1. Create the worker and specify the language
    const worker = await createWorker('eng');
    
    // 2. Recognize the text from the image buffer
    const { data: { text } } = await worker.recognize(imageBuffer);
    
    // 3. Terminate the worker to free up resources
    await worker.terminate();
    
    return text;
}

// API Route
app.post('/api/process-report', upload.single('reportImage'), async (req, res) => {
    try {
        const rawText = req.file 
            ? await ocrFromImage(req.file.buffer) // Process image if uploaded
            : req.body.text; // Use text if provided

        if (!rawText || rawText.trim() === '') {
            return res.status(400).json({ error: 'No text provided or image is empty.' });
        }
        
        const result = processMedicalReport(rawText);
        
        res.json(result);

    } catch (error) {
        console.error("Error processing report:", error);
        res.status(500).json({ error: 'Failed to process the report.' });
    }
});

app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
});
# AI Medical Report Simplifier (Backend)

This project is a backend service for the AI-Powered Medical Report Simplifier application. It accepts medical lab report data (as text or image), extracts key test results, normalizes them, and provides patient-friendly summaries and health suggestions.

---

## Architecture

The backend is built with Node.js and Express.js. The architecture is as follows:

1.  **API Endpoint**: A single endpoint `/api/process-report` accepts POST requests with either text or an image file.
2.  **OCR (for Images)**: If an image is provided, the `Tesseract.js` library is used to perform Optical Character Recognition (OCR) and extract the raw text.
3.  **Report Processor**: The core logic resides in `reportProcessor.js`. It uses a rule-based system with a "Knowledge Base" (`MEDICAL_TESTS_KB`) to parse the text.
4.  **Normalization**: It identifies known medical tests, extracts their values, and compares them against predefined reference ranges to determine if they are `low`, `high`, or `normal`.
5.  **Suggestion Engine**: Based on the status of the results, it pulls pre-approved, safe health suggestions from the Knowledge Base.
6.  **JSON Response**: The final structured data, including the normalized tests and suggestions, is sent back as a JSON response.

---

## Setup and Installation

To run this project locally, follow these steps:

1.  **Clone the repository:**
    ```bash
    git clone [https://github.com/YOUR_USERNAME/medical-report-backend.git](https://github.com/YOUR_USERNAME/medical-report-backend.git)
    cd medical-report-backend
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```
    
3.  **Start the server:**
    ```bash
    node server.js
    ```
    The server will be running on `http://localhost:5001`.

---

## API Usage Examples

The service has one primary endpoint: `POST /api/process-report`

### 1. Submitting Raw Text

Use a tool like `curl` or Postman to send a POST request with a JSON body.

**`curl` command:**
```bash
curl -X POST -H "Content-Type: application/json" \
-d '{"text": "Lab Results:\nHemoglobin: 9.1 g/dL\nWBC: 14200 /uL"}' \
http://localhost:5001/api/process-report
```

### 2. Submitting an Image

Send a `multipart/form-data` request with the image attached to the `reportImage` field.

**`curl` command:**
```bash
curl -X POST -F "reportImage=@/path/to/your/report.jpg" \
http://localhost:5001/api/process-report
```

**Postman Setup:**
-   **Method:** `POST`
-   **URL:** `http://localhost:5001/api/process-report`
-   **Body Tab:** Select `form-data`
-   **KEY:** `reportImage` (Make sure to change the type from "Text" to "File" in the dropdown next to the key).
-   **VALUE:** Select the image file you want to upload.

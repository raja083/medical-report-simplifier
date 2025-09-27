// src/App.js
import React, { useState } from "react";
import axios from "axios";
import "./App.css";

// An icon component for the upload area
const UploadIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="50"
    height="43"
    viewBox="0 0 50 43"
  >
    <path
      d="M48.4 26.5c-2.2 0-4-1.8-4-4 0-3.3-2.7-6-6-6-1.1 0-2.2.3-3.1.9-3.4-3.9-7.9-6.4-12.9-6.4-5.9 0-11.1 3.2-13.8 8.1-1.1-.5-2.2-.8-3.4-.8-3.9 0-7.1 3.2-7.1 7.1 0 .8.1 1.5.4 2.2-1.4.6-2.4 2-2.4 3.6 0 2.2 1.8 4 4 4h40.5c2.2 0 4-1.8 4-4 0-1.6-.9-3-2.2-3.6zM25 31.5L18.8 25H23v-9h4v9h4.2L25 31.5z"
      fill="#60a5fa"
    />
  </svg>
);

// A simple spinner component
const Spinner = () => <div className="spinner"></div>;

function App() {
  const [textInput, setTextInput] = useState("");
  const [fileInput, setFileInput] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleFileChange = (event) => {
    setFileInput(event.target.files[0]);
    setTextInput("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setResult(null);
    setError("");

    const formData = new FormData();
    if (fileInput) {
      formData.append("reportImage", fileInput);
    } else {
      formData.append("text", textInput);
    }

    try {
      const response = await axios.post(
        "http://localhost:5001/api/process-report",
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
        }
      );
      setResult(response.data);
    } catch (err) {
      setError("An error occurred. Please check the input or try again.");
    } finally {
      setLoading(false);
    }
  };

  // Helper to render the result cards
  const renderResultTest = (test) => (
    <div key={test.name} className="result-item">
      <div className="item-details">
        <span className="item-name">{test.name}</span>
        <span className="item-ref-range">
          Ref: {test.ref_range.low} - {test.ref_range.high} {test.unit}
        </span>
      </div>
      <div className="item-value">
        <span>{test.value}</span>
        <span className={`status-badge status-${test.status}`}>
          {test.status}
        </span>
      </div>
    </div>
  );

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>AI Medical Report Simplifier 🩺</h1>
        <p>Get easy-to-understand explanations of your lab results.</p>
      </header>

      <main className="main-content">
        <div className="card input-card">
          <form onSubmit={handleSubmit}>
            <label htmlFor="file-upload" className="file-upload-area">
              <UploadIcon />
              <p>
                <strong>Click to upload</strong> or drag and drop
              </p>
              <span className="file-name">
                {fileInput ? fileInput.name : "No file selected"}
              </span>
            </label>
            <input
              id="file-upload"
              type="file"
              onChange={handleFileChange}
              accept="image/*"
            />

            <div className="separator">
              <span>OR</span>
            </div>

            <textarea
              rows="6"
              placeholder="Paste your report text here..."
              value={textInput}
              onChange={(e) => {
                setTextInput(e.target.value);
                setFileInput(null);
              }}
            />

            <button
              type="submit"
              className="submit-btn"
              disabled={loading || (!textInput && !fileInput)}
            >
              {loading ? <Spinner /> : "Simplify Report"}
            </button>
          </form>
        </div>

        {error && <div className="card error-card">{error}</div>}

        {result && result.status === "ok" && (
          <div className="card result-card">
            <h2>Your Simplified Report</h2>
            <div className="summary-section">
              <h3>Summary</h3>
              <p>{result.summary}</p>
            </div>
            <div className="explanation-section">
              <h4>Health Suggestions</h4>
              <ul>
                {result.suggestions.map((tip, index) => (
                  <li key={index}>{tip}</li>
                ))}
              </ul>
            </div>
            <div className="details-section">
              <h4>Detailed Results</h4>
              {result.tests.map(renderResultTest)}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;

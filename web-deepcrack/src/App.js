import React, { useState, useRef } from 'react';
import './App.css';

function App() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [srcUrl, setSrcUrl] = useState(null);
  const [predUrl, setPredUrl] = useState(null);
  const [side1Url, setSide1Url] = useState(null);
  const [side2Url, setSide2Url] = useState(null);
  const [side3Url, setSide3Url] = useState(null);
  const [side4Url, setSide4Url] = useState(null);
  const [side5Url, setSide5Url] = useState(null);
  const [fusedUrl, setFusedUrl] = useState(null);
  const [width, setWidth] = useState(1);
  const [height, setHeight] = useState(1);
  const [unit, setUnit] = useState('m');
  const [isLoading, setIsLoading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [hasResults, setHasResults] = useState(false);
  const fileInputRef = useRef(null);

  const handleFile = (file) => {
    if (!file) return;
    setSelectedFile(file);
    setSrcUrl(URL.createObjectURL(file));
    setHasResults(false);
    setPredUrl(null); setFusedUrl(null);
    setSide1Url(null); setSide2Url(null);
    setSide3Url(null); setSide4Url(null); setSide5Url(null);
  };

  const changeHandler = (e) => handleFile(e.target.files[0]);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) handleFile(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedFile) return;
    setIsLoading(true);
    setHasResults(false);

    const formData = new FormData();
    formData.append('file', selectedFile, selectedFile.name);

    fetch(`/predict/${width}-${height}/${unit}`, { method: 'POST', body: formData })
      .then(r => r.json())
      .then(data => {
        setPredUrl('data:image/png;base64,' + data[0]);
        setFusedUrl('data:image/png;base64,' + data[1]);
        setSide1Url('data:image/png;base64,' + data[2]);
        setSide2Url('data:image/png;base64,' + data[3]);
        setSide3Url('data:image/png;base64,' + data[4]);
        setSide4Url('data:image/png;base64,' + data[5]);
        setSide5Url('data:image/png;base64,' + data[6]);
        setHasResults(true);
        setIsLoading(false);
      })
      .catch(() => setIsLoading(false));
  };

  return (
    <div className="app-wrapper">
      {/* Header */}
      <header className="app-header">
        <div className="header-brand">
          <div className="header-icon">🔬</div>
          <div>
            <div className="header-title">DeepCrack</div>
            <div className="header-subtitle">Concrete Surface Analysis</div>
          </div>
        </div>
        <span className="header-badge">AI Powered</span>
      </header>

      {/* Body */}
      <div className="app-main">
        {/* Sidebar */}
        <aside className="sidebar">
          <div>
            <div className="section-label">Upload Image</div>

            {!srcUrl ? (
              <div
                className={`upload-zone${dragOver ? ' drag-over' : ''}`}
                onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                onDragLeave={() => setDragOver(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current.click()}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".jpeg,.png,.jpg"
                  onChange={changeHandler}
                  style={{ display: 'none' }}
                />
                <span className="upload-icon">🖼️</span>
                <div className="upload-title">Drop image here</div>
                <div className="upload-hint">or click to browse · PNG, JPG, JPEG</div>
              </div>
            ) : (
              <div className="upload-preview">
                <img src={srcUrl} alt="Selected" />
                <div className="upload-preview-overlay">
                  <div className="upload-preview-name">{selectedFile?.name}</div>
                </div>
                <button
                  className="change-btn"
                  onClick={() => { fileInputRef.current.click(); }}
                >
                  Change
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".jpeg,.png,.jpg"
                  onChange={changeHandler}
                  style={{ display: 'none' }}
                />
              </div>
            )}
          </div>

          <div>
            <div className="section-label">Measurements</div>
            <div className="form-card">
              <div className="form-row">
                <div className="form-group">
                  <label>Width</label>
                  <input
                    type="number"
                    defaultValue={width}
                    onChange={e => setWidth(e.target.value)}
                    placeholder="1"
                  />
                </div>
                <div className="form-group">
                  <label>Height</label>
                  <input
                    type="number"
                    defaultValue={height}
                    onChange={e => setHeight(e.target.value)}
                    placeholder="1"
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Unit</label>
                <input
                  type="text"
                  defaultValue={unit}
                  onChange={e => setUnit(e.target.value)}
                  placeholder="m"
                />
              </div>
            </div>
          </div>

          <button
            className="predict-btn"
            onClick={handleSubmit}
            disabled={!selectedFile || isLoading}
          >
            {isLoading ? (
              <><div className="spinner" /> Analyzing</>
            ) : (
              <><span>⚡</span> Run Detection</>
            )}
          </button>

          <div className="info-panel">
            <strong>DeepCrack</strong> uses a deep learning model based on HED architecture to detect and segment cracks in concrete surfaces. Enter the real-world dimensions for accurate measurements.
          </div>
        </aside>

        {/* Main Panel */}
        <main className="main-panel">
          {isLoading && (
            <div className="loading-overlay">
              <div className="loading-ring" />
              <div className="loading-text">Running inference<span className="loading-dots" /></div>
              <div className="loading-sub">This may take 10–30 seconds on CPU</div>
            </div>
          )}

          {!isLoading && !hasResults && (
            <div className="empty-state">
              <div className="empty-state-icon">🏗️</div>
              <h3>No analysis yet</h3>
              <p>Upload a concrete surface image and click Run Detection to see crack segmentation results.</p>
            </div>
          )}

          {!isLoading && hasResults && (
            <>
              {/* Primary Results */}
              <div className="animate-in">
                <div className="section-header">
                  <h2>Primary Results</h2>
                  <span className="section-pill">✓ Complete</span>
                </div>
                <div className="primary-grid">
                  <div className="result-card">
                    <div className="result-card-header">
                      <span className="result-dot cyan" />
                      <span className="result-card-title">Original Image</span>
                    </div>
                    <img src={srcUrl} alt="Original" />
                  </div>
                  <div className="result-card">
                    <div className="result-card-header">
                      <span className="result-dot orange" />
                      <span className="result-card-title">Crack Detection</span>
                    </div>
                    <img src={predUrl} alt="Prediction" />
                  </div>
                </div>
              </div>

              <hr className="divider" />

              {/* Fused Output */}
              <div className="animate-in">
                <div className="section-header">
                  <h2>Fused Prediction</h2>
                </div>
                <div className="fused-card">
                  <div className="result-card-header">
                    <span className="result-dot orange" />
                    <span className="result-card-title">Final Fused Output</span>
                  </div>
                  <img src={fusedUrl} alt="Fused" />
                </div>
              </div>

              <hr className="divider" />

              {/* Intermediate Layers */}
              <div className="animate-in">
                <div className="section-header">
                  <h2>Intermediate Feature Maps</h2>
                </div>
                <div className="intermediate-grid">
                  {[side1Url, side2Url, side3Url, side4Url, side5Url].map((url, i) => (
                    <div className="mini-card" key={i}>
                      <img src={url} alt={`Side ${i + 1}`} />
                      <div className="mini-card-label">Layer {i + 1}</div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;

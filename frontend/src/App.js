import { useState, useRef } from "react";
import axios from "axios";
import "./App.css";

const BACKEND_URL = "http://localhost:5000";
const GATEWAYS = [
  { name: "ipfs.io", url: (cid) => `https://ipfs.io/ipfs/${cid}` },
  { name: "cloudflare", url: (cid) => `https://cloudflare-ipfs.com/ipfs/${cid}` },
  { name: "dweb.link", url: (cid) => `https://dweb.link/ipfs/${cid}` },
];

export default function App() {
  const [file, setFile] = useState(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploads, setUploads] = useState([]);
  const [error, setError] = useState("");
  const inputRef = useRef();

  const handleFile = (f) => {
    setFile(f);
    setError("");
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  };

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    setError("");
    const formData = new FormData();
    formData.append("file", file);
    try {
      const res = await axios.post(`${BACKEND_URL}/upload`, formData);
      setUploads((prev) => [
        { cid: res.data.cid, name: file.name, size: file.size, date: new Date() },
        ...prev,
      ]);
      setFile(null);
    } catch (err) {
      setError(err.response?.data?.error || "Upload failed. Is the backend running?");
    } finally {
      setUploading(false);
    }
  };

  const formatSize = (bytes) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
  };

  return (
    <div className="app">
      <header className="header">
        <div className="logo">
          <span className="logo-icon">⬡</span>
          <span className="logo-text">Decen</span>
        </div>
        <p className="tagline">Decentralized file storage on IPFS</p>
      </header>

      <main className="main">
        {/* Upload Zone */}
        <section className="upload-section">
          <div
            className={`drop-zone ${dragging ? "dragging" : ""} ${file ? "has-file" : ""}`}
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            onClick={() => !file && inputRef.current.click()}
          >
            <input
              ref={inputRef}
              type="file"
              style={{ display: "none" }}
              onChange={(e) => e.target.files[0] && handleFile(e.target.files[0])}
            />
            {file ? (
              <div className="file-preview">
                <span className="file-icon">📄</span>
                <div className="file-info">
                  <p className="file-name">{file.name}</p>
                  <p className="file-size">{formatSize(file.size)}</p>
                </div>
                <button
                  className="remove-btn"
                  onClick={(e) => { e.stopPropagation(); setFile(null); }}
                >
                  ✕
                </button>
              </div>
            ) : (
              <div className="drop-content">
                <span className="drop-icon">⬆</span>
                <p className="drop-text">Drop a file here or <span className="link">browse</span></p>
                <p className="drop-hint">Any file type · No size limit</p>
              </div>
            )}
          </div>

          {error && <p className="error-msg">⚠ {error}</p>}

          <button
            className={`upload-btn ${uploading ? "loading" : ""}`}
            onClick={handleUpload}
            disabled={!file || uploading}
          >
            {uploading ? (
              <><span className="spinner" /> Uploading to IPFS...</>
            ) : (
              "Upload to IPFS"
            )}
          </button>
        </section>

        {/* Uploaded Files */}
        {uploads.length > 0 && (
          <section className="history-section">
            <h2 className="section-title">Uploaded files</h2>
            <div className="uploads-list">
              {uploads.map((u, i) => (
                <div className="upload-card" key={i}>
                  <div className="upload-card-top">
                    <div className="upload-name-row">
                      <span className="upload-file-icon">📄</span>
                      <div>
                        <p className="upload-filename">{u.name}</p>
                        <p className="upload-meta">{formatSize(u.size)} · {u.date.toLocaleTimeString()}</p>
                      </div>
                    </div>
                    <span className="badge-success">Pinned</span>
                  </div>

                  <div className="cid-row">
                    <span className="cid-label">CID</span>
                    <code className="cid-value">{u.cid}</code>
                    <button
                      className="icon-btn"
                      title="Copy CID"
                      onClick={() => copyToClipboard(u.cid)}
                    >
                      ⎘
                    </button>
                  </div>

                  <div className="gateway-links">
                    <span className="gateway-label">Open via gateway:</span>
                    {GATEWAYS.map((g) => (
                      <a
                        key={g.name}
                        href={g.url(u.cid)}
                        target="_blank"
                        rel="noreferrer"
                        className="gateway-link"
                      >
                        {g.name}
                      </a>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {uploads.length === 0 && (
          <div className="empty-state">
            <p>Your uploaded files will appear here with their IPFS CIDs and gateway links.</p>
          </div>
        )}
      </main>
    </div>
  );
}

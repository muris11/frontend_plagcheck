import { FileText, Upload, X } from 'lucide-react';
import { useRef, useState } from 'react';

function FileUpload({ onFileSelect, selectedFile, onClear }) {
  const [dragOver, setDragOver] = useState(false);
  const fileInputRef = useRef(null);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) validateAndSelect(file);
  };

  const validateAndSelect = (file) => {
    const allowedTypes = ['.pdf', '.docx', '.txt'];
    const ext = '.' + file.name.split('.').pop().toLowerCase();
    
    if (allowedTypes.includes(ext)) {
      onFileSelect(file);
    } else {
      alert('Hanya file PDF, DOCX, dan TXT yang diperbolehkan');
    }
  };

  if (selectedFile) {
    return (
      <div className="file-selected-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div className="icon-circle">
            <FileText size={24} />
          </div>
          <div>
            <div className="font-bold">{selectedFile.name}</div>
            <div className="text-sm text-muted">{(selectedFile.size / 1024).toFixed(1)} KB</div>
          </div>
        </div>
        <button onClick={onClear} className="btn-icon">
          <X size={20} />
        </button>
        
        <style>{`
          .file-selected-card {
            background: white;
            border: 2px solid var(--border-color);
            border-radius: var(--radius-lg);
            padding: 1rem;
            display: flex;
            align-items: center;
            justify-content: space-between;
          }
          .icon-circle {
            width: 48px;
            height: 48px;
            border-radius: 50%;
            background: var(--bg-secondary);
            color: var(--color-primary);
            display: flex;
            align-items: center;
            justify-content: center;
          }
          .btn-icon {
            background: none;
            border: none;
            color: var(--text-muted);
            cursor: pointer;
            padding: 4px;
          }
          .btn-icon:hover {
            color: var(--color-danger);
          }
        `}</style>
      </div>
    );
  }

  return (
    <div 
      className={`upload-zone ${dragOver ? 'dragover' : ''}`}
      onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
      onDragLeave={() => setDragOver(false)}
      onDrop={handleDrop}
      onClick={() => fileInputRef.current?.click()}
    >
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.docx,.txt"
        onChange={(e) => e.target.files[0] && validateAndSelect(e.target.files[0])}
        style={{ display: 'none' }}
      />
      
      <div className="upload-icon-wrapper">
        <Upload size={32} strokeWidth={2.5} />
      </div>
      
      <p style={{ fontWeight: 600, marginTop: '1rem', color: 'var(--text-primary)' }}>
        Seret file ke sini, atau klik untuk memilih
      </p>
      <p style={{ fontSize: '0.875rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
        Mendukung PDF, DOCX, TXT
      </p>

      <style>{`
        .upload-zone {
          background: var(--bg-secondary); /* Gray 100 */
          border: 2px dashed rgba(0,0,0,0.1);
          border-radius: var(--radius-lg);
          padding: 3rem 1.5rem;
          text-align: center;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        
        .upload-zone:hover {
          background: #E5E7EB; /* Gray 200 */
          border-color: var(--color-primary);
        }
        
        .upload-zone.dragover {
          background: #DBEAFE; /* Blue 100 */
          border-color: var(--color-primary);
          border-style: solid;
        }
        
        .upload-icon-wrapper {
          width: 64px;
          height: 64px;
          background: white;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto;
          color: var(--color-primary);
        }
      `}</style>
    </div>
  );
}

export default FileUpload;

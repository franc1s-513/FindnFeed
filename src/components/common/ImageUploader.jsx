import React, { useState, useRef, useCallback } from 'react';
import Webcam from 'react-webcam';
import { Camera, X, Upload, CheckCircle, RotateCw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function ImageUploader({ onUpload, maxImages = 3, label = "Upload Images" }) {
  const [images, setImages] = useState([]);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const webcamRef = useRef(null);

  const capture = useCallback(() => {
    const imageSrc = webcamRef.current.getScreenshot();
    if (imageSrc && images.length < maxImages) {
      setImages([...images, imageSrc]);
      setIsCameraOpen(false);
      onUpload([...images, imageSrc]);
    }
  }, [webcamRef, images, maxImages, onUpload]);

  const handleFileUpload = (e) => {
    const files = Array.from(e.target.files);
    const remainingSlots = maxImages - images.length;
    
    files.slice(0, remainingSlots).forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImages(prev => {
          const updated = [...prev, reader.result];
          onUpload(updated);
          return updated;
        });
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index) => {
    const updated = images.filter((_, i) => i !== index);
    setImages(updated);
    onUpload(updated);
  };

  return (
    <div style={{ width: '100%' }}>
      <label className="label">{label} ({images.length}/{maxImages})</label>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: '0.75rem', marginBottom: '1rem' }}>
        {images.map((img, idx) => (
          <motion.div 
            key={idx}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            style={{ position: 'relative', aspectRatio: '1/1', borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--border-light)' }}
          >
            <img src={img} alt="Preview" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            <button 
              onClick={() => removeImage(idx)}
              style={{ position: 'absolute', top: '4px', right: '4px', background: 'rgba(0,0,0,0.5)', color: '#fff', border: 'none', borderRadius: '50%', width: '20px', height: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}
            >
              <X size={12} />
            </button>
          </motion.div>
        ))}

        {images.length < maxImages && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <button 
              type="button"
              className="btn btn-secondary" 
              style={{ aspectRatio: '1/1', padding: 0, display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.65rem' }}
              onClick={() => setIsCameraOpen(true)}
            >
              <Camera size={20} /> Take Photo
            </button>
            <label className="btn btn-secondary" style={{ aspectRatio: '1/1', padding: 0, display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '0.65rem', cursor: 'pointer' }}>
              <Upload size={20} /> Upload
              <input type="file" accept="image/*" multiple onChange={handleFileUpload} style={{ display: 'none' }} />
            </label>
          </div>
        )}
      </div>

      <AnimatePresence>
        {isCameraOpen && (
          <div style={{ position: 'fixed', inset: 0, zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', background: 'rgba(0,0,0,0.8)' }}>
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="glass-panel"
              style={{ width: '100%', maxWidth: 500, overflow: 'hidden', background: '#000' }}
            >
              <div style={{ position: 'relative' }}>
                <Webcam
                  audio={false}
                  ref={webcamRef}
                  screenshotFormat="image/jpeg"
                  style={{ width: '100%', display: 'block' }}
                  videoConstraints={{ facingMode: 'environment' }}
                />
                <button 
                  onClick={() => setIsCameraOpen(false)}
                  style={{ position: 'absolute', top: '1rem', right: '1rem', background: 'rgba(0,0,0,0.5)', color: '#fff', border: 'none', borderRadius: '50%', padding: '0.5rem' }}
                >
                  <X size={20} />
                </button>
              </div>
              <div style={{ padding: '1.5rem', background: '#fff', display: 'flex', justifyContent: 'center', gap: '1rem' }}>
                <button type="button" className="btn btn-primary" onClick={capture} style={{ borderRadius: '50%', width: '56px', height: '56px', padding: 0 }}>
                  <div style={{ width: '24px', height: '24px', borderRadius: '50%', border: '4px solid #fff' }} />
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}

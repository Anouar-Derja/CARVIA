import React, { useState, useEffect } from 'react';
import { Upload, Link as LinkIcon, X } from 'lucide-react';
import { getCarImage } from '../../utils/carHelpers';

export function VehicleImagePicker({ make, model, initialImageUrl, onImageChange }) {
  const [imageUrl, setImageUrl] = useState(initialImageUrl || '');
  const [inputMode, setInputMode] = useState('file');

  // Keep internal state synchronized if initialImageUrl changes externally
  useEffect(() => {
    setImageUrl(initialImageUrl || '');
  }, [initialImageUrl]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64Result = reader.result;
        setImageUrl(base64Result);
        if (onImageChange) onImageChange(base64Result); // Send to Modal state
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUrlChange = (e) => {
    const url = e.target.value;
    setImageUrl(url);
    if (onImageChange) onImageChange(url); // Send to Modal state
  };

  const handleClear = () => {
    setImageUrl('');
    if (onImageChange) onImageChange('');
  };

  const effectiveDisplayUrl = getCarImage(make, model, imageUrl);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
      <label style={{ fontSize: '11px', fontWeight: '800', color: '#a1a1aa', textTransform: 'uppercase' }}>
        Vehicle Photo
      </label>

      {/* Mode Switcher */}
      <div style={{ display: 'flex', gap: '8px' }}>
        <button
          type="button"
          onClick={() => setInputMode('file')}
          style={{
            flex: 1,
            padding: '8px',
            borderRadius: '8px',
            border: '1px solid rgba(255,255,255,0.1)',
            background: inputMode === 'file' ? '#ff5a00' : '#18181c',
            color: '#fff',
            fontSize: '12px',
            fontWeight: '700',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px'
          }}
        >
          <Upload size={14} /> Upload PC File
        </button>

        <button
          type="button"
          onClick={() => setInputMode('url')}
          style={{
            flex: 1,
            padding: '8px',
            borderRadius: '8px',
            border: '1px solid rgba(255,255,255,0.1)',
            background: inputMode === 'url' ? '#ff5a00' : '#18181c',
            color: '#fff',
            fontSize: '12px',
            fontWeight: '700',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '6px'
          }}
        >
          <LinkIcon size={14} /> Direct Web URL
        </button>
      </div>

      {/* Input controls */}
      {inputMode === 'file' ? (
        <label
          style={{
            border: '2px dashed rgba(255,255,255,0.15)',
            borderRadius: '12px',
            padding: '16px',
            textAlign: 'center',
            background: '#18181c',
            cursor: 'pointer',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          <Upload size={22} color="#ff5a00" />
          <span style={{ fontSize: '12px', color: '#ffffff', fontWeight: '700' }}>
            Click to upload from PC
          </span>
          <span style={{ fontSize: '11px', color: '#71717a' }}>PNG, JPG, or WEBP</span>
          <input type="file" accept="image/*" onChange={handleFileChange} style={{ display: 'none' }} />
        </label>
      ) : (
        <div style={{ position: 'relative' }}>
          <input
            type="text"
            placeholder="https://..."
            value={imageUrl}
            onChange={handleUrlChange}
            style={{
              width: '100%',
              background: '#18181c',
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: '8px',
              padding: '10px 12px',
              color: '#ffffff',
              fontSize: '13px',
              outline: 'none',
              boxSizing: 'border-box'
            }}
          />
          {imageUrl && (
            <button
              type="button"
              onClick={handleClear}
              style={{
                position: 'absolute',
                right: '8px',
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'transparent',
                border: 'none',
                color: '#71717a',
                cursor: 'pointer'
              }}
            >
              <X size={16} />
            </button>
          )}
        </div>
      )}

      {/* Resolved Preview */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          background: '#121215',
          border: '1px solid rgba(255,255,255,0.08)',
          padding: '8px 12px',
          borderRadius: '12px'
        }}
      >
        <img
          src={effectiveDisplayUrl}
          alt={`${make} ${model} preview`}
          style={{
            width: '70px',
            height: '45px',
            objectFit: 'cover',
            borderRadius: '6px',
            border: '1px solid rgba(255,255,255,0.1)'
          }}
        />
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
          <span style={{ fontSize: '12px', fontWeight: '800', color: '#fff' }}>Image Resolved</span>
          <span style={{ fontSize: '11px', color: '#71717a' }}>
            {imageUrl ? 'Using custom image source' : 'Using brand preset fallback'}
          </span>
        </div>
      </div>
    </div>
  );
}
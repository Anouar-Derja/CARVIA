import React, { useState } from 'react';
import { X, Save } from 'lucide-react';
import { VehicleImagePicker } from './VehicleImagePicker';

export function VehicleEditModal({ booking, onSave, onClose }) {
  const vehicle = booking?.vehicle || booking?.Vehicle || {};

  const [formData, setFormData] = useState({
    make: vehicle.make || vehicle.Make || '',
    model: vehicle.model || vehicle.Model || '',
    imageUrl: vehicle.imageUrl || vehicle.ImageUrl || vehicle.image || ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // Construct updated booking object matching backend / parent state schemas
    const updatedVehicle = {
      ...vehicle,
      make: formData.make,
      Make: formData.make,
      model: formData.model,
      Model: formData.model,
      imageUrl: formData.imageUrl,
      ImageUrl: formData.imageUrl,
      image: formData.imageUrl
    };

    const updatedBooking = {
      ...booking,
      vehicle: updatedVehicle,
      Vehicle: updatedVehicle
    };

    onSave(updatedBooking);
  };

  return (
    <div style={modalOverlayStyle} onClick={onClose}>
      <div style={modalContentStyle} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
          <h3 style={{ margin: 0, color: '#fff', fontSize: '16px', fontWeight: '800' }}>
            Edit Vehicle Details
          </h3>
          <button onClick={onClose} style={{ background: 'transparent', border: 'none', color: '#a1a1aa', cursor: 'pointer' }}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div>
              <label style={labelStyle}>Make</label>
              <input 
                type="text" 
                value={formData.make} 
                onChange={(e) => setFormData(prev => ({ ...prev, make: e.target.value }))} 
                style={inputStyle} 
              />
            </div>
            <div>
              <label style={labelStyle}>Model</label>
              <input 
                type="text" 
                value={formData.model} 
                onChange={(e) => setFormData(prev => ({ ...prev, model: e.target.value }))} 
                style={inputStyle} 
              />
            </div>
          </div>

          <VehicleImagePicker
            make={formData.make}
            model={formData.model}
            initialImageUrl={formData.imageUrl}
            onImageChange={(newUrl) => setFormData(prev => ({ ...prev, imageUrl: newUrl }))}
          />

          <button type="submit" style={submitBtnStyle}>
            <Save size={14} /> Save Changes
          </button>
        </form>
      </div>
    </div>
  );
}

const modalOverlayStyle = { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(4px)' };
const modalContentStyle = { background: '#121215', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '16px', padding: '20px', width: '90%', maxWidth: '450px' };
const labelStyle = { fontSize: '11px', fontWeight: '800', color: '#a1a1aa', textTransform: 'uppercase', display: 'block', marginBottom: '6px' };
const inputStyle = { width: '100%', background: '#18181c', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', padding: '8px 12px', color: '#fff', fontSize: '13px', outline: 'none', boxSizing: 'border-box' };
const submitBtnStyle = { display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', background: '#ff5a00', color: '#fff', border: 'none', padding: '10px', borderRadius: '8px', fontWeight: '800', fontSize: '13px', cursor: 'pointer', marginTop: '8px' };
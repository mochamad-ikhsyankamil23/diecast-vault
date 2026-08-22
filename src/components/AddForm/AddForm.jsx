import { useState, useEffect, useRef } from 'react'
import { useDiecast } from '../../context/DiecastContext'
import { useToast } from '../Toast/Toast'
import './AddForm.css'

function AddForm({ type = 'collection', editItem = null, onClose }) {
  const { addToCollection, addToWishlist, updateDiecast, updateWishlistItem, customLocations } = useDiecast()
  const { showToast } = useToast()
  const fileInputRef = useRef(null)
  const dropAreaRef = useRef(null)
  
  const initialFormData = {
    brand: '',
    model: '',
    year: new Date().getFullYear(),
    scale: '1:64',
    color: '',
    series: '',
    number: '',
    condition: 'Mint in Box',
    storageLocation: '',
    notes: '',
    priority: 'medium',
    photos: []
  }

  const [formData, setFormData] = useState(initialFormData)
  const [errors, setErrors] = useState({})
  const [previewImages, setPreviewImages] = useState([])
  const [showCustomLocation, setShowCustomLocation] = useState(false)
  const [newLocation, setNewLocation] = useState('')
  const [isDragging, setIsDragging] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Hanya gunakan customLocations dari database
  const allLocations = customLocations

  // Load data saat edit
  useEffect(() => {
    if (editItem) {
      setFormData({
        brand: editItem.brand || '',
        model: editItem.model || '',
        year: editItem.year || new Date().getFullYear(),
        scale: editItem.scale || '1:64',
        color: editItem.color || '',
        series: editItem.series || '',
        number: editItem.number || '',
        condition: editItem.condition || 'Mint in Box',
        storageLocation: editItem.storage_location || editItem.storageLocation || '',
        notes: editItem.notes || '',
        priority: editItem.priority || 'medium',
        photos: editItem.photos || []
      })
      
      // Set preview dari existing photos
      if (editItem.photos && editItem.photos.length > 0) {
        setPreviewImages(editItem.photos.map(photo => ({
          data: photo,
          isExisting: true
        })))
      } else {
        setPreviewImages([])
      }

      // Cek apakah lokasi dari editItem ada di list, kalau tidak tampilkan custom
      const itemLocation = editItem.storage_location || editItem.storageLocation || ''
      if (itemLocation && !allLocations.includes(itemLocation)) {
        setShowCustomLocation(true)
        setNewLocation(itemLocation)
      } else {
        setShowCustomLocation(false)
        setNewLocation('')
      }
    } else {
      setFormData(initialFormData)
      setPreviewImages([])
      setShowCustomLocation(false)
      setNewLocation('')
    }
  }, [editItem])

  // Fungsi untuk memproses file (digunakan oleh upload & drag-drop)
  const processFiles = (files) => {
    const imageFiles = Array.from(files).filter(file => file.type.startsWith('image/'))
    
    if (imageFiles.length === 0) {
      showToast('Hanya file gambar yang diizinkan!', 'error')
      return
    }
    
    const totalAfterUpload = previewImages.length + imageFiles.length
    if (totalAfterUpload > 5) {
      showToast(`Maksimal 5 foto! Kamu sudah punya ${previewImages.length} foto, bisa tambah ${5 - previewImages.length} lagi.`, 'error')
      return
    }
    
    imageFiles.forEach(file => {
      if (file.size > 5 * 1024 * 1024) {
        showToast(`Foto "${file.name}" terlalu besar! Maksimal 5MB per foto.`, 'error')
        return
      }
      
      const reader = new FileReader()
      reader.onload = (event) => {
        const base64 = event.target.result
        
        setPreviewImages(prev => [...prev, { data: base64, isExisting: false }])
        
        setFormData(prev => ({
          ...prev,
          photos: [...prev.photos, base64]
        }))
      }
      reader.readAsDataURL(file)
    })
  }

  // Handle upload via input file
  const handleImageUpload = (e) => {
    const files = Array.from(e.target.files)
    processFiles(files)
    
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  // Handle drag events
  const handleDragEnter = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(true)
  }

  const handleDragLeave = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.currentTarget === e.target || !e.currentTarget.contains(e.relatedTarget)) {
      setIsDragging(false)
    }
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(true)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
    
    const files = Array.from(e.dataTransfer.files)
    processFiles(files)
  }

  // Hapus foto
  const handleRemoveImage = (index) => {
    setPreviewImages(prev => prev.filter((_, i) => i !== index))
    setFormData(prev => ({
      ...prev,
      photos: prev.photos.filter((_, i) => i !== index)
    }))
  }

  // Handle perubahan lokasi (select atau custom)
  const handleLocationChange = (e) => {
    const value = e.target.value
    if (value === '__custom__') {
      setShowCustomLocation(true)
      setFormData(prev => ({ ...prev, storageLocation: newLocation }))
    } else {
      setShowCustomLocation(false)
      setNewLocation('')
      setFormData(prev => ({ ...prev, storageLocation: value }))
    }
  }

  // Handle input lokasi custom
  const handleCustomLocationChange = (e) => {
    const value = e.target.value
    setNewLocation(value)
    setFormData(prev => ({ ...prev, storageLocation: value }))
  }

  // ✅ Validasi hanya brand & model wajib
  const validate = () => {
    const newErrors = {}
    
    if (!formData.brand.trim()) {
      newErrors.brand = 'Brand wajib diisi!'
    }
    if (!formData.model.trim()) {
      newErrors.model = 'Model wajib diisi!'
    }
    
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
    // Clear error saat user mulai ngetik
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }))
    }
  }

  // ✅ handleSubmit TANPA validasi duplikat
  // Validasi duplikat dilakukan di context (addToCollection / addToWishlist)
  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (isSubmitting) return
    
    if (!validate()) {
      showToast('Brand dan Model wajib diisi!', 'error')
      return
    }
    
    setIsSubmitting(true)
    
    // Prepare data - photos IKUT dikirim
    const submitData = {
      ...formData,
      photos: formData.photos
    }
    
    try {
      let result
      
      if (editItem) {
        // Update existing item
        if (type === 'collection') {
          result = await updateDiecast(editItem.id, submitData)
        } else {
          result = await updateWishlistItem(editItem.id, submitData)
        }
      } else {
        // Add new item - validasi duplikat di context
        if (type === 'collection') {
          result = await addToCollection(submitData)
        } else {
          result = await addToWishlist(submitData)
        }
      }
      
      if (result && result.success) {
        showToast(result.message || 'Berhasil!', 'success')
        
        // Reset form
        setFormData(initialFormData)
        setPreviewImages([])
        setShowCustomLocation(false)
        setNewLocation('')
        
        if (onClose) onClose()
      } else if (result && !result.success) {
        showToast(result.message, 'error')
      }
    } catch (err) {
      console.error('Error submitting form:', err)
      showToast('Error: ' + err.message, 'error')
    } finally {
      setIsSubmitting(false)
    }
  }

  const isEdit = !!editItem

  return (
    <div className="add-form-overlay" onClick={(e) => e.target === e.currentTarget && onClose?.()}>
      <form onSubmit={handleSubmit} className="add-form">
        <div className="form-header">
          <h2>
            {isEdit 
              ? 'Edit Diecast' 
              : type === 'collection' 
                ? 'Tambah Koleksi' 
                : 'Tambah Wishlist'
            }
          </h2>
          {onClose && (
            <button type="button" className="close-btn" onClick={onClose}>
              &times;
            </button>
          )}
        </div>

        <div className="form-grid">
          {/* Brand */}
          <div className="form-group">
            <label>Brand *</label>
            <input
              type="text"
              name="brand"
              value={formData.brand}
              onChange={handleChange}
              placeholder="Hot Wheels, Tomica..."
              className={errors.brand ? 'error' : ''}
            />
            {errors.brand && <span className="error-message">{errors.brand}</span>}
          </div>

          {/* Model */}
          <div className="form-group">
            <label>Model *</label>
            <input
              type="text"
              name="model"
              value={formData.model}
              onChange={handleChange}
              placeholder="Tesla Cybertruck"
              className={errors.model ? 'error' : ''}
            />
            {errors.model && <span className="error-message">{errors.model}</span>}
          </div>

          {/* Year */}
          <div className="form-group">
            <label>Tahun</label>
            <input
              type="number"
              name="year"
              value={formData.year}
              onChange={handleChange}
              min="1960"
              max={new Date().getFullYear() + 1}
            />
          </div>

          {/* Scale */}
          <div className="form-group">
            <label>Skala</label>
            <select name="scale" value={formData.scale} onChange={handleChange}>
              <option value="1:64">1:64</option>
              <option value="1:43">1:43</option>
              <option value="1:24">1:24</option>
              <option value="1:18">1:18</option>
              <option value="1:12">1:12</option>
              <option value="other">Lainnya</option>
            </select>
          </div>

          {/* Color */}
          <div className="form-group">
            <label>Warna</label>
            <input
              type="text"
              name="color"
              value={formData.color}
              onChange={handleChange}
              placeholder="Merah, Blue..."
            />
          </div>

          {/* Series */}
          <div className="form-group">
            <label>Series</label>
            <input
              type="text"
              name="series"
              value={formData.series}
              onChange={handleChange}
              placeholder="HW Mainline, Premium..."
            />
          </div>

          {/* Number */}
          <div className="form-group">
            <label>Nomor Seri</label>
            <input
              type="text"
              name="number"
              value={formData.number}
              onChange={handleChange}
              placeholder="#45/250"
            />
          </div>

          {/* Condition (Only for collection) */}
          {type === 'collection' && (
            <div className="form-group">
              <label>Kondisi</label>
              <select name="condition" value={formData.condition} onChange={handleChange}>
                <option value="Mint in Box">Mint in Box</option>
                <option value="Loose">Loose</option>
                <option value="Displayed">Displayed</option>
                <option value="Custom">Custom</option>
              </select>
            </div>
          )}

          {/* Priority (Only for wishlist) */}
          {type === 'wishlist' && (
            <div className="form-group">
              <label>Prioritas</label>
              <select name="priority" value={formData.priority} onChange={handleChange}>
                <option value="high">High Priority</option>
                <option value="medium">Medium</option>
                <option value="low">Low Priority</option>
              </select>
            </div>
          )}

          {/* Storage Location dengan custom input */}
          {type === 'collection' && (
            <div className="form-group full-width">
              <label>Lokasi Penyimpanan</label>
              <select 
                name="storageLocation" 
                value={showCustomLocation ? '__custom__' : formData.storageLocation} 
                onChange={handleLocationChange}
              >
                <option value="">Pilih lokasi...</option>
                {allLocations.map(loc => (
                  <option key={loc} value={loc}>{loc}</option>
                ))}
                <option value="__custom__">+ Tambah Lokasi Baru</option>
              </select>
              
              {showCustomLocation && (
                <div className="custom-location-input" style={{ marginTop: '8px' }}>
                  <input
                    type="text"
                    value={newLocation}
                    onChange={handleCustomLocationChange}
                    placeholder="Nama lokasi baru..."
                    style={{
                      width: '100%',
                      padding: '7px 10px',
                      border: '1px solid #e2e8f0',
                      borderRadius: '4px',
                      fontSize: '13px',
                      color: '#1e293b',
                      fontFamily: 'inherit'
                    }}
                  />
                </div>
              )}
              
              <small>Pilih lokasi yang sudah ada atau tambah lokasi baru</small>
            </div>
          )}
        </div>

        {/* ========== UPLOAD AREA DENGAN DRAG & DROP ========== */}
        <div className="form-group full-width" style={{ marginBottom: '12px' }}>
          <label>Foto Diecast ({previewImages.length}/5)</label>
          
          {/* Preview Grid */}
          {previewImages.length > 0 && (
            <div className="image-preview-grid">
              {previewImages.map((img, index) => (
                <div key={index} className="image-preview-item">
                  <img src={img.data} alt={`Preview ${index + 1}`} />
                  <button
                    type="button"
                    className="btn-remove-image"
                    onClick={() => handleRemoveImage(index)}
                    title="Hapus foto"
                  >
                    &times;
                  </button>
                  {img.isExisting && (
                    <span className="existing-badge">Existing</span>
                  )}
                </div>
              ))}
            </div>
          )}
          
          {/* Drop Area */}
          {previewImages.length < 5 && (
            <div
              ref={dropAreaRef}
              className={`upload-drop-area ${isDragging ? 'dragging' : ''}`}
              onDragEnter={handleDragEnter}
              onDragLeave={handleDragLeave}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageUpload}
                className="file-input"
                id="image-upload"
              />
              <label htmlFor="image-upload" className="upload-label-drop">
                {isDragging ? (
                  <>
                    <span className="drop-icon">Lepaskan File</span>
                    <span>Lepaskan file untuk upload</span>
                  </>
                ) : (
                  <>
                    <span className="drop-icon">+</span>
                    <span>Drag foto ke sini atau klik untuk upload</span>
                    <small>JPG, PNG, WebP (max 5MB per foto)</small>
                  </>
                )}
              </label>
            </div>
          )}
          
          <small style={{ color: '#94a3b8', fontSize: '11px', marginTop: '4px', display: 'block' }}>
            Upload foto dari berbagai angle: depan, belakang, samping, detail
          </small>
        </div>

        {/* Notes */}
        <div className="form-group full-width">
          <label>Catatan</label>
          <textarea
            name="notes"
            value={formData.notes}
            onChange={handleChange}
            placeholder="Catatan tambahan tentang diecast ini..."
            rows="3"
          />
        </div>

        {/* Submit Button */}
        <div className="form-actions">
          <button 
            type="submit" 
            className="btn-submit"
            disabled={isSubmitting}
          >
            {isSubmitting 
              ? 'Menyimpan...' 
              : isEdit 
                ? 'Simpan Perubahan' 
                : type === 'collection' 
                  ? 'Simpan ke Koleksi' 
                  : 'Tambah ke Wishlist'
            }
          </button>
          
          {onClose && (
            <button type="button" className="btn-cancel" onClick={onClose} disabled={isSubmitting}>
              Batal
            </button>
          )}
        </div>
      </form>
    </div>
  )
}

export default AddForm
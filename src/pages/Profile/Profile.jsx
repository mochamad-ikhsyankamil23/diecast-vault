import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import './Profile.css'

function Profile() {
  const navigate = useNavigate()
  const fileInputRef = useRef(null)
  const canvasRef = useRef(null)
  const [user, setUser] = useState(null)
  const [stats, setStats] = useState({ totalCollection: 0, totalWishlist: 0 })
  const [photo, setPhoto] = useState(null)
  const [uploading, setUploading] = useState(false)
  
  // Crop state
  const [showCropper, setShowCropper] = useState(false)
  const [cropImage, setCropImage] = useState(null)
  const [cropPos, setCropPos] = useState({ x: 0, y: 0 })
  const [cropScale, setCropScale] = useState(1)
  const [dragging, setDragging] = useState(false)
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 })

  useEffect(() => {
    const currentUser = JSON.parse(localStorage.getItem('diecast-current-user') || 'null')
    if (!currentUser) {
      navigate('/login')
      return
    }
    setUser(currentUser)

    // Fetch user data terbaru dari DB
    const fetchUser = async () => {
      try {
        const res = await fetch(`http://localhost/diecast-vault/api/get-profile.php?user_id=${currentUser.id}`)
        const data = await res.json()
        if (data.success && data.user) {
          setPhoto(data.user.photo || null)
          const updatedUser = { ...currentUser, photo: data.user.photo || null }
          localStorage.setItem('diecast-current-user', JSON.stringify(updatedUser))
          setUser(updatedUser)
          
          // DISPATCH EVENT biar Navbar ke-update
          window.dispatchEvent(new Event('user-updated'))
        }
      } catch (err) {
        console.error('Fetch user error:', err)
      }
    }
    fetchUser()

    // Fetch stats
    const fetchStats = async () => {
      try {
        const [colRes, wishRes] = await Promise.all([
          fetch('http://localhost/diecast-vault/api/collections.php?page=0&limit=1'),
          fetch('http://localhost/diecast-vault/api/wishlists.php?page=0&limit=1')
        ])
        const colData = await colRes.json()
        const wishData = await wishRes.json()
        setStats({
          totalCollection: colData.total || 0,
          totalWishlist: wishData.total || 0
        })
      } catch (err) {
        console.error('Error:', err)
      }
    }
    fetchStats()
  }, [navigate])

  // Handle file selection → buka cropper
  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      alert('Hanya file gambar yang diizinkan!')
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('Ukuran foto maksimal 5MB!')
      return
    }

    const reader = new FileReader()
    reader.onload = (event) => {
      setCropImage(event.target.result)
      setCropPos({ x: 0, y: 0 })
      setCropScale(1)
      setShowCropper(true)
    }
    reader.readAsDataURL(file)
    
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  // Crop & simpan
  const handleCropSave = () => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext('2d')
    const img = new Image()
    img.onload = () => {
      const size = 200
      canvas.width = size
      canvas.height = size

      ctx.clearRect(0, 0, size, size)
      ctx.drawImage(
        img,
        cropPos.x,
        cropPos.y,
        size / cropScale,
        size / cropScale,
        0,
        0,
        size,
        size
      )

      const croppedBase64 = canvas.toDataURL('image/jpeg', 0.8)
      uploadPhoto(croppedBase64)
    }
    img.src = cropImage
  }

  // Upload foto ke DB
  const uploadPhoto = async (base64) => {
    if (!user) return
    setUploading(true)

    try {
      const response = await fetch('http://localhost/diecast-vault/api/update-profile.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ user_id: user.id, photo: base64 })
      })

      const result = await response.json()

      if (result.success) {
        setPhoto(base64)
        const updatedUser = { ...user, photo: base64 }
        localStorage.setItem('diecast-current-user', JSON.stringify(updatedUser))
        setUser(updatedUser)
        
        // DISPATCH EVENT biar Navbar ke-update
        window.dispatchEvent(new Event('user-updated'))
        
        setShowCropper(false)
        alert('Foto profile berhasil diupdate!')
      } else {
        alert(result.message || 'Gagal update!')
      }
    } catch (err) {
      console.error('Upload error:', err)
      alert('Gagal upload!')
    } finally {
      setUploading(false)
    }
  }

  // Drag untuk geser posisi crop
  const handleMouseDown = (e) => {
    setDragging(true)
    setDragStart({ x: e.clientX - cropPos.x, y: e.clientY - cropPos.y })
  }

  const handleMouseMove = (e) => {
    if (!dragging) return
    setCropPos({
      x: Math.max(0, e.clientX - dragStart.x),
      y: Math.max(0, e.clientY - dragStart.y)
    })
  }

  const handleMouseUp = () => {
    setDragging(false)
  }

  // Zoom in/out
  const handleZoom = (delta) => {
    setCropScale(prev => Math.max(0.5, Math.min(3, prev + delta)))
  }

  const handleLogout = () => {
    localStorage.removeItem('diecast-current-user')
    // Dispatch event biar Navbar ke-update
    window.dispatchEvent(new Event('user-updated'))
    navigate('/')
  }

  if (!user) return null

  return (
    <div className="profile-page">
      {/* CROPPER MODAL */}
      {showCropper && cropImage && (
        <div className="cropper-overlay">
          <div className="cropper-modal">
            <div className="cropper-header">
              <h3>Crop Foto Profile</h3>
              <button className="cropper-close" onClick={() => setShowCropper(false)}>&times;</button>
            </div>
            
            <div className="cropper-body">
              <div 
                className="cropper-area"
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
              >
                <img 
                  src={cropImage} 
                  alt="Crop"
                  className="cropper-image"
                  style={{
                    transform: `scale(${cropScale}) translate(${-cropPos.x}px, ${-cropPos.y}px)`,
                    cursor: dragging ? 'grabbing' : 'grab'
                  }}
                  draggable="false"
                />
                <div className="cropper-frame" />
              </div>

              <div className="cropper-controls">
                <button className="crop-btn" onClick={() => handleZoom(-0.2)}>-</button>
                <span className="crop-scale">{(cropScale * 100).toFixed(0)}%</span>
                <button className="crop-btn" onClick={() => handleZoom(0.2)}>+</button>
              </div>
            </div>

            <div className="cropper-footer">
              <button className="crop-cancel" onClick={() => setShowCropper(false)}>Batal</button>
              <button className="crop-save" onClick={handleCropSave} disabled={uploading}>
                {uploading ? 'Menyimpan...' : 'Simpan Foto'}
              </button>
            </div>
          </div>
          <canvas ref={canvasRef} style={{ display: 'none' }} />
        </div>
      )}

      <div className="profile-card">
        <div className="profile-header">
          <div className="profile-avatar-wrapper">
            {photo ? (
              <img src={photo} alt={user.username} className="profile-avatar-img" />
            ) : (
              <div className="profile-avatar">
                {user.username ? user.username.charAt(0).toUpperCase() : '?'}
              </div>
            )}
            <button 
              className="profile-photo-edit"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              title="Ganti Foto Profile"
            >
              Edit
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoChange}
              style={{ display: 'none' }}
            />
          </div>
          <h1>{user.username}</h1>
          <p>{user.email}</p>
        </div>

        <div className="profile-stats">
          <div className="profile-stat">
            <span className="profile-stat-value">{stats.totalCollection}</span>
            <span className="profile-stat-label">Koleksi</span>
          </div>
          <div className="profile-stat">
            <span className="profile-stat-value">{stats.totalWishlist}</span>
            <span className="profile-stat-label">Wishlist</span>
          </div>
        </div>

        <div className="profile-info">
          <div className="profile-info-item">
            <span>ID</span>
            <strong>#{user.id || '-'}</strong>
          </div>
          <div className="profile-info-item">
            <span>Username</span>
            <strong>{user.username}</strong>
          </div>
          <div className="profile-info-item">
            <span>Email</span>
            <strong>{user.email}</strong>
          </div>
          <div className="profile-info-item">
            <span>Terdaftar</span>
            <strong>{user.created_at ? new Date(user.created_at).toLocaleDateString('id-ID') : '-'}</strong>
          </div>
        </div>

        <button className="profile-logout-btn" onClick={handleLogout}>
          Keluar
        </button>
      </div>
    </div>
  )
}

export default Profile
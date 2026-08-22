import { useMemo, useState, useEffect, useRef } from 'react'
import { useDiecast } from '../context/DiecastContext'
import { getBrandColor } from '../utils/helpers'
import Pagination from '../components/Pagination/Pagination'
import './Pages.css'

const ITEMS_PER_PAGE = 9

function Storage() {
  const { 
    collection,
    customLocations,
    locationData,
    addLocation, 
    updateLocation, 
    deleteLocation,
    loading
  } = useDiecast()
  
  const [selectedLocation, setSelectedLocation] = useState(null)
  const [currentPage, setCurrentPage] = useState(1)
  const [showAddModal, setShowAddModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(null)
  const [showDeleteModal, setShowDeleteModal] = useState(null)
  const [newLocationName, setNewLocationName] = useState('')
  const [editLocationName, setEditLocationName] = useState('')
  const [allItems, setAllItems] = useState([])
  const [fetchingAll, setFetchingAll] = useState(false)
  
  // State untuk photo & description
  const [newLocationPhoto, setNewLocationPhoto] = useState(null)
  const [newLocationDescription, setNewLocationDescription] = useState('')
  const [editLocationPhoto, setEditLocationPhoto] = useState(null)
  const [editLocationDescription, setEditLocationDescription] = useState('')

  // Fetch SEMUA data collections
  const fetchAllItems = async () => {
    setFetchingAll(true)
    try {
      const response = await fetch('http://localhost/diecast-vault/api/collections.php?page=0&limit=1000')
      const result = await response.json()
      if (result.data) {
        setAllItems(result.data)
      }
    } catch (err) {
      console.error('Fetch all items error:', err)
    } finally {
      setFetchingAll(false)
    }
  }

  useEffect(() => {
    fetchAllItems()
  }, [collection])

  // Handler upload foto lokasi
  const handleLocationPhotoChange = (e, isEdit = false) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (!file.type.startsWith('image/')) {
      alert('Hanya file gambar!')
      return
    }
    if (file.size > 3 * 1024 * 1024) {
      alert('Max 3MB!')
      return
    }

    const reader = new FileReader()
    reader.onload = (event) => {
      if (isEdit) {
        setEditLocationPhoto(event.target.result)
      } else {
        setNewLocationPhoto(event.target.result)
      }
    }
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  // Group by location
  const storageGroups = useMemo(() => {
    const groups = {}
    
    customLocations.forEach(loc => {
      groups[loc] = []
    })
    
    allItems.forEach(item => {
      const loc = item.storage_location || 'Belum ditentukan'
      if (!groups[loc]) {
        groups[loc] = []
      }
      groups[loc].push(item)
    })
    
    return groups
  }, [allItems, customLocations])

  const locationEntries = useMemo(() => {
    return Object.entries(storageGroups)
  }, [storageGroups])

  const totalWithLocation = allItems.filter(item => item.storage_location).length

  const totalPages = Math.ceil(locationEntries.length / ITEMS_PER_PAGE)
  const paginatedLocations = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE
    const endIndex = startIndex + ITEMS_PER_PAGE
    return locationEntries.slice(startIndex, endIndex)
  }, [locationEntries, currentPage])

  const handlePageChange = (page) => {
    setCurrentPage(page)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const openLocationDetail = (location, items) => {
    if (items.length > 0) {
      setSelectedLocation({ location, items })
    }
  }

  const handleAddLocation = async () => {
    if (newLocationName.trim()) {
      const result = await addLocation(newLocationName, newLocationPhoto, newLocationDescription)
      if (result && result.success) {
        setNewLocationName('')
        setNewLocationPhoto(null)
        setNewLocationDescription('')
        setShowAddModal(false)
      } else if (result) {
        alert(result.message || 'Gagal menambah lokasi!')
      }
    }
  }

  const handleEditLocation = async () => {
    if (editLocationName.trim() && showEditModal) {
      const result = await updateLocation(showEditModal, editLocationName, editLocationPhoto, editLocationDescription)
      if (result && result.success) {
        setEditLocationName('')
        setEditLocationPhoto(null)
        setEditLocationDescription('')
        setShowEditModal(null)
      } else if (result) {
        alert(result.message || 'Gagal update lokasi!')
      }
    }
  }

  const handleDeleteLocation = async () => {
    if (showDeleteModal) {
      const result = await deleteLocation(showDeleteModal)
      if (result && result.success) {
        setShowDeleteModal(null)
      } else if (result) {
        alert(result.message || 'Gagal hapus lokasi!')
      }
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Lokasi Penyimpanan</h1>
          <p className="subtitle">
            {totalWithLocation} dari {allItems.length} diecast memiliki lokasi
          </p>
        </div>
        <button className="btn-primary" onClick={() => setShowAddModal(true)}>
          + Tambah Lokasi
        </button>
      </div>

      {(loading || fetchingAll) && (
        <div className="loading-bar">
          <span className="loading-bar-text">Memuat data...</span>
        </div>
      )}

      {/* Progress Bar */}
      <div className="progress-container">
        <div className="progress-bar">
          <div 
            className="progress-fill"
            style={{ 
              width: allItems.length > 0 
                ? `${(totalWithLocation / allItems.length) * 100}%` 
                : '0%' 
            }}
          />
        </div>
        <p className="progress-text">
          {allItems.length > 0 
            ? `${Math.round((totalWithLocation / allItems.length) * 100)}% terlacak` 
            : 'Belum ada data'}
        </p>
      </div>

      {/* Storage Grid */}
      {!loading && locationEntries.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon">--</span>
          <h3>Belum Ada Lokasi</h3>
          <p>Tambahkan lokasi penyimpanan untuk mengorganisir koleksi</p>
          <button className="btn-primary" onClick={() => setShowAddModal(true)}>
            + Tambah Lokasi
          </button>
        </div>
      ) : (
        <>
          <p className="result-count">
            Halaman {currentPage} dari {totalPages} ({locationEntries.length} lokasi)
          </p>
          
          <div className="storage-grid">
            {paginatedLocations.map(([location, items]) => {
              // Cari data lokasi dari locationData
              const locInfo = locationData.find(l => l.name === location)
              const hasPhoto = !!locInfo?.photo
              const itemLimit = hasPhoto ? 2 : 5 // Foto ada → 2, belum ada → 5
              
              return (
                <div 
                  key={location} 
                  className={`storage-card ${items.length > 0 ? 'has-items' : 'empty'} ${items.length > 0 ? 'clickable' : ''}`}
                >
                  <div className="storage-header">
                    <h3>{location}</h3>
                    <div className="storage-header-actions">
                      <span className="item-count">{items.length}</span>
                      {location !== 'Belum ditentukan' && (
                        <div className="location-actions">
                          <button 
                            className="btn-icon edit"
                            onClick={(e) => {
                              e.stopPropagation()
                              setEditLocationName(location)
                              setEditLocationPhoto(locInfo?.photo || null)
                              setEditLocationDescription(locInfo?.description || '')
                              setShowEditModal(location)
                            }}
                          >
                            &#9998;
                          </button>
                          <button 
                            className="btn-icon delete"
                            onClick={(e) => {
                              e.stopPropagation()
                              setShowDeleteModal(location)
                            }}
                          >
                            &#10005;
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* FOTO LOKASI */}
                  {locInfo?.photo && (
                    <div className="storage-card-photo">
                      <img src={locInfo.photo} alt={location} />
                    </div>
                  )}

                  {/* DESKRIPSI */}
                  {locInfo?.description && (
                    <p className="storage-card-desc">{locInfo.description}</p>
                  )}

                  <div 
                    className="storage-items-container"
                    onClick={() => openLocationDetail(location, items)}
                  >
                    {items.length > 0 ? (
                      <div className="storage-items">
                        {items.slice(0, itemLimit).map(item => (
                          <div 
                            key={item.id} 
                            className="storage-item"
                            style={{ borderLeft: `4px solid ${getBrandColor(item.brand)}` }}
                          >
                            <strong>{item.brand}</strong> - {item.model}
                            {item.year && <span className="year-tag">({item.year})</span>}
                          </div>
                        ))}
                        {items.length > itemLimit && (
                          <div className="more-items">+ {items.length - itemLimit} lainnya</div>
                        )}
                      </div>
                    ) : (
                      <div className="empty-location">Kosong</div>
                    )}
                    
                    {items.length > 0 && (
                      <div className="view-all-hint">Klik untuk lihat detail</div>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
          
          {totalPages > 1 && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
            />
          )}
        </>
      )}

      {/* Modal Tambah Lokasi */}
      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal-container modal-sm" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Tambah Lokasi</h2>
              <button className="modal-close" onClick={() => setShowAddModal(false)}>&times;</button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>Nama Lokasi</label>
                <input
                  type="text"
                  value={newLocationName}
                  onChange={(e) => setNewLocationName(e.target.value)}
                  placeholder="Contoh: Box Container D"
                  className="modal-input"
                  autoFocus
                />
              </div>
              
              {/* Upload Foto */}
              <div className="form-group" style={{ marginTop: '14px' }}>
                <label>Foto Lokasi</label>
                <div className="location-photo-upload">
                  {newLocationPhoto ? (
                    <>
                      <img src={newLocationPhoto} alt="Preview" className="location-photo-preview" />
                      <button 
                        className="location-photo-remove" 
                        onClick={() => setNewLocationPhoto(null)}
                      >&times;</button>
                    </>
                  ) : (
                    <label className="location-photo-label">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleLocationPhotoChange(e, false)}
                        style={{ display: 'none' }}
                      />
                      + Upload Foto
                    </label>
                  )}
                </div>
              </div>
              
              {/* Deskripsi */}
              <div className="form-group" style={{ marginTop: '14px' }}>
                <label>Deskripsi</label>
                <textarea
                  value={newLocationDescription}
                  onChange={(e) => setNewLocationDescription(e.target.value)}
                  placeholder="Deskripsi lokasi..."
                  rows="3"
                  className="modal-input"
                />
              </div>
            </div>
            <div className="modal-footer">
              <div className="modal-actions-right">
                <button className="btn-cancel" onClick={() => setShowAddModal(false)}>Batal</button>
                <button className="btn-primary" onClick={handleAddLocation}>Simpan</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Edit Lokasi */}
      {showEditModal && (
        <div className="modal-overlay" onClick={() => setShowEditModal(null)}>
          <div className="modal-container modal-sm" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Edit Lokasi</h2>
              <button className="modal-close" onClick={() => setShowEditModal(null)}>&times;</button>
            </div>
            <div className="modal-body">
              <div className="form-group">
                <label>Nama Lokasi</label>
                <input
                  type="text"
                  value={editLocationName}
                  onChange={(e) => setEditLocationName(e.target.value)}
                  className="modal-input"
                />
              </div>
              
              {/* Upload Foto */}
              <div className="form-group" style={{ marginTop: '14px' }}>
                <label>Foto Lokasi</label>
                <div className="location-photo-upload">
                  {editLocationPhoto ? (
                    <>
                      <img src={editLocationPhoto} alt="Preview" className="location-photo-preview" />
                      <button 
                        className="location-photo-remove" 
                        onClick={() => setEditLocationPhoto(null)}
                      >&times;</button>
                    </>
                  ) : (
                    <label className="location-photo-label">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleLocationPhotoChange(e, true)}
                        style={{ display: 'none' }}
                      />
                      + Upload Foto
                    </label>
                  )}
                </div>
              </div>
              
              {/* Deskripsi */}
              <div className="form-group" style={{ marginTop: '14px' }}>
                <label>Deskripsi</label>
                <textarea
                  value={editLocationDescription}
                  onChange={(e) => setEditLocationDescription(e.target.value)}
                  placeholder="Deskripsi lokasi..."
                  rows="3"
                  className="modal-input"
                />
              </div>
            </div>
            <div className="modal-footer">
              <div className="modal-actions-right">
                <button className="btn-cancel" onClick={() => setShowEditModal(null)}>Batal</button>
                <button className="btn-primary" onClick={handleEditLocation}>Simpan</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Hapus Lokasi */}
      {showDeleteModal && (
        <div className="modal-overlay" onClick={() => setShowDeleteModal(null)}>
          <div className="modal-container modal-sm" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Hapus Lokasi</h2>
              <button className="modal-close" onClick={() => setShowDeleteModal(null)}>&times;</button>
            </div>
            <div className="modal-body">
              <p>Yakin hapus lokasi "{showDeleteModal}"?</p>
              {allItems.filter(item => item.storage_location === showDeleteModal).length > 0 && (
                <p style={{ color: '#ef4444', fontSize: '13px', marginTop: '8px' }}>
                  {allItems.filter(item => item.storage_location === showDeleteModal).length} diecast akan dikosongkan lokasinya.
                </p>
              )}
            </div>
            <div className="modal-footer">
              <div className="modal-actions-right">
                <button className="btn-cancel" onClick={() => setShowDeleteModal(null)}>Batal</button>
                <button className="btn-primary btn-danger" onClick={handleDeleteLocation}>Hapus</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal Detail Isi Lokasi */}
      {selectedLocation && (
        <div className="modal-overlay" onClick={() => setSelectedLocation(null)}>
          <div className="modal-container location-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <h2>{selectedLocation.location}</h2>
                <span className="location-item-count">{selectedLocation.items.length} diecast</span>
              </div>
              <button className="modal-close" onClick={() => setSelectedLocation(null)}>&times;</button>
            </div>
            <div className="modal-body">
              {/* Foto lokasi */}
              {(() => {
                const locInfo = locationData.find(l => l.name === selectedLocation.location)
                return locInfo?.photo ? (
                  <div className="location-detail-photo">
                    <img src={locInfo.photo} alt={selectedLocation.location} />
                  </div>
                ) : null
              })()}
              
              {/* Deskripsi lokasi */}
              {(() => {
                const locInfo = locationData.find(l => l.name === selectedLocation.location)
                return locInfo?.description ? (
                  <p className="location-detail-desc">{locInfo.description}</p>
                ) : null
              })()}
              
              <div className="location-items-list">
                {selectedLocation.items.map(item => (
                  <div key={item.id} className="location-item-detail">
                    <div className="location-item-image">
                      {item.photos && item.photos.length > 0 ? (
                        <img src={item.photos[0]} alt={item.model} />
                      ) : (
                        <div className="no-image-small">No Image</div>
                      )}
                    </div>
                    <div className="location-item-info">
                      <strong style={{ color: getBrandColor(item.brand) }}>{item.brand}</strong>
                      <span>{item.model}</span>
                      <div className="location-item-meta">
                        {item.year && <span>{item.year}</span>}
                        {item.scale && <span>{item.scale}</span>}
                        {item.condition && <span>{item.condition}</span>}
                      </div>
                      {item.notes && <p className="location-item-notes">{item.notes}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-close-bottom" onClick={() => setSelectedLocation(null)}>Tutup</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Storage
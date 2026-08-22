import { useState } from 'react'
import { formatDate, getBrandColor } from '../../utils/helpers'
import { useDiecast } from '../../context/DiecastContext'
import './DiecastCard.css'

function DiecastCard({ item, type = 'collection', onMove, onDelete, onEdit }) {
  const [showDetail, setShowDetail] = useState(false)
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [lightboxImage, setLightboxImage] = useState(null)
  const [photos, setPhotos] = useState(item.photos || [])
  const [loadingPhotos, setLoadingPhotos] = useState(false)

  const { fetchItemPhotos } = useDiecast()

  const brandColor = getBrandColor(item.brand)

  // Fetch foto saat modal dibuka
  const openDetail = async () => {
    setShowDetail(true)

    if (photos.length === 0) {
      setLoadingPhotos(true)

      try {
        const table = type === 'collection' ? 'collections' : 'wishlists'
        const fetchedPhotos = await fetchItemPhotos(table, item.id)
        setPhotos(fetchedPhotos || [])
      } catch (err) {
        console.error('Fetch photos error:', err)
      } finally {
        setLoadingPhotos(false)
      }
    }
  }

  const hasPhotos = photos.length > 0

  const nextImage = (e) => {
    e.stopPropagation()

    if (photos.length > 1) {
      setCurrentImageIndex((prev) => (prev + 1) % photos.length)
    }
  }

  const prevImage = (e) => {
    e.stopPropagation()

    if (photos.length > 1) {
      setCurrentImageIndex((prev) => (prev - 1 + photos.length) % photos.length)
    }
  }

  const priorityLabel = {
    high: 'High',
    medium: 'Medium',
    low: 'Low'
  }

  return (
    <>
      {/* =========================
          CARD
      ========================== */}
      <div className="diecast-card" onClick={openDetail}>
        <div className="card-header">
          <div
            className="card-brand-badge"
            style={{ backgroundColor: brandColor }}
          >
            {item.brand}
          </div>

          {type === 'wishlist' && (
            <span className={`priority-badge priority-${item.priority}`}>
              {priorityLabel[item.priority]}
            </span>
          )}
        </div>

        <div className="card-body">
          <div className="card-image-container">
            {item.photos && item.photos.length > 0 ? (
              <img
                src={item.photos[0]}
                alt={`${item.brand} ${item.model}`}
              />
            ) : (
              <div className="no-image">
                <span>No Image</span>
              </div>
            )}
          </div>

          <div className="card-info">
            <h3 className="card-model">{item.model}</h3>

            <div className="card-meta">
              {item.year && <span className="meta-tag">{item.year}</span>}
              {item.scale && <span className="meta-tag">{item.scale}</span>}
              {type === 'collection' && item.condition && (
                <span className="meta-tag">{item.condition}</span>
              )}
            </div>

            {type === 'collection' && item.storage_location && (
              <div className="storage-badge">{item.storage_location}</div>
            )}

            {photos.length > 0 && (
              <div className="photo-count">{photos.length} foto</div>
            )}
          </div>
        </div>

        <div className="card-footer">
          <span className="view-detail-text">Klik untuk detail</span>
        </div>
      </div>

      {/* =========================
          DETAIL MODAL
      ========================== */}
      {showDetail && (
        <div className="modal-overlay" onClick={() => setShowDetail(false)}>
          <div className="modal-container" onClick={(e) => e.stopPropagation()}>
            {/* Modal Header */}
            <div className="modal-header">
              <div className="modal-brand">
                <span
                  className="brand-badge-large"
                  style={{ backgroundColor: brandColor }}
                >
                  {item.brand}
                </span>

                {type === 'wishlist' && (
                  <span className={`priority-badge-large priority-${item.priority}`}>
                    {priorityLabel[item.priority]} Priority
                  </span>
                )}
              </div>

              <button className="modal-close" onClick={() => setShowDetail(false)}>
                &times;
              </button>
            </div>

            {/* Modal Body */}
            <div className="modal-body">
              {/* =========================
                  IMAGE SECTION
              ========================== */}
              <div className="modal-image-section">
                {loadingPhotos ? (
                  <div className="modal-no-image">
                    <span>Loading photos...</span>
                  </div>
                ) : hasPhotos ? (
                  <div className="modal-image-container">
                    <img
                      src={photos[currentImageIndex]}
                      alt={`${item.brand} ${item.model}`}
                      onClick={() => setLightboxImage(photos[currentImageIndex])}
                    />

                    {photos.length > 1 && (
                      <>
                        <button className="modal-img-nav modal-img-prev" onClick={prevImage}>
                          &lsaquo;
                        </button>

                        <button className="modal-img-nav modal-img-next" onClick={nextImage}>
                          &rsaquo;
                        </button>

                        <div className="modal-img-dots">
                          {photos.map((_, i) => (
                            <span
                              key={i}
                              className={`dot ${i === currentImageIndex ? 'active' : ''}`}
                              onClick={() => setCurrentImageIndex(i)}
                            />
                          ))}
                        </div>

                        <div className="modal-img-counter">
                          {currentImageIndex + 1} / {photos.length}
                        </div>
                      </>
                    )}
                  </div>
                ) : (
                  <div className="modal-no-image">
                    <span>No Image Available</span>
                  </div>
                )}
              </div>

              {/* =========================
                  INFO SECTION
              ========================== */}
              <div className="modal-info-section">
                <h2 className="modal-title">{item.model}</h2>

                <div className="modal-info-grid">
                  {item.year && (
                    <div className="modal-info-item">
                      <span className="info-label">Tahun</span>
                      <span className="info-value">{item.year}</span>
                    </div>
                  )}

                  {item.scale && (
                    <div className="modal-info-item">
                      <span className="info-label">Skala</span>
                      <span className="info-value">{item.scale}</span>
                    </div>
                  )}

                  {item.color && (
                    <div className="modal-info-item">
                      <span className="info-label">Warna</span>
                      <span className="info-value">{item.color}</span>
                    </div>
                  )}

                  {item.series && (
                    <div className="modal-info-item">
                      <span className="info-label">Series</span>
                      <span className="info-value">{item.series}</span>
                    </div>
                  )}

                  {item.number && (
                    <div className="modal-info-item">
                      <span className="info-label">No. Seri</span>
                      <span className="info-value">#{item.number}</span>
                    </div>
                  )}

                  {type === 'collection' && item.condition && (
                    <div className="modal-info-item">
                      <span className="info-label">Kondisi</span>
                      <span className="info-value">{item.condition}</span>
                    </div>
                  )}

                  {type === 'collection' && item.storage_location && (
                    <div className="modal-info-item">
                      <span className="info-label">Lokasi Simpan</span>
                      <span className="info-value location-value">{item.storage_location}</span>
                    </div>
                  )}

                  {item.date_added && (
                    <div className="modal-info-item">
                      <span className="info-label">Tanggal Ditambah</span>
                      <span className="info-value">{formatDate(item.date_added)}</span>
                    </div>
                  )}

                  {item.date_obtained && (
                    <div className="modal-info-item">
                      <span className="info-label">Tanggal Didapat</span>
                      <span className="info-value">{formatDate(item.date_obtained)}</span>
                    </div>
                  )}

                  {type === 'wishlist' && (
                    <div className="modal-info-item">
                      <span className="info-label">Status</span>
                      <span className="info-value">Masih Dicari</span>
                    </div>
                  )}
                </div>

                {item.notes && (
                  <div className="modal-notes">
                    <strong>Catatan</strong>
                    <p>{item.notes}</p>
                  </div>
                )}
              </div>
            </div>

            {/* =========================
                MODAL FOOTER
            ========================== */}
            <div className="modal-footer">
              <div className="modal-actions-wrapper">
                {/* KIRI - Tombol Move */}
                <div className="modal-actions-left">
                  {type === 'wishlist' && onMove && (
                    <button
                      className="btn-action btn-move"
                      onClick={() => {
                        onMove(item)
                        setShowDetail(false)
                      }}
                    >
                      Dapat, Pindahkan ke Koleksi
                    </button>
                  )}
                </div>

                {/* KANAN - Edit & Hapus */}
                <div className="modal-actions-right">
                  {onEdit && (
                    <button
                      className="btn-action btn-edit"
                      onClick={() => {
                        onEdit(item)
                        setShowDetail(false)
                      }}
                    >
                      Edit
                    </button>
                  )}

                  {onDelete && (
                    <button
                      className="btn-action btn-delete"
                      onClick={() => {
                        if (window.confirm('Yakin mau hapus diecast ini? Tindakan ini tidak bisa dibatalkan.')) {
                          onDelete(item.id)
                          setShowDetail(false)
                        }
                      }}
                    >
                      Hapus
                    </button>
                  )}
                </div>
              </div>

              <button className="btn-close-bottom" onClick={() => setShowDetail(false)}>
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =========================
          LIGHTBOX
      ========================== */}
      {lightboxImage && (
        <div className="lightbox-overlay" onClick={() => setLightboxImage(null)}>
          <div className="lightbox-content" onClick={(e) => e.stopPropagation()}>
            <button className="lightbox-close" onClick={() => setLightboxImage(null)}>
              &times;
            </button>

            <img src={lightboxImage} alt={`${item.brand} ${item.model}`} />

            <p className="lightbox-caption">
              {item.brand} - {item.model}
            </p>
          </div>
        </div>
      )}
    </>
  )
}

export default DiecastCard
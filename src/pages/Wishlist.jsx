import { useState, useEffect } from 'react'
import { useDiecast } from '../context/DiecastContext'
import DiecastCard from '../components/DiecastCard/DiecastCard'
import AddForm from '../components/AddForm/AddForm'
import Pagination from '../components/Pagination/Pagination'
import './Pages.css'

const ITEMS_PER_PAGE = 9

function Wishlist() {
  const { 
    wishlist, 
    moveToCollection, 
    deleteWishlistItem, 
    loading,
    wishlistTotal,
    wishlistPage,
    goToWishlistPage,
    wishlistFilters,
    updateWishlistFilters,
    resetWishlistFilters
  } = useDiecast()
  
  const [showForm, setShowForm] = useState(false)
  const [editItem, setEditItem] = useState(null)
  const [brands, setBrands] = useState([])
  const [scales, setScales] = useState([])
  const [priorityStats, setPriorityStats] = useState({ high: 0, medium: 0, low: 0 })
  const [obtainedCount, setObtainedCount] = useState(0)

  // Cek apakah ada filter aktif
  const hasActiveFilter = 
    wishlistFilters.search !== '' || 
    wishlistFilters.brand !== 'all' || 
    wishlistFilters.priority !== 'all' || 
    wishlistFilters.scale !== 'all' || 
    wishlistFilters.sort !== 'priority'

  // Fetch stats dari API
  const fetchStats = async () => {
    try {
      const response = await fetch('http://localhost/diecast-vault/api/stats.php')
      const result = await response.json()
      if (result.success) {
        setPriorityStats(result.wishlistByPriority || { high: 0, medium: 0, low: 0 })
        setObtainedCount(result.obtainedFromWishlist || 0)
      }
    } catch (err) {
      console.error('Fetch stats error:', err)
    }
  }

  // Fetch brands & scales untuk filter dropdown
  const fetchFilters = async () => {
    try {
      const response = await fetch('http://localhost/diecast-vault/api/wishlists.php?page=0&limit=1000')
      const result = await response.json()
      if (result.data) {
        const brandSet = new Set(result.data.map(item => item.brand))
        setBrands(['all', ...Array.from(brandSet)].sort())
        
        const scaleSet = new Set(result.data.map(item => item.scale).filter(Boolean))
        setScales(['all', ...Array.from(scaleSet)].sort())
      }
    } catch (err) {
      console.error('Fetch filters error:', err)
    }
  }

  // Fetch stats & filters saat wishlistTotal berubah
  useEffect(() => {
    fetchStats()
    fetchFilters()
  }, [wishlistTotal])

  const totalPages = Math.ceil(wishlistTotal / ITEMS_PER_PAGE)

  const handleEdit = (item) => {
    setEditItem(item)
    setShowForm(true)
  }

  const handleCloseForm = () => {
    setShowForm(false)
    setEditItem(null)
  }

  const handleAddNew = () => {
    setEditItem(null)
    setShowForm(true)
  }

  const handleSearch = (e) => {
    updateWishlistFilters({ search: e.target.value })
  }

  const handleBrandFilter = (e) => {
    updateWishlistFilters({ brand: e.target.value })
  }

  const handlePriorityFilter = (e) => {
    updateWishlistFilters({ priority: e.target.value })
  }

  const handleScaleFilter = (e) => {
    updateWishlistFilters({ scale: e.target.value })
  }

  const handleSort = (e) => {
    updateWishlistFilters({ sort: e.target.value })
  }

  return (
    <div className="page">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1>Wishlist Diecast</h1>
          <p className="subtitle">
            {wishlistTotal} diincar &bull; {obtainedCount} sudah didapat
          </p>
        </div>
        <div className="page-header-actions">
          <a 
            href="http://localhost/diecast-vault/api/export-wishlists.php" 
            className="btn-export"
            target="_blank"
            rel="noopener noreferrer"
          >
            Export Excel
          </a>
          <button className="btn-primary" onClick={handleAddNew}>
            + Tambah Wishlist
          </button>
        </div>
      </div>

      {/* Loading indicator */}
      {loading && (
        <div className="loading-bar">
          <span className="loading-bar-text">Memuat data dari server...</span>
        </div>
      )}

      {/* Priority Stats Cards - DARI DATABASE */}
      {!loading && (
        <div className="stats-cards">
          <div className="stat-card priority-high-card">
            <h4>High Priority</h4>
            <p>{priorityStats.high}</p>
          </div>
          <div className="stat-card priority-medium-card">
            <h4>Medium</h4>
            <p>{priorityStats.medium}</p>
          </div>
          <div className="stat-card priority-low-card">
            <h4>Low</h4>
            <p>{priorityStats.low}</p>
          </div>
        </div>
      )}

      {/* Search & Filter Toolbar */}
      {!loading && (
        <div className="toolbar">
          <div className="search-box">
            <span className="search-icon">
              <svg 
                width="14" 
                height="14" 
                viewBox="0 0 24 24" 
                fill="none" 
                stroke="currentColor" 
                strokeWidth="2" 
                strokeLinecap="round" 
                strokeLinejoin="round"
              >
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </span>
            <input
              type="text"
              placeholder="Cari brand, model, atau series..."
              value={wishlistFilters.search || ''}
              onChange={handleSearch}
            />
          </div>

          {/* Filter Brand - dari API */}
          <select value={wishlistFilters.brand || 'all'} onChange={handleBrandFilter}>
            <option value="all">Semua Brand</option>
            {brands.filter(b => b !== 'all').map(brand => (
              <option key={brand} value={brand}>{brand}</option>
            ))}
          </select>

          {/* Filter Prioritas */}
          <select value={wishlistFilters.priority || 'all'} onChange={handlePriorityFilter}>
            <option value="all">Semua Prioritas</option>
            <option value="high">High Priority</option>
            <option value="medium">Medium</option>
            <option value="low">Low Priority</option>
          </select>

          {/* Filter Skala - dari API */}
          <select value={wishlistFilters.scale || 'all'} onChange={handleScaleFilter}>
            <option value="all">Semua Skala</option>
            {scales.filter(s => s !== 'all').map(scale => (
              <option key={scale} value={scale}>{scale}</option>
            ))}
          </select>

          {/* Sort */}
          <select value={wishlistFilters.sort || 'priority'} onChange={handleSort}>
            <option value="priority">Prioritas</option>
            <option value="newest">Terbaru</option>
            <option value="oldest">Terlama</option>
            <option value="brand">Brand A-Z</option>
            <option value="model">Model A-Z</option>
          </select>

          {/* Tombol Reset Filter */}
          {hasActiveFilter && (
            <button 
              className="btn-reset-filter" 
              onClick={resetWishlistFilters} 
              title="Reset Filter"
            />
          )}
        </div>
      )}

      {/* Wishlist Grid */}
      {!loading && wishlist.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon">--</span>
          <h3>Wishlist Kosong</h3>
          {wishlistTotal === 0 ? (
            <p>Tambahkan diecast yang Anda incar</p>
          ) : (
            <p>Tidak ada diecast yang cocok dengan filter</p>
          )}
          <button className="btn-primary" onClick={handleAddNew}>
            + Tambah Wishlist
          </button>
        </div>
      ) : !loading ? (
        <>
          <p className="result-count">
            Halaman {wishlistPage + 1} dari {totalPages} ({wishlistTotal} wishlist)
          </p>
          <div className="diecast-grid">
            {wishlist.map(item => (
              <DiecastCard
                key={item.id}
                item={item}
                type="wishlist"
                onMove={moveToCollection}
                onDelete={deleteWishlistItem}
                onEdit={handleEdit}
              />
            ))}
          </div>
          
          {/* Pagination */}
          <Pagination
            currentPage={wishlistPage + 1}
            totalPages={totalPages}
            onPageChange={goToWishlistPage}
          />
        </>
      ) : null}

      {/* Add/Edit Form Modal */}
      {showForm && (
        <AddForm 
          type="wishlist" 
          editItem={editItem}
          onClose={handleCloseForm} 
        />
      )}
    </div>
  )
}

export default Wishlist
import { useState, useEffect } from 'react'
import { useDiecast } from '../context/DiecastContext'
import DiecastCard from '../components/DiecastCard/DiecastCard'
import AddForm from '../components/AddForm/AddForm'
import Pagination from '../components/Pagination/Pagination'
import './Pages.css'

const ITEMS_PER_PAGE = 9

function Collection() {
  const { 
    collection, 
    collectionTotal, 
    collectionPage, 
    goToCollectionPage,
    deleteDiecast,
    loading,
    collectionFilters,
    updateCollectionFilters,
    resetCollectionFilters,
    customLocations,
    allCollectionData
  } = useDiecast()
  
  const [showForm, setShowForm] = useState(false)
  const [editItem, setEditItem] = useState(null)
  const [brands, setBrands] = useState([])
  
  // LOCAL STATE untuk search (tidak langsung update context)
  const [searchInput, setSearchInput] = useState('')
  
  // LOCAL STATE untuk hasil filter (search di frontend)
  const [filteredCollection, setFilteredCollection] = useState([])
  const [filteredTotal, setFilteredTotal] = useState(0)

  const hasActiveFilter = 
    searchInput !== '' || 
    collectionFilters.brand !== 'all' || 
    collectionFilters.location !== 'all' || 
    collectionFilters.sort !== 'newest'

  // Fetch brands
  useEffect(() => {
    const fetchBrands = async () => {
      try {
        const response = await fetch('http://localhost/diecast-vault/api/collections.php?page=0&limit=1000')
        const result = await response.json()
        if (result.data) {
          const brandSet = new Set(result.data.map(item => item.brand))
          setBrands(['all', ...Array.from(brandSet)].sort())
        }
      } catch (err) {
        console.error('Fetch brands error:', err)
      }
    }
    fetchBrands()
  }, [collectionTotal])

  // SEARCH DI FRONTEND - tanpa reload
  useEffect(() => {
    if (searchInput !== '') {
      const s = searchInput.toLowerCase()
      const filtered = allCollectionData.filter(item =>
        item.brand.toLowerCase().includes(s) ||
        item.model.toLowerCase().includes(s) ||
        item.series?.toLowerCase().includes(s) ||
        item.storage_location?.toLowerCase().includes(s) ||
        item.notes?.toLowerCase().includes(s)
      )
      setFilteredCollection(filtered)
      setFilteredTotal(filtered.length)
    } else {
      setFilteredCollection([])
      setFilteredTotal(0)
    }
  }, [searchInput, allCollectionData])

  // Data yang ditampilkan
  const displayData = searchInput !== '' ? filteredCollection : collection
  const displayTotal = searchInput !== '' ? filteredTotal : collectionTotal

  const totalPages = Math.ceil(displayTotal / ITEMS_PER_PAGE)

  const paginatedDisplayData = searchInput !== '' 
    ? filteredCollection.slice(0, ITEMS_PER_PAGE)
    : collection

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

  const handleSearchInputChange = (e) => {
    setSearchInput(e.target.value)
  }

  const handleBrandFilter = (e) => {
    updateCollectionFilters({ brand: e.target.value })
  }

  const handleLocationFilter = (e) => {
    updateCollectionFilters({ location: e.target.value })
  }

  const handleSort = (e) => {
    updateCollectionFilters({ sort: e.target.value })
  }

  const handleResetFilter = () => {
    setSearchInput('')
    resetCollectionFilters()
  }

  return (
    <div className="page">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1>Koleksi Diecast</h1>
          <p className="subtitle">{collectionTotal} diecast dalam koleksi</p>
        </div>
        <div className="page-header-actions">
          <a 
            href="http://localhost/diecast-vault/api/export-collections.php" 
            className="btn-export"
            target="_blank"
            rel="noopener noreferrer"
          >
            Export Excel
          </a>
          <button className="btn-primary" onClick={handleAddNew}>
            + Tambah Diecast
          </button>
        </div>
      </div>

      {loading && (
        <div className="loading-bar">
          <span className="loading-bar-text">Memuat data dari server...</span>
        </div>
      )}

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
            placeholder="Cari brand, model, atau lokasi..."
            value={searchInput}
            onChange={handleSearchInputChange}
          />
        </div>

        <select value={collectionFilters.brand || 'all'} onChange={handleBrandFilter}>
          <option value="all">Semua Brand</option>
          {brands.filter(b => b !== 'all').map(brand => (
            <option key={brand} value={brand}>{brand}</option>
          ))}
        </select>

        <select value={collectionFilters.location || 'all'} onChange={handleLocationFilter}>
          <option value="all">Semua Lokasi</option>
          <option value="no_location">Belum Ada Lokasi</option>
          {customLocations.map(loc => (
            <option key={loc} value={loc}>{loc}</option>
          ))}
        </select>

        <select value={collectionFilters.sort || 'newest'} onChange={handleSort}>
          <option value="newest">Terbaru</option>
          <option value="oldest">Terlama</option>
          <option value="brand">Brand A-Z</option>
          <option value="model">Model A-Z</option>
        </select>

        {hasActiveFilter && (
          <button 
            className="btn-reset-filter" 
            onClick={handleResetFilter} 
            title="Reset Filter"
          />
        )}
      </div>

      {displayData.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon">--</span>
          <h3>Koleksi Kosong</h3>
          {displayTotal === 0 ? (
            <p>Mulai tambahkan koleksi diecast Anda</p>
          ) : (
            <p>Tidak ada diecast yang cocok dengan filter</p>
          )}
          <button className="btn-primary" onClick={handleAddNew}>
            + Tambah Diecast
          </button>
        </div>
      ) : (
        <>
          <p className="result-count">
            Menampilkan {paginatedDisplayData.length} dari {displayTotal} diecast
            {searchInput !== '' && ' (hasil pencarian)'}
          </p>
          <div className="diecast-grid">
            {paginatedDisplayData.map(item => (
              <DiecastCard
                key={item.id}
                item={item}
                type="collection"
                onDelete={deleteDiecast}
                onEdit={handleEdit}
              />
            ))}
          </div>
          
          {searchInput === '' && (
            <Pagination
              currentPage={collectionPage + 1}
              totalPages={totalPages}
              onPageChange={goToCollectionPage}
            />
          )}
        </>
      )}

      {showForm && (
        <AddForm 
          type="collection" 
          editItem={editItem}
          onClose={handleCloseForm} 
        />
      )}
    </div>
  )
}

export default Collection
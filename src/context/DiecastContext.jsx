import { createContext, useContext, useState, useEffect, useMemo } from 'react'

const DiecastContext = createContext(null)

const API_BASE = 'http://localhost/diecast-vault/api'
const ITEMS_PER_PAGE = 9

export function DiecastProvider({ children }) {
  const [collection, setCollection] = useState([])
  const [wishlist, setWishlist] = useState([])
  const [customLocations, setCustomLocations] = useState([])
  const [locationData, setLocationData] = useState([])
  const [loading, setLoading] = useState(true)
  
  // All data untuk search tanpa reload
  const [allCollectionData, setAllCollectionData] = useState([])
  const [allWishlistData, setAllWishlistData] = useState([])

  // Pagination state
  const [collectionPage, setCollectionPage] = useState(0)
  const [wishlistPage, setWishlistPage] = useState(0)
  const [collectionTotal, setCollectionTotal] = useState(0)
  const [wishlistTotal, setWishlistTotal] = useState(0)

  // Filter state
  const [collectionFilters, setCollectionFilters] = useState({
    search: '',
    brand: 'all',
    location: 'all',
    sort: 'newest'
  })
  const [wishlistFilters, setWishlistFilters] = useState({
    search: '',
    brand: 'all',
    priority: 'all',
    scale: 'all',
    sort: 'priority'
  })

  // Fetch initial data
  useEffect(() => {
    fetchLocations()
    fetchAllCollectionData()
    fetchAllWishlistData()
    fetchCollectionPage(0, collectionFilters)
    fetchWishlistPage(0, wishlistFilters)
  }, [])

  // ========== FETCH FUNCTIONS ==========

  const fetchLocations = async () => {
    try {
      const response = await fetch(`${API_BASE}/locations.php`)
      const result = await response.json()
      if (result.data) {
        // Simpan full object, bukan cuma nama
        setLocationData(result.data)
        setCustomLocations(result.data.map(l => l.name))
      }
    } catch (err) {
      console.error('Fetch locations error:', err)
    }
  }

  // Fetch SEMUA data collection (untuk search tanpa reload)
  const fetchAllCollectionData = async () => {
    try {
      const response = await fetch(`${API_BASE}/collections.php?page=0&limit=1000`)
      const result = await response.json()
      setAllCollectionData(result.data || [])
    } catch (err) {
      console.error('Fetch all collection error:', err)
    }
  }

  // Fetch SEMUA data wishlist (untuk search tanpa reload)
  const fetchAllWishlistData = async () => {
    try {
      const response = await fetch(`${API_BASE}/wishlists.php?page=0&limit=1000`)
      const result = await response.json()
      setAllWishlistData(result.data || [])
    } catch (err) {
      console.error('Fetch all wishlist error:', err)
    }
  }

  const fetchCollectionPage = async (page, filters = collectionFilters) => {
    setLoading(true)
    try {
      const { search, brand, location, sort } = filters

      let url = `${API_BASE}/collections.php?page=${page}&limit=${ITEMS_PER_PAGE}`
      if (brand && brand !== 'all') url += `&brand=${encodeURIComponent(brand)}`
      if (location && location !== 'all') url += `&location=${encodeURIComponent(location)}`
      if (sort) url += `&sort=${sort}`

      const response = await fetch(url)
      const result = await response.json()

      // Kalau ada search, filter di frontend dari allCollectionData
      if (search) {
        const s = search.toLowerCase()
        const filtered = allCollectionData.filter(item =>
          item.brand.toLowerCase().includes(s) ||
          item.model.toLowerCase().includes(s) ||
          item.series?.toLowerCase().includes(s) ||
          item.storage_location?.toLowerCase().includes(s) ||
          item.notes?.toLowerCase().includes(s)
        )
        
        // Pagination manual
        const start = page * ITEMS_PER_PAGE
        const end = start + ITEMS_PER_PAGE
        setCollection(filtered.slice(start, end))
        setCollectionTotal(filtered.length)
        setCollectionPage(page)
      } else {
        setCollection(result.data || [])
        setCollectionTotal(result.total || 0)
        setCollectionPage(page)
      }
    } catch (err) {
      console.error('Fetch collection error:', err)
    } finally {
      setLoading(false)
    }
  }

  const fetchWishlistPage = async (page, filters = wishlistFilters) => {
    try {
      const { search, brand, priority, scale, sort } = filters

      let url = `${API_BASE}/wishlists.php?page=${page}&limit=${ITEMS_PER_PAGE}`
      if (brand && brand !== 'all') url += `&brand=${encodeURIComponent(brand)}`
      if (priority && priority !== 'all') url += `&priority=${encodeURIComponent(priority)}`
      if (scale && scale !== 'all') url += `&scale=${encodeURIComponent(scale)}`
      if (sort) url += `&sort=${sort}`

      const response = await fetch(url)
      const result = await response.json()

      // Kalau ada search, filter di frontend dari allWishlistData
      if (search) {
        const s = search.toLowerCase()
        const filtered = allWishlistData.filter(item =>
          item.brand.toLowerCase().includes(s) ||
          item.model.toLowerCase().includes(s) ||
          item.series?.toLowerCase().includes(s) ||
          item.notes?.toLowerCase().includes(s)
        )
        
        // Pagination manual
        const start = page * ITEMS_PER_PAGE
        const end = start + ITEMS_PER_PAGE
        setWishlist(filtered.slice(start, end))
        setWishlistTotal(filtered.length)
        setWishlistPage(page)
      } else {
        setWishlist(result.data || [])
        setWishlistTotal(result.total || 0)
        setWishlistPage(page)
      }
    } catch (err) {
      console.error('Fetch wishlist error:', err)
    }
  }

  const fetchItemPhotos = async (table, id) => {
    try {
      const response = await fetch(`${API_BASE}/get-photos.php?table=${table}&id=${id}`)
      const result = await response.json()
      return result.photos || []
    } catch (err) {
      console.error('Fetch photos error:', err)
      return []
    }
  }

  // ========== FILTER SETTERS ==========

  const updateCollectionFilters = (newFilters) => {
    const updatedFilters = { ...collectionFilters, ...newFilters }
    setCollectionFilters(updatedFilters)
    fetchCollectionPage(0, updatedFilters)
  }

  const updateWishlistFilters = (newFilters) => {
    const updatedFilters = { ...wishlistFilters, ...newFilters }
    setWishlistFilters(updatedFilters)
    fetchWishlistPage(0, updatedFilters)
  }

  const resetCollectionFilters = () => {
    const defaultFilters = { search: '', brand: 'all', location: 'all', sort: 'newest' }
    setCollectionFilters(defaultFilters)
    fetchCollectionPage(0, defaultFilters)
  }

  const resetWishlistFilters = () => {
    const defaultFilters = { search: '', brand: 'all', priority: 'all', scale: 'all', sort: 'priority' }
    setWishlistFilters(defaultFilters)
    fetchWishlistPage(0, defaultFilters)
  }

  const goToCollectionPage = (page) => {
    fetchCollectionPage(page - 1, collectionFilters)
  }

  const goToWishlistPage = (page) => {
    fetchWishlistPage(page - 1, wishlistFilters)
  }

  // ========== CHECK DUPLICATE (BY NUMBER) ==========

  const checkDuplicate = async (number, table) => {
    try {
      const response = await fetch(
        `${API_BASE}/check-duplicate.php?number=${encodeURIComponent(number)}&table=${table}`
      )
      const result = await response.json()
      return result
    } catch (err) {
      console.error('Check duplicate error:', err)
      return { duplicate: false }
    }
  }

  // ========== COLLECTION ACTIONS ==========

  const addToCollection = async (diecastData) => {
    try {
      if (diecastData.number) {
        const duplicateCheck = await checkDuplicate(diecastData.number, 'collections')
        if (duplicateCheck.duplicate) {
          return {
            success: false,
            message: `No. Seri "${diecastData.number}" sudah ada di Koleksi!`
          }
        }

        const wishCheck = await checkDuplicate(diecastData.number, 'wishlists')
        if (wishCheck.duplicate) {
          return {
            success: false,
            message: `No. Seri "${diecastData.number}" masih ada di Wishlist!`
          }
        }
      }

      const newItem = {
        brand: diecastData.brand,
        model: diecastData.model,
        year: diecastData.year || null,
        scale: diecastData.scale || '1:64',
        color: diecastData.color || '',
        series: diecastData.series || '',
        number: diecastData.number || '',
        condition: diecastData.condition || 'Mint in Box',
        storage_location: diecastData.storageLocation || diecastData.storage_location || '',
        notes: diecastData.notes || '',
        photos: diecastData.photos || []
      }

      const response = await fetch(`${API_BASE}/collections.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newItem)
      })

      const result = await response.json()

      if (result.success) {
        await fetchAllCollectionData()
        await fetchCollectionPage(0, collectionFilters)
        await fetchLocations()
        return { success: true, message: 'Berhasil ditambahkan ke Koleksi!' }
      } else {
        return { success: false, message: result.message || 'Gagal menyimpan!' }
      }
    } catch (err) {
      console.error('Add collection error:', err)
      return { success: false, message: 'Gagal: ' + err.message }
    }
  }

  const updateDiecast = async (id, updatedData) => {
    try {
      const response = await fetch(`${API_BASE}/collections.php`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id,
          brand: updatedData.brand,
          model: updatedData.model,
          year: updatedData.year || null,
          scale: updatedData.scale || '1:64',
          color: updatedData.color || '',
          series: updatedData.series || '',
          number: updatedData.number || '',
          condition: updatedData.condition || 'Mint in Box',
          storage_location: updatedData.storageLocation || updatedData.storage_location || '',
          notes: updatedData.notes || '',
          photos: updatedData.photos || []
        })
      })

      const result = await response.json()

      if (result.success) {
        await fetchAllCollectionData()
        await fetchCollectionPage(collectionPage, collectionFilters)
        await fetchLocations()
        return { success: true, message: 'Koleksi berhasil diupdate!' }
      } else {
        return { success: false, message: result.message || 'Gagal update!' }
      }
    } catch (err) {
      console.error('Update collection error:', err)
      return { success: false, message: 'Gagal: ' + err.message }
    }
  }

  const deleteDiecast = async (id) => {
    try {
      const response = await fetch(`${API_BASE}/collections.php?id=${id}`, { method: 'DELETE' })
      const result = await response.json()

      if (result.success) {
        await fetchAllCollectionData()
        await fetchCollectionPage(collectionPage, collectionFilters)
        return { success: true, message: 'Koleksi berhasil dihapus!' }
      } else {
        return { success: false, message: result.message || 'Gagal hapus!' }
      }
    } catch (err) {
      console.error('Delete collection error:', err)
      return { success: false, message: 'Gagal: ' + err.message }
    }
  }

  // ========== WISHLIST ACTIONS ==========

  const addToWishlist = async (diecastData) => {
    try {
      if (diecastData.number) {
        const duplicateCheck = await checkDuplicate(diecastData.number, 'wishlists')
        if (duplicateCheck.duplicate) {
          return {
            success: false,
            message: `No. Seri "${diecastData.number}" sudah ada di Wishlist!`
          }
        }

        const colCheck = await checkDuplicate(diecastData.number, 'collections')
        if (colCheck.duplicate) {
          return {
            success: false,
            message: `No. Seri "${diecastData.number}" sudah kamu punya di Koleksi!`
          }
        }
      }

      const newItem = {
        brand: diecastData.brand,
        model: diecastData.model,
        year: diecastData.year || null,
        scale: diecastData.scale || '1:64',
        color: diecastData.color || '',
        series: diecastData.series || '',
        number: diecastData.number || '',
        priority: diecastData.priority || 'medium',
        notes: diecastData.notes || '',
        photos: diecastData.photos || []
      }

      const response = await fetch(`${API_BASE}/wishlists.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newItem)
      })

      const result = await response.json()

      if (result.success) {
        await fetchAllWishlistData()
        await fetchWishlistPage(0, wishlistFilters)
        return { success: true, message: 'Berhasil ditambahkan ke Wishlist!' }
      } else {
        return { success: false, message: result.message || 'Gagal menyimpan!' }
      }
    } catch (err) {
      console.error('Add wishlist error:', err)
      return { success: false, message: 'Gagal: ' + err.message }
    }
  }

  const moveToCollection = async (wishlistItem) => {
    try {
      const response = await fetch(`${API_BASE}/move-to-collection.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ wishlist_id: wishlistItem.id })
      })

      const result = await response.json()

      if (result.success) {
        await fetchAllCollectionData()
        await fetchAllWishlistData()
        await fetchCollectionPage(0, collectionFilters)
        await fetchWishlistPage(wishlistPage, wishlistFilters)
        await fetchLocations()
        return { success: true, message: 'Berhasil dipindahkan ke Koleksi!' }
      } else {
        return { success: false, message: result.message || 'Gagal pindah!' }
      }
    } catch (err) {
      console.error('Move error:', err)
      return { success: false, message: 'Gagal: ' + err.message }
    }
  }

  const updateWishlistItem = async (id, updatedData) => {
    try {
      const response = await fetch(`${API_BASE}/wishlists.php`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id,
          brand: updatedData.brand,
          model: updatedData.model,
          year: updatedData.year || null,
          scale: updatedData.scale || '1:64',
          color: updatedData.color || '',
          series: updatedData.series || '',
          number: updatedData.number || '',
          priority: updatedData.priority || 'medium',
          storage_location: updatedData.storageLocation || updatedData.storage_location || '',
          notes: updatedData.notes || '',
          photos: updatedData.photos || []
        })
      })

      const result = await response.json()

      if (result.success) {
        await fetchAllWishlistData()
        await fetchWishlistPage(wishlistPage, wishlistFilters)
        return { success: true, message: 'Wishlist berhasil diupdate!' }
      } else {
        return { success: false, message: result.message || 'Gagal update!' }
      }
    } catch (err) {
      console.error('Update wishlist error:', err)
      return { success: false, message: 'Gagal: ' + err.message }
    }
  }

  const deleteWishlistItem = async (id) => {
    try {
      const response = await fetch(`${API_BASE}/wishlists.php?id=${id}`, { method: 'DELETE' })
      const result = await response.json()

      if (result.success) {
        await fetchAllWishlistData()
        await fetchWishlistPage(wishlistPage, wishlistFilters)
        return { success: true, message: 'Wishlist berhasil dihapus!' }
      } else {
        return { success: false, message: result.message || 'Gagal hapus!' }
      }
    } catch (err) {
      console.error('Delete wishlist error:', err)
      return { success: false, message: 'Gagal: ' + err.message }
    }
  }

  // ========== LOCATION ACTIONS ==========

  const addLocation = async (name, photo = null, description = '') => {
    const trimmed = name.trim()
    if (!trimmed) return { success: false, message: 'Nama lokasi wajib diisi!' }

    try {
      const response = await fetch(`${API_BASE}/locations.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: trimmed, photo, description })
      })

      const result = await response.json()

      if (result.success) {
        await fetchLocations()
        return { success: true, message: 'Lokasi berhasil ditambahkan!' }
      } else {
        return { success: false, message: result.message || 'Gagal menambah lokasi!' }
      }
    } catch (err) {
      console.error('Add location error:', err)
      return { success: false, message: 'Gagal: ' + err.message }
    }
  }

  const updateLocation = async (oldName, newName, photo = null, description = '') => {
    try {
      const response = await fetch(`${API_BASE}/locations.php`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ oldName, newName, photo, description })
      })

      const result = await response.json()

      if (result.success) {
        await fetchLocations()
        await fetchCollectionPage(collectionPage, collectionFilters)
        return { success: true, message: 'Lokasi berhasil diupdate!' }
      } else {
        return { success: false, message: result.message || 'Gagal update lokasi!' }
      }
    } catch (err) {
      console.error('Update location error:', err)
      return { success: false, message: 'Gagal: ' + err.message }
    }
  }

  const deleteLocation = async (name) => {
    try {
      const response = await fetch(`${API_BASE}/locations.php?name=${encodeURIComponent(name)}`, { method: 'DELETE' })
      const result = await response.json()

      if (result.success) {
        await fetchLocations()
        await fetchCollectionPage(collectionPage, collectionFilters)
        return { success: true, message: 'Lokasi berhasil dihapus!' }
      } else {
        return { success: false, message: result.message || 'Gagal hapus lokasi!' }
      }
    } catch (err) {
      console.error('Delete location error:', err)
      return { success: false, message: 'Gagal: ' + err.message }
    }
  }

  // ========== STATISTICS ==========

  const stats = useMemo(() => {
    const brandCount = {}
    collection.forEach(item => {
      brandCount[item.brand] = (brandCount[item.brand] || 0) + 1
    })

    const highCount = wishlist.filter(item => item.priority === 'high').length
    const mediumCount = wishlist.filter(item => item.priority === 'medium').length
    const lowCount = wishlist.filter(item => item.priority === 'low').length

    return {
      totalCollection: collectionTotal,
      totalWishlist: wishlistTotal,
      obtainedFromWishlist: 0,
      topBrands: Object.entries(brandCount).sort(([, a], [, b]) => b - a).slice(0, 5),
      wishlistByPriority: {
        high: highCount,
        medium: mediumCount,
        low: lowCount
      }
    }
  }, [collection, wishlist, collectionTotal, wishlistTotal])

  const value = {
    collection, wishlist, customLocations, locationData, stats, loading,
    addToCollection, updateDiecast, deleteDiecast,
    addToWishlist, moveToCollection, updateWishlistItem, deleteWishlistItem,
    addLocation, updateLocation, deleteLocation,
    collectionTotal, wishlistTotal, collectionPage, wishlistPage,
    fetchCollectionPage, fetchWishlistPage, fetchItemPhotos,
    collectionFilters, wishlistFilters,
    updateCollectionFilters, updateWishlistFilters,
    resetCollectionFilters, resetWishlistFilters,
    goToCollectionPage, goToWishlistPage,
    checkDuplicate,
    allCollectionData, allWishlistData
  }

  return (
    <DiecastContext.Provider value={value}>
      {children}
    </DiecastContext.Provider>
  )
}

export function useDiecast() {
  const context = useContext(DiecastContext)
  if (!context) throw new Error('useDiecast must be used within DiecastProvider')
  return context
}

export default DiecastContext
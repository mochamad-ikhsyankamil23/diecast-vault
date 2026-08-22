// Helper functions

// Generate unique ID
export const generateId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2)
}

// Format date
export const formatDate = (dateString) => {
  if (!dateString) return '-'
  const options = { year: 'numeric', month: 'long', day: 'numeric' }
  return new Date(dateString).toLocaleDateString('id-ID', options)
}

// Brand colors untuk tag
export const brandColors = {
  'Hot Wheels': '#2563eb',
  'Matchbox': '#f59e0b',
  'Tomica': '#ef4444',
  'Majorette': '#10b981',
  'Mini GT': '#8b5cf6',
  'Tarmac Works': '#6366f1',
  'Kyosho': '#ec4899',
  'Inno64': '#14b8a6',
  'Pop Race': '#f97316',
  'Kaido House': '#84cc16',
  'Auto World': '#95a5a6',
  'Johnny Lightning': '#d35400',
  'Greenlight': '#27ae60',
  'M2 Machines': '#c0392b',
  'default': '#64748b'
}

// Get brand color
export const getBrandColor = (brand) => {
  return brandColors[brand] || brandColors.default
}

// Default storage locations
export const defaultStorageLocations = [
  'Rak Display Utama',
  'Lemari Kaca Ruang Tamu',
  'Box Container A',
  'Box Container B',
  'Laci Kamar',
  'Meja Kerja',
  'Garasi',
  'Gudang',
  'Lainnya'
]

// Alias untuk backward compatibility
export const storageLocations = defaultStorageLocations
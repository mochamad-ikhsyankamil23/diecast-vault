import './Pagination.css'

function Pagination({ currentPage, totalPages, onPageChange }) {
  // currentPage sekarang 1-based (untuk tampilan)
  // onPageChange menerima page 1-based juga
  if (totalPages <= 1) return null

  const getPageNumbers = () => {
    const pages = []
    const maxVisible = 5
    
    if (totalPages <= maxVisible) {
      // Tampilkan semua halaman jika total <= 5
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i)
      }
    } else {
      // Selalu tampilkan halaman 1
      pages.push(1)
      
      let start = Math.max(2, currentPage - 1)
      let end = Math.min(totalPages - 1, currentPage + 1)
      
      // Sesuaikan range di dekat awal
      if (currentPage <= 2) {
        end = 4
      }
      
      // Sesuaikan range di dekat akhir
      if (currentPage >= totalPages - 1) {
        start = totalPages - 3
      }
      
      // Tambahkan dots jika ada gap setelah halaman 1
      if (start > 2) pages.push('...')
      
      // Tambahkan halaman di range
      for (let i = start; i <= end; i++) pages.push(i)
      
      // Tambahkan dots jika ada gap sebelum halaman terakhir
      if (end < totalPages - 1) pages.push('...')
      
      // Selalu tampilkan halaman terakhir
      pages.push(totalPages)
    }
    
    return pages
  }

  return (
    <div className="pagination">
      {/* Tombol Sebelumnya */}
      <button
        className="page-btn"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
      >
        Sebelumnya
      </button>
      
      {/* Nomor Halaman */}
      <div className="page-numbers">
        {getPageNumbers().map((page, index) => (
          page === '...' ? (
            <span key={`dots-${index}`} className="page-dots">...</span>
          ) : (
            <button
              key={page}
              className={`page-num ${currentPage === page ? 'active' : ''}`}
              onClick={() => onPageChange(page)}
            >
              {page}
            </button>
          )
        ))}
      </div>
      
      {/* Tombol Selanjutnya */}
      <button
        className="page-btn"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
      >
        Selanjutnya
      </button>
    </div>
  )
}

export default Pagination
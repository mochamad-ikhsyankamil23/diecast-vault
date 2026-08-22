import { useState, useEffect, useRef } from 'react'
import { NavLink, Link, useNavigate } from 'react-router-dom'
import './Navbar.css'

function Navbar() {
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [showDropdown, setShowDropdown] = useState(false)
  const dropdownRef = useRef(null)

  // Ambil user & DENGERIN perubahan localStorage
  useEffect(() => {
    const loadUser = () => {
      const currentUser = JSON.parse(localStorage.getItem('diecast-current-user') || 'null')
      setUser(currentUser)
    }
    
    loadUser()

    // Dengerin event storage & custom event
    window.addEventListener('storage', loadUser)
    window.addEventListener('user-updated', loadUser)
    
    return () => {
      window.removeEventListener('storage', loadUser)
      window.removeEventListener('user-updated', loadUser)
    }
  }, [])

  // Tutup dropdown pas klik di luar
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setShowDropdown(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('diecast-current-user')
    // Dispatch event biar semua listener langsung update
    window.dispatchEvent(new Event('user-updated'))
    setUser(null)
    setShowDropdown(false)
    navigate('/')
  }

  const navItems = [
    { path: '/collection', label: 'Koleksi' },
    { path: '/wishlist', label: 'Wishlist' },
    { path: '/storage', label: 'Lokasi' }
  ]

  return (
    <nav className="navbar">
      <div className="nav-container">
        {/* Brand */}
        <Link to="/collection" className="nav-brand">
          <h1>DiecastVault</h1>
        </Link>

        {/* Nav Links */}
        <div className="nav-links">
          {navItems.map(item => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <span className="nav-label">{item.label}</span>
            </NavLink>
          ))}
        </div>

        {/* Profile Dropdown */}
        {user && (
          <div className="profile-dropdown" ref={dropdownRef}>
            <button 
              className="profile-btn"
              onClick={() => setShowDropdown(!showDropdown)}
            >
              {/* AVATAR WRAPPER - biar gak gede */}
              <span className="profile-avatar-wrapper-nav">
                {user.photo ? (
                  <img 
                    src={user.photo} 
                    alt={user.username} 
                    className="profile-avatar-img"
                  />
                ) : (
                  <span className="profile-avatar-small">
                    {user.username ? user.username.charAt(0).toUpperCase() : '?'}
                  </span>
                )}
              </span>
              <span className="profile-name">{user.username}</span>
              <span className="dropdown-arrow">&#9662;</span>
            </button>

            {showDropdown && (
              <div className="dropdown-menu">
                <div className="dropdown-header">
                  <span className="dropdown-email">{user.email}</span>
                </div>
                <Link 
                  to="/profile" 
                  className="dropdown-item"
                  onClick={() => setShowDropdown(false)}
                >
                  Profile
                </Link>
                <button 
                  className="dropdown-item logout"
                  onClick={handleLogout}
                >
                  Keluar
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  )
}

export default Navbar
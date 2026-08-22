import { Link, useNavigate } from 'react-router-dom'
import { useState, useEffect } from 'react'
import './Landing.css'
import heroImage from '../../assets/Image_01.png'
import heroImage2 from '../../assets/Image_02.png'

function Landing() {
  const navigate = useNavigate()
  const [currentUser, setCurrentUser] = useState(null)
  const [activeSection, setActiveSection] = useState('beranda')

  useEffect(() => {
    const loadUser = () => {
      const user = JSON.parse(
        localStorage.getItem('diecast-current-user') || 'null'
      )
      setCurrentUser(user)
    }

    loadUser()

    window.addEventListener('storage', loadUser)
    window.addEventListener('user-updated', loadUser)

    return () => {
      window.removeEventListener('storage', loadUser)
      window.removeEventListener('user-updated', loadUser)
    }
  }, [])

  // Scroll spy untuk mendeteksi section yang aktif
  useEffect(() => {
    const handleScroll = () => {
      const sections = ['beranda', 'fitur', 'tentang']
      const scrollPosition = window.scrollY + 100 // Offset untuk navbar

      for (const section of sections) {
        const element = document.getElementById(section)
        if (element) {
          const { offsetTop, offsetHeight } = element
          if (
            scrollPosition >= offsetTop &&
            scrollPosition < offsetTop + offsetHeight
          ) {
            setActiveSection(section)
            break
          }
        }
      }
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handleLogout = () => {
    localStorage.removeItem('diecast-current-user')
    window.dispatchEvent(new Event('user-updated'))
    setCurrentUser(null)
    navigate('/')
  }

  const scrollToSection = (sectionId) => {
    const element = document.getElementById(sectionId)
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' })
      setActiveSection(sectionId)
    }
  }

  return (
    <div className="landing-page">
      {/* BACKGROUND */}
      <div className="landing-bg-pattern" />

      {/* FLOATING NAVBAR */}
      <header className="landing-floating-navbar">
        <div className="landing-floating-nav-inner">
          <button 
            className="landing-floating-logo"
            onClick={() => scrollToSection('beranda')}
          >
            <span className="landing-floating-logo-text">DiecastVault</span>
          </button>

          <nav className="landing-floating-nav-links">
            <button 
              className={`landing-floating-nav-link ${activeSection === 'beranda' ? 'active' : ''}`}
              onClick={() => scrollToSection('beranda')}
            >
              Beranda
            </button>
            <button 
              className={`landing-floating-nav-link ${activeSection === 'fitur' ? 'active' : ''}`}
              onClick={() => scrollToSection('fitur')}
            >
              Fitur
            </button>
            <button 
              className={`landing-floating-nav-link ${activeSection === 'tentang' ? 'active' : ''}`}
              onClick={() => scrollToSection('tentang')}
            >
              Tentang
            </button>
          </nav>

          <div className="landing-floating-actions">
            {currentUser ? (
              <>
                <Link to="/collection" className="landing-floating-action-link">Koleksi</Link>
                <Link to="/wishlist" className="landing-floating-action-link">Wishlist</Link>
                <Link to="/storage" className="landing-floating-action-link">Lokasi</Link>
                <button onClick={handleLogout} className="landing-floating-logout">Keluar</button>
              </>
            ) : (
              <Link to="/login" className="landing-floating-login">
                Masuk
              </Link>
            )}
          </div>
        </div>
      </header>

      <main>
        {/* HERO */}
        <section id="beranda" className="landing-hero">
          <div className="landing-hero-inner">
            <div className="landing-hero-content">
              <div className="landing-hero-badge">
                <span className="landing-badge-dot" />
                DIECAST COLLECTION MANAGEMENT
              </div>

              <h1>
                Koleksi Diecast.<br />
                <span>Lebih Teratur.</span>
              </h1>

              <p className="landing-hero-description">
                Simpan, kelola, dan lacak seluruh koleksi
                diecast Anda dalam satu tempat yang
                sederhana dan terorganisir.
              </p>

              <div className="landing-hero-btns">
                <Link to="/collection" className="landing-btn-primary">
                  Mulai Koleksi 
                </Link>
              </div>
            </div>

            <div className="landing-hero-visual">
              <div className="landing-image-backdrop" />
              <div className="landing-image-label landing-image-label-top">
                <span>COLLECTION</span> <strong>01</strong>
              </div>
              <img
                src={heroImage}
                alt="DiecastVault Collection"
                className="landing-hero-image"
              />
              <div className="landing-image-label landing-image-label-bottom">
                <span>ORGANIZE</span>
                <span>YOUR CARS</span>
              </div>
            </div>
          </div>

          <div className="landing-hero-bottom">
            <div className="landing-mini-stat"><strong>01</strong><span>Koleksi</span></div>
            <div className="landing-mini-divider" />
            <div className="landing-mini-stat"><strong>02</strong><span>Wishlist</span></div>
            <div className="landing-mini-divider" />
            <div className="landing-mini-stat"><strong>03</strong><span>Lokasi</span></div>
            <div className="landing-mini-divider" />
            <div className="landing-mini-stat"><strong>∞</strong><span>Possibilities</span></div>
          </div>
        </section>

        {/* FEATURES */}
        <section id="fitur" className="landing-features-section">
          <div className="landing-section-header">
            <div>
              <span className="landing-section-label">FEATURES</span>
              <h2>
                Semua koleksi,<br />
                <span>di satu tempat.</span>
              </h2>
            </div>
            <p>
              Tidak perlu lagi mengingat satu per satu
              koleksi yang Anda punya. DiecastVault
              membantu Anda mengorganisir semuanya.
            </p>
          </div>

          <div className="landing-about-grid">
            <div className="landing-feature landing-feature-main">
              <div className="landing-feature-number">01</div>
              <div className="landing-feature-content">
                <h3>Manajemen Koleksi</h3>
                <p>
                  Catat setiap diecast dengan informasi
                  lengkap seperti brand, model, seri,
                  nomor, warna, kondisi, hingga foto.
                </p>
              </div>
              <div className="landing-feature-arrow">→</div>
            </div>

            <div className="landing-feature">
              <div className="landing-feature-number">02</div>
              <h3>Pelacakan Lokasi</h3>
              <p>
                Ketahui di mana setiap diecast disimpan
                tanpa harus mencarinya satu per satu.
              </p>
            </div>

            <div className="landing-feature">
              <div className="landing-feature-number">03</div>
              <h3>Wishlist Prioritas</h3>
              <p>
                Simpan daftar diecast incaran dan tentukan
                mana yang menjadi prioritas Anda.
              </p>
            </div>

            <div className="landing-feature">
              <div className="landing-feature-number">04</div>
              <h3>Upload Foto</h3>
              <p>
                Dokumentasikan koleksi dengan foto dari
                berbagai angle agar setiap detail tersimpan.
              </p>
            </div>

            <div className="landing-feature">
              <div className="landing-feature-number">05</div>
              <h3>Pencarian Cepat</h3>
              <p>
                Temukan koleksi dengan cepat menggunakan
                pencarian dan filter.
              </p>
            </div>

            <div className="landing-feature">
              <div className="landing-feature-number">06</div>
              <h3>Data Terorganisir</h3>
              <p>
                Semua informasi koleksi tersimpan rapi
                dan mudah diakses kapan saja.
              </p>
            </div>
          </div>
        </section>

        {/* ABOUT */}
        <section id="tentang" className="landing-about-detail">
          <div className="landing-about-detail-inner">
            <div className="landing-about-detail-label">ABOUT DIECASTVAULT</div>
            <h2>
              Bukan sekadar<br />
              <span>menyimpan diecast.</span>
            </h2>
            <p>
              DiecastVault adalah aplikasi manajemen
              koleksi yang dirancang untuk membantu
              kolektor mengelola seluruh diecast mereka
              secara lebih terstruktur.
            </p>
            <p>
              Mulai dari mencatat koleksi, menyimpan foto,
              menentukan lokasi penyimpanan, hingga
              mengatur wishlist — semuanya dapat dilakukan
              dalam satu aplikasi.
            </p>
          </div>

          <div className="landing-about-side">
            <div className="landing-about-line" />
            <span>COLLECT</span>
            <span>ORGANIZE</span>
            <span>ENJOY</span>
          </div>
        </section>

        {/* CTA - DENGAN GAMBAR */}
        <section className="landing-cta">
          <div className="landing-cta-inner">
            {/* KIRI - TEXT */}
            <div className="landing-cta-text">
              <span className="landing-section-label">START YOUR COLLECTION</span>
              <h2>
                Siap mengelola<br />
                <span>koleksi Anda?</span>
              </h2>
              <p>
                Jadikan koleksi diecast Anda lebih teratur,
                mudah ditemukan, dan menyenangkan untuk
                dikelola.
              </p>
              <Link to="/collection" className="landing-btn-primary landing-btn-cta">
                Mulai Sekarang 
              </Link>
            </div>

            {/* KANAN - GAMBAR */}
            <div className="landing-cta-visual">
              <img
                src={heroImage2}
                alt="Start Your Collection"
                className="landing-cta-image"
              />
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="landing-footer">
        <div className="landing-footer-inner">
          <button 
            className="landing-logo"
            onClick={() => scrollToSection('beranda')}
          >
            <span>DiecastVault</span>
          </button>
          <p>Aplikasi Manajemen Koleksi Diecast</p>
          <span>© 2026 DiecastVault</span>
        </div>
      </footer>
    </div>
  )
}

export default Landing
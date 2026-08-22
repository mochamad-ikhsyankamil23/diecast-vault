import { BrowserRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom'
import { useEffect } from 'react'
import { DiecastProvider, useDiecast } from './context/DiecastContext'
import { ToastProvider } from './components/Toast/Toast'
import Navbar from './components/Navbar/Navbar'
import Landing from './pages/Landing/Landing'
import Login from './pages/Login/Login'
import Profile from './pages/Profile/Profile'
import Collection from './pages/Collection'
import Wishlist from './pages/Wishlist'
import Storage from './pages/Storage'
import './styles/App.css'

// Scroll to top on route change
function ScrollToTop() {
  const { pathname } = useLocation()
  
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [pathname])
  
  return null
}

// Cek login dari localStorage
function isLoggedIn() {
  return !!localStorage.getItem('diecast-current-user')
}

// Protected Route - kalau belum login, lempar ke /login
function ProtectedRoute({ children }) {
  if (!isLoggedIn()) {
    return <Navigate to="/login" replace />
  }
  return children
}

// Landing Route - kalau udah login, lempar ke /collection
function LandingRoute({ children }) {
  if (isLoggedIn()) {
    return <Navigate to="/collection" replace />
  }
  return children
}

// Login Route - kalau udah login, lempar ke /collection
function LoginRoute({ children }) {
  if (isLoggedIn()) {
    return <Navigate to="/collection" replace />
  }
  return children
}

// Footer component
function Footer() {
  return (
    <footer className="app-footer">
      <p>
        <strong>DiecastVault</strong> v1.0 &bull; 
        Data tersimpan aman di database
      </p>
    </footer>
  )
}

// Layout dengan Navbar + Loading/Error handling
function MainLayout({ children }) {
  const { loading, error, fetchData } = useDiecast()

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner"></div>
        <h2>Memuat data...</h2>
        <p>Menghubungkan ke database</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="loading-screen">
        <span className="empty-icon">!</span>
        <h2>Gagal Memuat Data</h2>
        <p style={{ color: '#ef4444', maxWidth: '400px', textAlign: 'center' }}>{error}</p>
        <button 
          className="btn-primary" 
          onClick={fetchData}
          style={{ marginTop: '16px' }}
        >
          Coba Lagi
        </button>
      </div>
    )
  }

  return (
    <div className="app">
      <Navbar />
      <main className="main-content">
        {children}
      </main>
      <Footer />
    </div>
  )
}

function App() {
  return (
    <BrowserRouter
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true
      }}
    >
      <DiecastProvider>
        <ToastProvider>
          <ScrollToTop />
          <Routes>
            {/* Landing - hanya kalau BELUM login */}
            <Route 
              path="/" 
              element={
                <LandingRoute>
                  <Landing />
                </LandingRoute>
              } 
            />

            {/* Login - hanya kalau BELUM login */}
            <Route 
              path="/login" 
              element={
                <LoginRoute>
                  <Login />
                </LoginRoute>
              } 
            />

            {/* Protected routes - butuh login */}
            <Route
              path="/collection"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <Collection />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/wishlist"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <Wishlist />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/storage"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <Storage />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <MainLayout>
                    <Profile />
                  </MainLayout>
                </ProtectedRoute>
              }
            />
            
            {/* 404 - redirect ke landing atau collection */}
            <Route path="*" element={
              isLoggedIn() ? (
                <Navigate to="/collection" replace />
              ) : (
                <Navigate to="/" replace />
              )
            } />
          </Routes>
        </ToastProvider>
      </DiecastProvider>
    </BrowserRouter>
  )
}

export default App
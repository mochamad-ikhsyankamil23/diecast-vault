import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import './Login.css'

function Login() {
  const navigate = useNavigate()
  const [isRegister, setIsRegister] = useState(false)
  const [formData, setFormData] = useState({ 
    username: '', 
    email: '', 
    password: '',
    confirmPassword: ''
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }))
    setError('')
  }

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')

    if (!formData.email || !formData.password) {
      setError('Email & password wajib diisi!')
      return
    }

    setLoading(true)

    try {
      const response = await fetch('http://localhost/diecast-vault/api/auth.php?action=login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          email: formData.email, 
          password: formData.password 
        })
      })

      const result = await response.json()

      if (result.success) {
        localStorage.setItem('diecast-current-user', JSON.stringify(result.user))
        navigate('/collection')
      } else {
        setError(result.message || 'Email atau password salah!')
      }
    } catch (err) {
      console.error('Login error:', err)
      setError('Gagal terhubung ke server!')
    } finally {
      setLoading(false)
    }
  }

  const handleRegister = async (e) => {
    e.preventDefault()
    setError('')

    if (!formData.username || !formData.email || !formData.password) {
      setError('Semua field wajib diisi!')
      return
    }

    if (formData.password.length < 6) {
      setError('Password minimal 6 karakter!')
      return
    }

    if (formData.password !== formData.confirmPassword) {
      setError('Password tidak cocok!')
      return
    }

    setLoading(true)

    try {
      const response = await fetch('http://localhost/diecast-vault/api/auth.php?action=register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: formData.username,
          email: formData.email,
          password: formData.password
        })
      })

      const result = await response.json()

      if (result.success) {
        localStorage.setItem('diecast-current-user', JSON.stringify(result.user))
        navigate('/collection')
      } else {
        setError(result.message || 'Gagal mendaftar!')
      }
    } catch (err) {
      console.error('Register error:', err)
      setError('Gagal terhubung ke server!')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-header">
          <h1>DiecastVault</h1>
          <p>{isRegister ? 'Buat akun baru' : 'Masuk ke akun Anda'}</p>
        </div>

        {error && <div className="login-error">{error}</div>}

        <form onSubmit={isRegister ? handleRegister : handleLogin}>
          {isRegister && (
            <div className="form-group">
              <label>Username</label>
              <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                placeholder="Nama pengguna"
                required
                autoFocus
              />
            </div>
          )}

          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="email@example.com"
              required
              autoFocus={!isRegister}
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <div className="password-wrapper">
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="********"
                required
                minLength={6}
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                title={showPassword ? 'Sembunyikan Password' : 'Lihat Password'}
              >
                {showPassword ? (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                    <line x1="1" y1="1" x2="23" y2="23" />
                  </svg>
                ) : (
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          {isRegister && (
            <div className="form-group">
              <label>Konfirmasi Password</label>
              <input
                type={showPassword ? 'text' : 'password'}
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="Ulangi password"
                required
                minLength={6}
              />
            </div>
          )}

          <button type="submit" className="login-btn" disabled={loading}>
            {loading ? 'Memproses...' : isRegister ? 'Daftar' : 'Masuk'}
          </button>
        </form>

        <div className="login-footer">
          {isRegister ? (
            <p>
              Sudah punya akun?{' '}
              <span 
                onClick={() => {
                  setIsRegister(false)
                  setError('')
                  setFormData(prev => ({ ...prev, confirmPassword: '' }))
                }} 
                className="toggle-link"
              >
                Masuk
              </span>
            </p>
          ) : (
            <p>
              Belum punya akun?{' '}
              <span 
                onClick={() => {
                  setIsRegister(true)
                  setError('')
                }} 
                className="toggle-link"
              >
                Daftar
              </span>
            </p>
          )}
        </div>

        <div className="login-back">
          <Link to="/" className="back-link">
            &larr; Kembali ke Beranda
          </Link>
        </div>
      </div>
    </div>
  )
}

export default Login
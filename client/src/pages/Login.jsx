import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { validateEmail } from '../utils/validation'
import './Login.css'

const SAVED_EMAIL_KEY = 'savedEmail'

const initialForm = {
  email: '',
  password: '',
}

function Login() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [form, setForm] = useState(initialForm)
  const [saveEmail, setSaveEmail] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [activeTab, setActiveTab] = useState('member')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })

  useEffect(() => {
    const savedEmail = localStorage.getItem(SAVED_EMAIL_KEY)
    if (savedEmail) {
      setForm((prev) => ({ ...prev, email: savedEmail }))
      setSaveEmail(true)
    }
  }, [])

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setMessage({ type: '', text: '' })

    if (!form.email || !form.password) {
      setMessage({ type: 'error', text: '이메일과 비밀번호를 입력해 주세요.' })
      setLoading(false)
      return
    }

    const emailError = validateEmail(form.email)
    if (emailError) {
      setMessage({ type: 'error', text: emailError })
      setLoading(false)
      return
    }

    try {
      const user = await login(form.email, form.password)

      if (saveEmail) {
        localStorage.setItem(SAVED_EMAIL_KEY, form.email)
      } else {
        localStorage.removeItem(SAVED_EMAIL_KEY)
      }

      setMessage({ type: 'success', text: `${user.name}님, 로그인되었습니다.` })

      setTimeout(() => {
        navigate('/')
      }, 800)
    } catch (error) {
      setMessage({ type: 'error', text: error.message })
    } finally {
      setLoading(false)
    }
  }

  const isFormFilled = form.email.trim() && form.password.trim()

  return (
    <div className="login-page">
      <div className="login-container">
        <h1 className="login-title">로그인</h1>

        <p className="login-intro">
          아이디와 비밀번호 입력하기 귀찮으시죠?
          <br />
          1초 회원가입으로 입력없이 간편하게 로그인 하세요.
        </p>

        <button type="button" className="kakao-button">
          <span className="kakao-icon">💬</span>
          카카오 1초 로그인/회원가입
        </button>

        <div className="login-banner">
          <div className="login-banner-art" aria-hidden="true">
            <span>🎟️</span>
            <span>💝</span>
            <span>🎁</span>
          </div>
        </div>

        <p className="login-benefit">
          <strong>1초만에 가입하고</strong>
          <br />
          다양한 혜택을 받아보세요!
        </p>

        <div className="login-divider">
          <span>또는</span>
        </div>

        <div className="login-tabs">
          <button
            type="button"
            className={activeTab === 'member' ? 'active' : ''}
            onClick={() => setActiveTab('member')}
          >
            기존 회원이세요?
          </button>
          <button
            type="button"
            className={activeTab === 'guest' ? 'active' : ''}
            onClick={() => setActiveTab('guest')}
          >
            비회원 배송조회
          </button>
        </div>

        {activeTab === 'member' ? (
          <form className="login-form" onSubmit={handleSubmit}>
            <div className="login-input-wrap">
              <input
                id="email"
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="이메일"
                autoComplete="email"
              />
            </div>

            <div className="login-input-wrap password-wrap">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={form.password}
                onChange={handleChange}
                placeholder="비밀번호"
                autoComplete="current-password"
              />
              <button
                type="button"
                className="password-toggle"
                aria-label={showPassword ? '비밀번호 숨기기' : '비밀번호 보기'}
                onClick={() => setShowPassword((prev) => !prev)}
              >
                {showPassword ? '🙈' : '👁️'}
              </button>
            </div>

            <label className="save-email">
              <input
                type="checkbox"
                checked={saveEmail}
                onChange={(event) => setSaveEmail(event.target.checked)}
              />
              아이디저장
            </label>

            {message.text && (
              <p className={`login-message ${message.type}`}>{message.text}</p>
            )}

            <button
              type="submit"
              className={`login-submit ${isFormFilled ? 'active' : ''}`}
              disabled={loading || !isFormFilled}
            >
              {loading ? '로그인 중...' : '기존 회원 로그인'}
            </button>

            <div className="login-links">
              <div className="login-links-left">
                <button type="button">아이디 찾기</button>
                <span>|</span>
                <button type="button">비밀번호 찾기</button>
              </div>
              <Link to="/signup">회원가입</Link>
            </div>
          </form>
        ) : (
          <div className="guest-panel">
            <p>비회원 배송조회 기능은 준비 중입니다.</p>
            <button type="button" className="login-submit" onClick={() => setActiveTab('member')}>
              로그인으로 돌아가기
            </button>
          </div>
        )}

        <div className="login-divider">
          <span>또는</span>
        </div>

        <div className="social-login">
          <button type="button" className="social-button naver" aria-label="네이버 로그인">
            N
          </button>
          <button type="button" className="social-button facebook" aria-label="페이스북 로그인">
            f
          </button>
        </div>

        <p className="login-footer">
          1초 회원가입은 카카오톡, 네이버, 페이스북, Apple ID로도 가능합니다.
          <br />
          해당 계정으로 로그인 시 자동 회원가입됩니다.
        </p>
      </div>
    </div>
  )
}

export default Login

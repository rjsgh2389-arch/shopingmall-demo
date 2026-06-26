import { useState } from 'react'
import { Link } from 'react-router-dom'
import Header from '../components/Header'
import { signupUser } from '../api/users'
import {
  MAX_PASSWORD_LENGTH,
  MIN_PASSWORD_LENGTH,
  validateSignupForm,
} from '../utils/validation'

const initialForm = {
  email: '',
  name: '',
  password: '',
  user_type: 'customer',
  address: '',
}

function Signup() {
  const [form, setForm] = useState(initialForm)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setMessage({ type: '', text: '' })

    const validationErrors = validateSignupForm({
      email: form.email,
      password: form.password,
    })

    if (validationErrors.length > 0) {
      setMessage({ type: 'error', text: validationErrors.join(' ') })
      setLoading(false)
      return
    }

    try {
      const payload = {
        email: form.email,
        name: form.name,
        password: form.password,
        user_type: form.user_type,
      }

      if (form.address.trim()) {
        payload.address = form.address.trim()
      }

      await signupUser(payload)

      setMessage({ type: 'success', text: '회원가입이 완료되었습니다.' })
      setForm(initialForm)
    } catch (error) {
      setMessage({ type: 'error', text: error.message })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page">
      <Header />

      <div className="breadcrumb">
        <Link to="/">홈</Link>
        <span>&gt;</span>
        <span>회원가입</span>
      </div>

      <main className="page-main signup-main">
        <h1 className="page-title">회원가입</h1>

        <form className="signup-form" onSubmit={handleSubmit}>
          <div className="form-row">
            <label htmlFor="email">이메일</label>
            <input
              id="email"
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="example@email.com"
              required
            />
            <p className="field-hint">올바른 이메일 형식으로 입력해 주세요.</p>
          </div>

          <div className="form-row">
            <label htmlFor="name">이름</label>
            <input
              id="name"
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="이름을 입력하세요"
              required
            />
          </div>

          <div className="form-row">
            <label htmlFor="password">비밀번호</label>
            <input
              id="password"
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="비밀번호를 입력하세요"
              minLength={MIN_PASSWORD_LENGTH}
              maxLength={MAX_PASSWORD_LENGTH}
              required
            />
            <p className="field-hint">
              {MIN_PASSWORD_LENGTH}~{MAX_PASSWORD_LENGTH}자 사이로 입력해 주세요.
            </p>
          </div>

          <div className="form-row">
            <label htmlFor="user_type">회원 유형</label>
            <select
              id="user_type"
              name="user_type"
              value={form.user_type}
              onChange={handleChange}
              required
            >
              <option value="customer">customer</option>
              <option value="admin">admin</option>
            </select>
          </div>

          <div className="form-row">
            <label htmlFor="address">
              주소 <span className="optional-text">(선택)</span>
            </label>
            <input
              id="address"
              type="text"
              name="address"
              value={form.address}
              onChange={handleChange}
              placeholder="주소를 입력하세요"
            />
          </div>

          {message.text && (
            <p className={`form-message ${message.type}`}>{message.text}</p>
          )}

          <button type="submit" className="primary-button full-width" disabled={loading}>
            {loading ? '가입 중...' : '가입하기'}
          </button>
        </form>

        <Link to="/" className="text-link">
          메인으로 돌아가기
        </Link>
      </main>
    </div>
  )
}

export default Signup

import { useEffect, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import AdminLayout from '../components/admin/AdminLayout'
import CloudinaryUpload from '../components/CloudinaryUpload'
import { createProduct, fetchCategories } from '../api/products'
import { useAuth } from '../context/AuthContext'
import './Admin.css'

const initialForm = {
  sku: '',
  name: '',
  price: '',
  category: '',
  image: '',
  description: '',
}

function AdminProductCreate() {
  const { token } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState(initialForm)
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const data = await fetchCategories()
        setCategories(data)
        if (data.length > 0) {
          setForm((prev) => ({ ...prev, category: prev.category || data[0] }))
        }
      } catch (err) {
        setMessage({ type: 'error', text: err.message })
      }
    }

    loadCategories()
  }, [])

  const handleChange = (event) => {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setMessage({ type: '', text: '' })

    if (!form.image.trim()) {
      setMessage({ type: 'error', text: '상품 이미지를 업로드해 주세요.' })
      setLoading(false)
      return
    }

    try {
      const payload = {
        sku: form.sku.trim(),
        name: form.name.trim(),
        price: Number(form.price),
        category: form.category,
        image: form.image.trim(),
      }

      if (form.description.trim()) {
        payload.description = form.description.trim()
      }

      await createProduct(token, payload)
      navigate('/admin/products')
    } catch (error) {
      setMessage({ type: 'error', text: error.message })
    } finally {
      setLoading(false)
    }
  }

  return (
    <AdminLayout>
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">상품 등록</h1>
          <p className="admin-page-desc">새 상품 정보를 입력해 주세요.</p>
        </div>
        <Link to="/admin/products" className="admin-secondary-btn">
          목록으로
        </Link>
      </div>

      <div className="admin-subnav">
        <NavLink to="/admin/products" end className="admin-subnav-item">
          상품 목록
        </NavLink>
        <NavLink to="/admin/products/new" className="admin-subnav-item">
          상품 등록
        </NavLink>
      </div>

      <section className="dash-card admin-form-card">
        <form className="admin-form" onSubmit={handleSubmit}>
          <div className="admin-form-row">
            <label htmlFor="sku">SKU *</label>
            <input
              id="sku"
              name="sku"
              value={form.sku}
              onChange={handleChange}
              placeholder="예: SHIRT-001"
              required
            />
          </div>

          <div className="admin-form-row">
            <label htmlFor="name">상품 이름 *</label>
            <input
              id="name"
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="상품 이름을 입력하세요"
              required
            />
          </div>

          <div className="admin-form-grid">
            <div className="admin-form-row">
              <label htmlFor="price">상품 가격 *</label>
              <input
                id="price"
                name="price"
                type="number"
                min="0"
                value={form.price}
                onChange={handleChange}
                placeholder="0"
                required
              />
            </div>

            <div className="admin-form-row">
              <label htmlFor="category">카테고리 *</label>
              <select
                id="category"
                name="category"
                value={form.category}
                onChange={handleChange}
                required
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <CloudinaryUpload
            value={form.image}
            onChange={(url) => setForm((prev) => ({ ...prev, image: url }))}
          />

          <div className="admin-form-row">
            <label htmlFor="description">상품 설명</label>
            <textarea
              id="description"
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="상품 설명을 입력하세요 (선택)"
              rows={5}
            />
          </div>

          {message.text && (
            <p className={`admin-form-message ${message.type}`}>{message.text}</p>
          )}

          <div className="admin-form-actions">
            <Link to="/admin/products" className="admin-secondary-btn">
              취소
            </Link>
            <button type="submit" className="admin-primary-btn" disabled={loading}>
              {loading ? '등록 중...' : '상품 등록'}
            </button>
          </div>
        </form>
      </section>
    </AdminLayout>
  )
}

export default AdminProductCreate

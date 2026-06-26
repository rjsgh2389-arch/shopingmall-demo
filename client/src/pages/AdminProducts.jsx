import { useCallback, useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import AdminLayout from '../components/admin/AdminLayout'
import { fetchCategories, fetchProducts } from '../api/products'
import './Admin.css'

const PAGE_SIZE = 2

function AdminProducts() {
  const location = useLocation()
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [categoryFilter, setCategoryFilter] = useState('')
  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState({
    page: 1,
    limit: PAGE_SIZE,
    total: 0,
    totalPages: 1,
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadProducts = useCallback(async () => {
    setLoading(true)
    setError('')

    try {
      const { products: data, pagination: pageInfo } = await fetchProducts({
        category: categoryFilter || undefined,
        page,
        limit: PAGE_SIZE,
      })

      setProducts(data)
      setPagination(pageInfo)
    } catch (err) {
      setProducts([])
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [categoryFilter, page])

  useEffect(() => {
    const loadCategories = async () => {
      try {
        const data = await fetchCategories()
        setCategories(data)
      } catch {
        setCategories([])
      }
    }

    loadCategories()
  }, [])

  useEffect(() => {
    if (location.pathname === '/admin/products') {
      loadProducts()
    }
  }, [location.pathname, loadProducts])

  const handleCategoryChange = (event) => {
    setCategoryFilter(event.target.value)
    setPage(1)
  }

  const handlePrevPage = () => {
    setPage((prev) => Math.max(1, prev - 1))
  }

  const handleNextPage = () => {
    setPage((prev) => Math.min(pagination.totalPages, prev + 1))
  }

  return (
    <AdminLayout>
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">상품 관리</h1>
          <p className="admin-page-desc">
            서버 API(`/api/products`)에서 상품 데이터를 페이지당 {PAGE_SIZE}개씩 불러옵니다.
          </p>
        </div>
        <Link to="/admin/products/new" className="admin-primary-btn">
          + 상품 등록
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

      <section className="dash-card">
        <header className="dash-card-header">
          <h2>상품 목록</h2>
          <div className="admin-products-toolbar">
            <select
              className="admin-filter-select"
              value={categoryFilter}
              onChange={handleCategoryChange}
              aria-label="카테고리 필터"
            >
              <option value="">전체 카테고리</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="admin-secondary-btn"
              onClick={loadProducts}
              disabled={loading}
            >
              새로고침
            </button>
            <span className="dash-member-summary">총 {pagination.total}개</span>
          </div>
        </header>

        {loading && <p className="admin-message">서버에서 상품 목록을 불러오는 중...</p>}
        {error && <p className="admin-message error">{error}</p>}

        {!loading && !error && pagination.total === 0 && (
          <div className="admin-empty">
            <p>등록된 상품이 없습니다.</p>
            <Link to="/admin/products/new" className="admin-primary-btn">
              첫 상품 등록하기
            </Link>
          </div>
        )}

        {!loading && !error && products.length > 0 && (
          <>
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>이미지</th>
                    <th>SKU</th>
                    <th>상품명</th>
                    <th>카테고리</th>
                    <th>가격</th>
                    <th>설명</th>
                    <th>등록일</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((product) => (
                    <tr key={product._id}>
                      <td>
                        <img
                          src={product.image}
                          alt={product.name}
                          className="product-thumb"
                        />
                      </td>
                      <td>{product.sku}</td>
                      <td>{product.name}</td>
                      <td>{product.category}</td>
                      <td>{product.price.toLocaleString('ko-KR')}원</td>
                      <td>{product.description || '-'}</td>
                      <td>{new Date(product.createdAt).toLocaleDateString('ko-KR')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="admin-pagination">
              <button
                type="button"
                className="admin-secondary-btn"
                onClick={handlePrevPage}
                disabled={page <= 1 || loading}
              >
                이전
              </button>
              <span className="admin-pagination-info">
                {pagination.page} / {pagination.totalPages} 페이지
              </span>
              <button
                type="button"
                className="admin-secondary-btn"
                onClick={handleNextPage}
                disabled={page >= pagination.totalPages || loading}
              >
                다음
              </button>
            </div>
          </>
        )}
      </section>
    </AdminLayout>
  )
}

export default AdminProducts

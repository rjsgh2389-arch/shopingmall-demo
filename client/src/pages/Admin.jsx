import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import AdminLayout from '../components/admin/AdminLayout'
import { fetchUsers } from '../api/users'
import { useAuth } from '../context/AuthContext'
import {
  dashboardStats,
  formatCurrency,
  inquiryItems,
  inquiryTabs,
} from '../data/adminDashboard'
import './Admin.css'

function StatBlock({ label, value, highlight }) {
  return (
    <div className={`dash-stat ${highlight ? 'highlight' : ''}`}>
      <span className="dash-stat-label">{label}</span>
      <strong className="dash-stat-value">{value}</strong>
    </div>
  )
}

function FlowStep({ label, value }) {
  return (
    <div className="dash-flow-step">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  )
}

function Admin() {
  const { token } = useAuth()
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [activeTab, setActiveTab] = useState('전체')

  const { sales, settlement, cancelReturn, delay, products, reviews } = dashboardStats

  useEffect(() => {
    const loadUsers = async () => {
      try {
        const data = await fetchUsers(token)
        setUsers(data)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    if (token) {
      loadUsers()
    }
  }, [token])

  const adminCount = users.filter((item) => item.user_type === 'admin').length
  const customerCount = users.filter((item) => item.user_type === 'customer').length

  return (
    <AdminLayout>
      <div className="admin-dashboard">
        <section className="dash-row dash-row-main">
          <article className="dash-card dash-card-wide">
            <header className="dash-card-header">
              <h2>판매 관리</h2>
              <a href="#sales">판매 관리 바로가기</a>
            </header>
            <div className="dash-flow">
              <FlowStep label="신규주문" value={sales.newOrders} />
              <span className="dash-arrow">›</span>
              <FlowStep label="배송준비" value={sales.preparing} />
              <span className="dash-arrow">›</span>
              <FlowStep label="배송중" value={sales.shipping} />
              <span className="dash-arrow">›</span>
              <FlowStep label="배송완료" value={sales.delivered} />
              <span className="dash-arrow">›</span>
              <FlowStep label="구매확정" value={sales.confirmed} />
            </div>
            <div className="dash-sub-stats">
              <StatBlock label="미처리" value={sales.pending} highlight />
              <StatBlock label="오늘발송" value={sales.todayShipment} />
              <StatBlock label="오늘배송" value={sales.todayDelivery} />
              <StatBlock label="배송예약" value={sales.deliveryReservation} />
              <StatBlock label="배송보증" value={sales.guarantee} />
              <StatBlock label="선물수락대기" value={sales.giftPending} />
              <StatBlock label="선물수락완료" value={sales.giftAccepted} />
            </div>
          </article>

          <article className="dash-card">
            <header className="dash-card-header">
              <h2>정산 관리</h2>
              <a href="#settlement">정산 관리 바로가기</a>
            </header>
            <div className="dash-settlement">
              <div className="dash-settlement-item">
                <span>오늘정산</span>
                <strong>{formatCurrency(settlement.today)}원</strong>
              </div>
              <div className="dash-settlement-item">
                <span>정산예정</span>
                <strong>{formatCurrency(settlement.scheduled)}원</strong>
              </div>
              <div className="dash-settlement-item">
                <span>비즈월렛</span>
                <strong>{formatCurrency(settlement.wallet)}원</strong>
              </div>
            </div>
          </article>
        </section>

        <section className="dash-row dash-row-grid">
          <article className="dash-card">
            <header className="dash-card-header">
              <h2>취소·반품·교환</h2>
              <a href="#cancel">취소·반품·교환 바로가기</a>
            </header>
            <div className="dash-mini-grid">
              <StatBlock label="취소요청" value={cancelReturn.cancelRequest} highlight />
              <StatBlock label="반품요청" value={cancelReturn.returnRequest} />
              <StatBlock label="반품수거완료" value={cancelReturn.returnCollected} />
              <StatBlock label="교환요청" value={cancelReturn.exchangeRequest} />
            </div>
          </article>

          <article className="dash-card">
            <header className="dash-card-header">
              <h2>판매 지연</h2>
              <a href="#delay">판매 지연 바로가기</a>
            </header>
            <div className="dash-mini-grid">
              <StatBlock label="발송지연" value={delay.shipment} />
              <StatBlock label="취소지연" value={delay.cancel} />
              <StatBlock label="반품지연" value={delay.return} />
              <StatBlock label="교환지연" value={delay.exchange} />
            </div>
          </article>

          <article className="dash-card">
            <header className="dash-card-header">
              <h2>상품 관리</h2>
              <Link to="/admin/products">상품 관리 바로가기</Link>
            </header>
            <div className="dash-mini-grid">
              <StatBlock label="판매중 상품" value={products.onSale} />
              <StatBlock label="품절 상품" value={products.soldOut} />
              <StatBlock label="수정요청 상품" value={products.editRequest} />
              <StatBlock label="그룹상품 전환 가능" value={products.groupConvert} />
            </div>
          </article>

          <article className="dash-card">
            <header className="dash-card-header">
              <h2>리뷰 현황</h2>
              <a href="#reviews">리뷰 현황 바로가기</a>
            </header>
            <div className="dash-mini-grid dash-mini-grid-2">
              <StatBlock label="새로 작성된 리뷰" value={reviews.newReviews} />
              <StatBlock label="낮은 평점 리뷰" value={reviews.lowRating} highlight />
            </div>
          </article>
        </section>

        <section className="dash-card dash-inquiry-card">
          <header className="dash-card-header">
            <h2>문의/리뷰</h2>
            <a href="#inquiry">문의/리뷰 바로가기</a>
          </header>

          <div className="dash-tabs">
            {inquiryTabs.map((tab) => (
              <button
                key={tab}
                type="button"
                className={`dash-tab ${activeTab === tab ? 'active' : ''}`}
                onClick={() => setActiveTab(tab)}
              >
                {tab}
              </button>
            ))}
          </div>

          <ul className="dash-inquiry-list">
            {inquiryItems.map((item) => (
              <li key={item.id} className="dash-inquiry-item">
                <div className="dash-inquiry-meta">
                  <span className="dash-inquiry-type">{item.type}</span>
                  <span className="dash-inquiry-date">{item.date}</span>
                  {item.status === 'new' && <span className="dash-badge-new">NEW</span>}
                </div>
                <div className="dash-inquiry-body">
                  <div className="dash-inquiry-thumb" />
                  <div className="dash-inquiry-content">
                    <p>{item.content}</p>
                    <span className="dash-inquiry-product">{item.product}</span>
                  </div>
                  <div className="dash-inquiry-rating">
                    {'★'.repeat(item.rating)}
                    {'☆'.repeat(5 - item.rating)}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="dash-card dash-members-card">
          <header className="dash-card-header">
            <h2>회원 관리</h2>
            <div className="dash-member-summary">
              <span>전체 {users.length}명</span>
              <span>고객 {customerCount}명</span>
              <span>관리자 {adminCount}명</span>
            </div>
          </header>

          {loading && <p className="admin-message">회원 목록을 불러오는 중...</p>}
          {error && <p className="admin-message error">{error}</p>}

          {!loading && !error && (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>이름</th>
                    <th>이메일</th>
                    <th>유형</th>
                    <th>주소</th>
                    <th>가입일</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((item) => (
                    <tr key={item._id}>
                      <td>{item.name}</td>
                      <td>{item.email}</td>
                      <td>
                        <span className={`user-badge ${item.user_type}`}>
                          {item.user_type === 'admin' ? '관리자' : '고객'}
                        </span>
                      </td>
                      <td>{item.address || '-'}</td>
                      <td>{new Date(item.createdAt).toLocaleDateString('ko-KR')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>
    </AdminLayout>
  )
}

export default Admin

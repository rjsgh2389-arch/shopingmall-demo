export const sidebarMenus = [
  { id: 'products', label: '상품관리', icon: '📦', path: '/admin/products' },
  { id: 'sales', label: '판매관리', icon: '🛒', path: '/admin' },
  { id: 'orders', label: '주문관리', icon: '📋', path: '/admin/orders' },
  { id: 'settlement', label: '정산관리', icon: '💰' },
  { id: 'inquiry', label: '문의/리뷰관리', icon: '💬' },
  { id: 'store', label: '스토어관리', icon: '🏪' },
  { id: 'marketing', label: '혜택/마케팅', icon: '🎁' },
  { id: 'analytics', label: '데이터분석', icon: '📊' },
  { id: 'ads', label: '광고관리', icon: '📢' },
]

export const dashboardStats = {
  sales: {
    newOrders: 4,
    preparing: 4,
    shipping: 20,
    delivered: 45,
    confirmed: 108,
    pending: 1,
    todayShipment: 1,
    todayDelivery: 0,
    deliveryReservation: 0,
    guarantee: 0,
    giftPending: 0,
    giftAccepted: 0,
  },
  settlement: {
    today: 1074404,
    scheduled: 835202,
    wallet: 188000,
  },
  cancelReturn: {
    cancelRequest: 1,
    returnRequest: 0,
    returnCollected: 2,
    exchangeRequest: 1,
  },
  delay: {
    shipment: 0,
    cancel: 0,
    return: 0,
    exchange: 0,
  },
  products: {
    onSale: 139,
    soldOut: 66,
    editRequest: 0,
    groupConvert: 90,
  },
  reviews: {
    newReviews: 28,
    lowRating: 2,
  },
}

export const inquiryTabs = [
  '전체',
  '고객문의',
  '상품문의',
  '직권취소',
  '리뷰',
  '톡톡문의',
  '상품 Q&A',
]

export const inquiryItems = [
  {
    id: 1,
    type: '리뷰',
    date: '26. 03. 22.',
    status: 'new',
    rating: 3,
    content:
      '반품 신청했는데 아직 처리가 안 됐어요. 빠른 확인 부탁드립니다.',
    product: '오버핏 코튼 셔츠',
  },
  {
    id: 2,
    type: '리뷰',
    date: '26. 03. 21.',
    status: 'new',
    rating: 5,
    content: '배송도 빠르고 품질도 좋아요. 재구매 의사 있습니다.',
    product: '슬림핏 데님 팬츠',
  },
  {
    id: 3,
    type: '리뷰',
    date: '26. 03. 20.',
    status: 'new',
    rating: 4,
    content: '사이즈가 생각보다 작아요. 한 치수 크게 주문하시는 걸 추천합니다.',
    product: '울 블렌드 니트',
  },
  {
    id: 4,
    type: '리뷰',
    date: '26. 03. 19.',
    status: 'new',
    rating: 2,
    content: '색상이 사진과 달라서 실망했습니다.',
    product: '린넨 썸머 자켓',
  },
]

export function formatCurrency(value) {
  return value.toLocaleString('ko-KR')
}

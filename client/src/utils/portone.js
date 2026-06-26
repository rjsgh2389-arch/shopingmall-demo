import * as PortOne from '@portone/browser-sdk/v2'

export const PORTONE_PAY_METHODS = {
  card: 'CARD',
  bank_transfer: 'VIRTUAL_ACCOUNT',
  simple_pay: 'EASY_PAY',
}

export const PENDING_ORDER_STORAGE_KEY = 'pendingOrderId'

export function getPortoneConfig() {
  return {
    storeId: import.meta.env.VITE_PORTONE_STORE_ID,
    channelKey: import.meta.env.VITE_PORTONE_CHANNEL_KEY,
  }
}

export function isPortoneConfigured() {
  const { storeId, channelKey } = getPortoneConfig()
  return Boolean(storeId && channelKey)
}

function buildPortoneAddress(address, zipcode) {
  if (!address?.trim()) {
    return undefined
  }

  return {
    country: 'KR',
    addressLine1: address.trim(),
    addressLine2: zipcode?.trim() || '',
  }
}

export async function requestPortonePayment({
  paymentId,
  orderName,
  totalAmount,
  paymentMethod,
  customer,
  redirectUrl,
}) {
  const { storeId, channelKey } = getPortoneConfig()

  if (!storeId || !channelKey) {
    throw new Error(
      '포트원 설정이 없습니다. client/.env에 VITE_PORTONE_STORE_ID, VITE_PORTONE_CHANNEL_KEY를 설정해 주세요.',
    )
  }

  const payMethod = PORTONE_PAY_METHODS[paymentMethod]

  if (!payMethod) {
    throw new Error('지원하지 않는 결제 수단입니다.')
  }

  return PortOne.requestPayment({
    storeId,
    channelKey,
    paymentId,
    orderName,
    totalAmount,
    currency: 'CURRENCY_KRW',
    payMethod,
    redirectUrl,
    customer: {
      fullName: customer.fullName,
      phoneNumber: customer.phoneNumber,
      email: customer.email,
      zipcode: customer.zipcode,
      address: buildPortoneAddress(customer.address, customer.zipcode),
    },
  })
}

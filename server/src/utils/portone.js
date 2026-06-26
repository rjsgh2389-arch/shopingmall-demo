const PORTONE_API_BASE = 'https://api.portone.io';

const getPortonePayment = async (paymentId) => {
  const secret = process.env.PORTONE_API_SECRET;

  if (!secret) {
    const error = new Error('포트원 API 시크릿(PORTONE_API_SECRET)이 설정되지 않았습니다.');
    error.statusCode = 500;
    throw error;
  }

  const response = await fetch(
    `${PORTONE_API_BASE}/payments/${encodeURIComponent(paymentId)}`,
    {
      headers: { Authorization: `PortOne ${secret}` },
    }
  );

  const body = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(body.message || '포트원 결제 정보를 조회할 수 없습니다.');
    error.statusCode = 400;
    throw error;
  }

  return body;
};

const isPaidPortoneStatus = (status) => status === 'PAID' || status === 'VIRTUAL_ACCOUNT_ISSUED';

module.exports = {
  getPortonePayment,
  isPaidPortoneStatus,
};

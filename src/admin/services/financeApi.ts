const BASE_URL = 'http://localhost:5000/api';

const getHeaders = () => {
    const token = localStorage.getItem('admin_token');
    return {
        'Content-Type': 'application/json',
        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
    };
};

export const getFinancialStats = async () => {
    const res = await fetch(`${BASE_URL}/finance/stats`, { headers: getHeaders() });
    if (!res.ok) throw new Error('Failed to fetch stats');
    return res.json();
};

export const getTransactions = async (filters: any = {}) => {
    const query = new URLSearchParams(filters).toString();
    const res = await fetch(`${BASE_URL}/finance/transactions?${query}`, { headers: getHeaders() });
    if (!res.ok) throw new Error('Failed to fetch transactions');
    return res.json();
};

export const processRefund = async (transactionId: string) => {
    const res = await fetch(`${BASE_URL}/finance/refund`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ transactionId })
    });
    if (!res.ok) throw new Error('Failed to process refund');
    return res.json();
};

export const getAnalyticsData = async (timeframe: string = 'monthly') => {
    const res = await fetch(`${BASE_URL}/analytics/charts?timeframe=${timeframe}`, { headers: getHeaders() });
    if (!res.ok) throw new Error('Failed to fetch analytics');
    return res.json();
};

export const getReportData = async (type: string = 'daily') => {
    const res = await fetch(`${BASE_URL}/reports/generate?type=${type}`, { headers: getHeaders() });
    if (!res.ok) throw new Error('Failed to fetch reports');
    return res.json();
};

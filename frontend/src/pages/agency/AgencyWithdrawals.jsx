import { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { api, ApiError } from '../../api/client';

const STATUS_PILLS = {
  pending: { label: 'Pending', className: 'status-pill' },
  approved: { label: 'Approved', className: 'status-pill active' },
  rejected: { label: 'Rejected', className: 'status-pill inactive' },
};

function formatDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  return `${d.toLocaleDateString()} ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
}

export function AgencyWithdrawals() {
  const { user, accessToken } = useAuth();
  const agencyId = user?.agencyId || user?.agency?.id;

  const [requests, setRequests] = useState([]);
  const [stats, setStats] = useState({
    pendingWithdrawalsCount: 0,
    approvedWithdrawalsCount: 0,
    rejectedWithdrawalsCount: 0,
  });
  const [filter, setFilter] = useState('all'); // 'all' | 'pending' | 'approved' | 'rejected'
  const [isLoading, setIsLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const loadData = async () => {
    if (!agencyId) return;
    setIsLoading(true);
    setError('');
    try {
      const [reqData, statsData] = await Promise.all([
        api.getAgencyDepositRequests(accessToken, agencyId, { type: 'withdraw' }),
        api.getAgencyDepositStats(accessToken, agencyId),
      ]);
      setRequests(Array.isArray(reqData) ? reqData : []);
      if (statsData) setStats(statsData);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to load withdrawal requests');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [agencyId]);

  const handleApprove = async (req) => {
    if (
      !window.confirm(
        `Approve withdrawal of ৳${req.amount} for ${req.user?.name || 'User'}?\nThis marks the payout as completed.`
      )
    ) {
      return;
    }

    setProcessingId(req.id);
    setError('');
    setSuccess('');
    try {
      await api.approveAgencyDepositRequest(accessToken, agencyId, req.id);
      setSuccess(`Withdrawal of ৳${req.amount} approved and marked completed.`);
      loadData();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to approve withdrawal');
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (req) => {
    if (
      !window.confirm(
        `Reject withdrawal request for ৳${req.amount}?\n⚠️ This will immediately REFUND ৳${req.amount} back to ${req.user?.name || 'the user'}'s wallet balance.`
      )
    ) {
      return;
    }

    setProcessingId(req.id);
    setError('');
    setSuccess('');
    try {
      await api.rejectAgencyDepositRequest(accessToken, agencyId, req.id);
      setSuccess(`Withdrawal request #${req.id} rejected. ৳${req.amount} refunded to user.`);
      loadData();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Failed to reject withdrawal');
    } finally {
      setProcessingId(null);
    }
  };

  const filteredRequests = requests.filter((r) => {
    if (filter === 'all') return true;
    return r.status === filter;
  });

  return (
    <div>
      <div className="dashboard-header" style={{ marginBottom: 20 }}>
        <div>
          <h1 className="page-title" style={{ marginBottom: 4 }}>Withdrawal Requests</h1>
          <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: 14 }}>
            Review user withdrawal requests, send funds via MFS, approve payouts or refund users on rejection.
          </p>
        </div>
        <button type="button" className="btn-secondary" onClick={loadData} disabled={isLoading}>
          🔄 Refresh
        </button>
      </div>

      {/* Stats row */}
      <div className="stat-grid" style={{ marginBottom: 20 }}>
        <div
          className="stat-card"
          style={{ cursor: 'pointer' }}
          onClick={() => setFilter('pending')}
        >
          <div className="stat-card-label">Pending Withdrawals</div>
          <div className="stat-card-value" style={{ color: 'var(--error)' }}>
            {stats.pendingWithdrawalsCount ?? requests.filter((r) => r.status === 'pending').length}
          </div>
        </div>
        <div
          className="stat-card"
          style={{ cursor: 'pointer' }}
          onClick={() => setFilter('approved')}
        >
          <div className="stat-card-label">Approved Payouts</div>
          <div className="stat-card-value" style={{ color: '#2fe39a' }}>
            {stats.approvedWithdrawalsCount ?? requests.filter((r) => r.status === 'approved').length}
          </div>
        </div>
        <div
          className="stat-card"
          style={{ cursor: 'pointer' }}
          onClick={() => setFilter('rejected')}
        >
          <div className="stat-card-label">Rejected / Refunded</div>
          <div className="stat-card-value" style={{ color: '#ff4d6a' }}>
            {stats.rejectedWithdrawalsCount ?? requests.filter((r) => r.status === 'rejected').length}
          </div>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      <div className="dashboard-card">
        {/* Filter buttons */}
        <div className="agency-filter-tabs">
          <button
            type="button"
            className={`agency-filter-btn${filter === 'all' ? ' active' : ''}`}
            onClick={() => setFilter('all')}
          >
            All Withdrawals ({requests.length})
          </button>
          <button
            type="button"
            className={`agency-filter-btn${filter === 'pending' ? ' active' : ''}`}
            onClick={() => setFilter('pending')}
          >
            Pending ({requests.filter((r) => r.status === 'pending').length})
          </button>
          <button
            type="button"
            className={`agency-filter-btn${filter === 'approved' ? ' active' : ''}`}
            onClick={() => setFilter('approved')}
          >
            Approved ({requests.filter((r) => r.status === 'approved').length})
          </button>
          <button
            type="button"
            className={`agency-filter-btn${filter === 'rejected' ? ' active' : ''}`}
            onClick={() => setFilter('rejected')}
          >
            Rejected ({requests.filter((r) => r.status === 'rejected').length})
          </button>
        </div>

        {isLoading ? (
          <p style={{ color: 'rgba(255,255,255,0.6)', textAlign: 'center', padding: '30px 0' }}>
            Loading withdrawal requests…
          </p>
        ) : filteredRequests.length === 0 ? (
          <p style={{ color: 'rgba(255,255,255,0.6)', textAlign: 'center', padding: '30px 0' }}>
            No {filter !== 'all' ? filter : ''} withdrawal requests found.
          </p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Method</th>
                  <th>Amount</th>
                  <th>Reference ID</th>
                  <th>Requested At</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredRequests.map((req) => {
                  const statusPill = STATUS_PILLS[req.status] || STATUS_PILLS.pending;
                  const isProcessing = processingId === req.id;

                  return (
                    <tr key={req.id}>
                      <td>
                        <div style={{ fontWeight: 600 }}>{req.user?.name || 'Unknown User'}</div>
                        <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.6)' }}>
                          {req.user?.phone || '—'}
                        </div>
                      </td>
                      <td>
                        <span style={{ textTransform: 'uppercase', fontWeight: 700 }}>
                          {req.provider || 'MFS'}
                        </span>
                      </td>
                      <td>
                        <div style={{ fontWeight: 700, color: 'var(--accent-gold)', fontSize: 15 }}>
                          ৳{Number(req.amount).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                        </div>
                      </td>
                      <td>
                        <code style={{ fontSize: 12, color: '#e5e7eb' }}>
                          {req.transactionId || '—'}
                        </code>
                      </td>
                      <td>{formatDate(req.createdAt)}</td>
                      <td>
                        <span className={statusPill.className}>{statusPill.label}</span>
                        {req.reviewedBy && (
                          <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.5)', marginTop: 2 }}>
                            by {req.reviewedBy.name || 'Admin'}
                          </div>
                        )}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        {req.status === 'pending' ? (
                          <div style={{ display: 'inline-flex', gap: 6 }}>
                            <button
                              type="button"
                              className="btn-primary"
                              style={{
                                padding: '5px 12px',
                                fontSize: 13,
                                background: '#16a34a',
                                borderColor: '#16a34a',
                              }}
                              disabled={isProcessing}
                              onClick={() => handleApprove(req)}
                            >
                              {isProcessing ? '…' : '✓ Pay / Approve'}
                            </button>
                            <button
                              type="button"
                              className="btn-secondary"
                              style={{
                                padding: '5px 12px',
                                fontSize: 13,
                                color: '#f87171',
                                borderColor: 'rgba(248,113,113,0.4)',
                              }}
                              disabled={isProcessing}
                              onClick={() => handleReject(req)}
                            >
                              {isProcessing ? '…' : '✕ Reject & Refund'}
                            </button>
                          </div>
                        ) : (
                          <span style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)' }}>
                            Completed
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

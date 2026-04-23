import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

export default function PendingProposals() {
  const [proposals, setProposals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [rejectingId, setRejectingId] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [actingId, setActingId] = useState(null);

  useEffect(() => {
    fetchPending();
  }, []);

  const fetchPending = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/proposals', { params: { status: 'PENDING_VALIDATION' } });
      setProposals(data);
    } catch (err) {
      setError('Failed to load pending proposals');
    } finally {
      setLoading(false);
    }
  };

  const handleAccept = async (id) => {
    try {
      setActingId(id);
      setError('');
      await api.patch(`/proposals/${id}/validate`, { action: 'accept' });
      setProposals((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to accept proposal');
    } finally {
      setActingId(null);
    }
  };

  const openReject = (id) => {
    setRejectingId(id);
    setRejectionReason('');
    setError('');
  };

  const cancelReject = () => {
    setRejectingId(null);
    setRejectionReason('');
  };

  const handleReject = async (id) => {
    if (!rejectionReason.trim()) {
      setError('Rejection reason is required');
      return;
    }

    try {
      setActingId(id);
      setError('');
      await api.patch(`/proposals/${id}/validate`, {
        action: 'reject',
        rejectionReason: rejectionReason.trim()
      });
      setProposals((prev) => prev.filter((p) => p.id !== id));
      setRejectingId(null);
      setRejectionReason('');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to reject proposal');
    } finally {
      setActingId(null);
    }
  };

  const buttonBase = {
    padding: '6px 12px',
    border: 'none',
    borderRadius: '4px',
    color: 'white',
    fontSize: '14px',
    cursor: 'pointer'
  };

  if (loading) return <p>Loading pending proposals...</p>;

  return (
    <div>
      <h1 style={{ marginBottom: '20px' }}>Pending Validations</h1>

      {error && <p style={{ color: 'red' }}>{error}</p>}

      {proposals.length === 0 ? (
        <p>No proposals pending validation.</p>
      ) : (
        <div style={{ display: 'grid', gap: '16px' }}>
          {proposals.map((proposal) => (
            <div
              key={proposal.id}
              style={{
                padding: '16px',
                backgroundColor: 'white',
                borderRadius: '8px',
                boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '16px' }}>
                <Link
                  to={`/proposals/${proposal.id}`}
                  style={{ textDecoration: 'none', color: 'inherit', flex: 1 }}
                >
                  <h3 style={{ marginBottom: '4px' }}>{proposal.title}</h3>
                  <p style={{ color: '#666', fontSize: '14px' }}>
                    {proposal.mention?.name} · Created by {proposal.creator?.firstName} {proposal.creator?.lastName}
                  </p>
                </Link>

                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    onClick={() => handleAccept(proposal.id)}
                    disabled={actingId === proposal.id}
                    style={{
                      ...buttonBase,
                      backgroundColor: '#5cb85c',
                      opacity: actingId === proposal.id ? 0.7 : 1,
                      cursor: actingId === proposal.id ? 'not-allowed' : 'pointer'
                    }}
                  >
                    Accept
                  </button>
                  <button
                    onClick={() => openReject(proposal.id)}
                    disabled={actingId === proposal.id}
                    style={{
                      ...buttonBase,
                      backgroundColor: '#d9534f',
                      opacity: actingId === proposal.id ? 0.7 : 1,
                      cursor: actingId === proposal.id ? 'not-allowed' : 'pointer'
                    }}
                  >
                    Reject
                  </button>
                </div>
              </div>

              {rejectingId === proposal.id && (
                <div style={{ marginTop: '12px', paddingTop: '12px', borderTop: '1px solid #eee' }}>
                  <textarea
                    placeholder="Rejection reason (required)"
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    rows={3}
                    style={{ width: '100%', padding: '8px', fontFamily: 'inherit', boxSizing: 'border-box' }}
                  />
                  <div style={{ display: 'flex', gap: '8px', marginTop: '8px', justifyContent: 'flex-end' }}>
                    <button
                      onClick={cancelReject}
                      disabled={actingId === proposal.id}
                      style={{
                        ...buttonBase,
                        backgroundColor: '#6c757d'
                      }}
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => handleReject(proposal.id)}
                      disabled={actingId === proposal.id}
                      style={{
                        ...buttonBase,
                        backgroundColor: '#d9534f',
                        opacity: actingId === proposal.id ? 0.7 : 1,
                        cursor: actingId === proposal.id ? 'not-allowed' : 'pointer'
                      }}
                    >
                      {actingId === proposal.id ? 'Rejecting...' : 'Confirm reject'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import styles from './PendingProposals.module.css';

export default function PendingProposals() {
  const [proposals, setProposals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [rejectingId, setRejectingId] = useState(null);
  const [correctingId, setCorrectingId] = useState(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [actingId, setActingId] = useState(null);

  useEffect(() => {
    fetchPending();
  }, []);

  const fetchPending = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/proposals', { params: { status: 'PENDING' } });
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
    setCorrectingId(null);
    setRejectionReason('');
    setError('');
  };

  const openCorrection = (id) => {
    setCorrectingId(id);
    setRejectingId(null);
    setRejectionReason('');
    setError('');
  };

  const cancelAction = () => {
    setRejectingId(null);
    setCorrectingId(null);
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

  const handleRequestCorrection = async (id) => {
    if (!rejectionReason.trim()) {
      setError('Correction reason is required');
      return;
    }

    try {
      setActingId(id);
      setError('');
      await api.patch(`/proposals/${id}/validate`, {
        action: 'request_correction',
        rejectionReason: rejectionReason.trim()
      });
      setProposals((prev) => prev.filter((p) => p.id !== id));
      setCorrectingId(null);
      setRejectionReason('');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to request correction');
    } finally {
      setActingId(null);
    }
  };

  if (loading) return <p>Loading pending proposals...</p>;

  return (
    <div>
      <h1 className={styles.heading}>Pending Validations</h1>

      {error && <p className={styles.error}>{error}</p>}

      {proposals.length === 0 ? (
        <p>No proposals pending validation.</p>
      ) : (
        <div className={styles.proposalGrid}>
          {proposals.map((proposal) => (
            <div key={proposal.id} className={styles.proposalCard}>
              <div className={styles.proposalHeader}>
                <Link
                  to={`/proposals/${proposal.id}`}
                  className={styles.proposalLink}
                >
                  <h3 className={styles.proposalTitle}>{proposal.title}</h3>
                  <p className={styles.proposalMeta}>
                    {proposal.mention?.name} · Created by {proposal.creator?.firstName} {proposal.creator?.lastName}
                  </p>
                </Link>

                <div className={styles.actions}>
                  <button
                    onClick={() => handleAccept(proposal.id)}
                    disabled={actingId === proposal.id}
                    className={`${styles.actionBtn} ${styles.acceptBtn}`}
                  >
                    Accept
                  </button>
                  <button
                    onClick={() => openCorrection(proposal.id)}
                    disabled={actingId === proposal.id}
                    className={`${styles.actionBtn} ${styles.correctBtn}`}
                  >
                    Request correction
                  </button>
                  <button
                    onClick={() => openReject(proposal.id)}
                    disabled={actingId === proposal.id}
                    className={`${styles.actionBtn} ${styles.rejectBtn}`}
                  >
                    Reject
                  </button>
                </div>
              </div>

              {rejectingId === proposal.id && (
                <div className={styles.rejectSection}>
                  <textarea
                    placeholder="Rejection reason (required)"
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    rows={3}
                    className={styles.rejectTextarea}
                  />
                  <div className={styles.rejectActions}>
                    <button
                      onClick={cancelAction}
                      disabled={actingId === proposal.id}
                      className={`${styles.actionBtn} ${styles.cancelBtn}`}
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => handleReject(proposal.id)}
                      disabled={actingId === proposal.id}
                      className={`${styles.actionBtn} ${styles.confirmRejectBtn}`}
                    >
                      {actingId === proposal.id ? 'Rejecting...' : 'Confirm reject'}
                    </button>
                  </div>
                </div>
              )}

              {correctingId === proposal.id && (
                <div className={styles.rejectSection}>
                  <textarea
                    placeholder="Correction reason (required)"
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    rows={3}
                    className={styles.rejectTextarea}
                  />
                  <div className={styles.rejectActions}>
                    <button
                      onClick={cancelAction}
                      disabled={actingId === proposal.id}
                      className={`${styles.actionBtn} ${styles.cancelBtn}`}
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => handleRequestCorrection(proposal.id)}
                      disabled={actingId === proposal.id}
                      className={`${styles.actionBtn} ${styles.correctBtn}`}
                    >
                      {actingId === proposal.id ? 'Sending...' : 'Confirm correction'}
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

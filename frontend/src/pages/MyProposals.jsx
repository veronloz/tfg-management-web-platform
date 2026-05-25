import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import styles from './MyProposals.module.css';

const statusColors = {
  PENDING_VALIDATION: '#f0ad4e',
  REJECTED: '#d9534f',
  WITHOUT_TUTOR: '#5bc0de',
  TUTOR_ASSIGNED: '#0275d8',
  STUDENT_ASSIGNED: '#6c757d'
};

export default function MyProposals() {
  const { user } = useAuth();
  const [proposals, setProposals] = useState([]);
  const [selections, setSelections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  const isStudent = user?.role === 'STUDENT';

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const requests = [api.get('/proposals', { params: { userId: user.id } })];
      if (isStudent) requests.push(api.get('/selections/mine'));
      const [proposalsRes, selectionsRes] = await Promise.all(requests);
      setProposals(proposalsRes.data);
      if (selectionsRes) setSelections(selectionsRes.data);
    } catch (err) {
      setError('Failed to load proposals');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Are you sure you want to delete "${title}"?`)) return;

    try {
      setDeletingId(id);
      setError('');
      await api.delete(`/proposals/${id}`);
      setProposals((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to delete proposal');
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) return <p>Loading your proposals...</p>;

  const newProposalDisabled = isStudent && proposals.length > 0;

  return (
    <div>
      <div className={styles.header}>
        <h1>My Proposals</h1>
        {newProposalDisabled ? (
          <span
            title="Ya tens una proposta creada"
            className={styles.newProposalBtnDisabled}
          >
            New Proposal
          </span>
        ) : (
          <Link
            to="/proposals/new"
            className={styles.newProposalBtn}
          >
            New Proposal
          </Link>
        )}
      </div>

      {error && <p className={styles.error}>{error}</p>}

      {proposals.length === 0 && selections.length === 0 ? (
        <p>You haven't created or selected any proposals yet.</p>
      ) : (
        <>
          {proposals.length > 0 && (
            <div className={styles.proposalGrid}>
              {proposals.map((proposal) => (
                <div key={proposal.id} className={styles.proposalCard}>
                  <Link
                    to={`/proposals/${proposal.id}`}
                    className={styles.proposalLink}
                  >
                    <h3 className={styles.proposalTitle}>{proposal.title}</h3>
                    <p className={styles.proposalMeta}>
                      {proposal.mention?.name}
                      {proposal.tutor && ` · Tutor: ${proposal.tutor.firstName} ${proposal.tutor.lastName}`}
                    </p>
                  </Link>

                  <span
                    className={styles.statusBadge}
                    style={{ backgroundColor: statusColors[proposal.status] || '#999' }}
                  >
                    {proposal.status.replace(/_/g, ' ')}
                  </span>

                  {(proposal.status != 'PENDING_VALIDATION' && proposal.status != 'STUDENT_ASSIGNED') ? (
                    <button
                      onClick={() => handleDelete(proposal.id, proposal.title)}
                      disabled={deletingId === proposal.id}
                      className={styles.deleteBtn}
                    >
                      {deletingId === proposal.id ? 'Deleting...' : 'Delete'}
                    </button>
                  ): null }
                </div>
              ))}
            </div>
          )}

          {isStudent && selections.length > 0 && (
            <>
              <h2 className={styles.sectionTitle}>Propostes seleccionades</h2>
              <div className={styles.proposalGrid}>
                {selections.map((selection) => {
                  const proposal = selection.proposal;
                  return (
                    <div key={selection.id} className={styles.proposalCard}>
                      <span className={styles.priorityBadge} title="Prioritat">
                        #{selection.priority}
                      </span>
                      <Link
                        to={`/proposals/${proposal.id}`}
                        className={styles.proposalLink}
                      >
                        <h3 className={styles.proposalTitle}>{proposal.title}</h3>
                        <p className={styles.proposalMeta}>
                          {proposal.mention?.name}
                          {proposal.tutor && ` · Tutor: ${proposal.tutor.firstName} ${proposal.tutor.lastName}`}
                        </p>
                      </Link>
                      <span
                        className={styles.statusBadge}
                        style={{ backgroundColor: statusColors[proposal.status] || '#999' }}
                      >
                        {proposal.status.replace(/_/g, ' ')}
                      </span>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}

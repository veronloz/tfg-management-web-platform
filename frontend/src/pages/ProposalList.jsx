import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import useHasProposal from '../hooks/useHasProposal';
import api from '../services/api';
import styles from './ProposalList.module.css';

const STATUS_OPTIONS = [
  { value: 'PENDING', label: 'Pending' },
  { value: 'REJECTED', label: 'Rejected' },
  { value: 'TO_BE_CORRECTED', label: 'To be corrected' },
  { value: 'OPEN_FOR_TUTORING', label: 'Open for tutoring' },
  { value: 'OPEN_FOR_INSCRIPTION', label: 'Open for inscription' },
  { value: 'CLOSED', label: 'Closed' }
];

const statusColors = {
  PENDING: '#f0ad4e',
  REJECTED: '#d9534f',
  TO_BE_CORRECTED: '#e8a317',
  OPEN_FOR_TUTORING: '#5bc0de',
  OPEN_FOR_INSCRIPTION: '#0275d8',
  CLOSED: '#6c757d'
};

export default function ProposalList() {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [proposals, setProposals] = useState([]);
  const mentionFilter = searchParams.get('mentionId') || '';
  const statusFilter = searchParams.get('status') || '';
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [flash, setFlash] = useState(location.state?.flash || '');
  const { user } = useAuth();
  const { hasProposal } = useHasProposal();

  const newProposalDisabled = user?.role === 'STUDENT' && hasProposal;

  useEffect(() => {
    if (location.state?.flash) {
      navigate(location.pathname, { replace: true, state: {} });
      const timer = setTimeout(() => setFlash(''), 4000);
      return () => clearTimeout(timer);
    }
  }, []);

  useEffect(() => {
    fetchProposals();
  }, [mentionFilter, statusFilter]);

  const fetchProposals = async () => {
    try {
      setLoading(true);
      const params = {};
      if (mentionFilter) params.mentionId = mentionFilter;
      if (statusFilter) params.status = statusFilter;

      const { data } = await api.get('/proposals', { params });
      setProposals(data);
    } catch (err) {
      setError('Failed to load proposals');
    } finally {
      setLoading(false);
    }
  };

  const updateFilter = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next);
  };

  if (loading) return <p>Loading proposals...</p>;
  if (error) return <p className={styles.error}>{error}</p>;

  return (
    <div>
      {flash && (
        <div className={styles.flash}>
          {flash}
        </div>
      )}

      <div className={styles.header}>
        <h1>Proposals</h1>
        <div className={styles.filters}>
          <select
            value={mentionFilter}
            onChange={(e) => updateFilter('mentionId', e.target.value)}
            className={styles.select}
          >
            {/*Filter is broken, I need to remove this harcoded values*/}
            <option value="">All mentions</option>
            <option value="1">Enginyeria del Software</option>
            <option value="2">Enginyeria de Computadors</option>
            <option value="3">Computació</option>
            <option value="4">Tecnologies de la Informació</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => updateFilter('status', e.target.value)}
            className={styles.select}
          >
            <option value="">All statuses</option>
            {STATUS_OPTIONS.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
          {newProposalDisabled ? (
            <span
              title="You already have a proposal created"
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
      </div>

      {proposals.length === 0 ? (
        <p>No proposals found.</p>
      ) : (
        <div className={styles.proposalGrid}>
          {proposals.map((proposal) => (
            <Link
              key={proposal.id}
              to={`/proposals/${proposal.id}`}
              className={styles.proposalLink}
            >
              <div className={styles.proposalCard}>
                <div>
                  <h3 className={styles.proposalTitle}>{proposal.title}</h3>
                  <p className={styles.proposalMeta}>
                    {proposal.mention?.name} · Created by {proposal.creator?.firstName} {proposal.creator?.lastName}
                    {proposal.tutor && ` · Tutor: ${proposal.tutor.firstName} ${proposal.tutor.lastName}`}
                  </p>
                </div>
                <span
                  className={styles.statusBadge}
                  style={{ backgroundColor: statusColors[proposal.status] || '#999' }}
                >
                  {proposal.status.replace(/_/g, ' ')}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

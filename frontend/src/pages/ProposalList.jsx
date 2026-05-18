import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import useHasProposal from '../hooks/useHasProposal';
import api from '../services/api';
import styles from './ProposalList.module.css';

const STATUS_VALUES = [
  'PENDING',
  'REJECTED',
  'TO_BE_CORRECTED',
  'OPEN_FOR_TUTORING',
  'OPEN_FOR_INSCRIPTION',
  'CLOSED'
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
  const { t } = useTranslation();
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
      setError(t('proposalList.loadError'));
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

  if (loading) return <p>{t('proposalList.loading')}</p>;
  if (error) return <p className={styles.error}>{error}</p>;

  return (
    <div>
      {flash && (
        <div className={styles.flash}>
          {flash}
        </div>
      )}

      <div className={styles.header}>
        <h1>{t('proposalList.title')}</h1>
        <div className={styles.filters}>
          <select
            value={mentionFilter}
            onChange={(e) => updateFilter('mentionId', e.target.value)}
            className={styles.select}
          >
            {/*Filter is broken, I need to remove this harcoded values*/}
            <option value="">{t('proposalList.allMentions')}</option>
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
            <option value="">{t('proposalList.allStatuses')}</option>
            {STATUS_VALUES.map((s) => (
              <option key={s} value={s}>{t(`proposalDetail.status.${s}`)}</option>
            ))}
          </select>
          {newProposalDisabled ? (
            <span
              title={t('proposalList.alreadyHasProposal')}
              className={styles.newProposalBtnDisabled}
            >
              {t('proposalList.newProposal')}
            </span>
          ) : (
            <Link
              to="/proposals/new"
              className={styles.newProposalBtn}
            >
              {t('proposalList.newProposal')}
            </Link>
          )}
        </div>
      </div>

      {proposals.length === 0 ? (
        <p>{t('proposalList.noResults')}</p>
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
                    {proposal.mention?.name} · {t('proposalList.createdBy')} {proposal.creator?.firstName} {proposal.creator?.lastName}
                    {proposal.tutor && ` · ${t('proposalList.tutorPrefix')}: ${proposal.tutor.firstName} ${proposal.tutor.lastName}`}
                  </p>
                </div>
                <span
                  className={styles.statusBadge}
                  style={{ backgroundColor: statusColors[proposal.status] || '#999' }}
                >
                  {t(`proposalDetail.status.${proposal.status}`)}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

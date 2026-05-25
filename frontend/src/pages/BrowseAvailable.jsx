import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '../services/api';
import styles from './BrowseAvailable.module.css';

export default function BrowseAvailable() {
  const { t } = useTranslation();
  const [proposals, setProposals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProposals = async () => {
      try {
        setLoading(true);
        const { data } = await api.get('/proposals/available-for-tutoring');
        setProposals(data);
      } catch (err) {
        setError(err.response?.data?.error || t('browseAvailable.loadError'));
      } finally {
        setLoading(false);
      }
    };
    fetchProposals();
  }, [t]);

  if (loading) return <p>{t('browseAvailable.loading')}</p>;
  if (error) return <p className={styles.error}>{error}</p>;

  return (
    <div>
      <div className={styles.header}>
        <h1>{t('browseAvailable.title')}</h1>
        <p className={styles.subtitle}>
          {t('browseAvailable.description')}
        </p>
      </div>

      {proposals.length === 0 ? (
        <p>{t('browseAvailable.noneAvailable')}</p>
      ) : (
        <div className={styles.proposalGrid}>
          {proposals.map((proposal) => (
            <Link
              key={proposal.id}
              to={`/proposals/${proposal.id}`}
              className={styles.proposalLink}
            >
              <div className={styles.proposalCard}>
                <div className={styles.proposalInfo}>
                  <h3 className={styles.proposalTitle}>{proposal.title}</h3>
                  <p className={styles.proposalMeta}>
                    {proposal.mention?.name} · {t('browseAvailable.createdBy')} {proposal.creator?.firstName} {proposal.creator?.lastName}
                  </p>
                </div>
                <span className={styles.statusBadge}>
                  {t('proposalDetail.status.OPEN_FOR_TUTORING')}
                </span>
                <button
                  className={styles.tutorBtn}
                  onClick={async (e) => {
                    e.preventDefault();
                    if (!window.confirm(t('browseAvailable.confirmTutor', { title: proposal.title }))) return;
                    try {
                      await api.patch(`/proposals/${proposal.id}/tutor`);
                      setProposals(proposals.filter(p => p.id !== proposal.id));
                    } catch (err) {
                      alert(err.response?.data?.error || t('browseAvailable.tutorError'));
                    }
                  }}
                >
                  {t('browseAvailable.tutorButton')}
                </button>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

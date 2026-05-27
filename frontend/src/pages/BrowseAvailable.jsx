import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';
import api from '../services/api';
import styles from './BrowseAvailable.module.css';

export default function BrowseAvailable() {
  const { t } = useTranslation();
  const [proposals, setProposals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [proposalToTutor, setProposalToTutor] = useState(null);
  const [tutoringId, setTutoringId] = useState(null);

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

  const handleTutor = async () => {
    if (!proposalToTutor) return;
    const { id } = proposalToTutor;
    try {
      setTutoringId(id);
      setError('');
      await api.patch(`/proposals/${id}/tutor`);
      setProposals(proposals.filter(p => p.id !== id));
      setProposalToTutor(null);
    } catch (err) {
      setError(err.response?.data?.error || t('browseAvailable.tutorError'));
    } finally {
      setTutoringId(null);
    }
  };

  if (loading) return <p>{t('browseAvailable.loading')}</p>;

  return (
    <div>
      <div className={styles.header}>
        <h1>{t('browseAvailable.title')}</h1>
        <p className={styles.subtitle}>
          {t('browseAvailable.description')}
        </p>
      </div>

      {error && <p className={styles.error}>{error}</p>}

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
                  onClick={(e) => {
                    e.preventDefault();
                    setProposalToTutor({ id: proposal.id, title: proposal.title });
                  }}
                >
                  {t('browseAvailable.tutorButton')}
                </button>
              </div>
            </Link>
          ))}
        </div>
      )}

      <Dialog
        header={t('browseAvailable.tutorButton')}
        visible={proposalToTutor !== null}
        style={{ width: '32rem' }}
        headerStyle={{ padding: '1.25rem 1.5rem' }}
        contentStyle={{ padding: '0 1.5rem 1rem' }}
        onHide={() => {
          if (tutoringId !== null) return;
          setProposalToTutor(null);
        }}
        footer={
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', padding: '0.5rem 1.5rem 1rem' }}>
            <Button
              label={t('browseAvailable.cancel')}
              icon="pi pi-times"
              text
              style={{ fontWeight: 'normal' }}
              disabled={tutoringId !== null}
              onClick={() => setProposalToTutor(null)}
            />
            <Button
              label={tutoringId !== null ? t('browseAvailable.tutoring') : t('browseAvailable.tutorButton')}
              icon="pi pi-check"
              style={{ fontWeight: 'normal' }}
              disabled={tutoringId !== null}
              onClick={handleTutor}
            />
          </div>
        }
      >
        <p>{t('browseAvailable.confirmTutor', { title: proposalToTutor?.title ?? '' })}</p>
      </Dialog>
    </div>
  );
}

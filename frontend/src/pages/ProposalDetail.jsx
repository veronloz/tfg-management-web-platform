import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import styles from './ProposalDetail.module.css';

const statusColors = {
  PENDING: '#f0ad4e',
  REJECTED: '#d9534f',
  TO_BE_CORRECTED: '#e8a317',
  OPEN_FOR_TUTORING: '#5bc0de',
  OPEN_FOR_INSCRIPTION: '#0275d8',
  CLOSED: '#6c757d'
};

export default function ProposalDetail() {
  const { id } = useParams();
  const { t } = useTranslation();
  const { user } = useAuth();
  const [proposal, setProposal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProposal = async () => {
      try {
        setLoading(true);
        const { data } = await api.get(`/proposals/${id}`);
        setProposal(data);
      } catch (err) {
        setError(err.response?.data?.error || t('proposalDetail.loadError'));
      } finally {
        setLoading(false);
      }
    };
    fetchProposal();
  }, [id]);

  if (loading) return <p>{t('proposalDetail.loading')}</p>;
  if (error) return <p className={styles.error}>{error}</p>;
  if (!proposal) return null;

  return (
    <div>
      <div className={styles.header}>
        <h1>{proposal.title}</h1>
        <span
          className={styles.statusBadge}
          style={{ backgroundColor: statusColors[proposal.status] || '#999' }}
        >
          {t(`proposalDetail.status.${proposal.status}`)}
        </span>
      </div>

      <div className={styles.detailCard}>
        <div className={styles.row}>
          <span className={styles.rowLabel}>{t('proposalDetail.fields.description')}</span>
          <span>{proposal.description}</span>
        </div>
        <div className={styles.row}>
          <span className={styles.rowLabel}>{t('proposalDetail.fields.mention')}</span>
          <span>{proposal.mention?.name || '—'}</span>
        </div>
        <div className={styles.row}>
          <span className={styles.rowLabel}>{t('proposalDetail.fields.academicYear')}</span>
          <span>{proposal.academicYear}</span>
        </div>
        <div className={styles.row}>
          <span className={styles.rowLabel}>{t('proposalDetail.fields.slots')}</span>
          <span>{proposal.assignedSlots ?? 0} / {proposal.maxSlots}</span>
        </div>
        <div className={styles.row}>
          <span className={styles.rowLabel}>{t('proposalDetail.fields.groupProposal')}</span>
          <span>{proposal.isGroup ? t('proposalDetail.yes') : t('proposalDetail.no')}</span>
        </div>
        <div className={styles.row}>
          <span className={styles.rowLabel}>{t('proposalDetail.fields.offerCode')}</span>
          <span>{proposal.offerCode ?? '—'}</span>
        </div>
        <div className={styles.row}>
          <span className={styles.rowLabel}>{t('proposalDetail.fields.offerOrigin')}</span>
          <span>{proposal.offerOrigin || '—'}</span>
        </div>
        <div className={styles.row}>
          <span className={styles.rowLabel}>{t('proposalDetail.fields.callPeriod')}</span>
          <span>{proposal.callPeriod || '—'}</span>
        </div>
        <div className={styles.row}>
          <span className={styles.rowLabel}>{t('proposalDetail.fields.period')}</span>
          <span>{proposal.period || '—'}</span>
        </div>
        <div className={styles.row}>
          <span className={styles.rowLabel}>{t('proposalDetail.fields.offerPeriod')}</span>
          <span>{proposal.offerPeriod || '—'}</span>
        </div>
        <div className={styles.row}>
          <span className={styles.rowLabel}>{t('proposalDetail.fields.subjectType')}</span>
          <span>{proposal.subjectType || '—'}</span>
        </div>
        <div className={styles.row}>
          <span className={styles.rowLabel}>{t('proposalDetail.fields.requiredKnowledge')}</span>
          <span>{proposal.requiredKnowledge || '—'}</span>
        </div>
        <div className={styles.row}>
          <span className={styles.rowLabel}>{t('proposalDetail.fields.department1')}
            <br />
            {t('proposalDetail.fields.department2')}
          </span>
          <span>{proposal.department || '—'}</span>
        </div>
        <div className={styles.row}>
          <span className={styles.rowLabel}>{t('proposalDetail.fields.institution')}</span>
          <span>{proposal.institution || '—'}</span>
        </div>
        <div className={styles.row}>
          <span className={styles.rowLabel}>{t('proposalDetail.fields.paid')}</span>
          <span>{proposal.isPaid ? t('proposalDetail.yes') : t('proposalDetail.no')}</span>
        </div>
        <div className={styles.row}>
          <span className={styles.rowLabel}>{t('proposalDetail.fields.creator')}</span>
          <span>
            {proposal.creator
              ? `${proposal.creator.firstName} ${proposal.creator.lastName}${proposal.creator.email ? ` (${proposal.creator.email})` : ''}`
              : '—'}
          </span>
        </div>
        <div className={styles.row}>
          <span className={styles.rowLabel}>{t('proposalDetail.fields.tutor')}</span>
          <span>
            {proposal.tutor
              ? `${proposal.tutor.firstName} ${proposal.tutor.lastName}${proposal.tutor.email ? ` (${proposal.tutor.email})` : ''}`
              : t('proposalDetail.notAssigned')}
          </span>
        </div>
        {proposal.rejectionReason && (
          <div className={styles.row}>
            <span className={styles.rowLabel}>{t('proposalDetail.fields.rejectionReason')}</span>
            <span>{proposal.rejectionReason}</span>
          </div>
        )}
      </div>

      {user?.role === 'STUDENT' &&
        proposal.status === 'TO_BE_CORRECTED' &&
        proposal.creator?.id === user.id && (
          <p className={styles.backLink}>
            <Link to={`/proposals/${proposal.id}/edit`} className={styles.editLink}>
              {t('proposalDetail.editAndResubmit')}
            </Link>
          </p>
        )}

      <p className={styles.backLink}>
        <Link to="/proposals">{t('proposalDetail.back')}</Link>
      </p>
    </div>
  );
}

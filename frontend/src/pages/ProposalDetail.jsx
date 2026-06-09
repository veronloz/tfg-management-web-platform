import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import DOMPurify from 'dompurify';
import styles from './ProposalDetail.module.css';
import BackButton from '../components/BackButton';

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
        <table className={styles.detailTable}>
          <tbody>
          {proposal.rejectionReason && (
            <tr>
              <th>{t('proposalDetail.fields.rejectionReason')}</th>
              <td>{proposal.rejectionReason}</td>
            </tr>
          )}
            <tr>
              <th>{t('proposalDetail.fields.offerCode')}</th>
              <td>{proposal.offerCode ?? '—'}</td>
            </tr>
            <tr>
              <th>{t('proposalDetail.fields.offerOrigin')}</th>
              <td>{proposal.offerOrigin || '—'}</td>
            </tr>
            <tr>
              <th>{t('proposalDetail.fields.callPeriod')}</th>
              <td>{proposal.callPeriod || '—'}</td>
            </tr>
            <tr>
              <th>{t('proposalDetail.fields.academicYear')}</th>
              <td>{proposal.academicYear}</td>
            </tr>
            <tr>
              <th>{t('proposalDetail.fields.period')}</th>
              <td>{proposal.period || '—'}</td>
            </tr>
            <tr>
              <th>{t('proposalDetail.fields.offerPeriod')}</th>
              <td>{proposal.offerPeriod || '—'}</td>
            </tr>
            <tr>
              <th>{t('proposalDetail.fields.subjectType')}</th>
              <td>{proposal.subjectType || '—'}</td>
            </tr>
            <tr>
              <th>{t('proposalDetail.fields.description')}</th>
              <td dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(proposal.description) }} />
            </tr>
            <tr>
              <th>{t('proposalDetail.fields.requiredKnowledge')}</th>
              <td dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(proposal.requiredKnowledge || '—') }} />
            </tr>
            <tr>
              <th>{t('proposalDetail.fields.slots')}</th>
              <td>{proposal.assignedSlots ?? 0} / {proposal.maxSlots}</td>
            </tr>
            <tr>
              <th>{t('proposalDetail.fields.groupProposal')}</th>
              <td>{proposal.isGroup ? t('proposalDetail.yes') : t('proposalDetail.no')}</td>
            </tr>
            <tr>
              <th>{t('proposalDetail.fields.department1')} {t('proposalDetail.fields.department2')}</th>
              <td>{proposal.department || '—'}</td>
            </tr>
            <tr>
              <th>{t('proposalDetail.fields.institution')}</th>
              <td>{proposal.institution || '—'}</td>
            </tr>
            <tr>
              <th>{t('proposalDetail.fields.paid')}</th>
              <td>{proposal.isPaid ? t('proposalDetail.yes') : t('proposalDetail.no')}</td>
            </tr>
            <tr>
              <th>{t('proposalDetail.fields.mention')}</th>
              <td>{proposal.mention?.name || '—'}</td>
            </tr>
            <tr>
              <th>{t('proposalDetail.fields.creator')}</th>
              <td>
                {proposal.creator
                  ? `${proposal.creator.firstName} ${proposal.creator.lastName}${proposal.creator.email ? ` (${proposal.creator.email})` : ''}`
                  : '—'}
              </td>
            </tr>
            <tr>
              <th>{t('proposalDetail.fields.tutor')}</th>
              <td>
                {proposal.tutor
                  ? `${proposal.tutor.firstName} ${proposal.tutor.lastName}${proposal.tutor.email ? ` (${proposal.tutor.email})` : ''}`
                  : t('proposalDetail.notAssigned')}
              </td>
            </tr>
          </tbody>
        </table>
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
        <BackButton />
      </p>
    </div>
  );
}

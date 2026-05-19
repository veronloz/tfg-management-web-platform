import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import ProposalForm from '../components/ProposalForm';
import styles from './CreateProposal.module.css';

export default function EditProposal() {
  const { id } = useParams();
  const { t } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();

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
        setError(err.response?.data?.error || t('editProposal.loadError'));
      } finally {
        setLoading(false);
      }
    };
    fetchProposal();
  }, [id, t]);

  const handleSubmit = async (payload) => {
    await api.patch(`/proposals/${id}`, payload);
    navigate('/my-proposals', { state: { flash: t('editProposal.success') } });
  };

  if (loading) return <p>{t('editProposal.loading')}</p>;
  if (error) return <p className={styles.error}>{error}</p>;
  if (!proposal) return null;

  const isOwner = proposal.creator?.id === user?.id;
  const isEditable = proposal.status === 'TO_BE_CORRECTED';

  if (!isOwner || !isEditable) {
    return (
      <div className={styles.container}>
        <p className={styles.error}>{t('editProposal.notEditable')}</p>
        <p className={styles.footer}>
          <Link to="/my-proposals">{t('createProposal.back')}</Link>
        </p>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <h1>{t('editProposal.title')}</h1>

      <ProposalForm
        initialValues={proposal}
        rejectionReason={proposal.rejectionReason}
        onSubmit={handleSubmit}
        submitLabel={t('editProposal.submit')}
        submittingLabel={t('editProposal.submitting')}
      />

      <p className={styles.footer}>
        <Link to="/my-proposals">{t('createProposal.back')}</Link>
      </p>
    </div>
  );
}

import { useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import useHasProposal from '../hooks/useHasProposal';
import api from '../services/api';
import ProposalForm from '../components/ProposalForm';
import styles from './CreateProposal.module.css';
import BackButton from '../components/BackButton';

export default function CreateProposal() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();

  const { hasProposal, loading: checkingProposal } = useHasProposal();
  useEffect(() => {
    if (!checkingProposal && hasProposal) {
      navigate('/proposals', { state: { flash: t('createProposal.alreadyHasProposal') } });
    }
  }, [checkingProposal, hasProposal, navigate, t]);

  const handleSubmit = async (payload) => {
    await api.post('/proposals', payload);
    const successMessage = user?.role === 'STUDENT'
      ? t('createProposal.successStudent')
      : t('createProposal.successOther');
    navigate('/my-proposals', { state: { flash: successMessage } });
  };

  return (
    <div className={styles.container}>
      <h1>{t('createProposal.title')}</h1>
      {user && <p className={styles.subtitle}>{t('createProposal.creatingAs', { firstName: user.firstName, lastName: user.lastName, role: t(`role.${user.role}`) })}</p>}

      <ProposalForm
        onSubmit={handleSubmit}
        submitLabel={t('createProposal.submit')}
        submittingLabel={t('createProposal.submitting')}
      />

      <p className={styles.footer}>
        <BackButton />
      </p>
    </div>
  );
}

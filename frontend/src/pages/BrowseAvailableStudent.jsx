import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { t } from 'i18next';
import { Dialog } from 'primereact/dialog';
import styles from './BrowseAvailableStudent.module.css';

export default function BrowseAvailableStudent() {
  const [proposals, setProposals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedProposal, setSelectedProposal] = useState(null);
  const [visible, setVisible] = useState(false);

  const fetchProposals = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/proposals/available-for-selection');
      setProposals(data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load available proposals in your mentions');
    } finally {
      setLoading(false);
    }
  };


  useEffect(() => {
    fetchProposals();
  }, []);

  if (loading) return <p>Loading available proposals...</p>;
  if (error) return <p className={styles.error}>{error}</p>;

  const footerContent = (
    <div>
      <button onClick={() => setVisible(false)} > Rechazar </button>
      <button onClick={async (e) => {
        try {
          await api.post(`/selections`, {
            proposalId: selectedProposal.id,
            motivation: document.getElementById('motivation').value
          })
          await fetchProposals();
          setVisible(false);
        } catch (err) {
          alert(err.response?.data?.error || 'Failed to select this proposal');
        }
      }} > Aceptar </button>
    </div>
  );

  return (
    <div>
      <div className={styles.header}>
        <h1>{t('browseAvailableStudent.title')}</h1>
        <p className={styles.subtitle}>
          {t('browseAvailableStudent.description')}
        </p>
      </div>

      {proposals.length === 0 ? (
        <p>No proposals available in your mentions right now.</p>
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
                  </p>
                </div>
                <span className={styles.availabilityBadge}>
                  {t('browseAvailableStudent.availableSlots')} {proposal.maxSlots - proposal.assignedSlots}
                </span>
                <button
                  className={styles.selectBtn}
                  onClick={(e) => {
                    e.preventDefault();
                    setSelectedProposal(proposal);
                    setVisible(true);
                  }}
                >
                  {t('browseAvailableStudent.selectButton')}
                </button>
              </div>
            </Link>
          ))}
          <Dialog header={selectedProposal?.title} visible={visible} style={{ width: '50vw', height: '50vh' }} onHide={() => { if (!visible) return; setVisible(false); }} footer={footerContent}>
            <textarea name="motivation" id="motivation" placeholder="Inserta la teva motivació" className={styles.dialogTextarea} />
          </Dialog>
        </div>
      )}
    </div>
  );
}

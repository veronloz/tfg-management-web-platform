import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { t } from 'i18next';
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';
import { Editor } from 'primereact/editor';
import styles from './BrowseAvailableStudent.module.css';

export default function BrowseAvailableStudent() {
  const [proposals, setProposals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedProposal, setSelectedProposal] = useState(null);
  const [visible, setVisible] = useState(false);
  const [motivation, setMotivation] = useState('');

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
    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', padding: '0.5rem 1.5rem 1rem' }}>
      <Button
        label="Rechazar"
        icon="pi pi-times"
        text
        style={{ fontWeight: 'normal' }}
        onClick={() => setVisible(false)}
      />
      <Button
        label="Aceptar"
        icon="pi pi-check"
        style={{ fontWeight: 'normal' }}
        onClick={async () => {
          try {
            await api.post('/selections', {
              proposalId: selectedProposal.id,
              motivation,
            });
            await fetchProposals();
            setMotivation('');
            setVisible(false);
          } catch (err) {
            alert(err.response?.data?.error || 'Failed to select this proposal');
          }
        }}
      />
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
                <Button
                  label={t('browseAvailableStudent.selectButton')}
                  severity="danger"
                  size="small"
                  onClick={(e) => {
                    e.preventDefault();
                    setMotivation('');
                    setSelectedProposal(proposal);
                    setVisible(true);
                  }}
                />
              </div>
            </Link>
          ))}
        </div>
      )}

      <Dialog
        header={selectedProposal?.title}
        visible={visible}
        style={{ width: '50vw' }}
        headerStyle={{ padding: '1.25rem 1.5rem' }}
        contentStyle={{ padding: '0 1.5rem 1rem' }}
        onHide={() => {
          if (!visible) return;
          setVisible(false);
        }}
        footer={footerContent}
      >
        <Editor
          value={motivation}
          onTextChange={(e) => setMotivation(e.htmlValue)}
          placeholder="Inserta la teva motivació"
          style={{ height: '160px' }}
        />
      </Dialog>
    </div>
  );
}

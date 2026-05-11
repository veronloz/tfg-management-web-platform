import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { t } from 'i18next';

import { Dialog } from 'primereact/dialog';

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
  if (error) return <p style={{ color: 'red' }}>{error}</p>;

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
    </div >
  );

  return (
    <div>
      <div style={{ marginBottom: '20px' }}>
        <h1>{t('browseAvailableStudent.title')}</h1>
        <p style={{ color: '#666', fontSize: '14px' }}>
          {t('browseAvailableStudent.description')}
        </p>
      </div>

      {proposals.length === 0 ? (
        <p>No proposals available in your mentions right now.</p>
      ) : (
        <div style={{ display: 'grid', gap: '16px' }}>
          {proposals.map((proposal) => (
            <Link
              key={proposal.id}
              to={`/proposals/${proposal.id}`}
              style={{ textDecoration: 'none', color: 'inherit' }}
            >
              <div style={{
                padding: '16px',
                backgroundColor: 'white',
                borderRadius: '8px',
                boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <div>
                  <h3 style={{ marginBottom: '4px' }}>{proposal.title}</h3>
                  <p style={{ color: '#666', fontSize: '14px' }}>
                    {proposal.mention?.name} · Created by {proposal.creator?.firstName} {proposal.creator?.lastName}
                  </p>
                </div>
                <span style={{
                  padding: '4px 12px',
                  borderRadius: '12px',
                  fontSize: '12px',
                  fontWeight: 'bold',
                  color: 'white',
                  backgroundColor: '#238200'
                }}>
                  {t('browseAvailableStudent.availableSlots')} {proposal.maxSlots - proposal.assignedSlots}
                </span>
                <button
                  style={{
                    padding: '8px 14px',
                    backgroundColor: '#f53c2fa7',
                    color: 'white',
                    borderRadius: '4px',
                    textDecoration: 'none',
                    fontSize: '14px'
                  }}
                  onClick={(e) => {
                    e.preventDefault();
                    setSelectedProposal(proposal);
                    setVisible(true)
                  }}
                >
                  {t('browseAvailableStudent.selectButton')}
                </button>
              </div>
            </Link>
          ))}
          <Dialog header={selectedProposal?.title} visible={visible} style={{ width: '50vw', height: '50vh' }} onHide={() => { if (!visible) return; setVisible(false); }} footer={footerContent}>
            <textarea name="motivation" id="motivation" placeholder="Inserta la teva motivació" style={{ width: '100%', height: '100px' }} />
          </Dialog>
        </div>
      )
      }
    </div >
  );
}

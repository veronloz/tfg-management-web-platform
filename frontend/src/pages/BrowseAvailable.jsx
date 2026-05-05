import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

export default function BrowseAvailable() {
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
        setError(err.response?.data?.error || 'Failed to load available proposals');
      } finally {
        setLoading(false);
      }
    };
    fetchProposals();
  }, []);

  if (loading) return <p>Loading available proposals...</p>;
  if (error) return <p style={{ color: 'red' }}>{error}</p>;

  return (
    <div>
      <div style={{ marginBottom: '20px' }}>
        <h1>Available proposals for tutoring</h1>
        <p style={{ color: '#666', fontSize: '14px' }}>
          Proposals without tutor in your mentions.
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
                  backgroundColor: '#5bc0de'
                }}>
                  WITHOUT TUTOR
                </span>
                <button
                  style={{
                    padding: '8px 14px',
                    backgroundColor: '#1a1a2e',
                    color: 'white',
                    borderRadius: '4px',
                    textDecoration: 'none',
                    fontSize: '14px'
                  }}
                  onClick={async (e) => {
                    e.preventDefault();
                    try {
                      await api.patch(`/proposals/${proposal.id}/tutor`);
                      // Refresh the list after successful tutoring
                      setProposals(proposals.filter(p => p.id !== proposal.id));
                    } catch (err) {
                      alert(err.response?.data?.error || 'Failed to tutor this proposal');
                    }
                  }}
                >
                  Tutor
                </button>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

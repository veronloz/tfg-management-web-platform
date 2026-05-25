import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import styles from './BrowseAvailable.module.css';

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
  if (error) return <p className={styles.error}>{error}</p>;

  return (
    <div>
      <div className={styles.header}>
        <h1>Available proposals for tutoring</h1>
        <p className={styles.subtitle}>
          Proposals without tutor in your mentions.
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
                <div className={styles.proposalInfo}>
                  <h3 className={styles.proposalTitle}>{proposal.title}</h3>
                  <p className={styles.proposalMeta}>
                    {proposal.mention?.name} · Created by {proposal.creator?.firstName} {proposal.creator?.lastName}
                  </p>
                </div>
                <span className={styles.statusBadge}>
                  WITHOUT TUTOR
                </span>
                <button
                  className={styles.tutorBtn}
                  onClick={async (e) => {
                    if (!window.confirm(`Are you sure you want to tutor "${proposal.title}"?`)) return;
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

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function MyProposals() {
  const { user } = useAuth();
  const [proposals, setProposals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    fetchProposals();
  }, []);

  const fetchProposals = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/proposals', { params: { userId: user.id } });
      setProposals(data);
    } catch (err) {
      setError('Failed to load proposals');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Are you sure you want to delete "${title}"?`)) return;

    try {
      setDeletingId(id);
      setError('');
      await api.delete(`/proposals/${id}`);
      setProposals((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to delete proposal');
    } finally {
      setDeletingId(null);
    }
  };

  const statusColors = {
    PENDING_VALIDATION: '#f0ad4e',
    REJECTED: '#d9534f',
    WITHOUT_TUTOR: '#5bc0de',
    TUTOR_ASSIGNED: '#0275d8',
    STUDENT_ASSIGNED: '#6c757d'
  };

  if (loading) return <p>Loading your proposals...</p>;

  const isStudent = user?.role === 'STUDENT';
  const newProposalDisabled = isStudent && proposals.length > 0;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1>My Proposals</h1>
        {newProposalDisabled ? (
          <span
            title="Ya tens una proposta creada"
            style={{
              padding: '8px 14px',
              backgroundColor: '#1a1a2e',
              color: 'white',
              borderRadius: '4px',
              fontSize: '14px',
              opacity: 0.5,
              cursor: 'not-allowed'
            }}
          >
            New Proposal
          </span>
        ) : (
          <Link
            to="/proposals/new"
            style={{
              padding: '8px 14px',
              backgroundColor: '#1a1a2e',
              color: 'white',
              borderRadius: '4px',
              textDecoration: 'none',
              fontSize: '14px'
            }}
          >
            New Proposal
          </Link>
        )}
      </div>

      {error && <p style={{ color: 'red' }}>{error}</p>}

      {proposals.length === 0 ? (
        <p>You haven't created or selected any proposals yet.</p>
      ) : (
        <div style={{ display: 'grid', gap: '16px' }}>
          {proposals.map((proposal) => (
            <div
              key={proposal.id}
              style={{
                padding: '16px',
                backgroundColor: 'white',
                borderRadius: '8px',
                boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: '16px'
              }}
            >
              <Link
                to={`/proposals/${proposal.id}`}
                style={{ textDecoration: 'none', color: 'inherit', flex: 1 }}
              >
                <h3 style={{ marginBottom: '4px' }}>{proposal.title}</h3>
                <p style={{ color: '#666', fontSize: '14px' }}>
                  {proposal.mention?.name}
                  {proposal.tutor && ` · Tutor: ${proposal.tutor.firstName} ${proposal.tutor.lastName}`}
                </p>
              </Link>

              <span style={{
                padding: '4px 12px',
                borderRadius: '12px',
                fontSize: '12px',
                fontWeight: 'bold',
                color: 'white',
                backgroundColor: statusColors[proposal.status] || '#999'
              }}>
                {proposal.status.replace(/_/g, ' ')}
              </span>

              <button
                onClick={() => handleDelete(proposal.id, proposal.title)}
                disabled={deletingId === proposal.id}
                style={{
                  padding: '6px 12px',
                  backgroundColor: '#d9534f',
                  color: 'white',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: deletingId === proposal.id ? 'not-allowed' : 'pointer',
                  opacity: deletingId === proposal.id ? 0.7 : 1,
                  fontSize: '14px'
                }}
              >
                {deletingId === proposal.id ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

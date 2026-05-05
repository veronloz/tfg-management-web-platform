import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import useHasProposal from '../hooks/useHasProposal';
import api from '../services/api';

const STATUS_OPTIONS = [
  { value: 'PENDING_VALIDATION', label: 'Pending validation' },
  { value: 'REJECTED', label: 'Rejected' },
  { value: 'WITHOUT_TUTOR', label: 'Without tutor' },
  { value: 'TUTOR_ASSIGNED', label: 'Tutor assigned' },
  { value: 'STUDENT_ASSIGNED', label: 'Student assigned' }
];

export default function ProposalList() {
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const [proposals, setProposals] = useState([]);
  const mentionFilter = searchParams.get('mentionId') || '';
  const statusFilter = searchParams.get('status') || '';
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [flash, setFlash] = useState(location.state?.flash || '');
  const { user } = useAuth();
  const { hasProposal } = useHasProposal();

  const newProposalDisabled = user?.role === 'STUDENT' && hasProposal;

  useEffect(() => {
    if (location.state?.flash) {
      navigate(location.pathname, { replace: true, state: {} });
      const timer = setTimeout(() => setFlash(''), 4000);
      return () => clearTimeout(timer);
    }
  }, []);

  useEffect(() => {
    fetchProposals();
  }, [mentionFilter, statusFilter]);

  const fetchProposals = async () => {
    try {
      setLoading(true);
      const params = {};
      if (mentionFilter) params.mentionId = mentionFilter;
      if (statusFilter) params.status = statusFilter;

      const { data } = await api.get('/proposals', { params });
      setProposals(data);
    } catch (err) {
      setError('Failed to load proposals');
    } finally {
      setLoading(false);
    }
  };

  const updateFilter = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    setSearchParams(next);
  };

  const statusColors = {
    PENDING_VALIDATION: '#f0ad4e',
    REJECTED: '#d9534f',
    WITHOUT_TUTOR: '#5bc0de',
    TUTOR_ASSIGNED: '#0275d8',
    STUDENT_ASSIGNED: '#6c757d'
  };

  if (loading) return <p>Loading proposals...</p>;
  if (error) return <p style={{ color: 'red' }}>{error}</p>;

  return (
    <div>
      {flash && (
        <div style={{
          padding: '12px 16px',
          marginBottom: '16px',
          backgroundColor: '#dff0d8',
          color: '#3c763d',
          border: '1px solid #d6e9c6',
          borderRadius: '4px'
        }}>
          {flash}
        </div>
      )}

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1>Proposals</h1>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
          <select
            value={mentionFilter}
            onChange={(e) => updateFilter('mentionId', e.target.value)}
            style={{ padding: '8px' }}
          >
            {/*Filter is broken, I need to remove this harcoded values*/}
            <option value="">All mentions</option>
            <option value="1">Enginyeria del Software</option>
            <option value="2">Enginyeria de Computadors</option>
            <option value="3">Computació</option>
            <option value="4">Tecnologies de la Informació</option>
          </select>
          <select
            value={statusFilter}
            onChange={(e) => updateFilter('status', e.target.value)}
            style={{ padding: '8px' }}
          >
            <option value="">All statuses</option>
            {STATUS_OPTIONS.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
          { newProposalDisabled ? (
            <span
              title="You already have a proposal created"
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
      </div>

      {proposals.length === 0 ? (
        <p>No proposals found.</p>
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
                    {proposal.tutor && ` · Tutor: ${proposal.tutor.firstName} ${proposal.tutor.lastName}`}
                  </p>
                </div>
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
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
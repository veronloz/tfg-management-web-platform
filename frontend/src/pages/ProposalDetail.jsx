import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';

export default function ProposalDetail() {
  const { id } = useParams();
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
        setError(err.response?.data?.error || 'Failed to load proposal');
      } finally {
        setLoading(false);
      }
    };
    fetchProposal();
  }, [id]);

  const statusColors = {
    PENDING_VALIDATION: '#f0ad4e',
    REJECTED: '#d9534f',
    WITHOUT_TUTOR: '#5bc0de',
    TUTOR_ASSIGNED: '#0275d8',
    STUDENT_ASSIGNED: '#6c757d'
  };

  if (loading) return <p>Loading proposal...</p>;
  if (error) return <p style={{ color: 'red' }}>{error}</p>;
  if (!proposal) return null;

  const rowStyle = { display: 'flex', gap: '12px', padding: '8px 0', borderBottom: '1px solid #eee' };
  const labelStyle = { fontWeight: 'bold', minWidth: '140px', color: '#555' };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1>{proposal.title}</h1>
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

      <div style={{
        padding: '20px',
        backgroundColor: 'white',
        borderRadius: '8px',
        boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
      }}>
        <div style={rowStyle}>
          <span style={labelStyle}>Description</span>
          <span>{proposal.description}</span>
        </div>
        <div style={rowStyle}>
          <span style={labelStyle}>Mention</span>
          <span>{proposal.mention?.name || '—'}</span>
        </div>
        <div style={rowStyle}>
          <span style={labelStyle}>Academic year</span>
          <span>{proposal.academicYear}</span>
        </div>
        <div style={rowStyle}>
          <span style={labelStyle}>Slots</span>
          <span>{proposal.assignedSlots ?? 0} / {proposal.maxSlots}</span>
        </div>
        <div style={rowStyle}>
          <span style={labelStyle}>Group proposal</span>
          <span>{proposal.isGroup ? 'Yes' : 'No'}</span>
        </div>
        <div style={rowStyle}>
          <span style={labelStyle}>Offer code</span>
          <span>{proposal.offerCode ?? '—'}</span>
        </div>
        <div style={rowStyle}>
          <span style={labelStyle}>Offer origin</span>
          <span>{proposal.offerOrigin || '—'}</span>
        </div>
        <div style={rowStyle}>
          <span style={labelStyle}>Call period</span>
          <span>{proposal.callPeriod || '—'}</span>
        </div>
        <div style={rowStyle}>
          <span style={labelStyle}>Period</span>
          <span>{proposal.period || '—'}</span>
        </div>
        <div style={rowStyle}>
          <span style={labelStyle}>Offer period</span>
          <span>{proposal.offerPeriod || '—'}</span>
        </div>
        <div style={rowStyle}>
          <span style={labelStyle}>Subject type</span>
          <span>{proposal.subjectType || '—'}</span>
        </div>
        <div style={rowStyle}>
          <span style={labelStyle}>Required knowledge</span>
          <span>{proposal.requiredKnowledge || '—'}</span>
        </div>
        <div style={rowStyle}>
          <span style={labelStyle}>Department</span>
          <span>{proposal.department || '—'}</span>
        </div>
        <div style={rowStyle}>
          <span style={labelStyle}>Institution</span>
          <span>{proposal.institution || '—'}</span>
        </div>
        <div style={rowStyle}>
          <span style={labelStyle}>Paid</span>
          <span>{proposal.isPaid ? 'Yes' : 'No'}</span>
        </div>
        <div style={rowStyle}>
          <span style={labelStyle}>Creator</span>
          <span>
            {proposal.creator
              ? `${proposal.creator.firstName} ${proposal.creator.lastName}${proposal.creator.email ? ` (${proposal.creator.email})` : ''}`
              : '—'}
          </span>
        </div>
        <div style={rowStyle}>
          <span style={labelStyle}>Tutor</span>
          <span>
            {proposal.tutor
              ? `${proposal.tutor.firstName} ${proposal.tutor.lastName}${proposal.tutor.email ? ` (${proposal.tutor.email})` : ''}`
              : 'Not assigned'}
          </span>
        </div>
        {proposal.rejectionReason && (
          <div style={rowStyle}>
            <span style={labelStyle}>Rejection reason</span>
            <span>{proposal.rejectionReason}</span>
          </div>
        )}
      </div>

      <p style={{ marginTop: '20px' }}>
        <Link to="/proposals">← Back to proposals</Link>
      </p>
    </div>
  );
}

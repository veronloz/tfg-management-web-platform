import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function CreateProposal() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    mentionId: '',
    academicYear: '',
    maxSlots: 1,
    isGroup: false
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({ ...formData, [name]: type === 'checkbox' ? checked : value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await api.post('/proposals', {
        title: formData.title,
        description: formData.description,
        mentionId: parseInt(formData.mentionId),
        academicYear: formData.academicYear,
        maxSlots: parseInt(formData.maxSlots) || 1,
        isGroup: formData.isGroup
      });
      const successMessage = user?.role === 'STUDENT'
        ? 'Proposal created. Awaiting coordinator validation.'
        : 'Proposal created and validated.';
      navigate('/proposals', { state: { flash: successMessage } });
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create proposal');
      setSubmitting(false);
    }
  };

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto' }}>
      <h1>New Proposal</h1>
      {user && <p style={{ color: '#666', fontSize: '14px' }}>Creating as {user.firstName} {user.lastName} ({user.role})</p>}

      {error && <p style={{ color: 'red' }}>{error}</p>}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        <input
          name="title"
          placeholder="Title"
          value={formData.title}
          onChange={handleChange}
          required
          style={{ padding: '8px' }}
        />

        <textarea
          name="description"
          placeholder="Description"
          value={formData.description}
          onChange={handleChange}
          required
          rows={5}
          style={{ padding: '8px', fontFamily: 'inherit' }}
        />

        <select
          name="mentionId"
          value={formData.mentionId}
          onChange={handleChange}
          required
          style={{ padding: '8px' }}
        >
          <option value="">Select mention</option>
          <option value="1">Enginyeria del Software</option>
          <option value="2">Enginyeria de Computadors</option>
          <option value="3">Computació</option>
          <option value="4">Tecnologies de la Informació</option>
        </select>

        <input
          name="academicYear"
          placeholder="Academic year (e.g. 2025-2026)"
          value={formData.academicYear}
          onChange={handleChange}
          required
          style={{ padding: '8px' }}
        />

        <input
          name="maxSlots"
          type="number"
          min={1}
          placeholder="Max slots"
          value={formData.maxSlots}
          onChange={handleChange}
          required
          style={{ padding: '8px' }}
        />

        <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <input
            name="isGroup"
            type="checkbox"
            checked={formData.isGroup}
            onChange={handleChange}
          />
          Group proposal
        </label>

        <button
          type="submit"
          disabled={submitting}
          style={{
            padding: '10px',
            backgroundColor: '#1a1a2e',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: submitting ? 'not-allowed' : 'pointer',
            opacity: submitting ? 0.7 : 1
          }}
        >
          {submitting ? 'Creating...' : 'Create Proposal'}
        </button>
      </form>

      <p style={{ marginTop: '16px' }}>
        <Link to="/proposals">← Back to proposals</Link>
      </p>
    </div>
  );
}

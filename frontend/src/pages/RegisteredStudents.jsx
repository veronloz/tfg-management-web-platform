import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

export default function RegisteredStudents() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('ALL');

  useEffect(() => {
    const fetchStudents = async () => {
      try {
        setLoading(true);
        const { data } = await api.get('/dashboard/students');
        setStudents(data);
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to load students');
      } finally {
        setLoading(false);
      }
    };
    fetchStudents();
  }, []);

  if (loading) return <p>Loading students...</p>;
  if (error) return <p style={{ color: 'red' }}>{error}</p>;

  const visible = students.filter((s) => {
    if (filter === 'ASSIGNED') return !!s.assignedProposal;
    if (filter === 'UNASSIGNED') return !s.assignedProposal;
    return true;
  });

  const assignedCount = students.filter((s) => s.assignedProposal).length;
  const unassignedCount = students.length - assignedCount;

  const tabStyle = (active) => ({
    padding: '6px 12px',
    border: '1px solid #ddd',
    borderRadius: '4px',
    backgroundColor: active ? '#1a1a2e' : 'white',
    color: active ? 'white' : '#1a1a2e',
    cursor: 'pointer',
    fontSize: '14px'
  });

  const badgeStyle = (assigned) => ({
    display: 'inline-block',
    padding: '2px 8px',
    borderRadius: '12px',
    fontSize: '12px',
    fontWeight: 'bold',
    backgroundColor: assigned ? '#dff0d8' : '#fcf8e3',
    color: assigned ? '#3c763d' : '#8a6d3b'
  });

  return (
    <div>
      <h1 style={{ marginBottom: '8px' }}>Registered Students</h1>
      <p style={{ color: '#666', marginBottom: '16px' }}>
        {students.length} total · {assignedCount} assigned · {unassignedCount} without proposal
      </p>

      <div style={{ display: 'flex', gap: '8px', marginBottom: '16px' }}>
        <button onClick={() => setFilter('ALL')} style={tabStyle(filter === 'ALL')}>All</button>
        <button onClick={() => setFilter('ASSIGNED')} style={tabStyle(filter === 'ASSIGNED')}>Assigned</button>
        <button onClick={() => setFilter('UNASSIGNED')} style={tabStyle(filter === 'UNASSIGNED')}>Without proposal</button>
      </div>

      {visible.length === 0 ? (
        <p>No students to show.</p>
      ) : (
        <div style={{ backgroundColor: 'white', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead style={{ backgroundColor: '#f7f7f9' }}>
              <tr>
                <th style={{ textAlign: 'left', padding: '10px 16px', fontSize: '13px', color: '#666' }}>NIU</th>
                <th style={{ textAlign: 'left', padding: '10px 16px', fontSize: '13px', color: '#666' }}>Name</th>
                <th style={{ textAlign: 'left', padding: '10px 16px', fontSize: '13px', color: '#666' }}>Email</th>
                <th style={{ textAlign: 'left', padding: '10px 16px', fontSize: '13px', color: '#666' }}>Mention</th>
                <th style={{ textAlign: 'left', padding: '10px 16px', fontSize: '13px', color: '#666' }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((s) => (
                <tr key={s.id} style={{ borderTop: '1px solid #eee' }}>
                  <td style={{ padding: '10px 16px', fontSize: '14px' }}>{s.niu}</td>
                  <td style={{ padding: '10px 16px', fontSize: '14px' }}>{s.firstName} {s.lastName}</td>
                  <td style={{ padding: '10px 16px', fontSize: '14px', color: '#555' }}>{s.email}</td>
                  <td style={{ padding: '10px 16px', fontSize: '14px' }}>{s.mention?.name || '—'}</td>
                  <td style={{ padding: '10px 16px', fontSize: '14px' }}>
                    {s.assignedProposal ? (
                      <span>
                        <span style={badgeStyle(true)}>Assigned</span>{' '}
                        <Link to={`/proposals/${s.assignedProposal.id}`} style={{ color: '#0275d8', textDecoration: 'none', marginLeft: '6px' }}>
                          {s.assignedProposal.title}
                        </Link>
                      </span>
                    ) : (
                      <span style={badgeStyle(false)}>Without proposal</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

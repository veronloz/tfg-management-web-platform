import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import styles from './RegisteredStudents.module.css';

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
  if (error) return <p className={styles.error}>{error}</p>;

  const visible = students.filter((s) => {
    if (filter === 'ASSIGNED') return !!s.assignedProposal;
    if (filter === 'UNASSIGNED') return !s.assignedProposal;
    return true;
  });

  const assignedCount = students.filter((s) => s.assignedProposal).length;
  const unassignedCount = students.length - assignedCount;

  return (
    <div>
      <h1 className={styles.heading}>Registered Students</h1>
      <p className={styles.subtitle}>
        {students.length} total · {assignedCount} assigned · {unassignedCount} without proposal
      </p>

      <div className={styles.tabs}>
        <button
          onClick={() => setFilter('ALL')}
          className={`${styles.tab} ${filter === 'ALL' ? styles.tabActive : ''}`}
        >
          All
        </button>
        <button
          onClick={() => setFilter('ASSIGNED')}
          className={`${styles.tab} ${filter === 'ASSIGNED' ? styles.tabActive : ''}`}
        >
          Assigned
        </button>
        <button
          onClick={() => setFilter('UNASSIGNED')}
          className={`${styles.tab} ${filter === 'UNASSIGNED' ? styles.tabActive : ''}`}
        >
          Without proposal
        </button>
      </div>

      {visible.length === 0 ? (
        <p>No students to show.</p>
      ) : (
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead className={styles.thead}>
              <tr>
                <th className={styles.th}>NIU</th>
                <th className={styles.th}>Name</th>
                <th className={styles.th}>Email</th>
                <th className={styles.th}>Mention</th>
                <th className={styles.th}>Status</th>
              </tr>
            </thead>
            <tbody>
              {visible.map((s) => (
                <tr key={s.id} className={styles.tr}>
                  <td className={styles.td}>{s.niu}</td>
                  <td className={styles.td}>{s.firstName} {s.lastName}</td>
                  <td className={`${styles.td} ${styles.tdEmail}`}>{s.email}</td>
                  <td className={styles.td}>{s.mention?.name || '—'}</td>
                  <td className={styles.td}>
                    {s.assignedProposal ? (
                      <span>
                        <span className={`${styles.badge} ${styles.badgeAssigned}`}>Assigned</span>{' '}
                        <Link to={`/proposals/${s.assignedProposal.id}`} className={styles.proposalLink}>
                          {s.assignedProposal.title}
                        </Link>
                      </span>
                    ) : (
                      <span className={`${styles.badge} ${styles.badgeUnassigned}`}>Without proposal</span>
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

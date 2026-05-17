import { useState, useEffect, use } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import styles from './RegisteredProfessors.module.css';

export default function RegisteredProfessors() {
  const [professors, setProfessors] = useState([]);
  const [mentions, setMentions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('ALL');

  useEffect(() => {
    const fetchProfessors = async () => {
      try {
        setLoading(true);
        const { data } = await api.get('/dashboard/professors');
        setProfessors(data);
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to load professors');
      } finally {
        setLoading(false);
      }
    };
    fetchProfessors();
  }, []);


  useEffect(() => {
    const fetchMentions = async () => {
      try {
        const { data } = await api.get('/dashboard/mentions');
        setMentions(data);
      } catch (err) {
        console.error('Failed to load mentions:', err);
      }
    };
    fetchMentions();
  }, []);

  if (loading) return <p>Loading professors...</p>;
  if (error) return <p className={styles.error}>{error}</p>;
  const visible = professors.filter((p) => {
    if (filter === 'ASSIGNED') return !!p.assignedProposal;
    if (filter === 'UNASSIGNED') return !p.assignedProposal;
    return true;
  });

  const assignedCount = professors.filter((p) => p.assignedProposal).length;
  const unassignedCount = professors.length - assignedCount;

  return (
    <div>
      <h1 className={styles.heading}>Registered Professors</h1>
      <p className={styles.subtitle}>
        {professors.length} total · {assignedCount} assigned · {unassignedCount} without proposal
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
        <p>No Professors to show.</p>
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
                console.log(s),
                <tr key={s.id} className={styles.tr}>
                  <td className={styles.td}>{s.niu}</td>
                  <td className={styles.td}>{s.firstName} {s.lastName}</td>
                  <td className={`${styles.td} ${styles.tdEmail}`}>{s.email}</td>
                  <td className={styles.td}>
                    {s.professorMentions.length === 0
                      ? <button onClick={
                        () => (
                          alert('testing the click')
                        )
                      }>
                        Assignar
                      </button>
                      : s.professorMentions.map((m) => mentions.find((men) => men.id === m.mentionId)?.name).join(', ')}
                  </td>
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

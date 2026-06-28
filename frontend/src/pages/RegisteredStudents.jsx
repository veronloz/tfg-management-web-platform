import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '../services/api';
import styles from './RegisteredStudents.module.css';

export default function RegisteredStudents() {
  const { t } = useTranslation();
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
        setError(err.response?.data?.error || t('registeredStudents.loadError'));
      } finally {
        setLoading(false);
      }
    };
    fetchStudents();
  }, [t]);

  if (loading) return <p>{t('registeredStudents.loading')}</p>;
  if (error) return <p className={styles.error}>{error}</p>;

  // A student counts as assigned only when their proposal reached a final
  // assigned state (tutor + inscription). A self-created proposal without a
  // tutor (e.g. PENDING / OPEN_FOR_TUTORING) does not count.
  const isFinallyAssigned = (s) =>
    s.assignedProposal?.status === 'OPEN_FOR_INSCRIPTION' ||
    s.assignedProposal?.status === 'CLOSED';

  const visible = students.filter((s) => {
    if (filter === 'ASSIGNED') return isFinallyAssigned(s);
    if (filter === 'UNASSIGNED') return !isFinallyAssigned(s);
    return true;
  });

  const assignedCount = students.filter(isFinallyAssigned).length;
  const unassignedCount = students.length - assignedCount;

  return (
    <div>
      <h1 className={styles.heading}>{t('registeredStudents.title')}</h1>
      <p className={styles.subtitle}>
        {t('registeredStudents.summary', { total: students.length, assigned: assignedCount, unassigned: unassignedCount })}
      </p>

      <div className={styles.tabs}>
        <button
          onClick={() => setFilter('ALL')}
          className={`${styles.tab} ${filter === 'ALL' ? styles.tabActive : ''}`}
        >
          {t('registeredStudents.tabAll')}
        </button>
        <button
          onClick={() => setFilter('ASSIGNED')}
          className={`${styles.tab} ${filter === 'ASSIGNED' ? styles.tabActive : ''}`}
        >
          {t('registeredStudents.tabAssigned')}
        </button>
        <button
          onClick={() => setFilter('UNASSIGNED')}
          className={`${styles.tab} ${filter === 'UNASSIGNED' ? styles.tabActive : ''}`}
        >
          {t('registeredStudents.tabUnassigned')}
        </button>
      </div>

      {visible.length === 0 ? (
        <p>{t('registeredStudents.empty')}</p>
      ) : (
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead className={styles.thead}>
              <tr>
                <th className={styles.th}>{t('registeredStudents.niu')}</th>
                <th className={styles.th}>{t('registeredStudents.name')}</th>
                <th className={styles.th}>{t('registeredStudents.email')}</th>
                <th className={styles.th}>{t('registeredStudents.mention')}</th>
                <th className={styles.th}>{t('registeredStudents.status')}</th>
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
                    {isFinallyAssigned(s) ? (
                      <span>
                        <span className={`${styles.badge} ${styles.badgeAssigned}`}>{t('registeredStudents.assigned')}</span>{' '}
                        <Link to={`/proposals/${s.assignedProposal.id}`} className={styles.proposalLink}>
                          {s.assignedProposal.title}
                        </Link>
                      </span>
                    ) : (
                      <span className={`${styles.badge} ${styles.badgeUnassigned}`}>{t('registeredStudents.unassigned')}</span>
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

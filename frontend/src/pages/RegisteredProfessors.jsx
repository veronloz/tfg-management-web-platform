import { useState, useEffect } from 'react';
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';
import { useTranslation } from 'react-i18next';
import api from '../services/api';
import styles from './RegisteredProfessors.module.css';

export default function RegisteredProfessors() {
  const { t } = useTranslation();
  const [professors, setProfessors] = useState([]);
  const [allMentions, setAllMentions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingProfessor, setEditingProfessor] = useState(null);
  const [selectedMentionIds, setSelectedMentionIds] = useState(new Set());
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [professorsRes, mentionsRes] = await Promise.all([
          api.get('/dashboard/professors'),
          api.get('/auth/all-mentions'),
        ]);
        setProfessors(professorsRes.data);
        setAllMentions(mentionsRes.data);
      } catch (err) {
        setError(err.response?.data?.error || t('registeredProfessors.loadError'));
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const openEdit = (professor) => {
    setEditingProfessor(professor);
    setSelectedMentionIds(new Set(professor.mentions.map((m) => m.id)));
  };

  const toggleMention = (id) => {
    setSelectedMentionIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put(`/dashboard/professors/${editingProfessor.id}/mentions`, {
        mentionIds: [...selectedMentionIds],
      });

      const updatedMentions = allMentions.filter((m) => selectedMentionIds.has(m.id));
      setProfessors((prev) =>
        prev.map((p) =>
          p.id === editingProfessor.id ? { ...p, mentions: updatedMentions } : p
        )
      );
      setEditingProfessor(null);
    } catch (err) {
      setError(err.response?.data?.error || t('registeredProfessors.saveError'));
    } finally {
      setSaving(false);
    }
  };

  const modalFooter = (
    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', padding: '0.5rem 1.5rem 1rem' }}>
      <Button label={t('registeredProfessors.cancel')} icon="pi pi-times" text style={{ fontWeight: 'normal', padding: '6px' }} onClick={() => setEditingProfessor(null)} disabled={saving} />
      <Button label={t('registeredProfessors.save')} icon="pi pi-check" style={{ fontWeight: 'normal', padding: '6px' }} onClick={handleSave} loading={saving} />
    </div>
  );

  if (loading) return <p>{t('registeredProfessors.loading')}</p>;
  if (error) return <p className={styles.error}>{error}</p>;

  return (
    <div>
      <h1 className={styles.heading}>{t('registeredProfessors.title')}</h1>
      <p className={styles.subtitle}></p>

      {professors.length === 0 ? (
        <p>{t('registeredProfessors.empty')}</p>
      ) : (
        <div className={styles.tableWrapper}>
          <table className={styles.table}>
            <thead className={styles.thead}>
              <tr>
                <th className={styles.th}>{t('registeredProfessors.name')}</th>
                <th className={styles.th}>{t('registeredProfessors.email')}</th>
                <th className={styles.th}>{t('registeredProfessors.mentions')}</th>
                <th className={styles.th}>{t('registeredProfessors.createdProposals')}</th>
                <th className={styles.th}>{t('registeredProfessors.tutoredStudents')}</th>
                <th className={styles.th}>{t('registeredProfessors.openInscriptions')}</th>
                <th className={styles.th}></th>
              </tr>
            </thead>
            <tbody>
              {professors.map((p) => (
                <tr key={p.id} className={styles.tr}>
                  <td className={styles.td}>{p.firstName} {p.lastName}</td>
                  <td className={`${styles.td} ${styles.tdEmail}`}>{p.email}</td>
                  <td className={styles.td}>
                    {p.mentions.length === 0 ? (
                      <span className={styles.noMentions}>{t('registeredProfessors.noMentions')}</span>
                    ) : (
                      <div className={styles.mentionsList}>
                        {p.mentions.map((m) => (
                          <span key={m.id} className={styles.mentionItem}>{m.name}</span>
                        ))}
                      </div>
                    )}
                  </td>
                  <td className={`${styles.td} ${styles.tdCenter}`}>{p.createdProposalsCount}</td>
                  <td className={`${styles.td} ${styles.tdCenter}`}>{p.assignedStudentsCount}</td>
                  <td className={`${styles.td} ${styles.tdCenter}`}>{p.openForInscriptionSelectionsCount}</td>
                  <td className={styles.td}>
                    <button className={styles.editBtn} onClick={() => openEdit(p)}>
                      {t('registeredProfessors.edit')}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Dialog
        visible={editingProfessor !== null}
        header={editingProfessor ? t('registeredProfessors.editTitle', { firstName: editingProfessor.firstName, lastName: editingProfessor.lastName }) : ''}
        footer={modalFooter}
        onHide={() => setEditingProfessor(null)}
        style={{ width: '500px' }}
        headerStyle={{ padding: '1.25rem 1.5rem' }}
        contentStyle={{ padding: '0 1.5rem 1rem' }}
      >
        {allMentions.map((m) => (
          <label key={m.id} className={styles.checkRow}>
            <input
              type="checkbox"
              checked={selectedMentionIds.has(m.id)}
              onChange={() => toggleMention(m.id)}
            />
            {m.name}
          </label>
        ))}
      </Dialog>
    </div>
  );
}

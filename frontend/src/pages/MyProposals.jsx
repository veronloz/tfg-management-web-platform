import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';
import styles from './MyProposals.module.css';

const statusColors = {
  PENDING: '#f0ad4e',
  REJECTED: '#d9534f',
  TO_BE_CORRECTED: '#e8a317',
  OPEN_FOR_TUTORING: '#5bc0de',
  OPEN_FOR_INSCRIPTION: '#0275d8',
  CLOSED: '#6c757d'
};

export default function MyProposals() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [proposals, setProposals] = useState([]);
  const [selections, setSelections] = useState([]);
  const [committed, setCommitted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState(null);
  const [deletingSelectionId, setDeletingSelectionId] = useState(null);
  const [assigningId, setAssigningId] = useState(null);
  const [commitDialogVisible, setCommitDialogVisible] = useState(false);
  const [committing, setCommitting] = useState(false);
  const [proposalToDelete, setProposalToDelete] = useState(null);
  const [selectionToDelete, setSelectionToDelete] = useState(null);

  const isStudent = user?.role === 'STUDENT';
  const isCommitted = committed;

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async (silent = false) => {
    try {
      if (!silent) setLoading(true);
      const [proposalsRes, selectionsRes] = await Promise.all([
        isStudent
          ? api.get('/proposals', { params: { userId: user.id } })
          : api.get('/proposals/mine-with-selections'),
        isStudent ? api.get('/selections/mine') : Promise.resolve(null),
      ]);
      setProposals(proposalsRes.data);
      if (selectionsRes) {
        setSelections(selectionsRes.data.selections ?? []);
        setCommitted(Boolean(selectionsRes.data.committed));
      }
    } catch (err) {
      setError(t('myProposals.loadError'));
    } finally {
      if (!silent) setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!proposalToDelete) return;
    const { id } = proposalToDelete;
    try {
      setDeletingId(id);
      setError('');
      await api.delete(`/proposals/${id}`);
      setProposals((prev) => prev.filter((p) => p.id !== id));
      setProposalToDelete(null);
    } catch (err) {
      setError(err.response?.data?.error || t('myProposals.deleteError'));
    } finally {
      setDeletingId(null);
    }
  };

  const handleDeleteSelection = async () => {
    if (!selectionToDelete) return;
    const { id: selectionId } = selectionToDelete;
    try {
      setDeletingSelectionId(selectionId);
      setError('');
      await api.delete(`/selections/${selectionId}`);
      const deleted = selections.find((s) => s.id === selectionId);
      setSelections((prev) =>
        prev
          .filter((s) => s.id !== selectionId)
          .map((s) =>
            deleted && s.priority > deleted.priority
              ? { ...s, priority: s.priority - 1 }
              : s
          )
      );
      setSelectionToDelete(null);
    } catch (err) {
      setError(err.response?.data?.error || t('myProposals.deleteSelectionError'));
    } finally {
      setDeletingSelectionId(null);
    }
  };

  const handleCommit = async () => {
    try {
      setCommitting(true);
      setError('');
      await api.post('/selections/commit');
      setCommitted(true);
      setCommitDialogVisible(false);
    } catch (err) {
      setError(err.response?.data?.error || t('myProposals.commitError'));
    } finally {
      setCommitting(false);
    }
  };

  const handleAssign = async (proposalId, studentId) => {
    try {
      setAssigningId(studentId);
      setError('');
      await api.patch(`/proposals/${proposalId}/assign-student`, { studentId });
      await fetchData(true);
    } catch (err) {
      setError(err.response?.data?.error || t('myProposals.assignError'));
    } finally {
      setAssigningId(null);
    }
  };

  if (loading) return <p>{t('myProposals.loading')}</p>;

  const newProposalDisabled = isStudent && proposals.length > 0 || selections.length > 0;
  const hasCreatedProposal = proposals.length > 0;
  const hasSelectedProposal = selections.length > 0;

  return (
    <div>
      <div className={styles.header}>
        {/* TODO: Fix for when there is no proposal created */}
        <h1>{hasCreatedProposal ? t('myProposals.titleWhenCreated') : t('myProposals.titleWhenSelected')}</h1>
        <div className={styles.headerActions}>
          {isStudent && hasSelectedProposal && ! isCommitted && (
            <button
              type="button"
              className={styles.newProposalBtn}
              onClick={() => setCommitDialogVisible(true)}
            >
              {t('myProposals.commit')}
            </button>
          )}
          {newProposalDisabled && isCommitted? ( // If the selecction has been "gravada" I would make the button dissapear
            <>
            <span
              title={t('myProposals.alreadyHasCommittedSelection')}
              className={styles.newProposalBtnDisabled}
            >
              {t('myProposals.commit')}
            </span>
              <span
                title={t('myProposals.alreadyHasProposal')}
                className={styles.newProposalBtnDisabled}
              >
                {t('myProposals.newProposal')}
              </span>
            </>
          ) : (
            <Link
              to="/proposals/new"
              className={styles.newProposalBtn}
            >
              {t('myProposals.newProposal')}
            </Link>
          )}
        </div>
      </div>

      {error && <p className={styles.error}>{error}</p>}

      {
        proposals.length === 0 && selections.length === 0 ? (
          <p>{t('myProposals.empty')}</p>
        ) : (
          <>
            {proposals.length > 0 && (
              <div className={styles.proposalGrid}>
                {proposals.map((proposal) => (
                  <div
                    key={proposal.id}
                    className={`${styles.proposalCard} ${!isStudent ? styles.proposalCardWide : ''}`}
                  >
                    <div className={styles.proposalCardRow}>
                      <Link
                        to={`/proposals/${proposal.id}`}
                        className={styles.proposalLink}
                      >
                        <h3 className={styles.proposalTitle}>{proposal.title}</h3>
                        <p className={styles.proposalMeta}>
                          {proposal.mention?.name}
                          {proposal.tutor && ` · ${t('myProposals.tutorPrefix')}: ${proposal.tutor.firstName} ${proposal.tutor.lastName}`}
                        </p>
                      </Link>

                      <span
                        className={styles.statusBadge}
                        style={{ backgroundColor: statusColors[proposal.status] || '#999' }}
                      >
                        {t(`proposalDetail.status.${proposal.status}`)}
                      </span>

                      {(isStudent
                        ? proposal.status === 'PENDING'
                        : proposal.status !== 'PENDING' && proposal.status !== 'CLOSED') ? (
                        <button
                          onClick={() => setProposalToDelete({ id: proposal.id, title: proposal.title })}
                          disabled={deletingId === proposal.id}
                          className={styles.deleteBtn}
                        >
                          {deletingId === proposal.id ? t('myProposals.deleting') : t('myProposals.delete')}
                        </button>
                      ) : null}
                    </div>

                    {!isStudent && proposal.assignedStudents?.length > 0 && (
                      <div className={styles.candidatesSection}>
                        <p className={styles.candidatesTitle}>{t('myProposals.assignedStudents')}</p>
                        {proposal.assignedStudents.map((student) => (
                          <div key={student.id} className={styles.candidateRow}>
                            <span className={styles.assignedBadge}>✓</span>
                            <span className={styles.candidateName}>
                              {student.firstName} {student.lastName}
                            </span>
                            <span className={styles.candidateEmail}>{student.email}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {!isStudent && proposal.status === 'OPEN_FOR_INSCRIPTION' && (
                      <div className={styles.candidatesSection}>
                        <p className={styles.candidatesTitle}>
                          {t('myProposals.candidates', { count: proposal.selections?.length ?? 0 })}
                        </p>
                        {proposal.selections?.length === 0 ? (
                          <p className={styles.noCandidates}>
                            {t('myProposals.noCandidates')}
                          </p>
                        ) : (
                          proposal.selections.map((sel) => (
                            <div key={sel.id} className={styles.candidateRow}>
                              <span className={styles.priorityBadge}>#{sel.priority}</span>
                              <span className={styles.candidateName}>
                                {sel.student.firstName} {sel.student.lastName}
                                {sel.student.averageGrade != null && (
                                  <span className={styles.grade}> · {parseFloat(sel.student.averageGrade).toFixed(2)}</span>
                                )}
                              </span>
                              <span className={styles.candidateEmail}>{sel.student.email}</span>
                              <button
                                onClick={() => handleAssign(proposal.id, sel.student.id)}
                                disabled={assigningId === sel.student.id}
                                className={styles.assignBtn}
                              >
                                {assigningId === sel.student.id ? t('myProposals.assigning') : t('myProposals.assign')}
                              </button>
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {isStudent && selections.length > 0 && (
              <>
                <div className={styles.proposalGrid}>
                  {selections.map((selection) => {
                    const proposal = selection.proposal;
                    return (
                      <div key={selection.id} className={styles.proposalCard}>
                        <span className={styles.priorityBadge} title={t('myProposals.priority')}>
                          #{selection.priority}
                        </span>
                        <Link
                          to={`/proposals/${proposal.id}`}
                          className={styles.proposalLink}
                        >
                          <h3 className={styles.proposalTitle}>{proposal.title}</h3>
                          <p className={styles.proposalMeta}>
                            {proposal.mention?.name}
                            {proposal.tutor && ` · ${t('myProposals.tutorPrefix')}: ${proposal.tutor.firstName} ${proposal.tutor.lastName}`}
                          </p>
                        </Link>
                        <span
                          className={styles.statusBadge}
                          style={{ backgroundColor: statusColors[proposal.status] || '#999' }}
                        >
                          {t(`proposalDetail.status.${proposal.status}`)}
                        </span>
                        {!isCommitted && (
                          <button
                            onClick={() => setSelectionToDelete({ id: selection.id, title: proposal.title })}
                            disabled={deletingSelectionId === selection.id}
                            className={styles.deleteBtn}
                          >
                            {deletingSelectionId === selection.id
                              ? t('myProposals.deleting')
                              : t('myProposals.delete')}
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </>
        )
      }

      <Dialog
        header={t('myProposals.commitDialogTitle')}
        visible={commitDialogVisible}
        style={{ width: '32rem' }}
        headerStyle={{ padding: '1.25rem 1.5rem' }}
        contentStyle={{ padding: '0 1.5rem 1rem' }}
        onHide={() => {
          if (committing) return;
          setCommitDialogVisible(false);
        }}
        footer={
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', padding: '0.5rem 1.5rem 1rem' }}>
            <Button
              label={t('myProposals.cancel')}
              icon="pi pi-times"
              text
              style={{ fontWeight: 'normal' }}
              disabled={committing}
              onClick={() => setCommitDialogVisible(false)}
            />
            <Button
              label={committing ? t('myProposals.committing') : t('myProposals.commitConfirm')}
              icon="pi pi-check"
              style={{ fontWeight: 'normal' }}
              disabled={committing}
              onClick={handleCommit}
            />
          </div>
        }
      >
        <p>{t('myProposals.commitDialogBody', { count: selections.length })}</p>
        <p style={{ marginTop: '0.75rem', color: '#a00', fontSize: '0.9rem' }}>
          {t('myProposals.commitDialogWarning')}
        </p>
      </Dialog>

      <Dialog
        header={t('myProposals.deleteDialogTitle')}
        visible={proposalToDelete !== null}
        style={{ width: '32rem' }}
        headerStyle={{ padding: '1.25rem 1.5rem' }}
        contentStyle={{ padding: '0 1.5rem 1rem' }}
        onHide={() => {
          if (deletingId !== null) return;
          setProposalToDelete(null);
        }}
        footer={
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', padding: '0.5rem 1.5rem 1rem' }}>
            <Button
              label={t('myProposals.cancel')}
              icon="pi pi-times"
              text
              style={{ fontWeight: 'normal' }}
              disabled={deletingId !== null}
              onClick={() => setProposalToDelete(null)}
            />
            <Button
              label={deletingId !== null ? t('myProposals.deleting') : t('myProposals.delete')}
              icon="pi pi-trash"
              severity="danger"
              style={{ fontWeight: 'normal' }}
              disabled={deletingId !== null}
              onClick={handleDelete}
            />
          </div>
        }
      >
        <p>{t('myProposals.deleteConfirm', { title: proposalToDelete?.title ?? '' })}</p>
      </Dialog>

      <Dialog
        header={t('myProposals.deleteSelectionDialogTitle')}
        visible={selectionToDelete !== null}
        style={{ width: '32rem' }}
        headerStyle={{ padding: '1.25rem 1.5rem' }}
        contentStyle={{ padding: '0 1.5rem 1rem' }}
        onHide={() => {
          if (deletingSelectionId !== null) return;
          setSelectionToDelete(null);
        }}
        footer={
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px', padding: '0.5rem 1.5rem 1rem' }}>
            <Button
              label={t('myProposals.cancel')}
              icon="pi pi-times"
              text
              style={{ fontWeight: 'normal' }}
              disabled={deletingSelectionId !== null}
              onClick={() => setSelectionToDelete(null)}
            />
            <Button
              label={deletingSelectionId !== null ? t('myProposals.deleting') : t('myProposals.delete')}
              icon="pi pi-trash"
              severity="danger"
              style={{ fontWeight: 'normal' }}
              disabled={deletingSelectionId !== null}
              onClick={handleDeleteSelection}
            />
          </div>
        }
      >
        <p>{t('myProposals.deleteSelectionConfirm', { title: selectionToDelete?.title ?? '' })}</p>
      </Dialog>
    </div >
  );
}

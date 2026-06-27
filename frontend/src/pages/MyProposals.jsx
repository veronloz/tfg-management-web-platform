import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import { Dialog } from 'primereact/dialog';
import { Button } from 'primereact/button';
import CommitDialog from '../components/CommitDialog';
import DeleteDialog from '../components/DeleteDialog';
import {
  DndContext,
  closestCenter,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import styles from './MyProposals.module.css';

function SortableSelectionCard({ selection, disabled, children }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: selection.id, disabled });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} className={styles.proposalCard}>
      {!disabled && (
        <button
          type="button"
          className={styles.dragHandle}
          aria-label="reorder"
          {...attributes}
          {...listeners}
        >
          ⋮⋮
        </button>
      )}
      {children}
    </div>
  );
}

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
  const location = useLocation();
  const navigate = useNavigate();
  const [flash, setFlash] = useState(location.state?.flash || '');
  const [proposals, setProposals] = useState([]);
  const [selections, setSelections] = useState([]);
  const [assignedProposal, setAssignedProposal] = useState(null);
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

  useEffect(() => {
    if (location.state?.flash) {
      navigate(location.pathname, { replace: true, state: {} });
      const timer = setTimeout(() => setFlash(''), 4000);
      return () => clearTimeout(timer);
    }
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
        setAssignedProposal(selectionsRes.data.assignedProposal ?? null);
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

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const handleDragEnd = async (event) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = selections.findIndex((s) => s.id === active.id);
    const newIndex = selections.findIndex((s) => s.id === over.id);
    if (oldIndex === -1 || newIndex === -1) return;

    const prev = selections;
    const reordered = arrayMove(selections, oldIndex, newIndex).map((s, i) => ({
      ...s,
      priority: i + 1,
    }));
    setSelections(reordered);

    try {
      await api.patch('/selections/reorder', {
        order: reordered.map((s) => s.id),
      });
    } catch (err) {
      setSelections(prev);
      setError(err.response?.data?.error || t('myProposals.reorderError'));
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
  // The student's final proposal: the one they are assigned to that already has a tutor,
  // regardless of whether they created it or were assigned to it after selecting.
  const finalProposal = isStudent && assignedProposal?.tutor ? assignedProposal : null;

  return (
    <div>
      {flash && (
        <div className={styles.flash}>
          {flash}
        </div>
      )}

      <div className={styles.header}>
        {/* TODO: Fix for when there is no proposal created */}
        <h1>
          {finalProposal
            ? t('myProposals.titleFinalAssigned')
            : hasCreatedProposal
              ? t('myProposals.titleWhenCreated')
              : t('myProposals.titleWhenSelected')}
        </h1>
        {!finalProposal && (
          <div className={styles.headerActions}>
            {isStudent && hasSelectedProposal && !isCommitted && (
              <button
                type="button"
                className={styles.newProposalBtn}
                onClick={() => setCommitDialogVisible(true)}
              >
                {t('myProposals.commit')}
              </button>
            )}
            {newProposalDisabled ? (
              <>
                {isCommitted && (
                  <span
                    title={t('myProposals.alreadyHasCommittedSelection')}
                    className={styles.newProposalBtnDisabled}
                  >
                    {t('myProposals.commit')}
                  </span>
                )}
                <span
                  title={hasSelectedProposal ? t('myProposals.alreadyHasSelections') : t('myProposals.alreadyHasProposal')}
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
        )}
      </div>

      {error && <p className={styles.error}>{error}</p>}

      {
        finalProposal ? (
          <div className={styles.proposalGrid}>
            <div className={`${styles.proposalCard} ${styles.proposalCardFinal}`}>
              <div className={styles.proposalCardRow}>
                <Link
                  to={`/proposals/${finalProposal.id}`}
                  className={styles.proposalLink}
                >
                  <h3 className={styles.proposalTitle}>{finalProposal.title}</h3>
                  <p className={styles.proposalMeta}>
                    {finalProposal.mention?.name}
                    {finalProposal.tutor && ` · ${t('myProposals.tutorPrefix')}: ${finalProposal.tutor.firstName} ${finalProposal.tutor.lastName}`}
                  </p>
                </Link>
                <span
                  className={styles.statusBadge}
                  style={{ backgroundColor: statusColors[finalProposal.status] || '#999' }}
                >
                  {t(`proposalDetail.status.${finalProposal.status}`)}
                </span>
              </div>
            </div>
          </div>
        ) : proposals.length === 0 && selections.length === 0 ? (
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

                      {isStudent && proposal.status === 'TO_BE_CORRECTED' && (
                        <Link
                          to={`/proposals/${proposal.id}/edit`}
                          className={styles.editBtn}
                        >
                          {t('myProposals.editAndResubmit')}
                        </Link>
                      )}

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
                              {sel.motivation && (
                                <div className={styles.motivation}>
                                  <p className={styles.motivationLabel}>{t('myProposals.motivation')}</p>
                                  <div dangerouslySetInnerHTML={{ __html: sel.motivation }} />
                                </div>
                              )}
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
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragEnd={handleDragEnd}
              >
                <SortableContext
                  items={selections.map((s) => s.id)}
                  strategy={verticalListSortingStrategy}
                >
                  <div className={styles.proposalGrid}>
                    {selections.map((selection) => {
                      const proposal = selection.proposal;
                      return (
                        <SortableSelectionCard
                          key={selection.id}
                          selection={selection}
                          disabled={isCommitted}
                        >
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
                          {selection.motivation && (
                            <div className={styles.motivation}>
                              <p className={styles.motivationLabel}>{t('myProposals.motivation')}</p>
                              <div dangerouslySetInnerHTML={{ __html: selection.motivation }} />
                            </div>
                          )}
                        </SortableSelectionCard>
                      );
                    })}
                  </div>
                </SortableContext>
              </DndContext>
            )}
          </>
        )
      }

      <CommitDialog
        visible={commitDialogVisible}
        onHide={() => { if (committing) return; setCommitDialogVisible(false); }}
        onConfirm={handleCommit}
        committing={committing}
        selectionCount={selections.length}
      />

      <DeleteDialog
        visible={proposalToDelete !== null}
        onHide={() => { if (deletingId !== null) return; setProposalToDelete(null); }}
        onConfirm={handleDelete}
        deleting={deletingId !== null}
        title={proposalToDelete?.title}
      />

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

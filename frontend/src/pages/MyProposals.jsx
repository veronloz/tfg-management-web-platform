import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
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
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState(null);
  const [assigningId, setAssigningId] = useState(null);

  const isStudent = user?.role === 'STUDENT';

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
      if (selectionsRes) setSelections(selectionsRes.data);
    } catch (err) {
      setError(t('myProposals.loadError'));
    } finally {
      if (!silent) setLoading(false);
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(t('myProposals.deleteConfirm', { title }))) return;

    try {
      setDeletingId(id);
      setError('');
      await api.delete(`/proposals/${id}`);
      setProposals((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      setError(err.response?.data?.error || t('myProposals.deleteError'));
    } finally {
      setDeletingId(null);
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
        {newProposalDisabled ? ( // If the selecction has been "gravada" I would make the button dissapear
          <span
            title={t('myProposals.alreadyHasProposal')}
            className={styles.newProposalBtnDisabled}
          >
            {t('myProposals.newProposal')}
          </span>
        ) : (
          <Link
            to="/proposals/new"
            className={styles.newProposalBtn}
          >
            {t('myProposals.newProposal')}
          </Link>
        )}
      </div>

      {error && <p className={styles.error}>{error}</p>}

      {proposals.length === 0 && selections.length === 0 ? (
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

                    {(proposal.status !== 'PENDING' && proposal.status !== 'CLOSED') ? (
                      <button
                        onClick={() => handleDelete(proposal.id, proposal.title)}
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
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}

import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Editor } from 'primereact/editor';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import styles from './ProposalForm.module.css';

const HARDCODED_CALL_PERIODS = [
  'GEI Enginyeria del Software - 1r semestre',
  'GEI Enginyeria del Software - 2n semestre',
  'GEI Enginyeria de Computadors - 1r semestre',
  'GEI Enginyeria de Computadors - 2n semestre',
  'GEI Tecnologies de la Informació - 1r semestre',
  'GEI Tecnologies de la Informació - 2n semestre',
  'GEI Computació - 1r semestre',
  'GEI Computació - 2n semestre',
  'Altres convocatòries',
];

const VALID_ORIGINS = ['Alumne', 'Professor', 'Empresa', 'Altres'];

const deriveCallPeriod = (mentionName, offerPeriod) => {
  if (!mentionName) return '';
  const semester = offerPeriod === 'Primer semestre' ? '1r' : '2n';
  const derived = `GEI ${mentionName} - ${semester} semestre`;
  return HARDCODED_CALL_PERIODS.includes(derived) ? derived : 'Altres convocatòries';
};

const defaultAcademicYear = () =>
  `${new Date().getFullYear() - 1}-${new Date().getFullYear()}`;
const defaultOfferPeriod = () =>
  new Date().getMonth() > 7 ? 'Primer semestre' : 'Segon semestre';

const buildInitialFormData = (initialValues, user) => {
  const defaultOrigin = user?.role === 'STUDENT' ? 'Alumne' : 'Professor';
  const savedOrigin = initialValues?.offerOrigin;
  const offerPeriod = initialValues?.offerPeriod ?? defaultOfferPeriod();
  const mentionId =
    initialValues?.mentionId ??
    initialValues?.mention?.id ??
    (user?.role === 'STUDENT' ? user?.mentionId ?? '' : '');
  return {
    offerOrigin: VALID_ORIGINS.includes(savedOrigin) ? savedOrigin : defaultOrigin,
    callPeriod: initialValues?.callPeriod || '',
    academicYear: initialValues?.academicYear ?? defaultAcademicYear(),
    period: initialValues?.period ?? defaultOfferPeriod(),
    offerPeriod,
    subjectType: initialValues?.subjectType ?? "Treball fi d'estudis de Grau/Màster",
    title: initialValues?.title ?? '',
    description: initialValues?.description ?? '',
    requiredKnowledge: initialValues?.requiredKnowledge ?? '',
    mentionId,
    maxSlots: initialValues?.maxSlots ?? 1,
    isGroup: initialValues?.isGroup ?? false,
    department: initialValues?.department ?? '',
    institution: initialValues?.institution ?? '',
    isPaid: initialValues?.isPaid ?? false,
  };
};

export default function ProposalForm({
  initialValues,
  rejectionReason,
  submitLabel,
  submittingLabel,
  onSubmit,
}) {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [mentions, setMentions] = useState([]);
  const [formData, setFormData] = useState(() =>
    buildInitialFormData(initialValues, user),
  );
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchMentions = async () => {
      try {
        const { data } = await api.get('/auth/all-mentions');
        setMentions(data);
        setFormData((prev) => {
          if (prev.callPeriod || !prev.mentionId) return prev;
          const mention = data.find((m) => m.id === parseInt(prev.mentionId));
          if (!mention) return prev;
          return { ...prev, callPeriod: deriveCallPeriod(mention.name, prev.offerPeriod) };
        });
      } catch (err) {
        setError(err.response?.data?.error || t('createProposal.loadMentionsError'));
      }
    };
    fetchMentions();
  }, [t]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const nextValue = type === 'checkbox' ? checked : value;
    setFormData((prev) => {
      const next = { ...prev, [name]: nextValue };
      // Auto-derive callPeriod when user picks mention or semester and hasn't set one yet.
      if ((name === 'mentionId' || name === 'offerPeriod') && !prev.callPeriod) {
        const mentionId = name === 'mentionId' ? nextValue : prev.mentionId;
        const offerPeriod = name === 'offerPeriod' ? nextValue : prev.offerPeriod;
        const mention = mentions.find((m) => m.id === parseInt(mentionId));
        if (mention) next.callPeriod = deriveCallPeriod(mention.name, offerPeriod);
      }
      return next;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await onSubmit({
        title: formData.title,
        description: formData.description,
        mentionId: parseInt(formData.mentionId),
        academicYear: formData.academicYear,
        maxSlots: parseInt(formData.maxSlots) || 1,
        isGroup: formData.isGroup,
        isPaid: formData.isPaid,
        offerOrigin: formData.offerOrigin || null,
        callPeriod: formData.callPeriod || null,
        period: formData.period || null,
        offerPeriod: formData.offerPeriod || null,
        subjectType: formData.subjectType || null,
        department: formData.department || null,
        institution: formData.institution || null,
        requiredKnowledge: formData.requiredKnowledge || null,
      });
    } catch (err) {
      setError(err.response?.data?.error || t('createProposal.createError'));
      setSubmitting(false);
    }
  };

  return (
    <>
      {rejectionReason && (
        <div className={styles.rejectionPanel}>
          <p className={styles.rejectionHeading}>
            {t('createProposal.rejectionReasonHeading')}
          </p>
          <p className={styles.rejectionBody}>{rejectionReason}</p>
        </div>
      )}

      {error && <p className={styles.error}>{error}</p>}

      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.field}>
          <label htmlFor="offerOrigin" className={styles.label}>{t('createProposal.fields.offerOrigin')}</label>
          <select
            id="offerOrigin"
            name="offerOrigin"
            value={formData.offerOrigin}
            onChange={handleChange}
            className={styles.input}
          >
            <option value="">{t('createProposal.selectOrigin')}</option>
            <option value="Alumne">{t('createProposal.originAlumne')}</option>
            <option value="Professor">{t('createProposal.originProfessor')}</option>
            <option value="Empresa">{t('createProposal.originEmpresa')}</option>
            <option value="Altres">{t('createProposal.originAltres')}</option>
          </select>
        </div>

        <div className={styles.field}>
          <label htmlFor="callPeriod" className={styles.label}>{t('createProposal.fields.callPeriod')}</label>
          <select
            id="callPeriod"
            name="callPeriod"
            value={formData.callPeriod}
            onChange={handleChange}
            className={styles.input}
          >
            <option value="">{t('createProposal.selectCallPeriod')}</option>
            {HARDCODED_CALL_PERIODS.map((cp) => <option key={cp} value={cp}>{cp}</option>)}
            <option value="Anual">{t('createProposal.periodAnnual')}</option>
          </select>
        </div>

        <div className={styles.field}>
          <label htmlFor="academicYear" className={styles.label}>{t('createProposal.fields.academicYear')} <span style={{ color: 'red' }}>*</span></label>
          <input
            id="academicYear"
            name="academicYear"
            placeholder={t('createProposal.academicYearPlaceholder')}
            value={formData.academicYear}
            onChange={handleChange}
            required
            className={styles.input}
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="offerPeriod" className={styles.label}>{t('createProposal.fields.offerPeriod')}</label>
          <select
            id="offerPeriod"
            name="offerPeriod"
            value={formData.offerPeriod}
            onChange={handleChange}
            className={styles.input}
          >
            <option value="Primer semestre">{t('createProposal.periodFirst')}</option>
            <option value="Segon semestre">{t('createProposal.periodSecond')}</option>
            <option value="Anual">{t('createProposal.periodAnnual')}</option>
          </select>
        </div>

        <div className={styles.field}>
          <label htmlFor="subjectType" className={styles.label}>{t('createProposal.fields.subjectType')}</label>
          <select
            id="subjectType"
            name="subjectType"
            value={formData.subjectType}
            onChange={handleChange}
            className={styles.input}
          >
            <option value="19">{t('createProposal.subjectTypeTFG')}</option>
            <option value="">{t('createProposal.subjectTypeOther')}</option>
          </select>
        </div>

        <div className={styles.field}>
          <label htmlFor="title" className={styles.label}>{t('createProposal.fields.title')} <span style={{ color: 'red' }}>*</span></label>
          <input
            id="title"
            name="title"
            value={formData.title}
            onChange={handleChange}
            required
            className={styles.input}
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="description" className={styles.label}>{t('createProposal.fields.description')} <span style={{ color: 'red' }}>*</span></label>
          <Editor
            id="description"
            value={formData.description}
            onTextChange={(e) => setFormData({ ...formData, description: e.htmlValue })}
            style={{ height: '160px' }}
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="requiredKnowledge" className={styles.label}>{t('createProposal.fields.requiredKnowledge')}</label>
          <Editor
            id="requiredKnowledge"
            value={formData.requiredKnowledge}
            onTextChange={(e) => setFormData({ ...formData, requiredKnowledge: e.htmlValue })}
            style={{ height: '120px' }}
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="mentionId" className={styles.label}>{t('createProposal.fields.mention')} <span style={{ color: 'red' }}>*</span></label>
          <select
            id="mentionId"
            name="mentionId"
            value={formData.mentionId}
            onChange={handleChange}
            required
            className={styles.input}
          >
            <option value="">{t('createProposal.selectMention')}</option>
            {mentions.map((mention) => <option key={mention.id} value={mention.id}>{mention.name}</option>)}
          </select>
        </div>

        <div className={styles.field}>
          <label htmlFor="maxSlots" className={styles.label}>{t('createProposal.fields.maxSlots')} <span style={{ color: 'red' }}>*</span></label>
          <input
            id="maxSlots"
            name="maxSlots"
            type="number"
            min={1}
            value={formData.maxSlots}
            onChange={handleChange}
            required
            className={styles.input}
          />
        </div>

        <label className={styles.checkboxLabel}>
          <input
            name="isGroup"
            type="checkbox"
            checked={formData.isGroup}
            onChange={handleChange}
          />
          {t('createProposal.fields.isGroup')}
        </label>

        <div className={styles.field}>
          <label htmlFor="department" className={styles.label}>{t('createProposal.fields.department')}</label>
          <input
            id="department"
            name="department"
            value={formData.department}
            onChange={handleChange}
            className={styles.input}
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="institution" className={styles.label}>{t('createProposal.fields.institution')}</label>
          <input
            id="institution"
            name="institution"
            value={formData.institution}
            onChange={handleChange}
            className={styles.input}
          />
        </div>

        <label className={styles.checkboxLabel}>
          <input
            name="isPaid"
            type="checkbox"
            checked={formData.isPaid}
            onChange={handleChange}
          />
          {t('createProposal.fields.isPaid')}
        </label>

        <button
          type="submit"
          disabled={submitting}
          className={styles.submitBtn}
        >
          {submitting ? submittingLabel : submitLabel}
        </button>
      </form>
    </>
  );
}

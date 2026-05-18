import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import useHasProposal from '../hooks/useHasProposal';
import { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Editor } from 'primereact/editor';
import api from '../services/api';
import styles from './CreateProposal.module.css';

export default function CreateProposal() {
  const { t } = useTranslation();
  const [mentions, setMentions] = useState([]);
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const navigate = useNavigate();

  const { hasProposal, loading: checkingProposal } = useHasProposal();
  useEffect(() => {
    if (!checkingProposal && hasProposal) {
      navigate('/proposals', { state: { flash: t('createProposal.alreadyHasProposal') } });
    }
  }, [checkingProposal, hasProposal, navigate, t]);

  useEffect(() => {
    const fetchMentions = async () => {
      try {
        setLoading(true);
        const { data } = await api.get('/auth/all-mentions');
        setMentions(data);
        console.log(data)
      } catch (err) {
        setError(err.response?.data?.error || t('createProposal.loadMentionsError'));
      } finally {
        setLoading(false);
      }
    };
    fetchMentions();
  }, []);

  const defaultAcademicYear = `${new Date().getFullYear() - 1}-${new Date().getFullYear()}`; // 2025-2026
  const defaultOfferPeriod = (new Date().getMonth() > 7) ? 'Primer semestre' : 'Segon semestre'; // After agost
  const defaulSubjectType = "Treball fi d'estudis de Grau/Màster"
  const defaultOrigin = user?.role === 'STUDENT' ? 'Alumne' : 'Professor';
  // TODO: fix them when I know the real values
  const hardcodedCallPeriods = [
    'GEI Enginyeria del Software - 1r semestre',
    'GEI Enginyeria del Software - 2n semestre',
    'GEI Enginyeria de Computadors - 1r semestre',
    'GEI Enginyeria de Computadors - 2n semestre',
    'GEI Tecnologie de la Informació - 1r semestre',
    'GEI Tecnologie de la Informació - 2n semestre',
    'GEI Computació - 1r semestre',
    'GEI Computació - 2n semestre',
    'Altres convocatòries'
  ];


  const [formData, setFormData] = useState({
    offerOrigin: defaultOrigin,
    callPeriod: '',
    academicYear: defaultAcademicYear,
    period: defaultOfferPeriod,
    offerPeriod: defaultOfferPeriod,
    subjectType: defaulSubjectType,
    title: '',
    description: '',
    requiredKnowledge: '',
    mentionId: '',
    maxSlots: 1,
    isGroup: false,
    department: '',
    institution: '',
    isPaid: false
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
        isGroup: formData.isGroup,
        isPaid: formData.isPaid,
        offerOrigin: formData.offerOrigin || null,
        callPeriod: formData.callPeriod || null,
        period: formData.period || null,
        offerPeriod: formData.offerPeriod || null,
        subjectType: formData.subjectType || null,
        department: formData.department || null,
        institution: formData.institution || null,
        requiredKnowledge: formData.requiredKnowledge || null
      });
      const successMessage = user?.role === 'STUDENT'
        ? t('createProposal.successStudent')
        : t('createProposal.successOther');
      navigate('/proposals', { state: { flash: successMessage } });
    } catch (err) {
      setError(err.response?.data?.error || t('createProposal.createError'));
      setSubmitting(false);
    }
  };

  return (
    <div className={styles.container}>
      <h1>{t('createProposal.title')}</h1>
      {user && <p className={styles.subtitle}>{t('createProposal.creatingAs', { firstName: user.firstName, lastName: user.lastName, role: t(`role.${user.role}`) })}</p>}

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
            {hardcodedCallPeriods.map((cp) => <option value={cp}>{cp}</option>)}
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
            {mentions.map((mention) => <option value={mention.id}>{mention.name}</option>)}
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
          {submitting ? t('createProposal.submitting') : t('createProposal.submit')}
        </button>
      </form>

      <p className={styles.footer}>
        <Link to="/my-proposals">{t('createProposal.back')}</Link>
      </p>
    </div>
  );
}

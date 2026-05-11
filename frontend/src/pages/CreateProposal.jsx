import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import useHasProposal from '../hooks/useHasProposal';
import { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import styles from './CreateProposal.module.css';

export default function CreateProposal() {
  const [mentions, setMentions] = useState([]);
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const navigate = useNavigate();

  const { hasProposal, loading: checkingProposal } = useHasProposal();
  useEffect(() => {
    if (!checkingProposal && hasProposal) {
      navigate('/proposals', { state: { flash: 'Ja tens una proposta creada' } });
    }
  }, [checkingProposal, hasProposal, navigate]);

  useEffect(() => {
    const fetchMentions = async () => {
      try {
        setLoading(true);
        const { data } = await api.get('/auth/all-mentions');
        setMentions(data);
        console.log(data)
      } catch (err) {
        setError(err.response?.data?.error || 'Failed to load available mentions');
      } finally {
        setLoading(false);
      }
    };
    fetchMentions();
  }, []);

  const defaultAcademicYear = `${new Date().getFullYear() - 1}-${new Date().getFullYear()}`; // 2025-2026
  const defaultPeriod = (new Date().getMonth() > 7) ? 'Primer semestre' : 'Segon semestre'; // After agost
  const defaulSubjectType = "Treball fi d'estudis de Grau/Màster"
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
    offerCode: '',
    offerOrigin: '',
    callPeriod: '',
    academicYear: defaultAcademicYear,
    period: defaultPeriod,
    offerPeriod: defaultPeriod,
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
        offerCode: formData.offerCode ? parseInt(formData.offerCode) : null,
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
        ? 'Proposal created. Awaiting coordinator validation.'
        : 'Proposal created and validated.';
      navigate('/proposals', { state: { flash: successMessage } });
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create proposal');
      setSubmitting(false);
    }
  };

  return (
    <div className={styles.container}>
      <h1>New Proposal</h1>
      {user && <p className={styles.subtitle}>Creating as {user.firstName} {user.lastName} ({user.role})</p>}

      {error && <p className={styles.error}>{error}</p>}

      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.field}>
          <label htmlFor="offerCode" className={styles.label}>Codi d'oferta</label>
          <input
            id="offerCode"
            name="offerCode"
            value={formData.offerCode}
            onChange={handleChange}
            className={styles.input}
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="offerOrigin" className={styles.label}>Origen de l'oferta</label>
          <select
            id="offerOrigin"
            name="offerOrigin"
            value={formData.offerOrigin}
            onChange={handleChange}
            className={styles.input}
          >
            <option value="">Selecciona un origen</option>
            <option value="Alumne">Alumne</option>
            <option value="Professor">Professor</option>
            <option value="Empresa">Empresa</option>
            <option value="Altres">Altres</option>
          </select>
        </div>

        <div className={styles.field}>
          <label htmlFor="callPeriod" className={styles.label}>Convocatòria</label>
          <select
            id="callPeriod"
            name="callPeriod"
            value={formData.callPeriod}
            onChange={handleChange}
            className={styles.input}
          >
            <option value="">Selecciona una convocatòria</option>
            {hardcodedCallPeriods.map((cp) => <option value={cp}>{cp}</option>)}
          </select>
        </div>

        <div className={styles.field}>
          <label htmlFor="academicYear" className={styles.label}>Any acadèmic</label>
          <input
            id="academicYear"
            name="academicYear"
            placeholder="Ex: 2025-26"
            value={formData.academicYear}
            onChange={handleChange}
            required
            className={styles.input}
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="period" className={styles.label}>Període</label>
          <select
            id="period"
            name="period"
            value={formData.period}
            onChange={handleChange}
            className={styles.input}
          >
            <option value="Primer semestre">Primer semestre</option>
            <option value="Segon semestre">Segon semestre</option>
          </select>
        </div>

        <div className={styles.field}>
          <label htmlFor="offerPeriod" className={styles.label}>Període de l'oferta</label>
          <select
            id="offerPeriod"
            name="offerPeriod"
            value={formData.offerPeriod}
            onChange={handleChange}
            className={styles.input}
          >
            <option value="Primer semestre">Primer semestre</option>
            <option value="Segon semestre">Segon semestre</option>
          </select>
        </div>

        <div className={styles.field}>
          <label htmlFor="subjectType" className={styles.label}>Tipus d'assignatura</label>
          <select
            id="subjectType"
            name="subjectType"
            value={formData.subjectType}
            onChange={handleChange}
            className={styles.input}
          >
            <option value="19">Treball fi d'estudis de Grau/Màster</option>
            <option value="">Altres</option>
          </select>
        </div>

        <div className={styles.field}>
          <label htmlFor="title" className={styles.label}>Títol</label>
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
          <label htmlFor="description" className={styles.label}>Descripció</label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            required
            rows={5}
            className={styles.input}
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="requiredKnowledge" className={styles.label}>Coneixements o formació</label>
          <textarea
            id="requiredKnowledge"
            name="requiredKnowledge"
            value={formData.requiredKnowledge}
            onChange={handleChange}
            rows={3}
            className={styles.input}
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="mentionId" className={styles.label}>Menció</label>
          <select
            id="mentionId"
            name="mentionId"
            value={formData.mentionId}
            onChange={handleChange}
            required
            className={styles.input}
          >
            <option value="">Selecciona una menció</option>
            {mentions.map((mention) => <option value={mention.id}>{mention.name}</option>)}
          </select>
        </div>

        <div className={styles.field}>
          <label htmlFor="maxSlots" className={styles.label}>Nombre de places</label>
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
          Realitzar en grup
        </label>

        <div className={styles.field}>
          <label htmlFor="department" className={styles.label}>Departament/Àrea/Servei on es realitzarà la pràctica</label>
          <input
            id="department"
            name="department"
            value={formData.department}
            onChange={handleChange}
            className={styles.input}
          />
        </div>

        <div className={styles.field}>
          <label htmlFor="institution" className={styles.label}>Institució</label>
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
          Remunerada
        </label>

        <button
          type="submit"
          disabled={submitting}
          className={styles.submitBtn}
        >
          {submitting ? 'Creating...' : 'Create Proposal'}
        </button>
      </form>

      <p className={styles.footer}>
        <Link to="/proposals">← Back to proposals</Link>
      </p>
    </div>
  );
}

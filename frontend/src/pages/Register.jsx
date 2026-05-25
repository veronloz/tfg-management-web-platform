import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from 'react-i18next';
import api from '../services/api';
import styles from './Register.module.css';

export default function Register() {
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        password: '',
        niu: '',
        role: 'STUDENT',
        mentionId: ''
    });
    const [error, setError] = useState('');
    const [errorParams, setErrorParams] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(true);
    const [mentions, setMentions] = useState([]);
    const { register } = useAuth();
    const { t } = useTranslation();
    const navigate = useNavigate();

    useEffect(() => {
        const fetchMentions = async () => {
            try {
                setLoading(true);
                const { data } = await api.get('/auth/all-mentions');
                setMentions(data);
            } catch (err) {
                setError(err.response?.data?.error || t('register.error.loadMentions'));
            } finally {
                setLoading(false);
            }
        };
        fetchMentions();
    }, []);

    if (loading) return <p>{t('register.loadingMentions')}</p>;

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        try {
            const dataToSend = {
                ...formData,
                mentionId: formData.role === 'STUDENT' && formData.mentionId
                    ? parseInt(formData.mentionId)
                    : undefined
            };

            await register(dataToSend);
            setSuccess(t("register.creationSuccess"));
            setTimeout(() => navigate('/login'), 1500);
        } catch (err) {
            if (err.response?.data?.domains) {
                setErrorParams({ domains: err.response.data.domains });
            }
            setError(err.response?.data?.error || t('register.error.registrationFailed'));
        }
    };

    return (
        <div className={styles.container}>
            <h1>{t("register.registerTitle")}</h1>

            {error && <p className={styles.error}>{t(error, errorParams)}</p>}
            {success && <p className={styles.success}>{success}</p>}

            <form onSubmit={handleSubmit} className={styles.form}>
                <div className={styles.field}>
                    <label className={styles.label} htmlFor="firstName">{t("register.name")}</label>
                    <input className={styles.input} name="firstName" placeholder={t("register.name")} value={formData.firstName} onChange={handleChange} required />
                </div>
                <div className={styles.field}>
                    <label className={styles.label} htmlFor="lastName">{t("register.lastName")}</label>
                    <input className={styles.input} name="lastName" placeholder={t("register.lastName")} value={formData.lastName} onChange={handleChange} required />
                </div>
                <div className={styles.field}>
                    <label className={styles.label} htmlFor="email">{t("register.institutionalEmail")}</label>
                    <input className={styles.input} name="email" type="email" placeholder={t("register.institutionalEmail")} value={formData.email} onChange={handleChange} required />
                </div>
                <div className={styles.field}>
                    <label className={styles.label} htmlFor="password">{t("register.password")}</label>
                    <input className={styles.input} name="password" type="password" placeholder={t("register.password")} value={formData.password} onChange={handleChange} required />
                </div>
                <div className={styles.field}>
                    <label className={styles.label} htmlFor="niu">{t("register.niu")}</label>
                    <input className={styles.input} name="niu" placeholder={t("register.niu")} value={formData.niu} onChange={handleChange} required />
                </div>

                <div className={styles.field}>
                    <label className={styles.label} htmlFor="roleSelector">{t("register.role")}</label>
                    <select name="role" value={formData.role} onChange={handleChange} className={styles.input}>
                        <option value="STUDENT">{t("role.STUDENT")}</option>
                        <option value="PROFESSOR">{t("role.PROFESSOR")}</option>
                        <option value="COORDINATOR">{t("role.COORDINATOR")}</option>
                    </select>
                </div>

                {formData.role === 'STUDENT' && (
                    <div className={styles.field}>
                        <label htmlFor="mentionId">{t("register.mention")}</label>
                        <select name="mentionId" value={formData.mentionId} onChange={handleChange} required className={styles.input}>
                            <option value="">{t("register.selectMention")}</option>
                            {mentions.map((mention) => <option value={mention.id}>{mention.name}</option>)}
                        </select>
                    </div>
                )}

                <button type="submit" className={styles.submitBtn}>
                    {t("register.actionButton")}
                </button>
            </form>

            <p className={styles.footer}>
                {t("register.existingAccount")} <Link to="/login">{t("register.loginButton")}</Link>
            </p>
        </div>
    );
}

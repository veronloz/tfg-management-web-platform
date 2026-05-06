import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from 'react-i18next';
import api from '../services/api';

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
                console.log(data)
            } catch (err) {
                setError(err.response?.data?.error || 'Failed to load available mentions');
            } finally {
                setLoading(false);
            }
        };
        fetchMentions();
    }, []);

    if (loading) return <p>Loading available mentions...</p>;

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
                setErrorParams({domains: err.response.data.domains});
            }
            setError(err.response?.data?.error || 'Registration failed');
        }
    };

    return (
        <div style={{ maxWidth: '400px', margin: '80px auto' }}>
            <h1>{t("register.registerTitle")}</h1>

            {error && <p style={{ color: 'red' }}>{t(error, errorParams)}</p>}
            {success && <p style={{ color: 'green' }}>{success}</p>}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <input name="firstName" placeholder={t("register.name")} value={formData.firstName} onChange={handleChange} required style={{ padding: '8px' }} />
                <input name="lastName" placeholder={t("register.lastName")} value={formData.lastName} onChange={handleChange} required style={{ padding: '8px' }} />
                <input name="email" type="email" placeholder={t("register.institutionalEmail")} value={formData.email} onChange={handleChange} required style={{ padding: '8px' }} />
                <input name="password" type="password" placeholder={t("register.password")} value={formData.password} onChange={handleChange} required style={{ padding: '8px' }} />
                <input name="niu" placeholder={t("register.niu")} value={formData.niu} onChange={handleChange} required style={{ padding: '8px' }} />

                <select name="role" value={formData.role} onChange={handleChange} style={{ padding: '8px' }}>
                    <option value="STUDENT">{t("register.role.student")}</option>
                    <option value="PROFESSOR">{t("register.role.professor")}</option>
                    <option value="COORDINATOR">{t("register.role.coordinator")}</option>
                </select>

                {formData.role === 'STUDENT' && (
                    <select name="mentionId" value={formData.mentionId} onChange={handleChange} required style={{ padding: '8px' }}>
                        { mentions.map((mention) => <option value={mention.id}>{mention.name}</option> ) }
                    </select>
                )}

                <button type="submit" style={{ padding: '10px', backgroundColor: '#1a1a2e', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                    {t("register.actionButton")}
                </button>
            </form>

            <p style={{ marginTop: '16px' }}>
                {t("register.existingAccount")} <Link to="/login">{t("register.loginButton")}</Link>
            </p>
        </div >
    );
}
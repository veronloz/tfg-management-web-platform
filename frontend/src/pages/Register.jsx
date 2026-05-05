import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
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
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(true);
    const [mentions, setMentions] = useState([]);
    const { register } = useAuth();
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
    if (error) return <p style={{ color: 'red' }}>{error}</p>;

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        const validDomains = import.meta.env.VITE_VALID_STUDENT_EMAIL_DOMAINS?.split(',') || [];

        //Normalized email
        const normalizedEmail = formData.email.trim().toLowerCase();

        if (formData.role === 'STUDENT' && !validDomains.some(domain => normalizedEmail.endsWith('@' + domain))) {
            setError('Please use a valid institutional email address (' + validDomains.join(' or ') + ')');
            return;
        }

        try {
            const dataToSend = {
                ...formData,
                email: normalizedEmail,
                mentionId: formData.role === 'STUDENT' && formData.mentionId
                    ? parseInt(formData.mentionId)
                    : undefined
            };

            await register(dataToSend);
            setSuccess('Account created successfully!');
            setTimeout(() => navigate('/login'), 1500);
        } catch (err) {
            setError(err.response?.data?.error || 'Registration failed');
        }
    };

    return (
        <div style={{ maxWidth: '400px', margin: '80px auto' }}>
            <h1>Register</h1>

            {error && <p style={{ color: 'red' }}>{error}</p>}
            {success && <p style={{ color: 'green' }}>{success}</p>}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <input name="firstName" placeholder="First name" value={formData.firstName} onChange={handleChange} required style={{ padding: '8px' }} />
                <input name="lastName" placeholder="Last name" value={formData.lastName} onChange={handleChange} required style={{ padding: '8px' }} />
                <input name="email" type="email" placeholder="Institutional email" value={formData.email} onChange={handleChange} required style={{ padding: '8px' }} />
                <input name="password" type="password" placeholder="Password (min 8, 1 uppercase, 1 number)" value={formData.password} onChange={handleChange} required style={{ padding: '8px' }} />
                <input name="niu" placeholder="NIU (7 digits)" value={formData.niu} onChange={handleChange} required style={{ padding: '8px' }} />

                <select name="role" value={formData.role} onChange={handleChange} style={{ padding: '8px' }}>
                    <option value="STUDENT">Student</option>
                    <option value="PROFESSOR">Professor</option>
                    <option value="COORDINATOR">Coordinator</option>
                </select>

                {formData.role === 'STUDENT' && (
                    <select name="mentionId" value={formData.mentionId} onChange={handleChange} required style={{ padding: '8px' }}>
                        { mentions.map((mention) => <option value={mention.id}>{mention.name}</option> ) }
                    </select>
                )}

                <button type="submit" style={{ padding: '10px', backgroundColor: '#1a1a2e', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
                    Register
                </button>
            </form>

            <p style={{ marginTop: '16px' }}>
                Already have an account? <Link to="/login">Login</Link>
            </p>
        </div >
    );
}
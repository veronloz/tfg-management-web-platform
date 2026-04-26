import { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function useHasProposal() {
  const { user } = useAuth();
  const [hasProposal, setHasProposal] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchHasProposal = useCallback(async () => {
    if (!user || user.role !== 'STUDENT') {
      setHasProposal(false);
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const { data } = await api.get('/proposals', { params: { creatorId: user.id } });
      setHasProposal(data.length > 0);
    } catch (err) {
      setHasProposal(false);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchHasProposal();
  }, [fetchHasProposal]);

  return { hasProposal, loading, refetch: fetchHasProposal };
}

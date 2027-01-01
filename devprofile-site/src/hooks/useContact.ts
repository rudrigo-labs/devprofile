import { useState, useEffect } from 'react';
import { ContactData } from '../types/portfolio';
import { portfolioService } from '../services/portfolioService';

export const useContact = () => {
  const [data, setData] = useState<ContactData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const result = await portfolioService.getContact();
        if (!Array.isArray(result)) throw new Error('Invalid contact data format');
        setData(result);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unknown error');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  return { data, loading, error };
};
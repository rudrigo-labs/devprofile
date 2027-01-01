import { useState, useEffect } from 'react';
import { DocumentItem } from '../types/portfolio';
import { portfolioService } from '../services/portfolioService';

export const useDocuments = () => {
  const [data, setData] = useState<DocumentItem[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setData(await portfolioService.getDocuments());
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
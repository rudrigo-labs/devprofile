import { useState, useEffect } from 'react';
import { SkillsData } from '../types/portfolio';
import { portfolioService } from '../services/portfolioService';

export const useSkills = () => {
  const [data, setData] = useState<SkillsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const result = await portfolioService.getSkills();
        if (!Array.isArray(result)) throw new Error('Invalid skills data format');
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
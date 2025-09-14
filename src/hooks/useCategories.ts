import { useState, useEffect } from 'react';
import { Category } from '../types';
import { categoriesAPI } from '../services/api';
import { toast } from 'react-toastify';

export const useCategories = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await categoriesAPI.getAll();
        setCategories(data);
      } catch (err: any) {
        const message = err.response?.data?.message || 'Erro ao carregar categorias';
        setError(message);
        toast.error(message);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  const refetch = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await categoriesAPI.getAll();
      setCategories(data);
    } catch (err: any) {
      const message = err.response?.data?.message || 'Erro ao carregar categorias';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return {
    categories,
    loading,
    error,
    refetch,
  };
};


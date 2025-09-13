import { useState, useEffect, useCallback } from 'react';
import { Event, EventFilters } from '../types';
import { eventsAPI } from '../services/api';
import { toast } from 'react-toastify';

export const useEvents = (filters?: EventFilters) => {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchEvents = useCallback(async (newFilters?: EventFilters) => {
    try {
      setLoading(true);
      setError(null);
      const data = await eventsAPI.getAll(newFilters || filters);
      setEvents(data);
    } catch (err: any) {
      const message = err.response?.data?.message || 'Erro ao carregar eventos';
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchEvents();
  }, [fetchEvents]);

  const refetch = (newFilters?: EventFilters) => {
    fetchEvents(newFilters);
  };

  // Função para atualizar um evento específico na lista
  const updateEvent = (updatedEvent: Event) => {
    setEvents(prev => prev.map(event => 
      event.id === updatedEvent.id ? updatedEvent : event
    ));
  };

  return {
    events,
    loading,
    error,
    refetch,
    updateEvent,
  };
};

export const useFeaturedEvents = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchFeaturedEvents = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await eventsAPI.getFeatured();
        setEvents(data);
      } catch (err: any) {
        const message = err.response?.data?.message || 'Erro ao carregar eventos em destaque';
        setError(message);
      } finally {
        setLoading(false);
      }
    };

    fetchFeaturedEvents();
  }, []);

  return { events, loading, error };
};

export const useUpcomingEvents = () => {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchUpcomingEvents = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await eventsAPI.getUpcoming();
        setEvents(data);
      } catch (err: any) {
        const message = err.response?.data?.message || 'Erro ao carregar próximos eventos';
        setError(message);
      } finally {
        setLoading(false);
      }
    };

    fetchUpcomingEvents();
  }, []);

  return { events, loading, error };
};

export const useEvent = (id: number) => {
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await eventsAPI.getById(id);
        setEvent(data);
      } catch (err: any) {
        const message = err.response?.data?.message || 'Erro ao carregar evento';
        setError(message);
        toast.error(message);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchEvent();
    }
  }, [id]);

  const toggleInterest = async () => {
    if (!event) {
      console.log('toggleInterest: No event found');
      return;
    }

    console.log('toggleInterest: Starting toggle for event', event.id);

    try {
      const result = await eventsAPI.toggleInterest(event.id);
      console.log('toggleInterest: API response', result);
      
      // Atualizar o estado local imediatamente
      setEvent(prev => {
        if (!prev) return null;
        const updated = { ...prev, user_interested: result.interested };
        console.log('toggleInterest: Updated event state', updated);
        return updated;
      });
      
      const message = result.interested ? 'Interesse adicionado!' : 'Interesse removido!';
      toast.success(message);
      
      // Buscar o evento atualizado do servidor para garantir sincronização
      const updatedEvent = await eventsAPI.getById(event.id);
      console.log('toggleInterest: Server updated event', updatedEvent);
      setEvent(updatedEvent);
    } catch (err: any) {
      console.error('toggleInterest: Error', err);
      const message = err.response?.data?.message || 'Erro ao atualizar interesse';
      toast.error(message);
    }
  };

  return {
    event,
    loading,
    error,
    toggleInterest,
  };
};


import { useState, useEffect } from 'react';
import { eventsAPI, reviewsAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'react-toastify';

interface UserStats {
  eventsCreated: number;
  averageEventRating: number;
  totalEventRatings: number;
  reviewsMade: number;
  averageReviewRating: number;
  eventsWithInterest: number;
}

export const useUserStats = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState<UserStats>({
    eventsCreated: 0,
    averageEventRating: 0,
    totalEventRatings: 0,
    reviewsMade: 0,
    averageReviewRating: 0,
    eventsWithInterest: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchUserStats = async () => {
      if (!user) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        // Buscar todas as estatísticas em paralelo
        const [allEvents, myReviews, interestedEvents] = await Promise.all([
          eventsAPI.getAll(),
          reviewsAPI.getMyReviews(),
          eventsAPI.getInterested()
        ]);

        // Filtrar eventos criados pelo usuário
        const userEvents = allEvents.filter(event => event.organizer.id === user.id);

        // Calcular estatísticas dos eventos
        const eventsCreated = userEvents.length;
        const totalEventRatings = userEvents.reduce((acc, event) => acc + event.total_reviews, 0);
        const totalEventRatingSum = userEvents.reduce((acc, event) => 
          acc + ((event.average_rating && typeof event.average_rating === 'number' && Number.isFinite(event.average_rating)) ? event.average_rating * event.total_reviews : 0), 0
        );
        const averageEventRating = totalEventRatings > 0 ? totalEventRatingSum / totalEventRatings : 0;

        // Calcular estatísticas das reviews
        const reviewsMade = myReviews.length;
        const averageReviewRating = reviewsMade > 0 
          ? myReviews.reduce((acc, review) => acc + review.rating, 0) / reviewsMade 
          : 0;

        // Contar eventos com interesse usando o endpoint específico
        const eventsWithInterest = interestedEvents.length;

        setStats({
          eventsCreated,
          averageEventRating,
          totalEventRatings,
          reviewsMade,
          averageReviewRating,
          eventsWithInterest
        });

      } catch (err: any) {
        const message = err.response?.data?.message || 'Erro ao carregar estatísticas';
        setError(message);
        console.error('Error fetching user stats:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchUserStats();
  }, [user]);

  return { stats, loading, error };
};

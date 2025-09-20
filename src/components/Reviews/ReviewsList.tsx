import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { reviewsAPI } from '../../services/api';
import { Review } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import LoadingSpinner from '../UI/LoadingSpinner';
import ReviewForm from './ReviewForm';
import { 
  StarIcon,
  PencilIcon,
  TrashIcon,
  ChatBubbleLeftIcon
} from '@heroicons/react/24/solid';
import { StarIcon as StarOutlineIcon } from '@heroicons/react/24/outline';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface ReviewsListProps {
  eventId: number;
  onReviewsChange?: (reviews: Review[]) => void;
}

const ReviewsList: React.FC<ReviewsListProps> = ({ eventId, onReviewsChange }) => {
  const { user, isAuthenticated } = useAuth();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [editingReview, setEditingReview] = useState<Review | null>(null);
  const [deletingReviewId, setDeletingReviewId] = useState<number | null>(null);

  // Buscar reviews do evento
  useEffect(() => {
    const fetchReviews = async () => {
      try {
        setLoading(true);
        const data = await reviewsAPI.getByEvent(eventId);
        setReviews(data);
        onReviewsChange?.(data);
      } catch (error: any) {
        const message = error.response?.data?.message || 'Erro ao carregar avaliações';
        toast.error(message);
      } finally {
        setLoading(false);
      }
    };

    fetchReviews();
  }, [eventId, onReviewsChange]);

  const userReview = reviews.find(review => review.user.id === user?.id);
  const otherReviews = reviews.filter(review => review.user.id !== user?.id);

  const handleReviewSuccess = (review: Review) => {
    if (editingReview) {
      // Atualizar review existente
      setReviews(prev => prev.map(r => r.id === review.id ? review : r));
    } else {
      // Adicionar nova review
      setReviews(prev => [review, ...prev]);
    }
    
    setShowReviewForm(false);
    setEditingReview(null);
    onReviewsChange?.(reviews);
  };

  const handleDeleteReview = async (reviewId: number) => {
    try {
      setDeletingReviewId(reviewId);
      await reviewsAPI.delete(reviewId);
      setReviews(prev => prev.filter(r => r.id !== reviewId));
      toast.success('Avaliação excluída com sucesso!');
      onReviewsChange?.(reviews);
    } catch (error: any) {
      const message = error.response?.data?.message || 'Erro ao excluir avaliação';
      toast.error(message);
    } finally {
      setDeletingReviewId(null);
    }
  };

  const handleEditReview = (review: Review) => {
    setEditingReview(review);
    setShowReviewForm(true);
  };

  const renderStars = (rating: number) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        i <= rating ? (
          <StarIcon key={i} className="w-4 h-4 text-yellow-400" />
        ) : (
          <StarOutlineIcon key={i} className="w-4 h-4 text-gray-300" />
        )
      );
    }
    return stars;
  };

  const formatDate = (dateString: string) => {
    return format(new Date(dateString), "d 'de' MMMM 'de' yyyy", { locale: ptBR });
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-center py-8">
          <LoadingSpinner size="lg" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <ChatBubbleLeftIcon className="w-6 h-6 text-gray-400" />
            <h2 className="text-xl font-semibold text-gray-900">
              Avaliações ({reviews.length})
            </h2>
          </div>

          {/* Botão para avaliar (apenas se autenticado e não avaliou ainda) */}
          {isAuthenticated && !userReview && !showReviewForm && (
            <button
              onClick={() => setShowReviewForm(true)}
              className="btn-primary"
            >
              Avaliar Evento
            </button>
          )}
        </div>

        {/* Estatísticas das avaliações */}
        {reviews.length > 0 && (
          <div className="mt-4 p-4 bg-gray-50 rounded-lg">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-gray-900">
                  {(reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)}
                </div>
                <div className="text-sm text-gray-600">Média Geral</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">
                  {reviews.filter(r => r.rating === 5).length}
                </div>
                <div className="text-sm text-gray-600">5 Estrelas</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">
                  {reviews.filter(r => r.rating >= 4).length}
                </div>
                <div className="text-sm text-gray-600">4+ Estrelas</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">
                  {reviews.length}
                </div>
                <div className="text-sm text-gray-600">Total</div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Formulário de Avaliação */}
      {showReviewForm && (
        <ReviewForm
          eventId={eventId}
          existingReview={editingReview || undefined}
          onSuccess={handleReviewSuccess}
          onCancel={() => {
            setShowReviewForm(false);
            setEditingReview(null);
          }}
        />
      )}

      {/* Minha Avaliação */}
      {userReview && !showReviewForm && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center space-x-2 mb-2">
                <span className="font-medium text-blue-900">Sua Avaliação</span>
                <div className="flex items-center space-x-1">
                  {renderStars(userReview.rating)}
                </div>
              </div>
              <p className="text-blue-800 mb-2">{userReview.comment}</p>
              <p className="text-sm text-blue-600">
                Avaliado em {formatDate(userReview.created_at)}
              </p>
            </div>
            
            <div className="flex items-center space-x-2 ml-4">
              <button
                onClick={() => handleEditReview(userReview)}
                className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                title="Editar avaliação"
              >
                <PencilIcon className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleDeleteReview(userReview.id)}
                disabled={deletingReviewId === userReview.id}
                className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                title="Excluir avaliação"
              >
                {deletingReviewId === userReview.id ? (
                  <LoadingSpinner size="sm" />
                ) : (
                  <TrashIcon className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Lista de Outras Avaliações */}
      {otherReviews.length > 0 ? (
        <div className="space-y-4">
          {otherReviews.map((review) => (
            <div key={review.id} className="bg-white rounded-lg shadow-sm p-6">
              <div className="flex items-start space-x-4">
                <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                  <span className="text-sm font-medium text-gray-600">
                    {review.user.name.charAt(0).toUpperCase()}
                  </span>
                </div>
                
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-2">
                    <span className="font-medium text-gray-900">{review.user.name}</span>
                    <div className="flex items-center space-x-1">
                      {renderStars(review.rating)}
                    </div>
                    <span className="text-sm text-gray-500">
                      {formatDate(review.created_at)}
                    </span>
                  </div>
                  
                  <p className="text-gray-700">{review.comment}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : !userReview && reviews.length === 0 ? (
        <div className="bg-white rounded-lg shadow-sm p-8 text-center">
          <ChatBubbleLeftIcon className="w-12 h-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Nenhuma avaliação ainda
          </h3>
          <p className="text-gray-600 mb-4">
            Seja o primeiro a avaliar este evento!
          </p>
          {isAuthenticated && (
            <button
              onClick={() => setShowReviewForm(true)}
              className="btn-primary"
            >
              Avaliar Evento
            </button>
          )}
        </div>
      ) : null}
    </div>
  );
};

export default ReviewsList;



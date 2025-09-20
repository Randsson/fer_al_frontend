import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { reviewsAPI } from '../../services/api';
import { Review } from '../../types';
import LoadingSpinner from '../../components/UI/LoadingSpinner';
import ReviewForm from '../../components/Reviews/ReviewForm';
import { 
  ChatBubbleLeftIcon,
  PencilIcon,
  TrashIcon,
  CalendarDaysIcon,
  StarIcon,
  EyeIcon
} from '@heroicons/react/24/outline';
import { StarIcon as StarSolidIcon } from '@heroicons/react/24/solid';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const MyReviewsPage: React.FC = () => {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingReview, setEditingReview] = useState<Review | null>(null);
  const [deletingReviewId, setDeletingReviewId] = useState<number | null>(null);

  // Carregar minhas avaliações
  useEffect(() => {
    const fetchMyReviews = async () => {
      try {
        setLoading(true);
        const data = await reviewsAPI.getMyReviews();
        setReviews(data);
      } catch (error: any) {
        const message = error.response?.data?.message || 'Erro ao carregar suas avaliações';
        toast.error(message);
      } finally {
        setLoading(false);
      }
    };

    fetchMyReviews();
  }, []);

  const handleEditSuccess = (updatedReview: Review) => {
    setReviews(prev => prev.map(review => 
      review.id === updatedReview.id ? updatedReview : review
    ));
    setEditingReview(null);
    toast.success('Avaliação atualizada com sucesso!');
  };

  const handleDeleteReview = async (reviewId: number) => {
    if (!window.confirm('Tem certeza que deseja excluir esta avaliação? Esta ação não pode ser desfeita.')) {
      return;
    }

    try {
      setDeletingReviewId(reviewId);
      await reviewsAPI.delete(reviewId);
      setReviews(prev => prev.filter(review => review.id !== reviewId));
      toast.success('Avaliação excluída com sucesso!');
    } catch (error: any) {
      const message = error.response?.data?.message || 'Erro ao excluir avaliação';
      toast.error(message);
    } finally {
      setDeletingReviewId(null);
    }
  };

  const renderStars = (rating: number) => {
    const stars = [];
    for (let i = 1; i <= 5; i++) {
      stars.push(
        i <= rating ? (
          <StarSolidIcon key={i} className="w-4 h-4 text-yellow-400" />
        ) : (
          <StarIcon key={i} className="w-4 h-4 text-gray-300" />
        )
      );
    }
    return stars;
  };

  const formatDate = (dateString: string) => {
    return format(new Date(dateString), "d 'de' MMMM 'de' yyyy", { locale: ptBR });
  };

  const getRatingLabel = (rating: number) => {
    switch (rating) {
      case 1:
        return 'Muito ruim';
      case 2:
        return 'Ruim';
      case 3:
        return 'Regular';
      case 4:
        return 'Bom';
      case 5:
        return 'Excelente';
      default:
        return '';
    }
  };

  const averageRating = reviews.length > 0 
    ? reviews.reduce((acc, review) => acc + review.rating, 0) / reviews.length 
    : 0;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-3 mb-4">
            <ChatBubbleLeftIcon className="w-8 h-8 text-gray-600" />
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Minhas Avaliações</h1>
              <p className="text-gray-600">
                Todas as avaliações que você fez sobre eventos
              </p>
            </div>
          </div>

          {/* Stats */}
          {reviews.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white rounded-lg shadow-sm p-6 text-center">
                <div className="text-3xl font-bold text-gray-900 mb-2">
                  {reviews.length}
                </div>
                <div className="text-sm text-gray-600">
                  Avaliações Feitas
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm p-6 text-center">
                <div className="flex items-center justify-center space-x-1 mb-2">
                  <div className="text-3xl font-bold text-gray-900">
                    {averageRating.toFixed(1)}
                  </div>
                  <StarSolidIcon className="w-6 h-6 text-yellow-400" />
                </div>
                <div className="text-sm text-gray-600">
                  Sua Média de Avaliações
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-sm p-6 text-center">
                <div className="text-3xl font-bold text-gray-900 mb-2">
                  {reviews.filter(r => r.rating >= 4).length}
                </div>
                <div className="text-sm text-gray-600">
                  Avaliações Positivas (4-5★)
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Editing Form */}
        {editingReview && (
          <div className="mb-8">
            <ReviewForm
              eventId={editingReview.event?.id || 0}
              existingReview={editingReview}
              onSuccess={handleEditSuccess}
              onCancel={() => setEditingReview(null)}
            />
          </div>
        )}

        {/* Reviews List */}
        {reviews.length > 0 ? (
          <div className="space-y-6">
            {reviews.map((review) => (
              <div key={review.id} className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    {/* Event Info */}
                    {review.event && (
                      <div className="flex items-center space-x-3 mb-3">
                        <CalendarDaysIcon className="w-5 h-5 text-gray-400" />
                        <div>
                          <Link 
                            to={`/events/${review.event.id}`}
                            className="font-medium text-gray-900 hover:text-primary-600 transition-colors"
                          >
                            {review.event.title}
                          </Link>
                          <div className="text-sm text-gray-500">
                            Categoria: {review.event.category}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Rating */}
                    <div className="flex items-center space-x-3 mb-3">
                      <div className="flex items-center space-x-1">
                        {renderStars(review.rating)}
                      </div>
                      <span className="text-sm font-medium text-gray-700">
                        {review.rating}/5 - {getRatingLabel(review.rating)}
                      </span>
                    </div>

                    {/* Comment */}
                    <p className="text-gray-700 mb-3 leading-relaxed">
                      {review.comment}
                    </p>

                    {/* Date */}
                    <p className="text-sm text-gray-500">
                      Avaliado em {formatDate(review.created_at)}
                      {review.updated_at !== review.created_at && (
                        <span className="ml-2 text-blue-600">
                          • Editado em {formatDate(review.updated_at)}
                        </span>
                      )}
                    </p>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center space-x-2 ml-6">
                    {review.event && (
                      <Link
                        to={`/events/${review.event.id}`}
                        className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                        title="Ver evento"
                      >
                        <EyeIcon className="w-5 h-5" />
                      </Link>
                    )}
                    
                    <button
                      onClick={() => setEditingReview(review)}
                      className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                      title="Editar avaliação"
                    >
                      <PencilIcon className="w-5 h-5" />
                    </button>
                    
                    <button
                      onClick={() => handleDeleteReview(review.id)}
                      disabled={deletingReviewId === review.id}
                      className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                      title="Excluir avaliação"
                    >
                      {deletingReviewId === review.id ? (
                        <LoadingSpinner size="sm" />
                      ) : (
                        <TrashIcon className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Rating Breakdown */}
                <div className="pt-4 border-t border-gray-100">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center space-x-4">
                      <span className="text-gray-600">
                        Avaliação: {review.rating} estrela{review.rating !== 1 ? 's' : ''}
                      </span>
                      <span className="text-gray-400">•</span>
                      <span className="text-gray-600">
                        {review.comment.length} caracteres
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <ChatBubbleLeftIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Nenhuma avaliação feita
            </h3>
            <p className="text-gray-600 mb-6">
              Você ainda não avaliou nenhum evento. Participe de eventos e compartilhe sua experiência!
            </p>
            <Link to="/events" className="btn-primary">
              Explorar Eventos
            </Link>
          </div>
        )}

        {/* Info Box */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
          <div className="flex items-start space-x-3">
            <ChatBubbleLeftIcon className="w-6 h-6 text-blue-500 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-medium text-blue-900 mb-1">
                Sobre suas Avaliações
              </h3>
              <div className="text-sm text-blue-800 space-y-1">
                <p>• Suas avaliações ajudam outros usuários a escolher eventos</p>
                <p>• Você pode editar ou excluir suas avaliações a qualquer momento</p>
                <p>• Avaliações são importantes para melhorar a qualidade dos eventos</p>
                <p>• Seja construtivo e respeitoso em seus comentários</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MyReviewsPage;



import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { toast } from 'react-toastify';
import { reviewsAPI } from '../../services/api';
import { CreateReviewRequest, Review } from '../../types';
import LoadingSpinner from '../UI/LoadingSpinner';
import { StarIcon } from '@heroicons/react/24/solid';
import { StarIcon as StarOutlineIcon } from '@heroicons/react/24/outline';

const schema = yup.object({
  rating: yup.number().required('Avaliação é obrigatória').min(1, 'Selecione uma nota').max(5, 'Nota máxima é 5'),
  comment: yup.string().required('Comentário é obrigatório').min(10, 'Comentário deve ter pelo menos 10 caracteres').max(1000, 'Comentário deve ter no máximo 1000 caracteres')
});

interface ReviewFormProps {
  eventId: number;
  existingReview?: Review;
  onSuccess: (review: Review) => void;
  onCancel?: () => void;
}

const ReviewForm: React.FC<ReviewFormProps> = ({
  eventId,
  existingReview,
  onSuccess,
  onCancel
}) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hoveredRating, setHoveredRating] = useState(0);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch
  } = useForm<CreateReviewRequest>({
    resolver: yupResolver(schema),
    defaultValues: {
      rating: existingReview?.rating || 0,
      comment: existingReview?.comment || ''
    }
  });

  const currentRating = watch('rating');

  const onSubmit = async (data: CreateReviewRequest) => {
    try {
      setIsSubmitting(true);
      
      let review: Review;
      if (existingReview) {
        // Atualizar review existente
        review = await reviewsAPI.update(existingReview.id, data);
        toast.success('Avaliação atualizada com sucesso!');
      } else {
        // Criar nova review
        review = await reviewsAPI.create(eventId, data);
        toast.success('Avaliação criada com sucesso!');
      }
      
      onSuccess(review);
    } catch (error: any) {
      const message = error.response?.data?.message || 
        (existingReview ? 'Erro ao atualizar avaliação' : 'Erro ao criar avaliação');
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRatingClick = (rating: number) => {
    setValue('rating', rating);
  };

  const renderStars = () => {
    const stars = [];
    const displayRating = hoveredRating || currentRating;

    for (let i = 1; i <= 5; i++) {
      stars.push(
        <button
          key={i}
          type="button"
          onClick={() => handleRatingClick(i)}
          onMouseEnter={() => setHoveredRating(i)}
          onMouseLeave={() => setHoveredRating(0)}
          className="p-1 hover:scale-110 transition-transform"
        >
          {i <= displayRating ? (
            <StarIcon className="w-8 h-8 text-yellow-400" />
          ) : (
            <StarOutlineIcon className="w-8 h-8 text-gray-300" />
          )}
        </button>
      );
    }

    return stars;
  };

  return (
    <div className="bg-white rounded-lg shadow-sm p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-6">
        {existingReview ? 'Editar Avaliação' : 'Avaliar Evento'}
      </h3>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        {/* Rating */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Sua Avaliação *
          </label>
          <div className="flex items-center space-x-1">
            {renderStars()}
            {currentRating > 0 && (
              <span className="ml-3 text-sm text-gray-600">
                {currentRating === 1 && 'Muito ruim'}
                {currentRating === 2 && 'Ruim'}
                {currentRating === 3 && 'Regular'}
                {currentRating === 4 && 'Bom'}
                {currentRating === 5 && 'Excelente'}
              </span>
            )}
          </div>
          {errors.rating && (
            <p className="mt-1 text-sm text-red-600">{errors.rating.message}</p>
          )}
          <input
            type="hidden"
            {...register('rating', { valueAsNumber: true })}
          />
        </div>

        {/* Comment */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Seu Comentário *
          </label>
          <textarea
            {...register('comment')}
            rows={4}
            className={`input-field ${errors.comment ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : ''}`}
            placeholder="Conte sua experiência no evento, o que mais gostou, sugestões de melhoria, etc."
          />
          {errors.comment && (
            <p className="mt-1 text-sm text-red-600">{errors.comment.message}</p>
          )}
          <div className="mt-1 text-sm text-gray-500 text-right">
            {watch('comment')?.length || 0}/1000 caracteres
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-4 justify-end pt-4 border-t border-gray-200">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="btn-secondary"
              disabled={isSubmitting}
            >
              Cancelar
            </button>
          )}
          
          <button
            type="submit"
            className="btn-primary"
            disabled={isSubmitting || currentRating === 0}
          >
            {isSubmitting ? (
              <>
                <LoadingSpinner size="sm" className="mr-2" />
                {existingReview ? 'Atualizando...' : 'Enviando...'}
              </>
            ) : (
              existingReview ? 'Atualizar Avaliação' : 'Enviar Avaliação'
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default ReviewForm;



import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { toast } from 'react-toastify';
import { useCategories } from '../../hooks/useCategories';
import { eventsAPI } from '../../services/api';
import { CreateEventRequest, Event } from '../../types';
import LoadingSpinner from '../../components/UI/LoadingSpinner';
import { 
  CalendarDaysIcon, 
  MapPinIcon, 
  InformationCircleIcon,
  TrashIcon,
  PhotoIcon
} from '@heroicons/react/24/outline';

const schema = yup.object({
  title: yup.string().required('Título é obrigatório').min(5, 'Título deve ter pelo menos 5 caracteres'),
  description: yup.string().required('Descrição é obrigatória').min(20, 'Descrição deve ter pelo menos 20 caracteres'),
  start_date: yup.string().required('Data de início é obrigatória'),
  end_date: yup.string().required('Data de fim é obrigatória'),
  address: yup.string().required('Endereço é obrigatório'),
  category_id: yup.number().required('Categoria é obrigatória').min(1, 'Selecione uma categoria'),
  status: yup.string().oneOf(['draft', 'published']).optional(),
  featured: yup.boolean().optional()
}) satisfies yup.ObjectSchema<CreateEventRequest>;

const EditEventPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { categories, loading: categoriesLoading } = useCategories();
  const [event, setEvent] = useState<Event | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [eventImages, setEventImages] = useState<Array<{ url: string; caption: string }>>([]);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
    reset
  } = useForm<CreateEventRequest>({
    resolver: yupResolver(schema as yup.ObjectSchema<CreateEventRequest>)
  });

  const startDate = watch('start_date');

  const addImage = (url: string, caption: string) => {
    setEventImages(prev => [...prev, { url, caption }]);
  };

  // Carregar evento
  useEffect(() => {
    const fetchEvent = async () => {
      try {
        setIsLoading(true);
        const eventData = await eventsAPI.getById(parseInt(id!));
        setEvent(eventData);
        
        // Preencher formulário com dados do evento
        reset({
          title: eventData.title,
          description: eventData.description,
          start_date: new Date(eventData.start_date).toISOString().slice(0, 16),
          end_date: new Date(eventData.end_date).toISOString().slice(0, 16),
          address: eventData.address,
          category_id: eventData.category.id,
          status: eventData.status as 'draft' | 'published',
          featured: eventData.featured
        });
      } catch (error: any) {
        const message = error.response?.data?.message || 'Erro ao carregar evento';
        toast.error(message);
        navigate('/events');
      } finally {
        setIsLoading(false);
      }
    };

    if (id) {
      fetchEvent();
    }
  }, [id, navigate, reset]);

  const onSubmit = async (data: CreateEventRequest) => {
    try {
      setIsSubmitting(true);
      
      // Validar se data de fim é depois da data de início
      if (new Date(data.end_date) <= new Date(data.start_date)) {
        toast.error('Data de fim deve ser posterior à data de início');
        return;
      }

      await eventsAPI.update(parseInt(id!), data);
      
      // Adicionar imagens se houver
      if (eventImages.length > 0) {
        for (const image of eventImages) {
          try {
            await eventsAPI.addImage(parseInt(id!), image);
          } catch (imageError) {
            console.warn('Erro ao adicionar imagem:', imageError);
          }
        }
      }
      
      toast.success('Evento atualizado com sucesso!');
      navigate(`/events/${id}`);
    } catch (error: any) {
      const message = error.response?.data?.message || 'Erro ao atualizar evento';
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    try {
      setIsSubmitting(true);
      await eventsAPI.delete(parseInt(id!));
      toast.success('Evento excluído com sucesso!');
      navigate('/my-events');
    } catch (error: any) {
      const message = error.response?.data?.message || 'Erro ao excluir evento';
      toast.error(message);
    } finally {
      setIsSubmitting(false);
      setShowDeleteModal(false);
    }
  };

  const handleSaveDraft = () => {
    setValue('status', 'draft');
    handleSubmit(onSubmit)();
  };

  const handlePublish = () => {
    setValue('status', 'published');
    handleSubmit(onSubmit)();
  };

  if (isLoading || categoriesLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Evento não encontrado</h1>
          <p className="text-gray-600">O evento que você está tentando editar não existe.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Editar Evento</h1>
            <p className="text-gray-600 mt-2">
              Atualize as informações do seu evento
            </p>
          </div>
          
          <button
            onClick={() => setShowDeleteModal(true)}
            className="btn-danger flex items-center"
            disabled={isSubmitting}
          >
            <TrashIcon className="w-4 h-4 mr-2" />
            Excluir Evento
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          {/* Status do Evento */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-medium text-gray-900">Status do Evento</h3>
                <p className="text-sm text-gray-600">
                  Status atual: 
                  <span className={`ml-2 px-2 py-1 rounded-full text-xs font-medium ${
                    event.status === 'published' ? 'bg-green-100 text-green-800' :
                    event.status === 'draft' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {event.status === 'published' ? 'Publicado' :
                     event.status === 'draft' ? 'Rascunho' :
                     event.status === 'cancelled' ? 'Cancelado' : 'Finalizado'}
                  </span>
                </p>
              </div>
              
              {event.featured && (
                <span className="bg-yellow-500 text-white text-sm font-medium px-3 py-1 rounded-full">
                  ⭐ Em Destaque
                </span>
              )}
            </div>
          </div>

          {/* Informações Básicas */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
              <InformationCircleIcon className="w-5 h-5 mr-2" />
              Informações Básicas
            </h2>

            <div className="grid grid-cols-1 gap-6">
              {/* Título */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Título do Evento *
                </label>
                <input
                  type="text"
                  {...register('title')}
                  className={`input-field ${errors.title ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : ''}`}
                  placeholder="Ex: Feira de Artesanato da Praia do Francês"
                />
                {errors.title && (
                  <p className="mt-1 text-sm text-red-600">{errors.title.message}</p>
                )}
              </div>

              {/* Categoria */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Categoria *
                </label>
                <select
                  {...register('category_id', { valueAsNumber: true })}
                  className={`input-field ${errors.category_id ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : ''}`}
                >
                  <option value="">Selecione uma categoria</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.icon} {category.name}
                    </option>
                  ))}
                </select>
                {errors.category_id && (
                  <p className="mt-1 text-sm text-red-600">{errors.category_id.message}</p>
                )}
              </div>

              {/* Descrição */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Descrição *
                </label>
                <textarea
                  {...register('description')}
                  rows={5}
                  className={`input-field ${errors.description ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : ''}`}
                  placeholder="Descreva seu evento, produtos ou serviços oferecidos, diferenciais, etc."
                />
                {errors.description && (
                  <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
                )}
              </div>
            </div>
          </div>

          {/* Data e Horário */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
              <CalendarDaysIcon className="w-5 h-5 mr-2" />
              Data e Horário
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Data de Início */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Data e Hora de Início *
                </label>
                <input
                  type="datetime-local"
                  {...register('start_date')}
                  className={`input-field ${errors.start_date ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : ''}`}
                />
                {errors.start_date && (
                  <p className="mt-1 text-sm text-red-600">{errors.start_date.message}</p>
                )}
              </div>

              {/* Data de Fim */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Data e Hora de Fim *
                </label>
                <input
                  type="datetime-local"
                  {...register('end_date')}
                  min={startDate}
                  className={`input-field ${errors.end_date ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : ''}`}
                />
                {errors.end_date && (
                  <p className="mt-1 text-sm text-red-600">{errors.end_date.message}</p>
                )}
              </div>
            </div>
          </div>

          {/* Localização */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
              <MapPinIcon className="w-5 h-5 mr-2" />
              Localização
            </h2>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Endereço Completo *
              </label>
              <textarea
                {...register('address')}
                rows={3}
                className={`input-field ${errors.address ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : ''}`}
                placeholder="Ex: Rua das Flores, 123 - Centro, Maceió - AL, 57000-000"
              />
              {errors.address && (
                <p className="mt-1 text-sm text-red-600">{errors.address.message}</p>
              )}
            </div>
          </div>

          {/* Imagens do Evento */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
              <PhotoIcon className="w-5 h-5 mr-2" />
              Adicionar Imagens
            </h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  URL da Imagem
                </label>
                <input
                  type="url"
                  placeholder="https://exemplo.com/imagem.jpg"
                  className="input-field"
                  onChange={(e) => {
                    const url = e.target.value;
                    if (url) {
                      addImage(url, 'Imagem do evento');
                    }
                  }}
                />
              </div>

              <div className="text-sm text-gray-500">
                💡 Dica: Use URLs de imagens públicas (ex: Unsplash, Picsum) ou faça upload em serviços como Imgur
              </div>

              {/* Mostrar imagens já adicionadas */}
              {eventImages.length > 0 && (
                <div className="mt-4">
                  <h3 className="text-sm font-medium text-gray-700 mb-2">Imagens a serem adicionadas:</h3>
                  <div className="space-y-2">
                    {eventImages.map((image, index) => (
                      <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                        <div className="flex items-center space-x-3">
                          <img src={image.url} alt={image.caption} className="w-12 h-12 object-cover rounded" />
                          <div>
                            <p className="text-sm font-medium text-gray-900">{image.caption}</p>
                            <p className="text-xs text-gray-500">{image.url}</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setEventImages(prev => prev.filter((_, i) => i !== index))}
                          className="text-red-500 hover:text-red-700"
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Botões de Ação */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex flex-col sm:flex-row gap-4 justify-end">
              <button
                type="button"
                onClick={() => navigate(`/events/${id}`)}
                className="btn-secondary"
                disabled={isSubmitting}
              >
                Cancelar
              </button>
              
              <button
                type="button"
                onClick={handleSaveDraft}
                className="btn-outline"
                disabled={isSubmitting}
              >
                {isSubmitting ? <LoadingSpinner size="sm" className="mr-2" /> : null}
                Salvar como Rascunho
              </button>
              
              <button
                type="button"
                onClick={handlePublish}
                className="btn-primary"
                disabled={isSubmitting}
              >
                {isSubmitting ? <LoadingSpinner size="sm" className="mr-2" /> : null}
                Atualizar e Publicar
              </button>
            </div>
          </div>
        </form>

        {/* Modal de Confirmação de Exclusão */}
        {showDeleteModal && (
          <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg max-w-md w-full p-6">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Confirmar Exclusão
              </h3>
              <p className="text-gray-600 mb-6">
                Tem certeza que deseja excluir este evento? Esta ação não pode ser desfeita.
              </p>
              <div className="flex gap-4 justify-end">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="btn-secondary"
                  disabled={isSubmitting}
                >
                  Cancelar
                </button>
                <button
                  onClick={handleDelete}
                  className="btn-danger"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? <LoadingSpinner size="sm" className="mr-2" /> : null}
                  Excluir
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default EditEventPage;

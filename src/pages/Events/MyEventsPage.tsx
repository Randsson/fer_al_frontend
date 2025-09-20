import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { eventsAPI } from '../../services/api';
import { Event } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import LoadingSpinner from '../../components/UI/LoadingSpinner';
import { 
  PlusIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  CalendarDaysIcon,
  MapPinIcon,
  StarIcon,
  UsersIcon
} from '@heroicons/react/24/outline';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const MyEventsPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingEventId, setDeletingEventId] = useState<number | null>(null);
  const [filter, setFilter] = useState<'all' | 'draft' | 'published' | 'finished' | 'cancelled'>('all');

  // Verificar se é organizador
  useEffect(() => {
    if (user && user.user_type !== 'organizer' && user.user_type !== 'admin') {
      navigate('/');
      toast.error('Acesso negado. Apenas organizadores podem acessar esta página.');
      return;
    }
  }, [user, navigate]);

  // Carregar eventos do usuário
  useEffect(() => {
    const fetchMyEvents = async () => {
      try {
        setLoading(true);
        // Como não temos endpoint específico para eventos do usuário, 
        // vamos buscar todos e filtrar no frontend
        const allEvents = await eventsAPI.getAll();
        const myEvents = allEvents.filter(event => event.organizer.id === user?.id);
        setEvents(myEvents);
      } catch (error: any) {
        const message = error.response?.data?.message || 'Erro ao carregar seus eventos';
        toast.error(message);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchMyEvents();
    }
  }, [user]);

  const handleDeleteEvent = async (eventId: number) => {
    if (!window.confirm('Tem certeza que deseja excluir este evento? Esta ação não pode ser desfeita.')) {
      return;
    }

    try {
      setDeletingEventId(eventId);
      await eventsAPI.delete(eventId);
      setEvents(prev => prev.filter(event => event.id !== eventId));
      toast.success('Evento excluído com sucesso!');
    } catch (error: any) {
      const message = error.response?.data?.message || 'Erro ao excluir evento';
      toast.error(message);
    } finally {
      setDeletingEventId(null);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'published':
        return 'bg-green-100 text-green-800';
      case 'draft':
        return 'bg-yellow-100 text-yellow-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      case 'finished':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case 'published':
        return 'Publicado';
      case 'draft':
        return 'Rascunho';
      case 'cancelled':
        return 'Cancelado';
      case 'finished':
        return 'Finalizado';
      default:
        return status;
    }
  };

  const formatDate = (dateString: string) => {
    return format(new Date(dateString), "d 'de' MMMM 'de' yyyy", { locale: ptBR });
  };

  const formatTime = (dateString: string) => {
    return format(new Date(dateString), 'HH:mm', { locale: ptBR });
  };

  const filteredEvents = events.filter(event => {
    if (filter === 'all') return true;
    return event.status === filter;
  });

  const eventCounts = {
    all: events.length,
    published: events.filter(e => e.status === 'published').length,
    draft: events.filter(e => e.status === 'draft').length,
    finished: events.filter(e => e.status === 'finished').length,
    cancelled: events.filter(e => e.status === 'cancelled').length,
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Meus Eventos</h1>
              <p className="text-gray-600 mt-2">
                Gerencie todos os seus eventos em um só lugar
              </p>
            </div>

            <Link
              to="/create-event"
              className="btn-primary flex items-center"
            >
              <PlusIcon className="w-4 h-4 mr-2" />
              Criar Novo Evento
            </Link>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          <div className="bg-white rounded-lg shadow-sm p-4 text-center">
            <div className="text-2xl font-bold text-gray-900">{eventCounts.all}</div>
            <div className="text-sm text-gray-600">Total</div>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-4 text-center">
            <div className="text-2xl font-bold text-green-600">{eventCounts.published}</div>
            <div className="text-sm text-gray-600">Publicados</div>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-4 text-center">
            <div className="text-2xl font-bold text-yellow-600">{eventCounts.draft}</div>
            <div className="text-sm text-gray-600">Rascunhos</div>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-4 text-center">
            <div className="text-2xl font-bold text-gray-600">{eventCounts.finished}</div>
            <div className="text-sm text-gray-600">Finalizados</div>
          </div>
          <div className="bg-white rounded-lg shadow-sm p-4 text-center">
            <div className="text-2xl font-bold text-red-600">{eventCounts.cancelled}</div>
            <div className="text-sm text-gray-600">Cancelados</div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex flex-wrap gap-2">
            {[
              { key: 'all', label: 'Todos' },
              { key: 'published', label: 'Publicados' },
              { key: 'draft', label: 'Rascunhos' },
              { key: 'finished', label: 'Finalizados' },
              { key: 'cancelled', label: 'Cancelados' }
            ].map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setFilter(key as any)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  filter === key
                    ? 'bg-primary-500 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {label} ({eventCounts[key as keyof typeof eventCounts]})
              </button>
            ))}
          </div>
        </div>

        {/* Events List */}
        {filteredEvents.length > 0 ? (
          <div className="space-y-6">
            {filteredEvents.map((event) => (
              <div key={event.id} className="bg-white rounded-lg shadow-sm p-6">
                <div className="flex items-start space-x-6">
                  {/* Event Image */}
                  <div className="w-32 h-32 flex-shrink-0 rounded-lg overflow-hidden bg-gray-200">
                    {event.images.length > 0 ? (
                      <img
                        src={event.images[0].url}
                        alt={event.title}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary-100 to-primary-200">
                        <span className="text-primary-500 text-2xl">{event.category.icon}</span>
                      </div>
                    )}
                  </div>

                  {/* Event Info */}
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <div className="flex items-center space-x-3 mb-2">
                          <h3 className="text-xl font-semibold text-gray-900">{event.title}</h3>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(event.status)}`}>
                            {getStatusLabel(event.status)}
                          </span>
                          {event.featured && (
                            <span className="bg-yellow-500 text-white text-xs font-medium px-2 py-1 rounded-full">
                              ⭐ Destaque
                            </span>
                          )}
                        </div>
                        
                        <div className="text-sm text-gray-600 space-y-1">
                          <div className="flex items-center space-x-2">
                            <CalendarDaysIcon className="w-4 h-4" />
                            <span>{formatDate(event.start_date)} às {formatTime(event.start_date)}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            <MapPinIcon className="w-4 h-4" />
                            <span className="truncate">{event.address}</span>
                          </div>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center space-x-2">
                        <Link
                          to={`/events/${event.id}`}
                          className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                          title="Visualizar evento"
                        >
                          <EyeIcon className="w-5 h-5" />
                        </Link>
                        
                        <Link
                          to={`/events/${event.id}/edit`}
                          className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                          title="Editar evento"
                        >
                          <PencilIcon className="w-5 h-5" />
                        </Link>
                        
                        <button
                          onClick={() => handleDeleteEvent(event.id)}
                          disabled={deletingEventId === event.id}
                          className="p-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
                          title="Excluir evento"
                        >
                          {deletingEventId === event.id ? (
                            <LoadingSpinner size="sm" />
                          ) : (
                            <TrashIcon className="w-5 h-5" />
                          )}
                        </button>
                      </div>
                    </div>

                    <p className="text-gray-700 mb-4 line-clamp-2">{event.description}</p>

                    {/* Stats */}
                    <div className="flex items-center space-x-6 text-sm text-gray-500">
                      <div className="flex items-center space-x-1">
                        <StarIcon className="w-4 h-4 text-yellow-400 fill-current" />
                        <span>{event.average_rating && typeof event.average_rating === 'number' && Number.isFinite(event.average_rating) && event.average_rating > 0 ? event.average_rating.toFixed(1) : 'N/A'}</span>
                        <span>({event.total_reviews} avaliações)</span>
                      </div>
                      
                      {event.interested_users_count !== undefined && (
                        <div className="flex items-center space-x-1">
                          <UsersIcon className="w-4 h-4" />
                          <span>{event.interested_users_count} interessados</span>
                        </div>
                      )}
                      
                      <div className="flex items-center space-x-1">
                        <span
                          className="w-3 h-3 rounded-full"
                          style={{ backgroundColor: event.category.color }}
                        ></span>
                        <span>{event.category.name}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <CalendarDaysIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {filter === 'all' ? 'Nenhum evento criado' : `Nenhum evento ${getStatusLabel(filter).toLowerCase()}`}
            </h3>
            <p className="text-gray-600 mb-6">
              {filter === 'all' 
                ? 'Comece criando seu primeiro evento e compartilhe com a comunidade!'
                : `Você não possui eventos com status "${getStatusLabel(filter).toLowerCase()}" no momento.`
              }
            </p>
            {filter === 'all' && (
              <Link to="/create-event" className="btn-primary">
                Criar Primeiro Evento
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyEventsPage;



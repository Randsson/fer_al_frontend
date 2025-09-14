import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { eventsAPI } from '../../services/api';
import { Event } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import LoadingSpinner from '../../components/UI/LoadingSpinner';
import EventCard from '../../components/Events/EventCard';
import { 
  HeartIcon,
  CalendarDaysIcon,
  MapPinIcon,
  ClockIcon,
  FunnelIcon
} from '@heroicons/react/24/outline';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const MyInterestsPage: React.FC = () => {
  const { user } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'upcoming' | 'current' | 'past'>('upcoming');

  // Carregar eventos de interesse
  useEffect(() => {
    const fetchInterestedEvents = async () => {
      try {
        setLoading(true);
        // Usar o endpoint específico para eventos de interesse
        const interestedEvents = await eventsAPI.getInterested();
        setEvents(interestedEvents);
      } catch (error: any) {
        const message = error.response?.data?.message || 'Erro ao carregar eventos de interesse';
        toast.error(message);
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchInterestedEvents();
    }
  }, [user]);

  const handleToggleInterest = async (eventId: number) => {
    try {
      const result = await eventsAPI.toggleInterest(eventId);
      
      // Se removeu o interesse, remove da lista
      if (!result.interested) {
        setEvents(prev => prev.filter(event => event.id !== eventId));
        toast.success('Interesse removido!');
      }
    } catch (error: any) {
      const message = error.response?.data?.message || 'Erro ao atualizar interesse';
      toast.error(message);
    }
  };

  const getFilteredEvents = () => {
    const now = new Date();
    
    return events.filter(event => {
      const startDate = new Date(event.start_date);
      const endDate = new Date(event.end_date);
      
      switch (filter) {
        case 'upcoming':
          return startDate > now;
        case 'current':
          return startDate <= now && endDate >= now;
        case 'past':
          return endDate < now;
        default:
          return true;
      }
    });
  };

  const filteredEvents = getFilteredEvents();

  const eventCounts = {
    all: events.length,
    upcoming: events.filter(e => new Date(e.start_date) > new Date()).length,
    current: events.filter(e => {
      const now = new Date();
      return new Date(e.start_date) <= now && new Date(e.end_date) >= now;
    }).length,
    past: events.filter(e => new Date(e.end_date) < new Date()).length,
  };

  const formatDate = (dateString: string) => {
    return format(new Date(dateString), "d 'de' MMMM", { locale: ptBR });
  };

  const formatTime = (dateString: string) => {
    return format(new Date(dateString), 'HH:mm', { locale: ptBR });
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
          <div className="flex items-center space-x-3 mb-4">
            <HeartIcon className="w-8 h-8 text-red-500" />
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Meus Interesses</h1>
              <p className="text-gray-600">
                Eventos que você marcou como interesse
              </p>
            </div>
          </div>

          {/* Stats Cards */}
          {events.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white rounded-lg shadow-sm p-4 text-center">
                <div className="text-2xl font-bold text-gray-900">{eventCounts.all}</div>
                <div className="text-sm text-gray-600">Total</div>
              </div>
              <div className="bg-white rounded-lg shadow-sm p-4 text-center">
                <div className="text-2xl font-bold text-blue-600">{eventCounts.upcoming}</div>
                <div className="text-sm text-gray-600">Próximos</div>
              </div>
              <div className="bg-white rounded-lg shadow-sm p-4 text-center">
                <div className="text-2xl font-bold text-green-600">{eventCounts.current}</div>
                <div className="text-sm text-gray-600">Acontecendo</div>
              </div>
              <div className="bg-white rounded-lg shadow-sm p-4 text-center">
                <div className="text-2xl font-bold text-gray-600">{eventCounts.past}</div>
                <div className="text-sm text-gray-600">Passados</div>
              </div>
            </div>
          )}
        </div>

        {/* Filters */}
        {events.length > 0 && (
          <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
            <div className="flex items-center space-x-4 mb-4">
              <FunnelIcon className="w-5 h-5 text-gray-400" />
              <h3 className="text-lg font-medium text-gray-900">Filtrar por Status</h3>
            </div>
            
            <div className="flex flex-wrap gap-2">
              {[
                { key: 'all', label: 'Todos' },
                { key: 'upcoming', label: 'Próximos' },
                { key: 'current', label: 'Acontecendo Agora' },
                { key: 'past', label: 'Passados' }
              ].map(({ key, label }) => (
                <button
                  key={key}
                  onClick={() => setFilter(key as any)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    filter === key
                      ? 'bg-red-500 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {label} ({eventCounts[key as keyof typeof eventCounts]})
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Events List */}
        {filteredEvents.length > 0 ? (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900">
                {filteredEvents.length} evento{filteredEvents.length !== 1 ? 's' : ''} encontrado{filteredEvents.length !== 1 ? 's' : ''}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredEvents.map((event) => (
                <EventCard 
                  key={event.id} 
                  event={event} 
                  onToggleInterest={handleToggleInterest}
                  showInterestButton={true}
                />
              ))}
            </div>
          </div>
        ) : events.length > 0 ? (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <CalendarDaysIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Nenhum evento {filter === 'upcoming' ? 'próximo' : filter === 'current' ? 'acontecendo agora' : filter === 'past' ? 'passado' : ''}
            </h3>
            <p className="text-gray-600 mb-4">
              {filter === 'upcoming' && 'Você não possui eventos próximos marcados como interesse.'}
              {filter === 'current' && 'Não há eventos acontecendo agora que você tenha interesse.'}
              {filter === 'past' && 'Você não possui eventos passados marcados como interesse.'}
              {filter === 'all' && 'Todos os seus eventos de interesse estão em outras categorias.'}
            </p>
            <button
              onClick={() => setFilter('all')}
              className="btn-primary"
            >
              Ver Todos os Interesses
            </button>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <HeartIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Nenhum evento de interesse
            </h3>
            <p className="text-gray-600 mb-6">
              Você ainda não marcou nenhum evento como interesse. Explore os eventos disponíveis e marque aqueles que te interessam!
            </p>
            <Link to="/events" className="btn-primary">
              Explorar Eventos
            </Link>
          </div>
        )}

        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow-sm p-6 mt-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Ações Rápidas</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Link to="/events" className="block p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-left">
              <div className="text-2xl mb-2">🔍</div>
              <h3 className="font-medium text-gray-900">Explorar Eventos</h3>
              <p className="text-sm text-gray-500">Descubra novos eventos para se interessar</p>
            </Link>

            <Link to="/events?featured=true" className="block p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-left">
              <div className="text-2xl mb-2">⭐</div>
              <h3 className="font-medium text-gray-900">Eventos em Destaque</h3>
              <p className="text-sm text-gray-500">Veja os eventos mais populares</p>
            </Link>

            <Link to="/notifications" className="block p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-left">
              <div className="text-2xl mb-2">🔔</div>
              <h3 className="font-medium text-gray-900">Notificações</h3>
              <p className="text-sm text-gray-500">Gerencie alertas sobre seus interesses</p>
            </Link>
          </div>
        </div>

        {/* Info Box */}
        {events.length > 0 && (
          <div className="mt-8 bg-red-50 border border-red-200 rounded-lg p-6">
            <div className="flex items-start space-x-3">
              <HeartIcon className="w-6 h-6 text-red-500 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-medium text-red-900 mb-1">
                  Sobre os Eventos de Interesse
                </h3>
                <div className="text-sm text-red-800 space-y-1">
                  <p>• Você receberá notificações sobre atualizações destes eventos</p>
                  <p>• Lembretes automáticos serão enviados próximo à data do evento</p>
                  <p>• Você pode remover o interesse a qualquer momento</p>
                  <p>• Use os filtros para organizar seus eventos por status</p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyInterestsPage;

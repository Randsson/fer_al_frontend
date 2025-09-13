import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useEvent } from '../../hooks/useEvents';
import { useAuth } from '../../contexts/AuthContext';
import LoadingSpinner from '../../components/UI/LoadingSpinner';
import InterestButton from '../../components/UI/InterestButton';
import ReviewsList from '../../components/Reviews/ReviewsList';
import { 
  CalendarDaysIcon, 
  MapPinIcon, 
  ClockIcon,
  UserIcon,
  HeartIcon,
  StarIcon,
  PencilIcon
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const EventDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const { event, loading, error, toggleInterest } = useEvent(parseInt(id!));

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Evento não encontrado</h1>
          <p className="text-gray-600">O evento que você está procurando não existe ou foi removido.</p>
        </div>
      </div>
    );
  }

  const formatDate = (dateString: string) => {
    return format(new Date(dateString), "EEEE, d 'de' MMMM 'de' yyyy", { locale: ptBR });
  };

  const formatTime = (dateString: string) => {
    return format(new Date(dateString), 'HH:mm', { locale: ptBR });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Image */}
      <div className="relative h-96 bg-gray-200">
        {event.images.length > 0 ? (
          <img
            src={event.images[0].url}
            alt={event.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary-100 to-primary-200">
            <span className="text-primary-500 text-8xl">{event.category.icon}</span>
          </div>
        )}
        
        {/* Overlay */}
        <div className="absolute inset-0 bg-black bg-opacity-40" />
        
        {/* Content */}
        <div className="absolute bottom-0 left-0 right-0 p-8">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center space-x-4 mb-4">
              <span 
                className="text-white text-sm font-medium px-3 py-1 rounded-full"
                style={{ backgroundColor: event.category.color }}
              >
                {event.category.name}
              </span>
              {event.featured && (
                <span className="bg-yellow-500 text-white text-sm font-medium px-3 py-1 rounded-full">
                  Destaque
                </span>
              )}
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-4">
              {event.title}
            </h1>
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-6 text-white">
                <div className="flex items-center space-x-2">
                  <CalendarDaysIcon className="w-5 h-5" />
                  <span>{formatDate(event.start_date)}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <ClockIcon className="w-5 h-5" />
                  <span>{formatTime(event.start_date)} - {formatTime(event.end_date)}</span>
                </div>
              </div>

              {/* Edit Button for Organizer */}
              {user && (user.id === event.organizer.id || user.user_type === 'admin') && (
                <Link
                  to={`/events/${event.id}/edit`}
                  className="inline-flex items-center px-4 py-2 bg-white/20 backdrop-blur-sm text-white border border-white/30 rounded-lg hover:bg-white/30 transition-colors"
                >
                  <PencilIcon className="w-4 h-4 mr-2" />
                  Editar Evento
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">Sobre o Evento</h2>
              <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                {event.description}
              </p>
            </div>

            {/* Images Gallery */}
            {event.images.length > 1 && (
              <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-4">Galeria</h2>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {event.images.slice(1).map((image, index) => (
                    <div key={index} className="aspect-square rounded-lg overflow-hidden">
                      <img
                        src={image.url}
                        alt={image.caption || `Imagem ${index + 2}`}
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-200"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Event Info */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Informações do Evento</h3>
              
              <div className="space-y-4">
                {/* Date and Time */}
                <div className="flex items-start space-x-3">
                  <CalendarDaysIcon className="w-5 h-5 text-gray-400 mt-1" />
                  <div>
                    <p className="font-medium text-gray-900">
                      {formatDate(event.start_date)}
                    </p>
                    <p className="text-gray-600">
                      {formatTime(event.start_date)} - {formatTime(event.end_date)}
                    </p>
                    <p className="text-sm text-gray-500">
                      Duração: {event.duration_hours}h
                    </p>
                  </div>
                </div>

                {/* Location */}
                <div className="flex items-start space-x-3">
                  <MapPinIcon className="w-5 h-5 text-gray-400 mt-1" />
                  <div>
                    <p className="font-medium text-gray-900">Localização</p>
                    <p className="text-gray-600">{event.address}</p>
                  </div>
                </div>

                {/* Organizer */}
                <div className="flex items-start space-x-3">
                  <UserIcon className="w-5 h-5 text-gray-400 mt-1" />
                  <div>
                    <p className="font-medium text-gray-900">Organizador</p>
                    <p className="text-gray-600">{event.organizer.name}</p>
                  </div>
                </div>

                {/* Rating */}
                <div className="flex items-start space-x-3">
                  <StarIcon className="w-5 h-5 text-gray-400 mt-1" />
                  <div>
                    <p className="font-medium text-gray-900">Avaliação</p>
                    <div className="flex items-center space-x-1">
                      <StarIcon className="w-4 h-4 text-yellow-400 fill-current" />
                      <span className="text-gray-600">
                        {event.average_rating && typeof event.average_rating === 'number' && Number.isFinite(event.average_rating) && event.average_rating > 0 ? event.average_rating.toFixed(1) : 'N/A'}
                      </span>
                      <span className="text-gray-400">
                        ({event.total_reviews} avaliações)
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Interest Button */}
              {user ? (
                <InterestButton
                  isInterested={event.user_interested || false}
                  onToggle={toggleInterest}
                  className="w-full mt-6"
                  variant="button"
                />
              ) : (
                <div className="mt-6 p-4 bg-blue-50 rounded-lg border border-blue-200">
                  <p className="text-blue-800 text-sm">
                    <Link to="/login" className="font-medium hover:underline">
                      Faça login
                    </Link> para demonstrar interesse neste evento
                  </p>
                </div>
              )}
            </div>

            {/* Map Placeholder */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Localização</h3>
              <div className="h-48 bg-gray-100 rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <MapPinIcon className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-500 text-sm">Mapa interativo</p>
                  <p className="text-gray-400 text-xs">Em breve</p>
                </div>
              </div>
            </div>

            {/* Share */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Compartilhar</h3>
              <div className="flex space-x-2">
                <button className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors">
                  Facebook
                </button>
                <button className="flex-1 bg-blue-400 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-500 transition-colors">
                  Twitter
                </button>
                <button className="flex-1 bg-green-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-green-700 transition-colors">
                  WhatsApp
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        <div className="mt-8">
          <ReviewsList eventId={event.id} />
        </div>
      </div>
    </div>
  );
};

export default EventDetailsPage;


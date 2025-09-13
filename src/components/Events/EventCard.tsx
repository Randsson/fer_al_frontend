import React from 'react';
import { Link } from 'react-router-dom';
import { Event } from '../../types';
import { 
  CalendarDaysIcon, 
  MapPinIcon, 
  StarIcon,
  HeartIcon,
  ClockIcon
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface EventCardProps {
  event: Event;
  onToggleInterest?: (eventId: number) => void;
  showInterestButton?: boolean;
}

const EventCard: React.FC<EventCardProps> = ({ 
  event, 
  onToggleInterest, 
  showInterestButton = false 
}) => {
  const handleToggleInterest = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (onToggleInterest) {
      onToggleInterest(event.id);
    }
  };

  const formatDate = (dateString: string) => {
    return format(new Date(dateString), "d 'de' MMMM", { locale: ptBR });
  };

  const formatTime = (dateString: string) => {
    return format(new Date(dateString), 'HH:mm', { locale: ptBR });
  };

  return (
    <Link to={`/events/${event.id}`} className="block">
      <div className="card-hover group">
        {/* Image */}
        <div className="relative h-48 mb-4 rounded-lg overflow-hidden bg-gray-200">
          {event.images.length > 0 ? (
            <img
              src={event.images[0].url}
              alt={event.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary-100 to-primary-200">
              <span className="text-primary-500 text-4xl">{event.category.icon}</span>
            </div>
          )}
          
          {/* Featured Badge */}
          {event.featured && (
            <div className="absolute top-3 left-3">
              <span className="bg-yellow-500 text-white text-xs font-medium px-2 py-1 rounded-full">
                Destaque
              </span>
            </div>
          )}

          {/* Interest Button */}
          {showInterestButton && (
            <button
              onClick={handleToggleInterest}
              className="absolute top-3 right-3 p-2 bg-white/90 backdrop-blur-sm rounded-full hover:bg-white transition-colors"
            >
              {event.user_interested ? (
                <HeartSolidIcon className="w-5 h-5 text-red-500" />
              ) : (
                <HeartIcon className="w-5 h-5 text-gray-600" />
              )}
            </button>
          )}

          {/* Category */}
          <div className="absolute bottom-3 left-3">
            <span 
              className="text-white text-xs font-medium px-2 py-1 rounded-full"
              style={{ backgroundColor: event.category.color }}
            >
              {event.category.name}
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="space-y-3">
          <h3 className="text-lg font-semibold text-gray-900 group-hover:text-primary-600 transition-colors line-clamp-2">
            {event.title}
          </h3>

          <p className="text-gray-600 text-sm line-clamp-2">
            {event.description}
          </p>

          {/* Date and Time */}
          <div className="flex items-center space-x-4 text-sm text-gray-500">
            <div className="flex items-center space-x-1">
              <CalendarDaysIcon className="w-4 h-4" />
              <span>{formatDate(event.start_date)}</span>
            </div>
            <div className="flex items-center space-x-1">
              <ClockIcon className="w-4 h-4" />
              <span>{formatTime(event.start_date)}</span>
            </div>
          </div>

          {/* Location */}
          <div className="flex items-center space-x-1 text-sm text-gray-500">
            <MapPinIcon className="w-4 h-4 flex-shrink-0" />
            <span className="line-clamp-1">{event.address}</span>
          </div>

          {/* Rating and Organizer */}
          <div className="flex items-center justify-between pt-2 border-t border-gray-100">
            <div className="flex items-center space-x-1">
              <StarIcon className="w-4 h-4 text-yellow-400 fill-current" />
              <span className="text-sm text-gray-600">
                {event.average_rating > 0 ? event.average_rating.toFixed(1) : 'N/A'}
              </span>
              <span className="text-xs text-gray-400">
                ({event.total_reviews} avaliações)
              </span>
            </div>
            
            <span className="text-xs text-gray-500">
              por {event.organizer.name}
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
};

export default EventCard;


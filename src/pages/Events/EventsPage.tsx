import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useEvents } from '../../hooks/useEvents';
import { useCategories } from '../../hooks/useCategories';
import EventCard from '../../components/Events/EventCard';
import LoadingSpinner from '../../components/UI/LoadingSpinner';
import { EventFilters } from '../../types';
import { MagnifyingGlassIcon, FunnelIcon } from '@heroicons/react/24/outline';

const EventsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [filters, setFilters] = useState<EventFilters>({});
  const [showFilters, setShowFilters] = useState(false);
  
  const { events, loading, refetch } = useEvents(filters);
  const { categories } = useCategories();

  // Initialize filters from URL params
  useEffect(() => {
    const initialFilters: EventFilters = {};
    
    if (searchParams.get('q')) initialFilters.q = searchParams.get('q')!;
    if (searchParams.get('category')) initialFilters.category_id = parseInt(searchParams.get('category')!);
    if (searchParams.get('featured')) initialFilters.featured = true;
    
    setFilters(initialFilters);
  }, [searchParams]);

  const handleSearch = (query: string) => {
    const newFilters = { ...filters, q: query };
    setFilters(newFilters);
    refetch(newFilters);
    
    // Update URL
    const newParams = new URLSearchParams(searchParams);
    if (query) {
      newParams.set('q', query);
    } else {
      newParams.delete('q');
    }
    setSearchParams(newParams);
  };

  const handleCategoryFilter = (categoryId: number | null) => {
    const newFilters = { ...filters };
    if (categoryId) {
      newFilters.category_id = categoryId;
    } else {
      delete newFilters.category_id;
    }
    
    setFilters(newFilters);
    refetch(newFilters);
    
    // Update URL
    const newParams = new URLSearchParams(searchParams);
    if (categoryId) {
      newParams.set('category', categoryId.toString());
    } else {
      newParams.delete('category');
    }
    setSearchParams(newParams);
  };

  const clearFilters = () => {
    setFilters({});
    refetch({});
    setSearchParams({});
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center">
            <h1 className="text-3xl font-bold text-gray-900 mb-4">
              Descubra Eventos Incríveis
            </h1>
            <p className="text-gray-600 mb-8 max-w-2xl mx-auto">
              Encontre as melhores feirinhas e eventos culturais de Alagoas
            </p>

            {/* Search Bar */}
            <div className="max-w-2xl mx-auto mb-6">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Buscar eventos, categorias ou localização..."
                  className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  defaultValue={filters.q || ''}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      handleSearch((e.target as HTMLInputElement).value);
                    }
                  }}
                />
                <MagnifyingGlassIcon className="absolute right-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              </div>
            </div>

            {/* Filter Toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
            >
              <FunnelIcon className="w-4 h-4 mr-2" />
              Filtros
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters */}
        {showFilters && (
          <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Category Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Categoria
                </label>
                <select
                  value={filters.category_id || ''}
                  onChange={(e) => handleCategoryFilter(e.target.value ? parseInt(e.target.value) : null)}
                  className="input-field"
                >
                  <option value="">Todas as categorias</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.icon} {category.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Date Filter */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Data de início
                </label>
                <input
                  type="date"
                  className="input-field"
                  onChange={(e) => {
                    const newFilters = { ...filters, start_date: e.target.value };
                    setFilters(newFilters);
                    refetch(newFilters);
                  }}
                />
              </div>

              {/* Clear Filters */}
              <div className="flex items-end">
                <button
                  onClick={clearFilters}
                  className="btn-secondary w-full"
                >
                  Limpar Filtros
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Results */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">
              {loading ? 'Carregando...' : `${events.length} eventos encontrados`}
            </h2>
            {filters.q && (
              <p className="text-gray-600">
                Resultados para "{filters.q}"
              </p>
            )}
          </div>
        </div>

        {/* Events Grid */}
        {loading ? (
          <LoadingSpinner size="lg" className="py-12" />
        ) : events.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="text-gray-400 text-6xl mb-4">🎪</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Nenhum evento encontrado
            </h3>
            <p className="text-gray-600 mb-4">
              Tente ajustar seus filtros ou buscar por outros termos.
            </p>
            <button
              onClick={clearFilters}
              className="btn-primary"
            >
              Ver todos os eventos
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default EventsPage;


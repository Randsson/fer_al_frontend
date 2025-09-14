import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useCategories } from '../../hooks/useCategories';
import { useAuth } from '../../contexts/AuthContext';
import { categoriesAPI } from '../../services/api';
import LoadingSpinner from '../../components/UI/LoadingSpinner';
import { 
  PlusIcon, 
  PencilIcon, 
  TrashIcon,
  TagIcon,
  EyeIcon
} from '@heroicons/react/24/outline';

const CategoriesPage: React.FC = () => {
  const { categories, loading, refetch } = useCategories();
  const { user } = useAuth();
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const handleDelete = async (id: number) => {
    if (!window.confirm('Tem certeza que deseja excluir esta categoria? Esta ação não pode ser desfeita.')) {
      return;
    }

    try {
      setDeletingId(id);
      await categoriesAPI.delete(id);
      toast.success('Categoria excluída com sucesso!');
      refetch();
    } catch (error: any) {
      const message = error.response?.data?.message || 'Erro ao excluir categoria';
      toast.error(message);
    } finally {
      setDeletingId(null);
    }
  };

  const isAdmin = user?.user_type === 'admin';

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
              <h1 className="text-3xl font-bold text-gray-900">Categorias</h1>
              <p className="text-gray-600 mt-2">
                Gerencie as categorias de eventos da plataforma
              </p>
            </div>
            
            {isAdmin && (
              <Link
                to="/categories/create"
                className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
              >
                <PlusIcon className="w-5 h-5 mr-2" />
                Nova Categoria
              </Link>
            )}
          </div>
        </div>

        {/* Categories Grid */}
        {categories.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((category) => (
              <div key={category.id} className="bg-white rounded-lg shadow-sm p-6 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div 
                      className="w-12 h-12 rounded-lg flex items-center justify-center text-white text-xl"
                      style={{ backgroundColor: category.color }}
                    >
                      {category.icon}
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">{category.name}</h3>
                      <p className="text-sm text-gray-500">
                        Criada em {new Date(category.created_at).toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                  </div>
                  
                  {isAdmin && (
                    <div className="flex space-x-2">
                      <Link
                        to={`/categories/${category.id}/edit`}
                        className="p-2 text-gray-400 hover:text-primary-600 transition-colors"
                        title="Editar categoria"
                      >
                        <PencilIcon className="w-4 h-4" />
                      </Link>
                      <button
                        onClick={() => handleDelete(category.id)}
                        disabled={deletingId === category.id}
                        className="p-2 text-gray-400 hover:text-red-600 transition-colors disabled:opacity-50"
                        title="Excluir categoria"
                      >
                        {deletingId === category.id ? (
                          <LoadingSpinner size="sm" />
                        ) : (
                          <TrashIcon className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  )}
                </div>

                <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                  {category.description}
                </p>

                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-1 text-sm text-gray-500">
                    <TagIcon className="w-4 h-4" />
                    <span>ID: {category.id}</span>
                  </div>
                  
                  <Link
                    to={`/events?category=${category.id}`}
                    className="inline-flex items-center text-sm text-primary-600 hover:text-primary-700 font-medium"
                  >
                    <EyeIcon className="w-4 h-4 mr-1" />
                    Ver eventos
                  </Link>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <TagIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Nenhuma categoria encontrada
            </h3>
            <p className="text-gray-600 mb-6">
              {isAdmin 
                ? 'Comece criando sua primeira categoria de eventos.'
                : 'Não há categorias disponíveis no momento.'
              }
            </p>
            {isAdmin && (
              <Link
                to="/categories/create"
                className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
              >
                <PlusIcon className="w-5 h-5 mr-2" />
                Criar Primeira Categoria
              </Link>
            )}
          </div>
        )}

        {/* Stats */}
        {categories.length > 0 && (
          <div className="mt-8 bg-white rounded-lg shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Estatísticas</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-primary-600">{categories.length}</div>
                <div className="text-sm text-gray-600">Total de Categorias</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {categories.filter(c => new Date(c.created_at) > new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)).length}
                </div>
                <div className="text-sm text-gray-600">Criadas este Mês</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {new Set(categories.map(c => c.color)).size}
                </div>
                <div className="text-sm text-gray-600">Cores Únicas</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CategoriesPage;

import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { UserIcon, EnvelopeIcon, PhoneIcon, MapPinIcon } from '@heroicons/react/24/outline';

const ProfilePage: React.FC = () => {
  const { user } = useAuth();

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Usuário não encontrado</h1>
          <p className="text-gray-600">Faça login para acessar seu perfil.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-8">
          <div className="flex items-center space-x-6">
            <div className="w-20 h-20 bg-primary-100 rounded-full flex items-center justify-center">
              {user.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.full_name}
                  className="w-20 h-20 rounded-full object-cover"
                />
              ) : (
                <UserIcon className="w-10 h-10 text-primary-600" />
              )}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{user.full_name}</h1>
              <p className="text-gray-600 capitalize">
                {user.user_type === 'visitor' ? 'Visitante' : 
                 user.user_type === 'organizer' ? 'Organizador' : 'Administrador'}
              </p>
              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium mt-2 ${
                user.user_type === 'admin' ? 'bg-purple-100 text-purple-800' :
                user.user_type === 'organizer' ? 'bg-blue-100 text-blue-800' :
                'bg-green-100 text-green-800'
              }`}>
                {user.user_type === 'visitor' ? '👤 Visitante' : 
                 user.user_type === 'organizer' ? '🎪 Organizador' : '👑 Administrador'}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Personal Information */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Informações Pessoais</h2>
            
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <EnvelopeIcon className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-500">Email</p>
                  <p className="text-gray-900">{user.email}</p>
                </div>
              </div>

              {user.phone && (
                <div className="flex items-center space-x-3">
                  <PhoneIcon className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Telefone</p>
                    <p className="text-gray-900">{user.phone}</p>
                  </div>
                </div>
              )}

              {user.address && (
                <div className="flex items-center space-x-3">
                  <MapPinIcon className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="text-sm text-gray-500">Endereço</p>
                    <p className="text-gray-900">{user.address}</p>
                  </div>
                </div>
              )}

              <div className="pt-4">
                <button className="btn-primary">
                  Editar Perfil
                </button>
              </div>
            </div>
          </div>

          {/* Account Statistics */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6">Estatísticas</h2>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="text-sm text-gray-500">Membro desde</p>
                  <p className="text-gray-900 font-medium">
                    {new Date(user.created_at).toLocaleDateString('pt-BR')}
                  </p>
                </div>
                <div className="text-2xl">📅</div>
              </div>

              {user.user_type === 'organizer' && (
                <>
                  <div className="flex justify-between items-center p-4 bg-gray-50 rounded-lg">
                    <div>
                      <p className="text-sm text-gray-500">Eventos criados</p>
                      <p className="text-gray-900 font-medium text-xl">0</p>
                    </div>
                    <div className="text-2xl">🎪</div>
                  </div>

                  <div className="flex justify-between items-center p-4 bg-gray-50 rounded-lg">
                    <div>
                      <p className="text-sm text-gray-500">Avaliação média</p>
                      <p className="text-gray-900 font-medium text-xl">N/A</p>
                    </div>
                    <div className="text-2xl">⭐</div>
                  </div>
                </>
              )}

              <div className="flex justify-between items-center p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="text-sm text-gray-500">Avaliações feitas</p>
                  <p className="text-gray-900 font-medium text-xl">0</p>
                </div>
                <div className="text-2xl">💬</div>
              </div>

              <div className="flex justify-between items-center p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="text-sm text-gray-500">Eventos de interesse</p>
                  <p className="text-gray-900 font-medium text-xl">0</p>
                </div>
                <div className="text-2xl">❤️</div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow-sm p-6 mt-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Ações Rápidas</h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {user.user_type === 'organizer' && (
              <button className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-left">
                <div className="text-2xl mb-2">➕</div>
                <h3 className="font-medium text-gray-900">Criar Evento</h3>
                <p className="text-sm text-gray-500">Organize uma nova feirinha</p>
              </button>
            )}

            <button className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-left">
              <div className="text-2xl mb-2">💬</div>
              <h3 className="font-medium text-gray-900">Minhas Avaliações</h3>
              <p className="text-sm text-gray-500">Ver comentários feitos</p>
            </button>

            <button className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-left">
              <div className="text-2xl mb-2">🔔</div>
              <h3 className="font-medium text-gray-900">Notificações</h3>
              <p className="text-sm text-gray-500">Gerenciar alertas</p>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;


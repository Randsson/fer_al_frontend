import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { toast } from 'react-toastify';
import { authAPI } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import LoadingSpinner from '../../components/UI/LoadingSpinner';
import { 
  UserIcon,
  EnvelopeIcon,
  PhoneIcon,
  MapPinIcon,
  PhotoIcon,
  InformationCircleIcon
} from '@heroicons/react/24/outline';

const schema = yup.object({
  first_name: yup.string().required('Nome é obrigatório').min(2, 'Nome deve ter pelo menos 2 caracteres'),
  last_name: yup.string().required('Sobrenome é obrigatório').min(2, 'Sobrenome deve ter pelo menos 2 caracteres'),
  email: yup.string().required('Email é obrigatório').email('Email inválido'),
  phone: yup.string().optional(),
  address: yup.string().optional(),
  avatar: yup.string().optional()
}) satisfies yup.ObjectSchema<EditProfileFormData>;

interface EditProfileFormData {
  first_name: string;
  last_name: string;
  email: string;
  phone?: string;
  address?: string;
  avatar?: string;
}

const EditProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const { user, updateUser } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch
  } = useForm<EditProfileFormData>({
    resolver: yupResolver(schema as yup.ObjectSchema<EditProfileFormData>),
    defaultValues: {
      first_name: user?.first_name || '',
      last_name: user?.last_name || '',
      email: user?.email || '',
      phone: user?.phone || '',
      address: user?.address || '',
      avatar: user?.avatar || ''
    }
  });

  const avatarUrl = watch('avatar');

  const onSubmit = async (data: EditProfileFormData) => {
    try {
      setIsSubmitting(true);
      
      const updatedUser = await authAPI.updateProfile(data);
      updateUser(updatedUser);
      
      toast.success('Perfil atualizado com sucesso!');
      navigate('/profile');
    } catch (error: any) {
      const message = error.response?.data?.message || 'Erro ao atualizar perfil';
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAvatarUrlChange = (url: string) => {
    setValue('avatar', url);
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Usuário não encontrado</h1>
          <p className="text-gray-600">Faça login para editar seu perfil.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Editar Perfil</h1>
          <p className="text-gray-600 mt-2">
            Atualize suas informações pessoais
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          {/* Avatar Section */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
              <PhotoIcon className="w-5 h-5 mr-2" />
              Foto de Perfil
            </h2>

            <div className="flex items-center space-x-6">
              {/* Current Avatar */}
              <div className="w-24 h-24 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt="Avatar"
                    className="w-24 h-24 rounded-full object-cover"
                    onError={() => setValue('avatar', '')}
                  />
                ) : (
                  <UserIcon className="w-12 h-12 text-primary-600" />
                )}
              </div>

              {/* Avatar URL Input */}
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  URL da Foto (opcional)
                </label>
                <input
                  type="url"
                  {...register('avatar')}
                  className="input-field"
                  placeholder="https://exemplo.com/sua-foto.jpg"
                />
                <p className="mt-1 text-sm text-gray-500">
                  Cole o link de uma imagem para usar como foto de perfil
                </p>
              </div>
            </div>
          </div>

          {/* Personal Information */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
              <InformationCircleIcon className="w-5 h-5 mr-2" />
              Informações Pessoais
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* First Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nome *
                </label>
                <input
                  type="text"
                  {...register('first_name')}
                  className={`input-field ${errors.first_name ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : ''}`}
                  placeholder="Seu nome"
                />
                {errors.first_name && (
                  <p className="mt-1 text-sm text-red-600">{errors.first_name.message}</p>
                )}
              </div>

              {/* Last Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Sobrenome *
                </label>
                <input
                  type="text"
                  {...register('last_name')}
                  className={`input-field ${errors.last_name ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : ''}`}
                  placeholder="Seu sobrenome"
                />
                {errors.last_name && (
                  <p className="mt-1 text-sm text-red-600">{errors.last_name.message}</p>
                )}
              </div>
            </div>
          </div>

          {/* Contact Information */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
              <EnvelopeIcon className="w-5 h-5 mr-2" />
              Informações de Contato
            </h2>

            <div className="space-y-6">
              {/* Email */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Email *
                </label>
                <input
                  type="email"
                  {...register('email')}
                  className={`input-field ${errors.email ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : ''}`}
                  placeholder="seu@email.com"
                />
                {errors.email && (
                  <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>
                )}
              </div>

              {/* Phone */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Telefone (opcional)
                </label>
                <input
                  type="tel"
                  {...register('phone')}
                  className="input-field"
                  placeholder="(82) 99999-9999"
                />
              </div>
            </div>
          </div>

          {/* Location Information */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-6 flex items-center">
              <MapPinIcon className="w-5 h-5 mr-2" />
              Localização
            </h2>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Endereço (opcional)
              </label>
              <textarea
                {...register('address')}
                rows={3}
                className="input-field"
                placeholder="Rua, número, bairro, cidade - AL"
              />
              <p className="mt-2 text-sm text-gray-500">
                {user.user_type === 'organizer' 
                  ? 'Como organizador, seu endereço ajuda usuários a encontrar eventos próximos'
                  : 'Seu endereço ajuda a encontrar eventos próximos a você'
                }
              </p>
            </div>
          </div>

          {/* User Type Info */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
            <div className="flex items-start space-x-3">
              <InformationCircleIcon className="w-6 h-6 text-blue-500 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="text-sm font-medium text-blue-900 mb-1">
                  Tipo de Usuário: {user.user_type === 'visitor' ? 'Visitante' : 
                                   user.user_type === 'organizer' ? 'Organizador' : 'Administrador'}
                </h3>
                <p className="text-sm text-blue-800">
                  {user.user_type === 'visitor' && 'Como visitante, você pode explorar eventos, avaliar e demonstrar interesse.'}
                  {user.user_type === 'organizer' && 'Como organizador, você pode criar e gerenciar eventos além de todas as funcionalidades de visitante.'}
                  {user.user_type === 'admin' && 'Como administrador, você tem acesso completo a todas as funcionalidades da plataforma.'}
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex flex-col sm:flex-row gap-4 justify-end">
              <button
                type="button"
                onClick={() => navigate('/profile')}
                className="btn-secondary"
                disabled={isSubmitting}
              >
                Cancelar
              </button>
              
              <button
                type="submit"
                className="btn-primary"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <LoadingSpinner size="sm" className="mr-2" />
                    Salvando...
                  </>
                ) : (
                  'Salvar Alterações'
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditProfilePage;



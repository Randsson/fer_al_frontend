import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import { toast } from 'react-toastify';
import { categoriesAPI } from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import LoadingSpinner from '../../components/UI/LoadingSpinner';
import { 
  TagIcon,
  TrashIcon,
  InformationCircleIcon
} from '@heroicons/react/24/outline';

const schema = yup.object({
  name: yup.string().required('Nome é obrigatório').min(2, 'Nome deve ter pelo menos 2 caracteres'),
  description: yup.string().required('Descrição é obrigatória').min(10, 'Descrição deve ter pelo menos 10 caracteres'),
  color: yup.string().required('Cor é obrigatória').matches(/^#[0-9A-F]{6}$/i, 'Cor deve ser um código hexadecimal válido'),
  icon: yup.string().required('Ícone é obrigatório')
}) satisfies yup.ObjectSchema<{
  name: string;
  description: string;
  color: string;
  icon: string;
}>;

interface EditCategoryFormData {
  name: string;
  description: string;
  color: string;
  icon: string;
}

const EditCategoryPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [category, setCategory] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    reset
  } = useForm<EditCategoryFormData>({
    resolver: yupResolver(schema as yup.ObjectSchema<EditCategoryFormData>)
  });

  const watchedColor = watch('color');
  const watchedIcon = watch('icon');
  const watchedName = watch('name');
  const watchedDescription = watch('description');

  // Verificar se o usuário é admin
  if (user?.user_type !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Acesso Negado</h1>
          <p className="text-gray-600">Apenas administradores podem editar categorias.</p>
        </div>
      </div>
    );
  }

  // Carregar categoria
  useEffect(() => {
    const fetchCategory = async () => {
      try {
        setIsLoading(true);
        const categoryData = await categoriesAPI.getById(parseInt(id!));
        setCategory(categoryData);
        
        // Preencher formulário com dados da categoria
        reset({
          name: categoryData.name,
          description: categoryData.description,
          color: categoryData.color,
          icon: categoryData.icon
        });
      } catch (error: any) {
        const message = error.response?.data?.message || 'Erro ao carregar categoria';
        toast.error(message);
        navigate('/categories');
      } finally {
        setIsLoading(false);
      }
    };

    if (id) {
      fetchCategory();
    }
  }, [id, navigate, reset]);

  const onSubmit = async (data: EditCategoryFormData) => {
    try {
      setIsSubmitting(true);
      
      await categoriesAPI.update(parseInt(id!), data);
      toast.success('Categoria atualizada com sucesso!');
      navigate('/categories');
    } catch (error: any) {
      const message = error.response?.data?.message || 'Erro ao atualizar categoria';
      toast.error(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    try {
      setIsSubmitting(true);
      await categoriesAPI.delete(parseInt(id!));
      toast.success('Categoria excluída com sucesso!');
      navigate('/categories');
    } catch (error: any) {
      const message = error.response?.data?.message || 'Erro ao excluir categoria';
      toast.error(message);
    } finally {
      setIsSubmitting(false);
      setShowDeleteModal(false);
    }
  };

  const predefinedColors = [
    '#EF4444', '#F97316', '#F59E0B', '#EAB308', '#84CC16',
    '#22C55E', '#10B981', '#14B8A6', '#06B6D4', '#0EA5E9',
    '#3B82F6', '#6366F1', '#8B5CF6', '#A855F7', '#D946EF',
    '#EC4899', '#F43F5E', '#6B7280', '#374151', '#1F2937'
  ];

  const predefinedIcons = [
    '🎪', '🍽️', '🎵', '🎨', '🏃‍♂️', '📚', '🎭', '🎯', '🎪', '🏆',
    '🎊', '🎉', '🎈', '🎁', '🎀', '🏺', '🖼️', '🎨', '✏️', '📝',
    '📊', '📈', '💼', '🎓', '🏅', '🥇', '🥈', '🥉', '🏆', '🎖️'
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!category) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Categoria não encontrada</h1>
          <p className="text-gray-600">A categoria que você está tentando editar não existe.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Editar Categoria</h1>
            <p className="text-gray-600 mt-2">
              Atualize as informações da categoria
            </p>
          </div>
          
          <button
            onClick={() => setShowDeleteModal(true)}
            className="btn-danger flex items-center"
            disabled={isSubmitting}
          >
            <TrashIcon className="w-4 h-4 mr-2" />
            Excluir Categoria
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          {/* Preview */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
              <InformationCircleIcon className="w-5 h-5 mr-2" />
              Prévia da Categoria
            </h2>
            
            <div className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
              <div 
                className="w-12 h-12 rounded-lg flex items-center justify-center text-white text-xl"
                style={{ backgroundColor: watchedColor || category.color }}
              >
                {watchedIcon || category.icon}
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {watchedName || category.name}
                </h3>
                <p className="text-gray-600 text-sm">
                  {watchedDescription || category.description}
                </p>
              </div>
            </div>
          </div>

          {/* Form Fields */}
          <div className="bg-white rounded-lg shadow-sm p-6 space-y-6">
            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nome da Categoria *
              </label>
              <input
                type="text"
                {...register('name')}
                className={`input-field ${errors.name ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : ''}`}
                placeholder="Ex: Gastronomia, Música, Arte..."
              />
              {errors.name && (
                <p className="mt-1 text-sm text-red-600">{errors.name.message}</p>
              )}
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Descrição *
              </label>
              <textarea
                {...register('description')}
                rows={3}
                className={`input-field ${errors.description ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : ''}`}
                placeholder="Descreva o que esta categoria representa..."
              />
              {errors.description && (
                <p className="mt-1 text-sm text-red-600">{errors.description.message}</p>
              )}
            </div>

            {/* Color */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Cor da Categoria *
              </label>
              <div className="space-y-4">
                <input
                  type="text"
                  {...register('color')}
                  className={`input-field ${errors.color ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : ''}`}
                  placeholder="#3B82F6"
                />
                {errors.color && (
                  <p className="text-sm text-red-600">{errors.color.message}</p>
                )}
                
                {/* Color Palette */}
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">Cores Predefinidas:</p>
                  <div className="grid grid-cols-10 gap-2">
                    {predefinedColors.map((color) => (
                      <button
                        key={color}
                        type="button"
                        className="w-8 h-8 rounded border-2 border-gray-300 hover:border-gray-400 transition-colors"
                        style={{ backgroundColor: color }}
                        onClick={() => {
                          const colorInput = document.querySelector('input[name="color"]') as HTMLInputElement;
                          if (colorInput) {
                            colorInput.value = color;
                            colorInput.dispatchEvent(new Event('input', { bubbles: true }));
                          }
                        }}
                        title={color}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Icon */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Ícone da Categoria *
              </label>
              <div className="space-y-4">
                <input
                  type="text"
                  {...register('icon')}
                  className={`input-field ${errors.icon ? 'border-red-300 focus:border-red-500 focus:ring-red-500' : ''}`}
                  placeholder="🎪"
                  maxLength={2}
                />
                {errors.icon && (
                  <p className="text-sm text-red-600">{errors.icon.message}</p>
                )}
                
                {/* Icon Palette */}
                <div>
                  <p className="text-sm font-medium text-gray-700 mb-2">Ícones Sugeridos:</p>
                  <div className="grid grid-cols-10 gap-2">
                    {predefinedIcons.map((icon) => (
                      <button
                        key={icon}
                        type="button"
                        className="w-10 h-10 text-xl border border-gray-300 rounded hover:border-gray-400 hover:bg-gray-50 transition-colors"
                        onClick={() => {
                          const iconInput = document.querySelector('input[name="icon"]') as HTMLInputElement;
                          if (iconInput) {
                            iconInput.value = icon;
                            iconInput.dispatchEvent(new Event('input', { bubbles: true }));
                          }
                        }}
                        title={icon}
                      >
                        {icon}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex flex-col sm:flex-row gap-4 justify-end">
              <button
                type="button"
                onClick={() => navigate('/categories')}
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
                  <>
                    <TagIcon className="w-4 h-4 mr-2" />
                    Salvar Alterações
                  </>
                )}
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
                Tem certeza que deseja excluir a categoria "{category.name}"? Esta ação não pode ser desfeita.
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

export default EditCategoryPage;


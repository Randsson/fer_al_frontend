import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { notificationsAPI } from '../../services/api';
import { Notification } from '../../types';
import LoadingSpinner from '../../components/UI/LoadingSpinner';
import { 
  BellIcon,
  CheckIcon,
  CalendarDaysIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon,
  ChatBubbleLeftIcon
} from '@heroicons/react/24/outline';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

const NotificationsPage: React.FC = () => {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [markingAsRead, setMarkingAsRead] = useState<number | null>(null);
  const [markingAllAsRead, setMarkingAllAsRead] = useState(false);

  // Carregar notificações
  useEffect(() => {
    const fetchNotifications = async () => {
      try {
        setLoading(true);
        const data = await notificationsAPI.getAll();
        setNotifications(data);
      } catch (error: any) {
        const message = error.response?.data?.message || 'Erro ao carregar notificações';
        toast.error(message);
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();
  }, []);

  const handleMarkAsRead = async (notificationId: number) => {
    try {
      setMarkingAsRead(notificationId);
      await notificationsAPI.markAsRead(notificationId);
      
      setNotifications(prev => 
        prev.map(notification => 
          notification.id === notificationId 
            ? { ...notification, read: true }
            : notification
        )
      );
      
      toast.success('Notificação marcada como lida');
    } catch (error: any) {
      const message = error.response?.data?.message || 'Erro ao marcar notificação como lida';
      toast.error(message);
    } finally {
      setMarkingAsRead(null);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      setMarkingAllAsRead(true);
      await notificationsAPI.markAllAsRead();
      
      setNotifications(prev => 
        prev.map(notification => ({ ...notification, read: true }))
      );
      
      toast.success('Todas as notificações foram marcadas como lidas');
    } catch (error: any) {
      const message = error.response?.data?.message || 'Erro ao marcar todas as notificações como lidas';
      toast.error(message);
    } finally {
      setMarkingAllAsRead(false);
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'event_reminder':
        return <CalendarDaysIcon className="w-5 h-5 text-blue-500" />;
      case 'event_update':
        return <InformationCircleIcon className="w-5 h-5 text-yellow-500" />;
      case 'new_review':
        return <ChatBubbleLeftIcon className="w-5 h-5 text-green-500" />;
      case 'event_cancelled':
        return <ExclamationTriangleIcon className="w-5 h-5 text-red-500" />;
      default:
        return <BellIcon className="w-5 h-5 text-gray-500" />;
    }
  };

  const getNotificationTypeLabel = (type: string) => {
    switch (type) {
      case 'event_reminder':
        return 'Lembrete de Evento';
      case 'event_update':
        return 'Atualização de Evento';
      case 'new_review':
        return 'Nova Avaliação';
      case 'event_cancelled':
        return 'Evento Cancelado';
      case 'system_message':
        return 'Mensagem do Sistema';
      default:
        return 'Notificação';
    }
  };

  const formatDate = (dateString: string) => {
    return format(new Date(dateString), "d 'de' MMMM 'de' yyyy 'às' HH:mm", { locale: ptBR });
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <BellIcon className="w-8 h-8 text-gray-600" />
              <div>
                <h1 className="text-3xl font-bold text-gray-900">Notificações</h1>
                <p className="text-gray-600">
                  {unreadCount > 0 ? `${unreadCount} não lida${unreadCount > 1 ? 's' : ''}` : 'Todas as notificações foram lidas'}
                </p>
              </div>
            </div>

            {unreadCount > 0 && (
              <button
                onClick={handleMarkAllAsRead}
                disabled={markingAllAsRead}
                className="btn-primary flex items-center"
              >
                {markingAllAsRead ? (
                  <LoadingSpinner size="sm" className="mr-2" />
                ) : (
                  <CheckIcon className="w-4 h-4 mr-2" />
                )}
                Marcar Todas como Lidas
              </button>
            )}
          </div>
        </div>

        {/* Notifications List */}
        {notifications.length > 0 ? (
          <div className="space-y-4">
            {notifications.map((notification) => (
              <div
                key={notification.id}
                className={`bg-white rounded-lg shadow-sm border-l-4 ${
                  notification.read 
                    ? 'border-gray-200 opacity-75' 
                    : 'border-blue-500'
                } p-6 hover:shadow-md transition-shadow`}
              >
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0">
                    {getNotificationIcon(notification.notification_type)}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <span className={`text-xs font-medium px-2 py-1 rounded-full ${
                            notification.read 
                              ? 'bg-gray-100 text-gray-600' 
                              : 'bg-blue-100 text-blue-800'
                          }`}>
                            {getNotificationTypeLabel(notification.notification_type)}
                          </span>
                          {!notification.read && (
                            <span className="w-2 h-2 bg-blue-500 rounded-full"></span>
                          )}
                        </div>

                        <h3 className={`text-lg font-medium ${
                          notification.read ? 'text-gray-700' : 'text-gray-900'
                        } mb-2`}>
                          {notification.title}
                        </h3>

                        <p className={`${
                          notification.read ? 'text-gray-500' : 'text-gray-700'
                        } mb-3`}>
                          {notification.message}
                        </p>

                        {notification.event && (
                          <div className="flex items-center space-x-2 text-sm text-gray-500 mb-2">
                            <CalendarDaysIcon className="w-4 h-4" />
                            <span>Evento: {notification.event.title}</span>
                          </div>
                        )}

                        <p className="text-sm text-gray-400">
                          {formatDate(notification.created_at)}
                        </p>
                      </div>

                      {!notification.read && (
                        <button
                          onClick={() => handleMarkAsRead(notification.id)}
                          disabled={markingAsRead === notification.id}
                          className="ml-4 p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                          title="Marcar como lida"
                        >
                          {markingAsRead === notification.id ? (
                            <LoadingSpinner size="sm" />
                          ) : (
                            <CheckIcon className="w-5 h-5" />
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-sm p-12 text-center">
            <BellIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Nenhuma notificação
            </h3>
            <p className="text-gray-600">
              Você não possui notificações no momento. Quando houver atualizações sobre seus eventos de interesse, elas aparecerão aqui.
            </p>
          </div>
        )}

        {/* Info Box */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
          <div className="flex items-start space-x-3">
            <InformationCircleIcon className="w-6 h-6 text-blue-500 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-medium text-blue-900 mb-1">
                Sobre as Notificações
              </h3>
              <div className="text-sm text-blue-800 space-y-1">
                <p>• Você receberá lembretes sobre eventos de seu interesse</p>
                <p>• Atualizações importantes sobre eventos serão notificadas</p>
                <p>• Novas avaliações em eventos que você organizou aparecerão aqui</p>
                <p>• Notificações de cancelamento de eventos serão enviadas automaticamente</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotificationsPage;



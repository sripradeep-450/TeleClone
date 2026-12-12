import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Bell, CheckCheck, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { notificationApi } from '@/services/api';
import { SubPageLayout } from '@/layouts/SubPageLayout';
import { UserAvatar } from '@/components/UserAvatar';
import { Button } from '@/components/ui/button';
import { cn, formatConversationTime } from '@/utils/format';

export const NotificationsPage: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: notificationApi.list,
  });

  const markAllMutation = useMutation({
    mutationFn: notificationApi.markAllRead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] });
      toast.success('All notifications marked as read');
    },
  });

  const markReadMutation = useMutation({
    mutationFn: (id: string) => notificationApi.markRead(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => notificationApi.remove(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
  });

  const notifications = data?.notifications || [];
  const unreadCount = data?.unreadCount || 0;

  return (
    <SubPageLayout
      title={`Notifications${unreadCount > 0 ? ` (${unreadCount})` : ''}`}
      rightAction={
        unreadCount > 0 && (
          <Button
            size="sm"
            variant="ghost"
            onClick={() => markAllMutation.mutate()}
            disabled={markAllMutation.isPending}
          >
            <CheckCheck className="h-4 w-4 text-[#3390EC]" /> Mark all read
          </Button>
        )
      }
    >
      <div className="rounded-2xl border border-border bg-card shadow-sm">
        {isLoading ? (
          <p className="py-12 text-center text-sm text-muted-foreground">
            Loading notifications...
          </p>
        ) : notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <Bell className="mb-3 h-10 w-10 text-muted-foreground/40" />
            <p className="text-sm font-medium">You&apos;re all caught up</p>
            <p className="mt-1 text-xs text-muted-foreground">
              New message and group alerts will show up here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {notifications.map((n) => (
              <div
                key={n._id}
                className={cn(
                  'flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-secondary/50',
                  !n.isRead && 'bg-[#3390EC]/5'
                )}
              >
                <button
                  type="button"
                  onClick={() => {
                    if (!n.isRead) markReadMutation.mutate(n._id);
                    if (n.conversationId?._id) {
                      navigate(
                        n.conversationId.type === 'group'
                          ? `/group/${n.conversationId._id}`
                          : `/chat/${n.conversationId._id}`
                      );
                    }
                  }}
                  className="flex min-w-0 flex-1 items-center gap-3 text-left"
                >
                  <UserAvatar
                    name={n.senderId?.fullName || 'System'}
                    src={n.senderId?.profilePicture}
                    size="sm"
                  />
                  <div className="min-w-0 flex-1">
                    <p className={cn('text-sm', !n.isRead && 'font-semibold')}>{n.message}</p>
                    <p className="mt-0.5 text-xs text-muted-foreground">
                      {formatConversationTime(n.createdAt)}
                    </p>
                  </div>
                </button>

                {!n.isRead && <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#3390EC]" />}
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => deleteMutation.mutate(n._id)}
                  className="h-8 w-8 shrink-0 text-muted-foreground hover:text-destructive"
                  aria-label="Delete notification"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>
    </SubPageLayout>
  );
};

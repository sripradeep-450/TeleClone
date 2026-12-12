import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { MessageSquare, Search, Trash2, UserPlus } from 'lucide-react';
import { toast } from 'sonner';
import { conversationApi, userApi } from '@/services/api';
import { SubPageLayout } from '@/layouts/SubPageLayout';
import { UserAvatar } from '@/components/UserAvatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatLastSeen } from '@/utils/format';

export const ContactsPage: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');

  const { data: contacts = [], isLoading } = useQuery({
    queryKey: ['contacts'],
    queryFn: userApi.getContacts,
  });

  const { data: discoveredUsers = [] } = useQuery({
    queryKey: ['contacts-discovery', search],
    queryFn: () => userApi.searchUsers(search),
    enabled: search.trim().length > 0,
  });

  const contactIds = new Set(contacts.map((c) => c._id));

  const addMutation = useMutation({
    mutationFn: (id: string) => userApi.addContact(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contacts'] });
      toast.success('Contact added');
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const removeMutation = useMutation({
    mutationFn: (id: string) => userApi.removeContact(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['contacts'] });
      toast.success('Contact removed');
    },
    onError: (err: Error) => toast.error(err.message),
  });

  const startChatMutation = useMutation({
    mutationFn: (id: string) => conversationApi.createPrivate(id),
    onSuccess: (conv) => navigate(`/chat/${conv._id}`),
    onError: (err: Error) => toast.error(err.message),
  });

  return (
    <SubPageLayout title="Contacts">
      <div className="space-y-5">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search users by name, @username, or email to add..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10"
          />
        </div>

        {search.trim().length > 0 && (
          <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
            <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Global User Directory
            </h2>
            {discoveredUsers.length === 0 ? (
              <p className="py-4 text-center text-sm text-muted-foreground">No users found.</p>
            ) : (
              <div className="space-y-1.5">
                {discoveredUsers.map((u) => {
                  const isAdded = contactIds.has(u._id);
                  return (
                    <div
                      key={u._id}
                      className="flex items-center justify-between gap-3 rounded-xl px-2 py-2 hover:bg-secondary/60"
                    >
                      <button
                        type="button"
                        onClick={() => navigate(`/profile/${u._id}`)}
                        className="flex min-w-0 flex-1 items-center gap-3 text-left"
                      >
                        <UserAvatar
                          name={u.fullName}
                          src={u.profilePicture}
                          isOnline={u.isOnline}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">{u.fullName}</p>
                          <p className="truncate text-xs text-muted-foreground">@{u.username}</p>
                        </div>
                      </button>
                      <div className="flex items-center gap-1.5">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => startChatMutation.mutate(u._id)}
                          title="Message"
                        >
                          <MessageSquare className="h-4 w-4 text-[#3390EC]" />
                        </Button>
                        {!isAdded && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => addMutation.mutate(u._id)}
                          >
                            <UserPlus className="h-3.5 w-3.5" /> Add
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
          <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Saved Contacts ({contacts.length})
          </h2>
          {isLoading ? (
            <p className="py-6 text-center text-sm text-muted-foreground">Loading contacts...</p>
          ) : contacts.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              You haven&apos;t added any contacts yet. Use the search bar above to find people.
            </p>
          ) : (
            <div className="space-y-1.5">
              {contacts.map((c) => (
                <div
                  key={c._id}
                  className="flex items-center justify-between gap-3 rounded-xl px-2 py-2 hover:bg-secondary/60"
                >
                  <button
                    type="button"
                    onClick={() => navigate(`/profile/${c._id}`)}
                    className="flex min-w-0 flex-1 items-center gap-3 text-left"
                  >
                    <UserAvatar
                      name={c.fullName}
                      src={c.profilePicture}
                      isOnline={c.isOnline}
                      size="md"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{c.fullName}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {formatLastSeen(c.lastSeen, c.isOnline)}
                      </p>
                    </div>
                  </button>
                  <div className="flex items-center gap-1">
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => startChatMutation.mutate(c._id)}
                      title="Start chat"
                    >
                      <MessageSquare className="h-4 w-4 text-[#3390EC]" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      onClick={() => removeMutation.mutate(c._id)}
                      title="Remove contact"
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </SubPageLayout>
  );
};

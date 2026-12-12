import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  AtSign,
  Edit3,
  Loader2,
  Mail,
  MessageSquare,
  Phone,
  UserMinus,
  UserPlus,
  Users,
} from 'lucide-react';
import { toast } from 'sonner';
import { conversationApi, userApi } from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import { SubPageLayout } from '@/layouts/SubPageLayout';
import { UserAvatar } from '@/components/UserAvatar';
import { Button } from '@/components/ui/button';
import { formatLastSeen } from '@/utils/format';

export const UserProfilePage: React.FC = () => {
  const { userId } = useParams<{ userId?: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { user: currentUser } = useAuth();

  const targetId = userId || currentUser?._id;
  const isSelf = targetId === currentUser?._id;

  const { data, isLoading } = useQuery({
    queryKey: ['user-profile', targetId],
    queryFn: () => userApi.getProfile(targetId!),
    enabled: Boolean(targetId),
  });

  const startChatMutation = useMutation({
    mutationFn: () => conversationApi.createPrivate(targetId!),
    onSuccess: (conv) => navigate(`/chat/${conv._id}`),
    onError: (err: Error) => toast.error(err.message),
  });

  const toggleContactMutation = useMutation({
    mutationFn: async () => {
      if (data?.isContact) {
        await userApi.removeContact(targetId!);
      } else {
        await userApi.addContact(targetId!);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user-profile', targetId] });
      queryClient.invalidateQueries({ queryKey: ['contacts'] });
      toast.success(data?.isContact ? 'Removed from contacts' : 'Added to contacts');
    },
    onError: (err: Error) => toast.error(err.message),
  });

  if (isLoading || !data) {
    return (
      <SubPageLayout title="Profile">
        <div className="flex justify-center py-20">
          <Loader2 className="h-8 w-8 animate-spin text-[#3390EC]" />
        </div>
      </SubPageLayout>
    );
  }

  const profile = data.user;

  return (
    <SubPageLayout
      title={isSelf ? 'My Profile' : profile.fullName}
      rightAction={
        isSelf && (
          <Button size="sm" onClick={() => navigate('/profile/edit')}>
            <Edit3 className="h-4 w-4" /> Edit Profile
          </Button>
        )
      }
    >
      <div className="space-y-4">
        <div className="flex flex-col items-center rounded-2xl border border-border bg-card p-6 text-center shadow-sm">
          <UserAvatar
            name={profile.fullName}
            src={profile.profilePicture}
            isOnline={profile.isOnline}
            size="xl"
          />
          <h2 className="mt-4 text-xl font-bold">{profile.fullName}</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {formatLastSeen(profile.lastSeen, profile.isOnline)}
          </p>

          {!isSelf && (
            <div className="mt-5 flex flex-wrap justify-center gap-2.5">
              <Button onClick={() => startChatMutation.mutate()}>
                <MessageSquare className="h-4 w-4" /> Send Message
              </Button>
              <Button
                variant="outline"
                onClick={() => toggleContactMutation.mutate()}
                disabled={toggleContactMutation.isPending}
              >
                {data.isContact ? (
                  <>
                    <UserMinus className="h-4 w-4" /> Remove Contact
                  </>
                ) : (
                  <>
                    <UserPlus className="h-4 w-4" /> Add to Contacts
                  </>
                )}
              </Button>
            </div>
          )}
        </div>

        <div className="divide-y divide-border rounded-2xl border border-border bg-card shadow-sm">
          <div className="flex items-center gap-3.5 p-4">
            <AtSign className="h-5 w-5 text-[#3390EC]" />
            <div>
              <p className="text-sm font-medium">@{profile.username}</p>
              <p className="text-xs text-muted-foreground">Username</p>
            </div>
          </div>

          {profile.phoneNumber && (
            <div className="flex items-center gap-3.5 p-4">
              <Phone className="h-5 w-5 text-[#3390EC]" />
              <div>
                <p className="text-sm font-medium">{profile.phoneNumber}</p>
                <p className="text-xs text-muted-foreground">Phone Number</p>
              </div>
            </div>
          )}

          {profile.email && (
            <div className="flex items-center gap-3.5 p-4">
              <Mail className="h-5 w-5 text-[#3390EC]" />
              <div>
                <p className="text-sm font-medium">{profile.email}</p>
                <p className="text-xs text-muted-foreground">Email</p>
              </div>
            </div>
          )}

          <div className="p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Bio
            </p>
            <p className="mt-1 text-sm">{profile.bio || 'No bio added yet.'}</p>
          </div>
        </div>

        {!isSelf && data.commonGroups.length > 0 && (
          <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
            <h3 className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              <Users className="h-4 w-4" /> Groups in Common ({data.commonGroups.length})
            </h3>
            <div className="space-y-1">
              {data.commonGroups.map((g) => (
                <button
                  key={g._id}
                  type="button"
                  onClick={() => navigate(`/group/${g._id}`)}
                  className="flex w-full items-center gap-3 rounded-xl px-2 py-2 text-left hover:bg-accent"
                >
                  <UserAvatar name={g.groupName || 'Group'} src={g.groupImage} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{g.groupName}</p>
                    <p className="text-xs text-muted-foreground">
                      {g.participants.length} members
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </SubPageLayout>
  );
};

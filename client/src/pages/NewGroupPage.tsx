import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Camera, Check, Loader2, Search, Users } from 'lucide-react';
import { toast } from 'sonner';
import { conversationApi, userApi } from '@/services/api';
import { SubPageLayout } from '@/layouts/SubPageLayout';
import { UserAvatar } from '@/components/UserAvatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';

export const NewGroupPage: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [groupName, setGroupName] = useState('');
  const [groupDescription, setGroupDescription] = useState('');
  const [groupImage, setGroupImage] = useState<File | null>(null);
  const [preview, setPreview] = useState('');
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [creating, setCreating] = useState(false);

  const { data: users = [], isLoading } = useQuery({
    queryKey: ['new-group-users', search],
    queryFn: () => userApi.searchUsers(search),
  });

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setGroupImage(file);
    const reader = new FileReader();
    reader.onload = () => setPreview(String(reader.result || ''));
    reader.readAsDataURL(file);
  };

  const toggleMember = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupName.trim()) {
      toast.error('Please enter a group name');
      return;
    }
    if (selectedIds.length === 0) {
      toast.error('Please select at least one member');
      return;
    }

    setCreating(true);
    try {
      const fd = new FormData();
      fd.append('groupName', groupName.trim());
      fd.append('groupDescription', groupDescription.trim());
      fd.append('memberIds', JSON.stringify(selectedIds));
      if (groupImage) fd.append('groupImage', groupImage);

      const group = await conversationApi.createGroup(fd);
      queryClient.invalidateQueries({ queryKey: ['conversations'] });
      toast.success(`Group "${group.groupName}" created!`);
      navigate(`/group/${group._id}`);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to create group');
    } finally {
      setCreating(false);
    }
  };

  return (
    <SubPageLayout title="New Group">
      <form onSubmit={handleCreate} className="space-y-5">
        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <div className="flex flex-col items-center gap-4 sm:flex-row">
            <label className="group relative shrink-0 cursor-pointer">
              {preview ? (
                <img
                  src={preview}
                  alt="Group preview"
                  className="h-20 w-20 rounded-full object-cover ring-2 ring-[#3390EC]/30"
                />
              ) : (
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#3390EC]/15 text-[#3390EC]">
                  <Users className="h-8 w-8" />
                </div>
              )}
              <span className="absolute bottom-0 right-0 flex h-7 w-7 items-center justify-center rounded-full border-2 border-card bg-[#3390EC] text-white">
                <Camera className="h-3.5 w-3.5" />
              </span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageChange}
              />
            </label>

            <div className="w-full flex-1 space-y-3">
              <Input
                placeholder="Group Name (required)"
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                required
              />
              <Textarea
                placeholder="Description (optional)"
                rows={2}
                value={groupDescription}
                onChange={(e) => setGroupDescription(e.target.value)}
              />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">
              Add Members ({selectedIds.length} selected)
            </h2>
          </div>

          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search people..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10"
            />
          </div>

          <div className="max-h-72 space-y-1 overflow-y-auto">
            {isLoading ? (
              <p className="py-6 text-center text-sm text-muted-foreground">Loading users...</p>
            ) : users.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">No users found.</p>
            ) : (
              users.map((u) => {
                const selected = selectedIds.includes(u._id);
                return (
                  <button
                    key={u._id}
                    type="button"
                    onClick={() => toggleMember(u._id)}
                    className="flex w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left hover:bg-accent"
                  >
                    <UserAvatar
                      name={u.fullName}
                      src={u.profilePicture}
                      isOnline={u.isOnline}
                      size="sm"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{u.fullName}</p>
                      <p className="truncate text-xs text-muted-foreground">@{u.username}</p>
                    </div>
                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                        selected
                          ? 'border-[#3390EC] bg-[#3390EC] text-white'
                          : 'border-muted-foreground/40'
                      }`}
                    >
                      {selected && <Check className="h-3 w-3" />}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>

        <Button
          type="submit"
          size="lg"
          className="w-full"
          disabled={creating || !groupName.trim() || selectedIds.length === 0}
        >
          {creating ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Create Group'}
        </Button>
      </form>
    </SubPageLayout>
  );
};

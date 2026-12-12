import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Lock, LogOut, Moon, Shield, Sun, User as UserIcon } from 'lucide-react';
import { toast } from 'sonner';
import { authApi, userApi } from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { SubPageLayout } from '@/layouts/SubPageLayout';
import { UserAvatar } from '@/components/UserAvatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Switch } from '@/components/ui/switch';

export const SettingsPage: React.FC = () => {
  const navigate = useNavigate();
  const { user, updateUser, logout } = useAuth();
  const { theme, setTheme } = useTheme();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [changingPw, setChangingPw] = useState(false);

  const privacy = user?.privacySettings || {
    showLastSeen: 'everyone',
    showProfilePhoto: 'everyone',
    showPhoneNumber: 'contacts',
  };
  const notifications = user?.notificationSettings || {
    sound: true,
    desktop: true,
    preview: true,
  };

  const updateSetting = async (payload: Record<string, unknown>) => {
    try {
      const updated = await userApi.updateSettings(payload);
      updateUser(updated);
      toast.success('Settings updated');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Failed to update settings');
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setChangingPw(true);
    try {
      const res = await authApi.changePassword({ currentPassword, newPassword });
      toast.success(res.message);
      setCurrentPassword('');
      setNewPassword('');
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Password change failed');
    } finally {
      setChangingPw(false);
    }
  };

  return (
    <SubPageLayout title="Settings">
      <div className="space-y-5">
        {/* Account Overview */}
        <div className="flex items-center justify-between gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm">
          <div className="flex min-w-0 items-center gap-3.5">
            <UserAvatar
              name={user?.fullName || 'U'}
              src={user?.profilePicture}
              isOnline
              size="lg"
            />
            <div className="min-w-0">
              <p className="truncate text-base font-bold">{user?.fullName}</p>
              <p className="truncate text-xs text-muted-foreground">
                @{user?.username} • {user?.email}
              </p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={() => navigate('/profile/edit')}>
            <UserIcon className="h-4 w-4" /> Edit
          </Button>
        </div>

        {/* Appearance / Theme */}
        <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
          <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold">
            {theme === 'dark' ? (
              <Moon className="h-4 w-4 text-[#3390EC]" />
            ) : (
              <Sun className="h-4 w-4 text-[#3390EC]" />
            )}
            Appearance
          </h2>
          <div className="grid grid-cols-3 gap-2">
            {(['light', 'dark', 'system'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => {
                  setTheme(mode);
                  updateSetting({ themePreference: mode });
                }}
                className={`rounded-xl border px-3 py-2.5 text-sm font-medium capitalize transition-colors ${
                  theme === mode
                    ? 'border-[#3390EC] bg-[#3390EC]/10 text-[#3390EC]'
                    : 'border-border hover:bg-accent'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        {/* Privacy Settings */}
        <div className="space-y-3 rounded-2xl border border-border bg-card p-5 shadow-sm">
          <h2 className="flex items-center gap-2 text-sm font-semibold">
            <Shield className="h-4 w-4 text-[#3390EC]" /> Privacy & Security
          </h2>

          {(
            [
              { key: 'showLastSeen', label: 'Who can see my Last Seen & Online status' },
              { key: 'showProfilePhoto', label: 'Who can see my Profile Photo' },
              { key: 'showPhoneNumber', label: 'Who can see my Phone Number' },
            ] as const
          ).map((item) => (
            <div key={item.key} className="flex items-center justify-between gap-4 py-1">
              <span className="text-sm">{item.label}</span>
              <select
                value={privacy[item.key]}
                onChange={(e) =>
                  updateSetting({
                    privacySettings: {
                      ...privacy,
                      [item.key]: e.target.value,
                    },
                  })
                }
                className="rounded-lg border border-input bg-background px-2.5 py-1.5 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#3390EC]"
              >
                <option value="everyone">Everyone</option>
                <option value="contacts">Contacts</option>
                <option value="nobody">Nobody</option>
              </select>
            </div>
          ))}
        </div>

        {/* Notification Settings */}
        <div className="space-y-3.5 rounded-2xl border border-border bg-card p-5 shadow-sm">
          <h2 className="flex items-center gap-2 text-sm font-semibold">
            <Bell className="h-4 w-4 text-[#3390EC]" /> Notifications
          </h2>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">In-app Sounds</p>
              <p className="text-xs text-muted-foreground">Play subtle sound for incoming messages</p>
            </div>
            <Switch
              checked={notifications.sound}
              onCheckedChange={(checked) =>
                updateSetting({ notificationSettings: { ...notifications, sound: checked } })
              }
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Desktop Alerts</p>
              <p className="text-xs text-muted-foreground">Show alert banners on new messages</p>
            </div>
            <Switch
              checked={notifications.desktop}
              onCheckedChange={(checked) =>
                updateSetting({ notificationSettings: { ...notifications, desktop: checked } })
              }
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">Message Preview</p>
              <p className="text-xs text-muted-foreground">Include message text inside notifications</p>
            </div>
            <Switch
              checked={notifications.preview}
              onCheckedChange={(checked) =>
                updateSetting({ notificationSettings: { ...notifications, preview: checked } })
              }
            />
          </div>
        </div>

        {/* Change Password */}
        <form
          onSubmit={handlePasswordChange}
          className="space-y-3 rounded-2xl border border-border bg-card p-5 shadow-sm"
        >
          <h2 className="flex items-center gap-2 text-sm font-semibold">
            <Lock className="h-4 w-4 text-[#3390EC]" /> Change Password
          </h2>
          <Input
            type="password"
            required
            placeholder="Current password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
          />
          <Input
            type="password"
            required
            minLength={6}
            placeholder="New password (min 6 characters)"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />
          <Button type="submit" disabled={changingPw}>
            {changingPw ? 'Updating...' : 'Update Password'}
          </Button>
        </form>

        <Button
          variant="destructive"
          className="w-full"
          onClick={async () => {
            await logout();
            navigate('/login');
          }}
        >
          <LogOut className="h-4 w-4" /> Logout
        </Button>
      </div>
    </SubPageLayout>
  );
};

import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageSquare, Users } from 'lucide-react';
import { ChatShellLayout } from '@/layouts/ChatShellLayout';
import { Button } from '@/components/ui/button';

export const MainChatDashboardPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <ChatShellLayout>
      {() => (
        <div className="telegram-chat-bg flex h-full w-full flex-col items-center justify-center p-6 text-center">
          <div className="max-w-sm rounded-3xl border border-border/60 bg-card/90 p-8 shadow-xl backdrop-blur-md">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#3390EC]/15 text-[#3390EC]">
              <MessageSquare className="h-8 w-8" />
            </div>
            <h1 className="text-xl font-bold">Select a chat to start messaging</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Choose an existing conversation from the sidebar, search for people, or create a new group.
            </p>
            <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
              <Button size="sm" onClick={() => navigate('/contacts')}>
                Browse Contacts
              </Button>
              <Button size="sm" variant="outline" onClick={() => navigate('/groups/new')}>
                <Users className="h-4 w-4" /> New Group
              </Button>
            </div>
          </div>
        </div>
      )}
    </ChatShellLayout>
  );
};

import React from 'react';
import { Archive } from 'lucide-react';
import { ChatShellLayout } from '@/layouts/ChatShellLayout';

export const ArchivedChatsPage: React.FC = () => {
  return (
    <ChatShellLayout archivedView>
      {() => (
        <div className="telegram-chat-bg flex h-full w-full flex-col items-center justify-center p-6 text-center">
          <div className="max-w-sm rounded-3xl border border-border/60 bg-card/90 p-8 shadow-lg">
            <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-[#3390EC]/15 text-[#3390EC]">
              <Archive className="h-7 w-7" />
            </div>
            <h1 className="text-lg font-bold">Archived Chats</h1>
            <p className="mt-1.5 text-sm text-muted-foreground">
              Select an archived conversation from the left panel to read or unarchive it.
            </p>
          </div>
        </div>
      )}
    </ChatShellLayout>
  );
};

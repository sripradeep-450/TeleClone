import React, { useState } from 'react';
import { ChatSidebar } from '@/components/chat/ChatSidebar';
import { ChatDetailsPanel } from '@/components/chat/ChatDetailsPanel';
import { Conversation } from '@/types';
import { cn } from '@/utils/format';

interface ChatShellLayoutProps {
  activeConversation?: Conversation;
  archivedView?: boolean;
  children: (props: {
    detailsOpen: boolean;
    onToggleDetails: () => void;
  }) => React.ReactNode;
}

export const ChatShellLayout: React.FC<ChatShellLayoutProps> = ({
  activeConversation,
  archivedView = false,
  children,
}) => {
  const [detailsOpen, setDetailsOpen] = useState(false);

  const hasActiveChat = Boolean(activeConversation);

  return (
    <div className="flex h-[100dvh] w-full overflow-hidden bg-background">
      {/* Left Sidebar: full width on mobile when no chat selected, fixed column on md+ */}
      <div
        className={cn(
          'h-full shrink-0',
          hasActiveChat ? 'hidden md:block md:w-[320px] lg:w-[360px]' : 'w-full md:w-[320px] lg:w-[360px]'
        )}
      >
        <ChatSidebar activeConversationId={activeConversation?._id} archivedView={archivedView} />
      </div>

      {/* Center Content */}
      <main
        className={cn(
          'relative h-full min-w-0 flex-1',
          !hasActiveChat ? 'hidden md:flex' : 'flex'
        )}
      >
        {children({
          detailsOpen,
          onToggleDetails: () => setDetailsOpen((prev) => !prev),
        })}
      </main>

      {/* Right Details Panel: drawer overlay on < xl, third column on xl+ */}
      {activeConversation && detailsOpen && (
        <div className="fixed inset-0 z-30 flex justify-end bg-black/40 xl:static xl:inset-auto xl:z-auto xl:w-[320px] xl:shrink-0 xl:bg-transparent">
          <div className="h-full w-full max-w-[340px] bg-background xl:max-w-none">
            <ChatDetailsPanel
              conversation={activeConversation}
              onClose={() => setDetailsOpen(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
};

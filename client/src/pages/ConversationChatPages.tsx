import React from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { conversationApi } from '@/services/api';
import { ChatShellLayout } from '@/layouts/ChatShellLayout';
import { ChatWindow } from '@/components/chat/ChatWindow';
import { Button } from '@/components/ui/button';

const ConversationChatPage: React.FC = () => {
  const { conversationId } = useParams<{ conversationId: string }>();
  const navigate = useNavigate();

  const { data: conversation, isLoading, error } = useQuery({
    queryKey: ['conversation', conversationId],
    queryFn: () => conversationApi.getById(conversationId!),
    enabled: Boolean(conversationId),
  });

  if (isLoading) {
    return (
      <ChatShellLayout>
        {() => (
          <div className="flex h-full w-full items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-[#3390EC]" />
          </div>
        )}
      </ChatShellLayout>
    );
  }

  if (error || !conversation) {
    return (
      <ChatShellLayout>
        {() => (
          <div className="flex h-full w-full flex-col items-center justify-center gap-3 p-6 text-center">
            <p className="text-base font-semibold">Conversation not found</p>
            <p className="text-sm text-muted-foreground">
              It may have been deleted or you no longer have access.
            </p>
            <Button onClick={() => navigate('/')}>Back to Chats</Button>
          </div>
        )}
      </ChatShellLayout>
    );
  }

  return (
    <ChatShellLayout activeConversation={conversation}>
      {({ detailsOpen, onToggleDetails }) => (
        <ChatWindow
          conversation={conversation}
          detailsOpen={detailsOpen}
          onToggleDetails={onToggleDetails}
        />
      )}
    </ChatShellLayout>
  );
};

export const PrivateChatPage: React.FC = () => <ConversationChatPage />;
export const GroupChatPage: React.FC = () => <ConversationChatPage />;

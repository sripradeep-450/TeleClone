import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { ChatSidebar } from '@/components/chat/ChatSidebar';
import { Button } from '@/components/ui/button';

interface SubPageLayoutProps {
  title: string;
  rightAction?: React.ReactNode;
  children: React.ReactNode;
}

export const SubPageLayout: React.FC<SubPageLayoutProps> = ({
  title,
  rightAction,
  children,
}) => {
  const navigate = useNavigate();

  return (
    <div className="flex h-[100dvh] w-full overflow-hidden bg-background">
      <div className="hidden h-full shrink-0 lg:block lg:w-[340px]">
        <ChatSidebar />
      </div>

      <div className="flex h-full min-w-0 flex-1 flex-col bg-[#F4F4F5] dark:bg-[#0E1621]">
        <header className="flex shrink-0 items-center justify-between border-b border-border bg-background px-4 py-3">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => navigate(-1)}
              aria-label="Go back"
            >
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <h1 className="text-base font-bold sm:text-lg">{title}</h1>
          </div>
          {rightAction}
        </header>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="mx-auto max-w-2xl">{children}</div>
        </div>
      </div>
    </div>
  );
};

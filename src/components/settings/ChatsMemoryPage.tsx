import React, { useMemo, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { ChatMessage, MemoryItem } from '../../types/tiya';
import { groupMessagesIntoChatSessions } from '../../utils/storage';
import { SettingsShell } from './SettingsShell';
import { RoseBrainPanel } from './RoseBrainPanel';
import { WorkHabitsPanel } from './WorkHabitsPanel';
import { ChatsList } from './ChatsList';

interface ChatsMemoryPageProps {
  messages: ChatMessage[];
  memories: MemoryItem[];
  isAdmin?: boolean;
  onDeleteSessionMessages: (ids: string[]) => void;
  onDeleteMemory?: (id: string) => void;
  onClearAll: () => void;
  onBack: () => void;
}

export const ChatsMemoryPage: React.FC<ChatsMemoryPageProps> = ({
  messages,
  memories,
  isAdmin = false,
  onDeleteSessionMessages,
  onDeleteMemory,
  onClearAll,
  onBack,
}) => {
  const [confirmClear, setConfirmClear] = useState(false);
  // Dec 9 2026 (owner OK, habits_mock): MEMORY · CHATS · WORK HABITS
  const [tab, setTab] = useState<'memory' | 'chats' | 'habits'>('memory');

  const sessions = useMemo(
    () => groupMessagesIntoChatSessions(messages),
    [messages],
  );

  void sessions; void confirmClear; void setConfirmClear; void tab; void setTab;
  // 🔒 Dec 19 2026 (owner OK, chats_mockup.png): new look in ChatsList.tsx (search, groups, pin, rename, memory, habits)
  return (
    <ChatsList messages={messages} memories={memories} isAdmin={isAdmin} onDeleteSessionMessages={onDeleteSessionMessages}
      onDeleteMemory={onDeleteMemory} onClearAll={onClearAll} onBack={onBack} />
  );
};

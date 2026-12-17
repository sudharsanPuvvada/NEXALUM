import { useState } from 'react';
import { MessageSquare, Send } from 'lucide-react';
import { AppShell } from '@/components/AppShell';
import { Card, EmptyState, PageHeader } from '@/components/ui';
import { usePlatform } from '@/store/platformStore';
import { useToast } from '@/components/ToastContext';

export function MessagesPage() {
  const {
    currentUser,
    scopedConversations,
    allMessages,
    scopedUsers,
    sendMessage,
    markConversationRead,
  } = usePlatform();
  const { pushToast } = useToast();

  const [activeId, setActiveId] = useState<string | null>(
    scopedConversations[0]?.id || null
  );
  const [draft, setDraft] = useState('');

  if (!currentUser) return null;

  const activeConversation =
    scopedConversations.find((c) => c.id === activeId) || scopedConversations[0];
  const threadMessages = activeConversation
    ? allMessages.filter((m) => m.conversationId === activeConversation.id)
    : [];

  const partnerId = activeConversation?.participantIds.find((id) => id !== currentUser.id);
  const partner = scopedUsers.find((u) => u.id === partnerId);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!partnerId || !draft.trim()) return;
    const res = sendMessage(partnerId, activeConversation?.subject || 'Message', draft);
    if (!res.ok) {
      pushToast('Failed to send', res.error, 'error');
      return;
    }
    setDraft('');
  };

  return (
    <AppShell>
      <PageHeader
        badge="College-Scoped Messaging"
        title="Messages"
        subtitle="Direct, structured communication between verified students and alumni in your college."
      />

      {scopedConversations.length === 0 ? (
        <EmptyState
          icon={<MessageSquare className="h-6 w-6" />}
          title="No conversations yet"
          description="Visit an alumni profile or referral request to start a conversation."
        />
      ) : (
        <div className="grid gap-5 lg:grid-cols-12">
          <Card className="divide-y divide-slate-100 overflow-hidden lg:col-span-4">
            {scopedConversations.map((conv) => {
              const otherId = conv.participantIds.find((id) => id !== currentUser.id);
              const other = scopedUsers.find((u) => u.id === otherId);
              const isUnread = conv.unreadBy.includes(currentUser.id);
              const isSelected = activeConversation?.id === conv.id;

              return (
                <button
                  key={conv.id}
                  type="button"
                  onClick={() => {
                    setActiveId(conv.id);
                    markConversationRead(conv.id);
                  }}
                  className={`flex w-full items-start justify-between gap-2 p-4 text-left transition-colors ${
                    isSelected ? 'bg-violet-50/80' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-slate-900">
                      {other?.fullName || 'Campus Member'}
                    </p>
                    <p className="truncate text-xs text-slate-500">{conv.subject}</p>
                  </div>
                  {isUnread && (
                    <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-violet-600" />
                  )}
                </button>
              );
            })}
          </Card>

          <Card className="flex h-[520px] flex-col justify-between lg:col-span-8">
            <div className="border-b border-slate-100 px-5 py-4">
              <p className="text-sm font-bold text-slate-900">{partner?.fullName}</p>
              <p className="text-xs text-slate-500">{activeConversation?.subject}</p>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-5">
              {threadMessages.map((msg) => {
                const mine = msg.senderId === currentUser.id;
                return (
                  <div
                    key={msg.id}
                    className={`flex ${mine ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-sm ${
                        mine
                          ? 'bg-slate-900 text-white'
                          : 'border border-slate-200 bg-slate-50 text-slate-800'
                      }`}
                    >
                      <p>{msg.body}</p>
                      <p
                        className={`mt-1 text-[10px] ${
                          mine ? 'text-slate-300' : 'text-slate-400'
                        }`}
                      >
                        {new Date(msg.createdAt).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <form
              onSubmit={handleSend}
              className="flex items-center gap-2 border-t border-slate-100 p-4"
            >
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Write a concise, respectful message..."
                className="flex-1 rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-violet-500 focus:outline-hidden"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-800"
              >
                <Send className="h-4 w-4" /> Send
              </button>
            </form>
          </Card>
        </div>
      )}
    </AppShell>
  );
}

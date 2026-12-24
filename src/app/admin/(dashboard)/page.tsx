'use client';

import { Inbox, Mail, Trash2 } from 'lucide-react';
import { useAction, useAdmin, useAdminQuery } from '@/components/admin/AdminContext';
import { EmptyState } from '@/components/admin/EmptyState';
import { PageHead } from '@/components/admin/PageHead';
import { QueryStatus } from '@/components/admin/QueryStatus';
import { Alert } from '@/components/forms/Alert';
import { deleteMessage, listMessages, setMessageRead } from '@/lib/admin-api';
import { siteConfig } from '@/lib/config';
import { formatDate } from '@/lib/format';
import type { ContactMessage } from '@/lib/types';

/** The address comes from a stranger, so it's encoded: otherwise it could add hidden recipients to your reply. */
function replyLink(email: string) {
  const address = encodeURIComponent(email).replace('%40', '@');
  return `mailto:${address}?subject=${encodeURIComponent(`Re: your message to ${siteConfig.name}`)}`;
}

export default function AdminMessagesPage() {
  const { supabase } = useAdmin();
  const { data: messages, loading, error, reload } = useAdminQuery(listMessages);
  const { busyId, error: actionError, run } = useAction(reload);

  // Opening an unread message marks it as read.
  function handleToggle(message: ContactMessage, open: boolean) {
    if (open && !message.is_read) run(message.id, () => setMessageRead(supabase, message.id, true));
  }

  const unread = messages?.filter((m) => !m.is_read).length ?? 0;

  return (
    <>
      <PageHead title="Messages"
        text={messages ? `${unread} unread of ${messages.length}` : 'Messages sent from the contact page.'} />

      {!messages ? (
        <QueryStatus loading={loading} error={error} onRetry={reload} />
      ) : messages.length === 0 ? (
        <EmptyState icon={Inbox} title="No messages yet" text="When someone fills in the contact form, it shows up here." />
      ) : (
        <div className="record-list">
          {actionError && <Alert>That didn’t work: {actionError}</Alert>}
          {messages.map((message) => (
            <details
              key={message.id}
              className={`record${message.is_read ? ' read' : ''}${busyId === message.id ? ' is-busy' : ''}`}
              onToggle={(e) => handleToggle(message, e.currentTarget.open)}
            >
              <summary>
                <span className="unread-dot" aria-label={message.is_read ? 'Read' : 'Unread'} />
                <div className="record-title">
                  <strong>{message.name}</strong>
                  <span>{message.email}</span>
                </div>
                <span className="small muted">{formatDate(message.created_at)}</span>
                <span />
              </summary>
              <p className="record-message">{message.message}</p>
              <div className="record-actions">
                <a className="btn btn-primary btn-sm" href={replyLink(message.email)}>
                  <Mail size={14} /> Reply
                </a>
                {message.is_read && (
                  <button type="button" className="btn btn-outline btn-sm" disabled={busyId === message.id}
                    onClick={() => run(message.id, () => setMessageRead(supabase, message.id, false))}>
                    Mark as unread
                  </button>
                )}
                <button type="button" className="btn btn-danger btn-sm" disabled={busyId === message.id}
                  onClick={() => confirm('Delete this message permanently?') && run(message.id, () => deleteMessage(supabase, message.id))}>
                  <Trash2 size={14} /> Delete
                </button>
              </div>
            </details>
          ))}
        </div>
      )}
    </>
  );
}

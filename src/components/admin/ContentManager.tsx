'use client';

import { Eye, EyeOff, ImageIcon, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Alert } from '@/components/forms/Alert';
import { deleteRow, listRows, setRowVisible, type ContentRow } from '@/lib/admin-api';
import { pictureUrl, type ContentTable } from '@/lib/content';
import type { PictureKind } from '@/lib/shrink-image';
import { useAction, useAdmin, useAdminQuery } from './AdminContext';
import { ContentForm } from './ContentForm';
import { EmptyState } from './EmptyState';
import { PageHead } from './PageHead';
import { QueryStatus } from './QueryStatus';

export type ContentSettings = {
  table: ContentTable;
  heading: string;
  intro: string;
  /** What one entry is called, as in "Add client". */
  itemName: string;
  emptyText: string;
  /** Text columns. The first is the entry's name; the rest are listed under it. */
  fields: {
    name: string;
    label: string;
    required?: boolean;
    maxLength: number;
    placeholder?: string;
    hint?: string;
    multiline?: boolean;
  }[];
  picture: { kind: PictureKind; note: string };
  /** An extra label for some entries, such as "Placeholder". */
  tag?: (row: ContentRow) => string | false;
};

/** List, add, edit, hide and delete the entries of one content table. */
export function ContentManager({ settings }: { settings: ContentSettings }) {
  const { table, heading, intro, itemName, emptyText, fields, picture, tag } = settings;
  const { supabase } = useAdmin();
  const { data: rows, loading, error, reload } = useAdminQuery(listRows, table);
  const { busyId, error: actionError, run } = useAction(reload);
  /** Id of the entry being edited, 'new' while adding one. */
  const [editing, setEditing] = useState<string | null>(null);

  const close = () => setEditing(null);
  const saved = () => {
    close();
    reload();
  };

  return (
    <>
      <PageHead title={heading} text={intro}>
        {rows && editing !== 'new' && (
          <button type="button" className="btn btn-primary" onClick={() => setEditing('new')}>
            <Plus size={18} /> Add {itemName}
          </button>
        )}
      </PageHead>

      {!rows || error ? (
        <QueryStatus loading={loading} error={error} onRetry={reload} />
      ) : (
        <div className="record-list">
          {actionError && <Alert>That didn’t work: {actionError}</Alert>}
          {editing === 'new' && (
            <div className="record">
              <ContentForm settings={settings} onSaved={saved} onCancel={close} />
            </div>
          )}

          {rows.length === 0 && editing !== 'new' && (
            <EmptyState icon={ImageIcon} title="Nothing here yet" text={emptyText} />
          )}

          {rows.map((row) => {
            const busy = busyId === row.id;
            const title = String(row[fields[0].name]);
            const label = tag?.(row);
            if (editing === row.id) {
              return (
                <div key={row.id} className="record">
                  <ContentForm settings={settings} row={row} onSaved={saved} onCancel={close} />
                </div>
              );
            }
            return (
              <div key={row.id} className={`record item-row${busy ? ' is-busy' : ''}`}>
                <div className={`item-thumb ${picture.kind}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element -- already resized when it was uploaded */}
                  {row.image_path ? <img src={pictureUrl(table, row.image_path)} alt="" /> : <ImageIcon size={24} aria-hidden="true" />}
                </div>
                <div className="item-info">
                  <strong>{title}</strong>
                  {fields.slice(1).map(({ name }) => row[name] && <span key={name} className="small muted">{row[name]}</span>)}
                  <span className="item-badges">
                    {row.is_visible ? <span className="badge badge-success">On the website</span> : <span className="badge">Hidden</span>}
                    {label && <span className="badge badge-warning">{label}</span>}
                  </span>
                </div>
                <div className="button-row">
                  <button type="button" className="btn btn-outline btn-sm" disabled={busy} onClick={() => setEditing(row.id)}>
                    <Pencil size={14} /> Edit
                  </button>
                  <button type="button" className="btn btn-outline btn-sm" disabled={busy}
                    onClick={() => run(row.id, () => setRowVisible(supabase, table, row.id, !row.is_visible))}>
                    {row.is_visible ? <><EyeOff size={14} /> Hide</> : <><Eye size={14} /> Show</>}
                  </button>
                  <button type="button" className="btn btn-danger btn-sm" disabled={busy}
                    onClick={() => confirm(`Delete "${title}" permanently?`) && run(row.id, () => deleteRow(supabase, table, row))}>
                    <Trash2 size={14} /> Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}

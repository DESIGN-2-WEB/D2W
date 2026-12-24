'use client';

import { ImagePlus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Alert } from '@/components/forms/Alert';
import { Field } from '@/components/forms/Field';
import { SubmitButton } from '@/components/forms/SubmitButton';
import { saveRow, type ContentRow } from '@/lib/admin-api';
import { pictureUrl } from '@/lib/content';
import { shrinkImage } from '@/lib/shrink-image';
import { useAdmin } from './AdminContext';
import type { ContentSettings } from './ContentManager';

type Props = {
  settings: ContentSettings;
  /** The row to edit; leave out to add a new one. */
  row?: ContentRow;
  onSaved: () => void;
  onCancel: () => void;
};

export function ContentForm({ settings, row, onSaved, onCancel }: Props) {
  const { table, itemName, fields, picture: pictureSettings } = settings;
  const { supabase } = useAdmin();
  const [picture, setPicture] = useState<{ blob: Blob; url: string } | 'remove' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Release the temporary preview when it's replaced or the form closes.
  useEffect(() => () => {
    if (picture && picture !== 'remove') URL.revokeObjectURL(picture.url);
  }, [picture]);

  async function choosePicture(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const blob = await shrinkImage(file, pictureSettings.kind);
      setPicture({ blob, url: URL.createObjectURL(blob) });
      setError(null);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const values: Record<string, string | boolean> = { is_visible: form.get('is_visible') === 'on' };
    for (const field of fields) {
      const text = String(form.get(field.name) ?? '').trim();
      if (field.required && !text) return setError(`Fill in “${field.label}”.`);
      values[field.name] = text;
    }

    setSaving(true);
    setError(null);
    try {
      await saveRow(supabase, table, values, { existing: row, picture: picture && picture !== 'remove' ? picture.blob : picture });
      onSaved();
    } catch (err) {
      setError(`Not saved: ${(err as Error).message}`);
      setSaving(false);
    }
  }

  const current = row?.image_path ? pictureUrl(table, row.image_path) : null;
  const shown = picture === 'remove' ? null : picture?.url ?? current;

  return (
    <form className="item-form" onSubmit={handleSubmit} noValidate>
      <div className="form">
        {fields.map((field) => (
          <Field key={field.name} {...field} defaultValue={row ? String(row[field.name] ?? '') : undefined} autoComplete="off" />
        ))}
        <label className="check-row">
          <input type="checkbox" name="is_visible" defaultChecked={row?.is_visible ?? true} />
          Show on the website
        </label>
      </div>

      <div className="picture-field">
        <div className={`picture-preview ${pictureSettings.kind}`}>
          {/* eslint-disable-next-line @next/next/no-img-element -- a local preview or an already small file */}
          {shown ? <img src={shown} alt="Preview" /> : <ImagePlus size={36} strokeWidth={1.25} aria-hidden="true" />}
        </div>
        <div className="button-row">
          <label className="btn btn-outline btn-sm">
            {shown ? 'Change' : 'Choose'} {pictureSettings.kind === 'logo' ? 'logo' : 'picture'}
            <input type="file" accept="image/*" className="sr-only" onChange={choosePicture} disabled={saving} />
          </label>
          {shown && (
            <button type="button" className="btn btn-ghost btn-sm" disabled={saving} onClick={() => setPicture(current ? 'remove' : null)}>
              Remove
            </button>
          )}
        </div>
        <p className="small muted">{pictureSettings.note}</p>
      </div>

      <div className="item-form-footer">
        {error && <Alert>{error}</Alert>}
        <div className="button-row">
          <SubmitButton busy={saving} busyText="Saving…">{row ? 'Save changes' : `Add ${itemName}`}</SubmitButton>
          <button type="button" className="btn btn-outline" onClick={onCancel} disabled={saving}>Cancel</button>
        </div>
      </div>
    </form>
  );
}

export type ContactMessage = {
  id: string;
  name: string;
  email: string;
  message: string;
  is_read: boolean;
  created_at: string;
};

/** Columns shared by everything the admin can publish with a picture. */
type Published = {
  id: string;
  /** File name in storage, or '' without a picture. */
  image_path: string;
  is_visible: boolean;
  created_at: string;
};

export type Certificate = Published & { title: string; issuer: string; number: string };

/** A client with a logo, and a review when `quote` is filled in. */
export type Client = Published & { name: string; quote: string; person: string; role: string };

/** Shape returned by server actions used with `useActionState`. */
export type FormState = {
  status: 'idle' | 'success' | 'error';
  message?: string;
  fieldErrors?: Record<string, string>;
  /** Submitted values, echoed back so the form can be re-filled after an error. */
  values?: Record<string, string>;
};

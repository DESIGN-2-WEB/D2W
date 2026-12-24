type Props = { title: string; text: string; children?: React.ReactNode };

/** Title of an admin page, with its main button on the right. */
export function PageHead({ title, text, children }: Props) {
  return (
    <div className="admin-page-head">
      <div>
        <h1>{title}</h1>
        <p>{text}</p>
      </div>
      {children}
    </div>
  );
}

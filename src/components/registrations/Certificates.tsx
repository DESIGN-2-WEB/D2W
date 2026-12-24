import { BadgeCheck, ImagePlus } from 'lucide-react';
import Image from 'next/image';
import { TiltCard } from '@/components/home/TiltCard';
import { getCertificates, isPlaceholder, pictureUrl } from '@/lib/content';

/** Registration certificates, managed in the admin under Registrations. */
export async function Certificates() {
  const certificates = await getCertificates();
  if (certificates.length === 0) return <p className="page-next">There’s nothing to show here yet.</p>;

  return (
    <ul className="certificates">
      {certificates.map((certificate) => {
        const { id, title, issuer, number, image_path } = certificate;
        const empty = isPlaceholder(certificate);
        const url = image_path && pictureUrl('certificates', image_path);
        return (
          <li key={id}>
            <TiltCard className={`certificate${empty ? ' certificate-empty' : ''}`}>
              {url ? (
                <a href={url} target="_blank" rel="noopener" className="certificate-picture" aria-label={`Open the ${title} certificate`}>
                  <Image src={url} alt={`${title} certificate`} fill unoptimized />
                </a>
              ) : (
                <div className="certificate-picture" aria-hidden="true">
                  {empty ? <ImagePlus size={40} strokeWidth={1.25} /> : <BadgeCheck size={56} strokeWidth={1.25} />}
                </div>
              )}
              <div className="certificate-text">
                <h2>{title}</h2>
                {issuer && <p>{issuer}</p>}
                {number && <p className="certificate-number">{number}</p>}
                {empty && <p className="certificate-note">The certificate will be added here</p>}
              </div>
            </TiltCard>
          </li>
        );
      })}
    </ul>
  );
}

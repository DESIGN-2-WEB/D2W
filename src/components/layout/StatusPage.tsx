import type { ReactNode } from 'react';
import { Scene3D } from '@/components/three/Scene3D';

type Props = {
  title: string;
  text: string;
  scene: 'notFound' | 'error';
  sceneLabel: string;
  /** Buttons that lead somewhere useful. */
  children: ReactNode;
};

/** Page for when something is missing or broken. */
export function StatusPage({ title, text, scene, sceneLabel, children }: Props) {
  return (
    <div className="container page split-layout">
      <div className="status-copy">
        <h1 className="heading-1">{title}</h1>
        <p className="lead">{text}</p>
        <div className="button-row">{children}</div>
      </div>
      <Scene3D scene={scene} className="split-scene" label={sceneLabel} />
    </div>
  );
}

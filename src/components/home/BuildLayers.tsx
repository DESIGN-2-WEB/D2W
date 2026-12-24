/** One app screen pulled apart into the four stages of a project. The layers separate as you scroll. */
export function BuildLayers() {
  return (
    <div className="layers" aria-hidden="true">
      <div className="layers-stack">
        <div className="layer layer-1"><i /><i /><i /><i /></div>
        <div className="layer layer-2"><b /><i /><i /><i /><i /></div>
        <div className="layer layer-3"><b /><i /><i /><i /><i /></div>
        <div className="layer layer-4"><b /><i /><i /><i /><i /></div>
      </div>
    </div>
  );
}

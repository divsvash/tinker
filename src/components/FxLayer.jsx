import { useCallback } from 'react'
import { attachFxLayer } from '../lib/fx'

/** The fixed layer confetti and rings are drawn on. */
export function FxLayer() {
  const attach = useCallback((element) => attachFxLayer(element), [])
  return <div id="fx" aria-hidden="true" ref={attach} />
}

import type { RankId } from './storage.ts'

const ART: Record<RankId, string> = {
  hiyoko: 'titles/hiyoko.webp',
  risu: 'titles/risu.webp',
  usagi: 'titles/usagi.webp',
  lion: 'titles/lion.webp',
  ou: 'titles/ou.webp',
}

export function TitleIcon({ id }: { id: RankId }) {
  return <img className="title-icon" src={`${import.meta.env.BASE_URL}${ART[id]}`} alt="" draggable={false} decoding="async" />
}

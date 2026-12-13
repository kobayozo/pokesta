import type { RankId } from './storage.ts'

const ART: Record<RankId, string> = {
  hiyoko: 'titles/hiyoko.png',
  risu: 'titles/risu.png',
  usagi: 'titles/usagi.png',
  lion: 'titles/lion.png',
  ou: 'titles/ou.png',
}

export function TitleIcon({ id }: { id: RankId }) {
  return <img className="title-icon" src={`${import.meta.env.BASE_URL}${ART[id]}`} alt="" draggable={false} />
}

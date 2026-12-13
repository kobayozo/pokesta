export function BackHome({ onHome }: { onHome: () => void }) {
  return (
    <button type="button" className="back-home" onClick={onHome}>
      もどる
    </button>
  )
}

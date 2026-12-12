/** Botão com nome para o que só o adulto faz; o código é pedido em seguida. */
export function AdultButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" className="adult-button" aria-label={label} onClick={onClick}>
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="5" y="11" width="14" height="9" rx="2" />
        <path d="M8 11V8a4 4 0 0 1 8 0v3" />
      </svg>
      <span>{label}</span>
    </button>
  );
}

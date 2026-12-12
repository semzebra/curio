import { useUpdate } from '../pwa/status';

/** Aviso no alto da área do adulto: só o adulto decide quando trocar de versão. */
export function UpdateNotice() {
  const { update, applyUpdate } = useUpdate();
  if (!update.ready) return null;
  return (
    <div className="update-notice" role="status">
      <p>
        <strong>Há uma versão nova do Curió.</strong> Seus dados continuam no aparelho. O app vai
        recarregar.
      </p>
      <button type="button" className="primary" onClick={applyUpdate}>
        Atualizar agora
      </button>
    </div>
  );
}

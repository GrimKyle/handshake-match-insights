import { useEffect, useRef, type ReactNode } from 'react';
import { Icon } from './icons';

export function Dialog({
  title,
  close,
  children
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      d.close();
      document.body.style.overflow = '';
    };
  }, []);
  return <dialog ref={ref} aria-labelledby="modal-heading" onCancel={e => {
    e.preventDefault();
    close();
  }} onClick={e => {
    if (e.target === e.currentTarget) close();
  }}>
    <div className="modal-content">
      <div className="between modal-heading"><h2 id="modal-heading">{title}</h2>
        <button aria-label="Close" className="icon-btn" onClick={close}><Icon name="X" size={21} /></button>
      </div>
      {children}
    </div>
  </dialog>;
}

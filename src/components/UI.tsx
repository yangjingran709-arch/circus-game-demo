import { useEffect, useRef, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { Link } from 'react-router-dom';

export function Button({ primary, children, className = '', ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { primary?: boolean }) {
  return <button type="button" className={`button ${primary ? 'primary' : ''} ${className}`} {...props}>{children}</button>;
}

export function ActionLink({ to, primary, children }: { to: string; primary?: boolean; children: ReactNode }) {
  return <Link className={`button ${primary ? 'primary' : ''}`} to={to}>{children}</Link>;
}

export function Placeholder({ label, className = '' }: { label: string; className?: string }) {
  return <div className={`placeholder ${className}`}><span>{label}</span></div>;
}

export function Panel({ title, children, className = '' }: { title?: string; children: ReactNode; className?: string }) {
  return <section className={`panel ${className}`}>{title && <h2>{title}</h2>}{children}</section>;
}

export function Modal({ title, children, close }: { title: string; children: ReactNode; close: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const element = dialog.current;
    element?.showModal();
    return () => element?.close();
  }, []);
  return <dialog ref={dialog} className="dialog" onCancel={event => { event.preventDefault(); close(); }}>
    <h2>{title}</h2>
    <div className="dialog-content">{children}</div>
  </dialog>;
}

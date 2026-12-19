"use client";
import { useRef, useLayoutEffect, type ReactNode } from "react";
import { X } from "lucide-react";
export function Modal({
  children,
  close,
  label,
  style = "",
}: {
  children: ReactNode;
  close: () => void;
  label: string;
  style?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const modal = ref.current!;
    modal.showModal();
    return () => modal.close();
  }, []);
  return (
    <dialog
      aria-label={label}
      className={style}
      ref={ref}
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="modalContent">
        <button aria-label="Close" className="icon close" onClick={close}>
          <X size={20} />
        </button>
        {children}
      </div>
    </dialog>
  );
}

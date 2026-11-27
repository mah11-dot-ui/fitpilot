import { AlertTriangle } from 'lucide-react';
import { Modal } from './Modal';

interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
}

export function ConfirmDialog({ open, onClose, onConfirm, title, message, confirmLabel = 'Confirm', cancelLabel = 'Cancel', danger = true }: ConfirmDialogProps) {
  return (
    <Modal open={open} onClose={onClose} size="sm">
      <div className="flex gap-4">
        <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${danger ? 'bg-error/10 text-error' : 'bg-lime-400/10 text-lime-400'}`}>
          <AlertTriangle className="h-5 w-5" />
        </div>
        <div>
          <h3 className="font-display text-lg font-bold">{title}</h3>
          <p className="mt-1.5 text-sm leading-relaxed text-gray-400">{message}</p>
        </div>
      </div>
      <div className="mt-6 flex justify-end gap-2">
        <button onClick={onClose} className="rounded-xl border border-white/10 px-4 py-2.5 text-sm font-medium text-gray-300 transition hover:bg-white/5">{cancelLabel}</button>
        <button
          onClick={() => { onConfirm(); onClose(); }}
          className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition ${danger ? 'bg-error text-white hover:bg-red-500' : 'btn-lime'}`}
        >
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}

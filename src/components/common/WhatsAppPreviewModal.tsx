import { useState } from 'react';
import { Check, Copy, ExternalLink, MessageCircle, X } from 'lucide-react';
import { WhatsAppPayload } from '../../types';

interface WhatsAppPreviewModalProps {
  payload: WhatsAppPayload | null;
  onClose: () => void;
}

export function WhatsAppPreviewModal({ payload, onClose }: WhatsAppPreviewModalProps) {
  const [copied, setCopied] = useState(false);

  if (!payload) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(payload.message);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="whatsapp-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
    >
      <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 bg-[#0F172A] text-white">
          <div className="flex items-center gap-2.5 min-w-0">
            <MessageCircle className="w-5 h-5 text-[#F97316] shrink-0" />
            <div className="min-w-0">
              <h3 id="whatsapp-modal-title" className="text-base font-bold truncate">
                {payload.title}
              </h3>
              <p className="text-xs text-slate-300 font-mono tabular-nums">{payload.phoneDisplay}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar janela de WhatsApp"
            className="p-2 text-slate-300 hover:text-white rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <p className="text-sm text-slate-600">
            Confira a mensagem montada automaticamente. Clique em abrir no WhatsApp ou copie o texto
            para enviar pelo aplicativo.
          </p>

          <pre className="whitespace-pre-wrap font-sans text-sm text-slate-800 bg-[#F8FAFC] border border-slate-200 rounded-xl p-4 max-h-64 overflow-y-auto leading-relaxed">
            {payload.message}
          </pre>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Mensagem Copiada' : 'Copiar Mensagem'}
            </button>

            <a
              href={payload.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={onClose}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#F97316] hover:bg-[#EA580C] rounded-lg transition-colors whitespace-nowrap"
            >
              <span>Abrir no WhatsApp</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

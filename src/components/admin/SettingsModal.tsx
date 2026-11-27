import { FormEvent, useState } from 'react';
import { RotateCcw, Save, X } from 'lucide-react';
import { StoreSettings } from '../../types';
import { formatPhoneBR, sanitizePhoneForWhatsApp } from '../../utils/formatters';

interface SettingsModalProps {
  settings: StoreSettings;
  onSave: (nextSettings: StoreSettings) => void;
  onResetDemoData: () => void;
  onClose: () => void;
}

export function SettingsModal({
  settings,
  onSave,
  onResetDemoData,
  onClose,
}: SettingsModalProps) {
  const [companyName, setCompanyName] = useState(settings.companyName);
  const [whatsappPhone, setWhatsappPhone] = useState(settings.whatsappPhone);
  const [address, setAddress] = useState(settings.address);
  const [instagramHandle, setInstagramHandle] = useState(settings.instagramHandle);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cleanHandle = instagramHandle.startsWith('@')
      ? instagramHandle.trim()
      : `@${instagramHandle.trim()}`;
    const igSlug = cleanHandle.replace(/^@/, '');

    onSave({
      ...settings,
      companyName: companyName.trim() || 'Assistec Quirinópolis',
      whatsappPhone: whatsappPhone.trim() || '(64) 3651-5191',
      whatsappDigits: sanitizePhoneForWhatsApp(whatsappPhone),
      address: address.trim() || settings.address,
      instagramHandle: cleanHandle,
      instagramUrl: `https://instagram.com/${igSlug}`,
    });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="settings-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4"
    >
      <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden">
        <div className="px-6 py-4 bg-[#0F172A] text-white flex items-center justify-between">
          <div>
            <h3 id="settings-modal-title" className="text-base font-bold">
              Configurações da Loja
            </h3>
            <p className="text-xs text-slate-300">
              Edite o WhatsApp, endereço e redes sociais exibidos no site público
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar configurações"
            className="p-1.5 text-slate-300 hover:text-white rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label htmlFor="set-company" className="block text-xs font-bold text-slate-700 mb-1">
              Nome da Empresa
            </label>
            <input
              id="set-company"
              type="text"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>

          <div>
            <label htmlFor="set-phone" className="block text-xs font-bold text-slate-700 mb-1">
              Telefone / WhatsApp Comercial
            </label>
            <input
              id="set-phone"
              type="text"
              value={whatsappPhone}
              onChange={(e) => setWhatsappPhone(formatPhoneBR(e.target.value))}
              className="w-full px-3.5 py-2 text-sm font-mono tabular-nums border border-slate-300 rounded-lg"
            />
          </div>

          <div>
            <label htmlFor="set-address" className="block text-xs font-bold text-slate-700 mb-1">
              Endereço Completo
            </label>
            <input
              id="set-address"
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>

          <div>
            <label htmlFor="set-instagram" className="block text-xs font-bold text-slate-700 mb-1">
              Instagram
            </label>
            <input
              id="set-instagram"
              type="text"
              value={instagramHandle}
              onChange={(e) => setInstagramHandle(e.target.value)}
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>

          <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                onResetDemoData();
                onClose();
              }}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Restaurar Dados Demo</span>
            </button>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-bold text-white bg-[#0284C7] hover:bg-[#0369A1] rounded-lg"
              >
                <Save className="w-4 h-4" />
                <span>Salvar</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

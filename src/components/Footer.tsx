import React from 'react';
import { MessageCircle, Phone, ExternalLink } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="text-center mt-8 space-y-4 pt-6 border-t border-amber-100/80">
      <div className="flex flex-col sm:flex-row justify-center gap-3">
        <a
          href="https://www.instagram.com/gomifire__?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw=="
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-pink-500 via-red-500 to-yellow-500 text-white font-bold text-sm min-h-[44px] py-2.5 px-5 rounded-xl hover:shadow-md transition-all active:scale-95"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
            <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
            <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
          </svg>
          <span>Instagram</span>
        </a>
        
        <a
          href="https://whatsapp.com/channel/0029VbAODgD89inpyHJIrr0c"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 bg-green-600 text-white font-bold text-sm min-h-[44px] py-2.5 px-5 rounded-xl hover:bg-green-700 transition-all active:scale-95 shadow-sm"
        >
          <MessageCircle className="h-4.5 w-4.5" />
          <span>Canal WhatsApp</span>
        </a>
      </div>

      <div className="flex items-center justify-center gap-2 text-gray-600 text-xs sm:text-sm font-medium">
        <Phone className="h-4 w-4 text-amber-600" />
        <span>Servicio a Domicilio:</span>
        <a href="tel:+573148969941" className="hover:underline font-bold text-gray-800">
          314 8969941
        </a>
      </div>

      <div className="bg-amber-50/60 p-3 rounded-xl border border-amber-100/60 max-w-xs mx-auto">
        <p className="text-xs text-gray-500 leading-relaxed font-medium">
          ¿Quieres un menú digital para tu negocio?
          <a
            href="https://wa.me/573023492030"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 font-bold text-green-700 hover:underline mt-0.5 block"
          >
            <span>Contáctame aquí</span>
            <ExternalLink className="w-3 h-3" />
          </a>
        </p>
      </div>
    </footer>
  );
};

import React from 'react';
import { MessageCircleIcon } from 'lucide-react';

/** Floating "Chat on WhatsApp" button. Shown when a WhatsApp number is set in Admin → Settings. */
export function WhatsAppButton({ number }: { number: string }) {
  const digits = number.replace(/\D/g, '');
  if (!digits) return null;
  return (
    <a
      href={`https://wa.me/${digits}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="fixed bottom-5 right-5 z-50 grid h-14 w-14 place-items-center rounded-full bg-[#25d366] text-white shadow-lg shadow-emerald-900/20 transition-transform hover:scale-105 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600">
      <MessageCircleIcon className="h-6 w-6" />
    </a>
  );
}

import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { X, ArrowRight } from 'lucide-react';
import { useCms } from '../context/CmsContext';
import { useRouter } from '../hooks/useRouter';

export function WhatsAppButton() {
  const { data } = useCms();
  const { navigate } = useRouter();
  const [noticeOpen, setNoticeOpen] = useState(false);

  const cleanNumber = (data.settings.whatsappNumber || '').replace(/[^0-9]/g, '');
  const prefill = encodeURIComponent(
    data.settings.whatsappPrefill ||
      'Hello SALAR TECH MEDIA team, I would like to discuss a project.'
  );

  const handleClick = () => {
    if (cleanNumber.length >= 8) {
      window.location.href = `https://wa.me/${cleanNumber}?text=${prefill}`;
    } else {
      setNoticeOpen((prev) => !prev);
    }
  };

  return (
    <div className="fixed right-5 sm:right-[40px] bottom-6 sm:bottom-[90px] z-40">
      <AnimatePresence>
        {noticeOpen && (
          <motion.div
            initial={{ opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.18 }}
            className="absolute bottom-[82px] right-0 w-[290px] rounded-2xl bg-[#111111] border border-white/15 p-5 shadow-[0_24px_60px_rgba(0,0,0,0.8)] text-left"
          >
            <div className="flex items-start justify-between gap-3">
              <p className="font-display text-sm font-bold text-white">
                WhatsApp Direct Chat
              </p>
              <button
                type="button"
                onClick={() => setNoticeOpen(false)}
                aria-label="Close WhatsApp notice"
                className="text-[#A0A0A0] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="mt-2 text-xs text-[#A0A0A0] leading-relaxed">
              Send us your project details through our enquiry form and our team will respond within 24 hours.
            </p>
            <div className="mt-4 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => {
                  setNoticeOpen(false);
                  navigate('/contact');
                }}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-full bg-[#A5FF00] text-[#111111] text-xs font-bold cursor-pointer"
              >
                <span>Open Project Enquiry</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        type="button"
        onClick={handleClick}
        whileHover={{ scale: 1.07 }}
        whileTap={{ scale: 0.96 }}
        aria-label="Chat with SALAR TECH MEDIA on WhatsApp"
        className="w-[62px] h-[62px] sm:w-[70px] sm:h-[70px] rounded-full bg-[#A5FF00] text-[#111111] shadow-[0_0_32px_rgba(165,255,0,0.45)] hover:shadow-[0_0_46px_rgba(165,255,0,0.68)] flex items-center justify-center transition-shadow cursor-pointer"
      >
        <svg
          width="30"
          height="30"
          viewBox="0 0 24 24"
          fill="currentColor"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path d="M12.031 2C6.508 2 2.016 6.492 2.016 12.016C2.016 13.781 2.477 15.504 3.352 17.023L2 22L7.102 20.66C8.566 21.461 10.273 21.883 12.027 21.883H12.031C17.551 21.883 22.043 17.391 22.043 11.867C22.043 9.191 21.004 6.676 19.113 4.785C17.223 2.895 14.707 2 12.031 2ZM17.871 16.098C17.625 16.789 16.434 17.422 15.867 17.508C15.352 17.586 14.703 17.617 13.988 17.391C13.555 17.254 12.996 17.066 12.285 16.758C9.289 15.465 7.332 12.449 7.184 12.25C7.035 12.051 5.965 10.629 5.965 9.156C5.965 7.684 6.734 6.961 7.008 6.664C7.281 6.367 7.605 6.293 7.805 6.293C8.004 6.293 8.203 6.297 8.375 6.305C8.559 6.313 8.805 6.234 9.047 6.816C9.297 7.414 9.895 8.887 9.969 9.035C10.043 9.184 10.094 9.359 9.992 9.559C9.895 9.758 9.844 9.883 9.695 10.055C9.547 10.23 9.383 10.445 9.246 10.578C9.098 10.727 8.941 10.891 9.117 11.188C9.293 11.484 9.891 12.465 10.777 13.254C11.918 14.273 12.879 14.59 13.176 14.738C13.473 14.887 13.648 14.863 13.824 14.664C14 14.465 14.57 13.793 14.77 13.492C14.969 13.195 15.168 13.242 15.441 13.344C15.715 13.441 17.184 14.164 17.48 14.313C17.777 14.461 17.977 14.535 18.051 14.66C18.125 14.785 18.125 15.406 17.871 16.098Z" />
        </svg>
      </motion.button>
    </div>
  );
}

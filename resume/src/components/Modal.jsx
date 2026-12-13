import React, { useEffect } from "react";
import { X, LayoutDashboard } from "lucide-react";

const Modal = ({ children, isOpen, onClose, title, hideHeader, hidHeader }) => {
  const hide = typeof hideHeader !== "undefined" ? hideHeader : hidHeader;
  // Close on Escape + lock body scroll while open
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center bg-black/50 p-3"
      onClick={onClose}
    >
      <div
        className="relative   max-h-[90vh] overflow-y-auto rounded-lg bg-gradient-success shadow-xl scrollbar-none"
        onClick={(e) => e.stopPropagation()}
      >
        {!hide ? (
          <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
            <div className="flex gap-1">
              <LayoutDashboard className="text-color-1" />
              <h2 className="text-lg font-bold font-semibo text-color-1 uppercase">
                {title}
              </h2>
            </div>

            <button
              type="button"
              className="rounded-full p-1 text-gray-400 transition-colors hover:bg-gradient-primary hover:text-gray-600"
              onClick={onClose}
              aria-label="Close"
            >
              <X size={20} className="text-white" />
            </button>
          </div>
        ) : (
          <button
            type="button"
            className="absolute right-3 top-3 rounded-full p-1 text-gray-400 transition-colors hover:bg-gradient-primary hover:text-gray-600"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={20} />
          </button>
        )}
        <div className="p-2 scrollbar-none ">{children}</div>
      </div>
    </div>
  );
};

export default Modal;

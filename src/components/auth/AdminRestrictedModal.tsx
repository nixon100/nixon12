import React from 'react';
import { X, ArrowRight, ArrowLeft } from 'lucide-react';
import { AuthUser } from '../../types';

interface AdminRestrictedModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: AuthUser | null;
  onOpenAdminLogin: () => void;
}

export const AdminRestrictedModal: React.FC<AdminRestrictedModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onOpenAdminLogin,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
      <div className="fixed inset-0 drawer-backdrop" onClick={onClose} />

      <div className="relative bg-[#f5f5f5] text-[#111111] border border-[#111111] max-w-md w-full overflow-hidden shadow-2xl z-10 text-left">
        <div className="p-6 sm:p-7 border-b border-[#dcdcdc] bg-[#f8f8f8] relative">
          <button
            onClick={onClose}
            className="absolute top-5 right-5 w-8 h-8 flex items-center justify-center border border-[#dcdcdc] bg-white text-[#5e5e5e] hover:text-[#111111] hover:border-[#111111] cursor-pointer transition-colors"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>

          <p className="xiv-grotesk text-[11px] uppercase tracking-[0.18em] text-[#000e8a] font-semibold">
            Studio Operations
          </p>
          <h2 className="font-black uppercase tracking-[-0.03em] leading-[0.98] text-2xl sm:text-3xl text-[#111111] mt-1">
            Administrator Access
          </h2>
          <p className="text-sm text-[#5e5e5e] mt-2 leading-relaxed">
            {currentUser?.isLoggedIn ? (
              <>
                You are currently signed in as{' '}
                <strong className="font-semibold text-[#111111]">@{currentUser.username}</strong>.
                Sign in with administrator credentials to manage catalog items, stock, and orders.
              </>
            ) : (
              <>Please sign in with administrator credentials to open the studio operations hub.</>
            )}
          </p>
        </div>

        <div className="p-6 sm:p-7 space-y-3">
          <button
            onClick={() => {
              onClose();
              onOpenAdminLogin();
            }}
            className="w-full h-[46px] px-6 bg-[#111111] hover:bg-[#000e8a] text-white xiv-grotesk text-xs font-semibold uppercase tracking-[0.12em] transition-colors flex items-center justify-between cursor-pointer"
          >
            <span>Sign In as Admin</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            onClick={onClose}
            className="w-full h-[46px] px-6 bg-[#d9d9d9] hover:bg-[#c9c9c9] text-[#111111] xiv-grotesk text-xs font-semibold uppercase tracking-[0.12em] transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Storefront</span>
          </button>
        </div>
      </div>
    </div>
  );
};

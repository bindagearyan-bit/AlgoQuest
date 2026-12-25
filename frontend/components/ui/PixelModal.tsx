'use client';

import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/8bit/dialog';

interface PixelModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}

export const PixelModal: React.FC<PixelModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
}) => {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="w-[calc(100%-2rem)] max-w-lg bg-white p-0 overflow-x-hidden">
        <DialogHeader className="px-5 py-4 bg-[#EAF4FC] border-b-4 border-[#1B2A4A] text-left">
          <DialogTitle className="font-pixel text-xs text-[#1A2744] tracking-wider uppercase pr-8 leading-relaxed">
            {title}
          </DialogTitle>
        </DialogHeader>
        <div className="p-5 sm:p-6">{children}</div>
      </DialogContent>
    </Dialog>
  );
};

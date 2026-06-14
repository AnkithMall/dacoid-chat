import React from "react";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";

const Drawer = ({ isOpen, onClose, children }) => {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="fixed top-0 right-0 h-full w-[300px] bg-white shadow-lg transition-transform">
        <div className="flex justify-between items-center p-4 border-b">
          <h2 className="text-lg font-bold">Menu</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            Close
          </button>
        </div>
        <div className="p-4">{children}</div>
      </DialogContent>
    </Dialog>
  );
};

export default Drawer;

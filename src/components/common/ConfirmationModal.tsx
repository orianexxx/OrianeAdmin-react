import * as React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
  DialogClose,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

export interface ConfirmationModalProps {
  /**
   * Whether the modal is open or not
   */
  open: boolean;
  /**
   * Function to call when the modal state changes
   */
  onOpenChange: (open: boolean) => void;
  /**
   * The title of the confirmation modal
   */
  title: string;
  /**
   * The description or message of the confirmation modal
   */
  description?: string;
  /**
   * Function to call when the confirm button is clicked
   */
  onConfirm: () => void;
  /**
   * Function to call when the cancel button is clicked (optional)
   */
  onCancel?: () => void;
  /**
   * Text for the confirm button
   * @default "Confirm"
   */
  confirmText?: string;
  /**
   * Text for the cancel button
   * @default "Cancel"
   */
  cancelText?: string;
  /**
   * Variant for the confirm button
   * @default "default"
   */
  confirmVariant?: "default" | "destructive" | "outline" | "secondary" | "ghost" | "link";
  /**
   * Whether the confirm action is destructive
   * If true, confirmVariant will be set to "destructive" unless explicitly overridden
   * @default false
   */
  isDestructive?: boolean;
  /**
   * Whether the confirm button should be disabled
   * @default false
   */
  isConfirmDisabled?: boolean;
  /**
   * Whether the cancel button should be disabled
   * @default false
   */
  isCancelDisabled?: boolean;
  /**
   * Loading state for the confirm button
   * @default false
   */
  isConfirmLoading?: boolean;
  /**
   * Children to render in the modal (optional)
   */
  children?: React.ReactNode;
}

/**
 * A reusable confirmation modal component
 */
export const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  open,
  onOpenChange,
  title,
  description,
  onConfirm,
  onCancel,
  confirmText = "Confirm",
  cancelText = "Cancel",
  confirmVariant: explicitConfirmVariant,
  isDestructive = false,
  isConfirmDisabled = false,
  isCancelDisabled = false,
  isConfirmLoading = false,
  children,
}) => {
  const confirmVariant = explicitConfirmVariant || (isDestructive ? "destructive" : "default");

  const handleConfirm = () => {
    onConfirm();
  };

  const handleCancel = () => {
    if (onCancel) {
      onCancel();
    }
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <div className="pt-2">
            {description && <DialogDescription>{description}</DialogDescription>}
          </div>
        </DialogHeader>
        {children}
        <DialogFooter>
          <DialogClose asChild>
            <Button
              variant="outline"
              onClick={handleCancel}
              disabled={isCancelDisabled}
            >
              {cancelText}
            </Button>
          </DialogClose>
          <Button
            variant={confirmVariant}
            onClick={handleConfirm}
            disabled={isConfirmDisabled}
            data-destructive={isDestructive}
          >
            {isConfirmLoading ? "Loading..." : confirmText}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

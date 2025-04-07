import { toast } from "sonner";

export const useClipboard = () => {

  const copyToClipboard = async (text: string): Promise<boolean> => {
    const errorMessage = "Failed to copy to clipboard";
    const successMessage = "Copied to clipboard";
    if (
      navigator.clipboard &&
      typeof navigator.clipboard.writeText === 'function'
    ) {
      try {
        await navigator.clipboard.writeText(text);
        toast.success(successMessage);
        return true;
      } catch {
        toast.error(errorMessage);
        return false;
      }
    } else {
      const textArea = document.createElement('textarea');
      textArea.value = text;
      textArea.style.position = 'fixed';
      textArea.style.opacity = '0';
      document.body.appendChild(textArea);
      textArea.select();
      try {
        const success = document.execCommand('copy');
        toast.success(successMessage);
        document.body.removeChild(textArea);
        return success;
      } catch {
        document.body.removeChild(textArea);
        toast.error(errorMessage);
        return false;
      }
    }
  };

  const pasteFromClipboard = async (): Promise<string | null> => {
    const errorMessage = "Failed to paste from clipboard";
    if (
      navigator.clipboard &&
      typeof navigator.clipboard.readText === 'function'
    ) {
      try {
        return await navigator.clipboard.readText();
      } catch {
        toast.error(errorMessage);
      }
    }
    return null;
  };

  return {
    copyToClipboard,
    pasteFromClipboard
  };
};
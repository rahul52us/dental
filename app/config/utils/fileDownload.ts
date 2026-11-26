import { Capacitor, registerPlugin } from "@capacitor/core";

interface NativeFileHelperPlugin {
  saveAndOpenFile(options: {
    base64: string;
    fileName: string;
    mimeType?: string;
    openAfterSave?: boolean;
  }): Promise<{ saved: boolean; fileName: string; path: string }>;

  renderPdfPages(options: {
    base64: string;
    maxPages?: number;
  }): Promise<{ pages: string[]; totalPages: number }>;
}

const NativeFileHelper = registerPlugin<NativeFileHelperPlugin>("NativeFileHelper");

export const isNativePlatform = (): boolean => {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
};

export const blobToBase64 = (blob: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      const base64 = result?.includes(",") ? result.split(",")[1] : result;
      resolve(base64 || "");
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};

export const urlToBase64 = async (url: string): Promise<string> => {
  const response = await fetch(url);
  const blob = await response.blob();
  return blobToBase64(blob);
};

export const downloadBlobOrBase64 = async ({
  blob,
  base64,
  url,
  fileName,
  mimeType,
  openAfterSave = true,
}: {
  blob?: Blob;
  base64?: string;
  url?: string;
  fileName: string;
  mimeType?: string;
  openAfterSave?: boolean;
}): Promise<{ saved: boolean; path?: string }> => {
  if (isNativePlatform()) {
    let b64 = base64;
    if (!b64 && blob) {
      b64 = await blobToBase64(blob);
    } else if (!b64 && url) {
      b64 = await urlToBase64(url);
    }
    if (!b64) {
      throw new Error("No file content available to save");
    }
    return NativeFileHelper.saveAndOpenFile({
      base64: b64,
      fileName,
      mimeType,
      openAfterSave,
    });
  }

  // Web browser fallback
  let downloadUrl = url;
  let shouldRevoke = false;
  if (!downloadUrl) {
    let targetBlob = blob;
    if (!targetBlob && base64) {
      const clean = base64.includes(",") ? base64.split(",")[1] : base64;
      const byteCharacters = atob(clean);
      const byteNumbers = new Array(byteCharacters.length);
      for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
      }
      targetBlob = new Blob([new Uint8Array(byteNumbers)], {
        type: mimeType || "application/octet-stream",
      });
    }
    if (!targetBlob) {
      throw new Error("No file content available to download");
    }
    downloadUrl = window.URL.createObjectURL(targetBlob);
    shouldRevoke = true;
  }

  const link = document.createElement("a");
  link.href = downloadUrl;
  link.setAttribute("download", fileName);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  if (shouldRevoke) {
    window.URL.revokeObjectURL(downloadUrl);
  }
  return { saved: true };
};

export const openFileExternally = async ({
  blob,
  base64,
  url,
  fileName,
  mimeType = "application/pdf",
}: {
  blob?: Blob;
  base64?: string;
  url?: string;
  fileName: string;
  mimeType?: string;
}) => {
  if (isNativePlatform()) {
    return downloadBlobOrBase64({
      blob,
      base64,
      url,
      fileName,
      mimeType,
      openAfterSave: true,
    });
  }
  if (url) {
    window.open(url, "_blank");
  } else {
    return downloadBlobOrBase64({ blob, base64, fileName, mimeType, openAfterSave: true });
  }
};

export const renderPdfPagesNative = async (
  base64: string,
  maxPages = 20
): Promise<{ pages: string[]; totalPages: number }> => {
  return NativeFileHelper.renderPdfPages({ base64, maxPages });
};

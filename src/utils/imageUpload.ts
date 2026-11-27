export const MAX_RAW_IMAGE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_IMAGE_DIMENSION = 900; // px (keeps LocalStorage lightweight & crisp)
export const JPEG_EXPORT_QUALITY = 0.84;

export interface ImageFileMeta {
  name: string;
  type: string;
  size: number;
}

export interface ValidationResult {
  valid: boolean;
  error?: string;
}

export function isDataImageUrl(url: string): boolean {
  return /^data:image\/[a-zA-Z0-9.+-]+;base64,/i.test(url.trim());
}

export function validateImageFileMeta(file: ImageFileMeta): ValidationResult {
  const mime = (file.type || '').toLowerCase();
  const extMatch = /\.(jpe?g|png|webp|gif|bmp|avif)$/i.test(file.name || '');

  if (!mime.startsWith('image/') && !extMatch) {
    return {
      valid: false,
      error: 'Selecione um arquivo de imagem válido (JPG, PNG, WEBP ou GIF).',
    };
  }

  if (file.size <= 0) {
    return {
      valid: false,
      error: 'O arquivo selecionado está vazio.',
    };
  }

  if (file.size > MAX_RAW_IMAGE_SIZE_BYTES) {
    return {
      valid: false,
      error: 'A imagem excede o limite de 10 MB. Escolha um arquivo menor.',
    };
  }

  return { valid: true };
}

export function computeResizedDimensions(
  width: number,
  height: number,
  maxDimension: number = MAX_IMAGE_DIMENSION
): { width: number; height: number } {
  if (width <= 0 || height <= 0) {
    return { width: 0, height: 0 };
  }
  if (width <= maxDimension && height <= maxDimension) {
    return { width: Math.round(width), height: Math.round(height) };
  }
  const ratio = Math.min(maxDimension / width, maxDimension / height);
  return {
    width: Math.max(1, Math.round(width * ratio)),
    height: Math.max(1, Math.round(height * ratio)),
  };
}

/**
 * Reads an image File from computer or mobile device, resizes if larger than
 * MAX_IMAGE_DIMENSION, and returns a compact data URL suitable for immediate
 * display on the public catalog and persistence in LocalStorage.
 */
export function processUploadedImageFile(file: File): Promise<string> {
  const validation = validateImageFileMeta({
    name: file.name,
    type: file.type,
    size: file.size,
  });

  if (!validation.valid) {
    return Promise.reject(new Error(validation.error || 'Imagem inválida.'));
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onerror = () => {
      reject(new Error('Não foi possível ler o arquivo de imagem selecionado.'));
    };

    reader.onload = () => {
      const rawDataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!rawDataUrl) {
        reject(new Error('Falha ao carregar a pré-visualização da imagem.'));
        return;
      }

      const img = new Image();
      img.onerror = () => {
        reject(new Error('O arquivo selecionado não pôde ser decodificado como imagem.'));
      };

      img.onload = () => {
        try {
          const { width, height } = computeResizedDimensions(
            img.naturalWidth || img.width,
            img.naturalHeight || img.height
          );

          if (width <= 0 || height <= 0) {
            resolve(rawDataUrl);
            return;
          }

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(rawDataUrl);
            return;
          }

          // Preserve transparency for small PNG/WEBP logos/cutouts, compress photos as JPEG
          const keepPng =
            (file.type === 'image/png' || file.type === 'image/webp') &&
            file.size < 250 * 1024;

          if (!keepPng) {
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(0, 0, width, height);
          }

          ctx.drawImage(img, 0, 0, width, height);
          const outputMime = keepPng ? 'image/png' : 'image/jpeg';
          const compressed =
            outputMime === 'image/jpeg'
              ? canvas.toDataURL('image/jpeg', JPEG_EXPORT_QUALITY)
              : canvas.toDataURL('image/png');

          resolve(compressed.length < rawDataUrl.length ? compressed : rawDataUrl);
        } catch {
          resolve(rawDataUrl);
        }
      };

      img.src = rawDataUrl;
    };

    reader.readAsDataURL(file);
  });
}

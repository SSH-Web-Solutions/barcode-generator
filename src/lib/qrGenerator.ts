import QRCode from 'qrcode';

export interface QrOptions {
  content: string;
  fgColor: string;
  bgColor: string;
  errorCorrection: 'L' | 'M' | 'Q' | 'H';
  logoDataUrl?: string | null;
  logoSize?: number;
  size?: number;
}

export async function generateQrCanvas(opts: QrOptions): Promise<HTMLCanvasElement> {
  const {
    content,
    fgColor,
    bgColor,
    errorCorrection,
    logoDataUrl,
    logoSize = 0.25,
    size = 512,
  } = opts;

  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;

  await QRCode.toCanvas(canvas, content || ' ', {
    width: size,
    margin: 2,
    color: { dark: fgColor, light: bgColor },
    errorCorrectionLevel: errorCorrection,
  });

  if (logoDataUrl) {
    const ctx = canvas.getContext('2d')!;
    const img = await loadImage(logoDataUrl);

    const logoW = size * logoSize;
    const logoH = (img.height / img.width) * logoW;
    const x = (size - logoW) / 2;
    const y = (size - logoH) / 2;

    const padding = 8;
    ctx.fillStyle = bgColor;
    ctx.beginPath();
    ctx.roundRect(x - padding, y - padding, logoW + padding * 2, logoH + padding * 2, 8);
    ctx.fill();

    ctx.drawImage(img, x, y, logoW, logoH);
  }

  return canvas;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

export function canvasToDataUrl(canvas: HTMLCanvasElement): string {
  return canvas.toDataURL('image/png');
}

export function downloadCanvas(canvas: HTMLCanvasElement, filename = 'qrcode.png') {
  const link = document.createElement('a');
  link.href = canvas.toDataURL('image/png');
  link.download = filename;
  link.click();
}
// Dibuja lineas de texto (la ubicacion) sobre una foto, como marca de agua.
// Devuelve la foto nueva como data URL (JPEG).
export function addWatermark(dataUrl: string, lines: string[]): Promise<string> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      // Se limita el ancho para que el archivo no pese demasiado.
      const scale = Math.min(1, 1280 / image.width);
      const width = Math.round(image.width * scale);
      const height = Math.round(image.height * scale);

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return reject(new Error('No se pudo crear el canvas'));
      ctx.drawImage(image, 0, 0, width, height);

      const fontSize = Math.max(14, Math.round(width / 36));
      const padding = Math.round(fontSize * 0.6);
      const lineHeight = Math.round(fontSize * 1.35);
      const boxHeight = lines.length * lineHeight + padding * 2;

      ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
      ctx.fillRect(0, height - boxHeight, width, boxHeight);
      ctx.fillStyle = '#ffffff';
      ctx.font = `${fontSize}px sans-serif`;
      ctx.textBaseline = 'top';
      lines.forEach((line, i) => {
        ctx.fillText(line, padding, height - boxHeight + padding + i * lineHeight, width - padding * 2);
      });

      resolve(canvas.toDataURL('image/jpeg', 0.85));
    };
    image.onerror = () => reject(new Error('No se pudo leer la foto'));
    image.src = dataUrl;
  });
}

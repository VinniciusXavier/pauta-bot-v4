/** Extrai até 5 cores dominantes reais de uma imagem enviada no navegador via Canvas. */
export async function extrairCoresDeImagem(imageUrl: string): Promise<string[]> {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      try {
        const size = 24;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) return resolve([]);
        ctx.drawImage(img, 0, 0, size, size);
        const data = ctx.getImageData(0, 0, size, size).data;
        const buckets = new Map<string, number>();

        for (let i = 0; i < data.length; i += 4) {
          const r = Math.round(data[i] / 32) * 32;
          const g = Math.round(data[i + 1] / 32) * 32;
          const b = Math.round(data[i + 2] / 32) * 32;
          const hex =
            '#' +
            [Math.min(255, r), Math.min(255, g), Math.min(255, b)]
              .map((v) => v.toString(16).padStart(2, '0'))
              .join('')
              .toUpperCase();
          buckets.set(hex, (buckets.get(hex) ?? 0) + 1);
        }

        const top = [...buckets.entries()]
          .sort((a, b) => b[1] - a[1])
          .slice(0, 5)
          .map(([hex]) => hex);
        resolve(top);
      } catch {
        resolve([]);
      }
    };
    img.onerror = () => resolve([]);
    img.src = imageUrl;
  });
}

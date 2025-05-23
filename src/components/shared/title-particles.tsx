import React, { useRef, useEffect, useCallback, useState } from 'react';

interface MagicTextProps {
  text: string;
  color?: string;
  darkColor?: string;
  isDark?: boolean;
  font?: string;
  size?: number;
  expansionX?: number;
  expansionY?: number;
  distribution?: number;
  velocity?: number;
  height?: number;
}

export const TitleParticles: React.FC<MagicTextProps> = ({
  text,
  color = '#000',
  darkColor = '#FFF',
  isDark = false,
  font = 'sans-serif',
  size = 30,
  expansionX = 40,
  expansionY = 5,
  distribution = 0.9,
  velocity = 0.2,
  height = 100,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const particlesRef = useRef<
    {
      x: number;
      y: number;
      vx: number;
      vy: number;
      targetX: number;
      targetY: number;
      color: string;
      isComposing: boolean;
    }[]
  >([]);
  const [previousText, setPreviousText] = useState<string>('');

  const createParticles = useCallback(
    (currentText: string, isForComposition: boolean) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const textColor = isDark ? darkColor : color;
      ctx.font = `${size}px ${font}`;
      ctx.fillStyle = textColor;
      const textWidth = ctx.measureText(currentText).width;
      const x = (canvas.width - textWidth) / 2;
      const y = (canvas.height + size) / 2;
      ctx.fillText(currentText, x, y);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const pixelData = imageData.data;
      const particles = [];
      for (let j = 0; j < canvas.height; j++) {
        for (let i = 0; i < canvas.width; i++) {
          const idx = (j * canvas.width + i) * 4;
          const red = pixelData[idx];
          const green = pixelData[idx + 1];
          const blue = pixelData[idx + 2];
          const alpha = pixelData[idx + 3];
          if (alpha > 0) {
            const color = `rgba(${red},${green},${blue},${alpha / 255})`;
            const vx = (Math.random() - 0.5) * expansionX;
            const vy = (Math.random() - 0.5) * expansionY;
            const initialX = isForComposition ? Math.random() * canvas.width : i;
            const initialY = isForComposition ? Math.random() * canvas.height : j;
            particles.push({
              x: initialX,
              y: initialY,
              vx,
              vy,
              targetX: i,
              targetY: j,
              color,
              isComposing: false,
            });
          }
        }
      }
      particlesRef.current = particles;
    },
    [font, size, color, darkColor, expansionX, expansionY, isDark],
  );

  const animateParticles = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const particles = particlesRef.current;
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let particlesMoving = false;
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (!p.isComposing) {
          p.x += p.vx;
          p.y += p.vy;
          p.vx *= distribution;
          p.vy *= distribution;
          if (Math.abs(p.vx) < 0.1 && Math.abs(p.vy) < 0.1) {
            p.isComposing = true;
            p.vx = 0;
            p.vy = 0;
          }
        } else {
          const dx = p.targetX - p.x;
          const dy = p.targetY - p.y;
          p.x += dx * velocity;
          p.y += dy * velocity;
          if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) {
            p.x = p.targetX;
            p.y = p.targetY;
          }
        }
        if (Math.abs(p.x - p.targetX) > 0.5 || Math.abs(p.y - p.targetY) > 0.5) {
          particlesMoving = true;
        }
        ctx.fillStyle = p.color;
        ctx.fillRect(p.x, p.y, 1, 1);
      }
      if (particlesMoving) {
        requestAnimationFrame(animate);
      } else {
        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];
          ctx.fillStyle = p.color;
          ctx.fillRect(p.x, p.y, 1, 1);
        }
      }
    };
    animate();
  }, [distribution, velocity]);

  useEffect(() => {
    if (previousText !== text) {
      createParticles(text, false);
      animateParticles();
      setPreviousText(text);
    }
  }, [text, previousText, createParticles, animateParticles]);

  const updateCanvasSize = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (canvas && container) {
      canvas.width = container.offsetWidth;
      canvas.height = height;
      createParticles(text, false);
      animateParticles();
    }
  }, [height, text, createParticles, animateParticles]);

  useEffect(() => {
    updateCanvasSize();
    window.addEventListener('resize', updateCanvasSize);
    return () => {
      window.removeEventListener('resize', updateCanvasSize);
    };
  }, [updateCanvasSize]);

  return (
    <div ref={containerRef} className="w-full">
      <canvas ref={canvasRef} style={{ width: '100%', height }} />
    </div>
  );
};

'use client';

import { useEffect, useRef, useState } from 'react';

export default function ViceCityMinecraft() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [mission, setMission] = useState('Explore Vice City!');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Game state
    const player = {
      x: 400,
      y: 300,
      width: 24,
      height: 40,
      speed: 3,
      angle: 0,
      vx: 0,
      vy: 0,
    };

    const keys: { [key: string]: boolean } = {};

    // Buildings (blocky style)
    const buildings = [
      { x: 100, y: 100, width: 80, height: 120, color: '#ff006e' },
      { x: 300, y: 50, width: 100, height: 150, color: '#fb5607' },
      { x: 600, y: 100, width: 120, height: 180, color: '#ffbe0b' },
      { x: 150, y: 400, width: 90, height: 100, color: '#8338ec' },
      { x: 500, y: 450, width: 110, height: 130, color: '#3a86ff' },
      { x: 800, y: 200, width: 100, height: 160, color: '#ff006e' },
      { x: 900, y: 450, width: 80, height: 120, color: '#fb5607' },
      { x: 50, y: 550, width: 70, height: 90, color: '#ffbe0b' },
    ];

    // Palm trees
    const palmTrees = [
      { x: 250, y: 250 },
      { x: 450, y: 350 },
      { x: 700, y: 400 },
      { x: 350, y: 500 },
      { x: 850, y: 150 },
    ];

    // Collectibles (cash pickups)
    const collectibles = [
      { x: 400, y: 200, collected: false },
      { x: 700, y: 300, collected: false },
      { x: 200, y: 450, collected: false },
      { x: 600, y: 550, collected: false },
      { x: 900, y: 350, collected: false },
    ];

    let animationFrame = 0;

    // Event listeners
    const handleKeyDown = (e: KeyboardEvent) => {
      keys[e.key] = true;
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      keys[e.key] = false;
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    // Game loop
    const gameLoop = () => {
      animationFrame++;

      // Clear canvas with night sky
      const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
      gradient.addColorStop(0, '#1a0033');
      gradient.addColorStop(1, '#2d0052');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Draw grid (roads)
      ctx.strokeStyle = '#4d4d4d';
      ctx.lineWidth = 1;
      for (let x = 0; x < canvas.width; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
      for (let y = 0; y < canvas.height; y += 40) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }

      // Draw road markings
      ctx.strokeStyle = '#ffbe0b';
      ctx.lineWidth = 2;
      for (let x = 0; x < canvas.width; x += 80) {
        for (let y = 0; y < canvas.height; y += 20) {
          if (Math.floor(y / 20) % 2 === 0) {
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(x, y + 10);
            ctx.stroke();
          }
        }
      }

      // Draw palm trees
      palmTrees.forEach((tree) => {
        // Trunk (blocky)
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(tree.x - 4, tree.y - 20, 8, 24);
        
        // Leaves (blocky)
        ctx.fillStyle = '#228B22';
        ctx.fillRect(tree.x - 12, tree.y - 24, 24, 8);
        ctx.fillRect(tree.x - 8, tree.y - 28, 16, 8);
        ctx.fillRect(tree.x - 4, tree.y - 32, 8, 8);
      });

      // Draw buildings with neon outlines
      buildings.forEach((building) => {
        // Building body
        ctx.fillStyle = building.color;
        ctx.fillRect(building.x, building.y, building.width, building.height);

        // Blocky windows
        ctx.fillStyle = Math.sin(animationFrame * 0.1) > 0 ? '#ffff00' : '#ffffff';
        for (let wx = 0; wx < building.width - 20; wx += 20) {
          for (let wy = 0; wy < building.height - 20; wy += 25) {
            ctx.fillRect(building.x + wx + 10, building.y + wy + 10, 8, 12);
          }
        }

        // Neon outline (glowing)
        ctx.strokeStyle = '#00ffff';
        ctx.lineWidth = 3;
        ctx.shadowBlur = 15;
        ctx.shadowColor = '#00ffff';
        ctx.strokeRect(building.x, building.y, building.width, building.height);
        ctx.shadowBlur = 0;
      });

      // Draw collectibles (cash)
      collectibles.forEach((item, idx) => {
        if (!item.collected) {
          const pulse = Math.sin(animationFrame * 0.1) * 5;
          ctx.fillStyle = '#00ff00';
          ctx.shadowBlur = 15;
          ctx.shadowColor = '#00ff00';
          ctx.fillRect(item.x - 8, item.y - 8 + pulse, 16, 16);
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 16px monospace';
          ctx.fillText('$', item.x - 5, item.y + 5 + pulse);
          ctx.shadowBlur = 0;

          // Check collision
          const dx = player.x - item.x;
          const dy = player.y - item.y;
          if (Math.sqrt(dx * dx + dy * dy) < 30) {
            item.collected = true;
            setScore((prev) => prev + 100);
            if (collectibles.filter((c) => !c.collected).length === 1) {
              setMission('Last cash pickup! Find it!');
            } else if (collectibles.every((c) => c.collected)) {
              setMission('Mission Complete! You won!');
            }
          }
        }
      });

      // Player movement
      if (keys['ArrowUp']) {
        player.vx += Math.sin(player.angle) * 0.3;
        player.vy -= Math.cos(player.angle) * 0.3;
      }
      if (keys['ArrowDown']) {
        player.vx -= Math.sin(player.angle) * 0.2;
        player.vy += Math.cos(player.angle) * 0.2;
      }
      if (keys['ArrowLeft']) {
        player.angle -= 0.08;
      }
      if (keys['ArrowRight']) {
        player.angle += 0.08;
      }

      // Apply friction
      player.vx *= 0.95;
      player.vy *= 0.95;

      // Update position
      player.x += player.vx;
      player.y += player.vy;

      // Boundary checking
      if (player.x < 20) player.x = 20;
      if (player.x > canvas.width - 20) player.x = canvas.width - 20;
      if (player.y < 20) player.y = 20;
      if (player.y > canvas.height - 20) player.y = canvas.height - 20;

      // Draw player car (blocky Minecraft style)
      ctx.save();
      ctx.translate(player.x, player.y);
      ctx.rotate(player.angle);

      // Car body
      ctx.fillStyle = '#ff006e';
      ctx.fillRect(-12, -20, 24, 40);

      // Car windows
      ctx.fillStyle = '#00ffff';
      ctx.fillRect(-8, -12, 16, 10);
      ctx.fillRect(-8, 4, 16, 10);

      // Car outline glow
      ctx.strokeStyle = '#ff00ff';
      ctx.lineWidth = 2;
      ctx.shadowBlur = 10;
      ctx.shadowColor = '#ff00ff';
      ctx.strokeRect(-12, -20, 24, 40);
      ctx.shadowBlur = 0;

      // Headlights
      ctx.fillStyle = '#ffff00';
      ctx.shadowBlur = 20;
      ctx.shadowColor = '#ffff00';
      ctx.fillRect(-10, -22, 6, 4);
      ctx.fillRect(4, -22, 6, 4);
      ctx.shadowBlur = 0;

      ctx.restore();

      requestAnimationFrame(gameLoop);
    };

    gameLoop();

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, []);

  return (
    <div className="flex h-screen w-full flex-col items-center justify-center bg-black">
      {/* HUD */}
      <div className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between p-6">
        <div className="font-mono text-2xl font-bold text-cyan-400" style={{ textShadow: '0 0 10px #00ffff' }}>
          VICE CITY: MINECRAFT
        </div>
        <div className="font-mono text-xl font-bold text-green-400" style={{ textShadow: '0 0 10px #00ff00' }}>
          ${score}
        </div>
      </div>

      <div className="absolute top-20 left-0 right-0 z-10 flex justify-center">
        <div className="rounded-lg bg-black/70 px-6 py-3 font-mono text-lg text-yellow-300 backdrop-blur-sm" style={{ textShadow: '0 0 8px #ffff00' }}>
          {mission}
        </div>
      </div>

      {/* Game Canvas */}
      <canvas
        ref={canvasRef}
        width={1000}
        height={600}
        className="border-4 border-cyan-500 shadow-2xl"
        style={{ boxShadow: '0 0 40px #00ffff' }}
      />

      {/* Controls */}
      <div className="absolute bottom-6 font-mono text-sm text-purple-300">
        ⬆️ ⬇️ ⬅️ ➡️ Arrow Keys to Drive | Collect all cash pickups!
      </div>
    </div>
  );
}

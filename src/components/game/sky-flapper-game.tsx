"use client";

import React, { useRef, useEffect, useState, useCallback } from 'react';
import { adjustDifficulty } from '@/ai/flows/adaptive-difficulty-adjustment';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Award, Bird, RefreshCw } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

// Game constants
const GRAVITY = 0.4;
const FLAP_STRENGTH = -7;
const PIPE_SPEED = 3.0;
const PIPE_WIDTH = 60;
const INITIAL_PIPE_GAP = 280;
const PIPE_SPAWN_INTERVAL = 1.2 * 1000; // in seconds

type BirdType = { x: number; y: number; width: number; height: number; velocity: number; rotation: number; };
type Pipe = { x: number; y: number; width: number; passed: boolean; };
type Cloud = { x: number; y: number; size: number; speed: number; };

export function SkyFlapperGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const gameContainerRef = useRef<HTMLDivElement>(null);
  
  const birdRef = useRef<BirdType>({ x: 0, y: 0, width: 40, height: 30, velocity: 0, rotation: 0 });
  const pipesRef = useRef<Pipe[]>([]);
  const cloudsRef = useRef<Cloud[]>([]);
  const groundOffsetRef = useRef(0);
  const frameRef = useRef(0);
  const lastPipeTimeRef = useRef(0);
  const pipeGapRef = useRef(INITIAL_PIPE_GAP);
  const gameSpeedRef = useRef(PIPE_SPEED);

  const [gameState, setGameState] = useState<'ready' | 'playing' | 'gameOver'>('ready');
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);

  const { toast } = useToast();

  const getCanvas = () => canvasRef.current;
  const getContext = () => getCanvas()?.getContext('2d');

  const updateHighScore = useCallback((currentScore: number) => {
    if (currentScore > highScore) {
      setHighScore(currentScore);
      localStorage.setItem('skyFlapperHighScore', currentScore.toString());
    }
  }, [highScore]);

  const resetGame = useCallback(() => {
    const canvas = getCanvas();
    if (!canvas) return;

    birdRef.current = {
      x: canvas.width / 4,
      y: canvas.height / 2,
      width: 45,
      height: 35,
      velocity: 0,
      rotation: 0,
    };
    pipesRef.current = [];
    pipeGapRef.current = INITIAL_PIPE_GAP;
    gameSpeedRef.current = PIPE_SPEED;
    setScore(0);
    setGameState('ready');
    lastPipeTimeRef.current = 0;
  }, []);

  useEffect(() => {
    const savedHighScore = localStorage.getItem('skyFlapperHighScore');
    if (savedHighScore) {
      setHighScore(parseInt(savedHighScore, 10));
    }
    // Initialize clouds if not already present
    if (cloudsRef.current.length === 0) {
        for(let i=0; i < 5; i++) {
            cloudsRef.current.push({
                x: Math.random() * 1000,
                y: Math.random() * 300,
                size: Math.random() * 50 + 20,
                speed: Math.random() * 0.5 + 0.2
            });
        }
    }
    resetGame();
  }, [resetGame]);

  const flap = useCallback(() => {
    if (gameState === 'playing') {
      birdRef.current.velocity = FLAP_STRENGTH;
      console.log("sound: flap");
    } else if (gameState === 'ready') {
      setGameState('playing');
      birdRef.current.velocity = FLAP_STRENGTH;
      console.log("sound: flap");
    }
  }, [gameState]);

  const handleScoreIncrease = useCallback(async (newScore: number) => {
    setScore(newScore);
    console.log("sound: point");

    if (newScore > 0 && newScore % 5 === 0) {
      try {
        const result = await adjustDifficulty({
          pipesPassed: newScore,
          currentGapSize: pipeGapRef.current,
        });
        if(result.newGapSize < pipeGapRef.current) {
            pipeGapRef.current = result.newGapSize;
            toast({
                title: "Difficulty Increased!",
                description: `Pipe gap is now smaller. Good luck!`,
            });
        }
      } catch (error) {
        console.error("AI Error: Failed to adjust difficulty:", error);
      }
    }
  }, [toast]);
  
  const gameOver = useCallback(() => {
      if (gameState === 'playing') {
          console.log("sound: collision");
          setGameState('gameOver');
          updateHighScore(score);
      }
  }, [gameState, score, updateHighScore]);

  const gameLoop = useCallback((timestamp: number) => {
    const canvas = getCanvas();
    const ctx = getContext();
    if (!canvas || !ctx) {
        frameRef.current = requestAnimationFrame(gameLoop);
        return;
    };
    
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Background Sky
    ctx.fillStyle = '#87CEEB';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Background Clouds
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    cloudsRef.current.forEach(cloud => {
        cloud.x -= cloud.speed;
        if (cloud.x + cloud.size * 2 < 0) cloud.x = canvas.width + Math.random() * 200;
        ctx.beginPath();
        ctx.arc(cloud.x, cloud.y, cloud.size * 0.6, 0, Math.PI * 2);
        ctx.arc(cloud.x + cloud.size * 0.5, cloud.y, cloud.size * 0.8, 0, Math.PI * 2);
        ctx.arc(cloud.x + cloud.size, cloud.y, cloud.size * 0.6, 0, Math.PI * 2);
        ctx.fill();
    });

    if (gameState === 'playing') {
      const bird = birdRef.current;
      bird.velocity += GRAVITY;
      bird.y += bird.velocity;
      bird.rotation = Math.min(Math.max(-Math.PI / 4, bird.velocity / 15), Math.PI / 2);

      if (!lastPipeTimeRef.current || timestamp - lastPipeTimeRef.current > PIPE_SPAWN_INTERVAL) {
        lastPipeTimeRef.current = timestamp;
        const pipeY = Math.random() * (canvas.height - pipeGapRef.current - 200) + 100;
        pipesRef.current.push({ x: canvas.width, y: pipeY, width: PIPE_WIDTH, passed: false });
      }

      for (let i = pipesRef.current.length - 1; i >= 0; i--) {
        const p = pipesRef.current[i];
        p.x -= gameSpeedRef.current;

        if (p.x + p.width < 0) {
          pipesRef.current.splice(i, 1);
        }

        if (!p.passed && p.x + p.width < bird.x) {
          p.passed = true;
          handleScoreIncrease(score + 1);
        }
      }
    }

    // Parallax Ground
    const groundHeight = 50;
    groundOffsetRef.current = (groundOffsetRef.current - (gameState === 'playing' ? gameSpeedRef.current : 0)) % 40;
    ctx.fillStyle = '#8B4513';
    ctx.fillRect(0, canvas.height - groundHeight, canvas.width, groundHeight);
    ctx.fillStyle = '#228B22';
    for (let i = groundOffsetRef.current; i < canvas.width; i += 40) {
        ctx.beginPath();
        ctx.moveTo(i, canvas.height - groundHeight);
        ctx.lineTo(i + 20, canvas.height - groundHeight - 20);
        ctx.lineTo(i + 40, canvas.height - groundHeight);
        ctx.fill();
    }

    // Pipes
    ctx.fillStyle = '#008000';
    pipesRef.current.forEach(p => {
      const headHeight = 30;
      ctx.fillRect(p.x, 0, p.width, p.y - pipeGapRef.current / 2);
      ctx.fillRect(p.x - 5, p.y - pipeGapRef.current / 2 - headHeight, p.width + 10, headHeight);
      
      ctx.fillRect(p.x, p.y + pipeGapRef.current / 2, p.width, canvas.height);
      ctx.fillRect(p.x - 5, p.y + pipeGapRef.current / 2, p.width + 10, headHeight);
    });

    // Bird
    const bird = birdRef.current;
    ctx.save();
    ctx.translate(bird.x + bird.width / 2, bird.y + bird.height / 2);
    ctx.rotate(bird.rotation);
    ctx.fillStyle = '#E6D456';
    ctx.beginPath();
    ctx.ellipse(0, 0, bird.width / 2, bird.height / 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'black';
    ctx.beginPath();
    ctx.arc(bird.width/4, -bird.height/8, 2, 0, Math.PI * 2);
    ctx.fill();
    const wingY = Math.sin(timestamp / 100) * 4;
    ctx.fillStyle = '#FFC107';
    ctx.beginPath();
    ctx.ellipse(-bird.width/8, wingY, bird.width/3, bird.height/6, Math.PI / 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    
    // Collision Detection
    if(gameState === 'playing') {
      if (bird.y + bird.height > canvas.height - groundHeight || bird.y < 0) gameOver();
      
      for (const p of pipesRef.current) {
        if (bird.x < p.x + p.width && bird.x + bird.width > p.x &&
            (bird.y < p.y - pipeGapRef.current / 2 || bird.y + bird.height > p.y + pipeGapRef.current / 2)) {
          gameOver();
          break;
        }
      }
    }

    // Score
    ctx.fillStyle = 'white';
    ctx.font = 'bold 48px "Poppins", sans-serif';
    ctx.textAlign = 'center';
    ctx.strokeStyle = 'black';
    ctx.lineWidth = 3;
    ctx.strokeText(score.toString(), canvas.width / 2, 100);
    ctx.fillText(score.toString(), canvas.width / 2, 100);

    frameRef.current = requestAnimationFrame(gameLoop);
  }, [gameState, score, handleScoreIncrease, gameOver]);

  useEffect(() => {
    frameRef.current = requestAnimationFrame(gameLoop);
    return () => cancelAnimationFrame(frameRef.current);
  }, [gameLoop]);

  useEffect(() => {
    const handleKeyPress = (e: KeyboardEvent) => {
      if (e.code === 'Space' && e.target === document.body) {
        e.preventDefault();
        flap();
      }
    };
    const handleTouch = () => flap();

    window.addEventListener('keydown', handleKeyPress);
    const container = gameContainerRef.current;
    container?.addEventListener('mousedown', handleTouch);
    container?.addEventListener('touchstart', handleTouch);

    return () => {
      window.removeEventListener('keydown', handleKeyPress);
      container?.removeEventListener('mousedown', handleTouch);
      container?.removeEventListener('touchstart', handleTouch);
    };
  }, [flap]);
  
  useEffect(() => {
    const resizeCanvas = () => {
      const container = gameContainerRef.current;
      const canvas = getCanvas();
      if (container && canvas) {
        canvas.width = container.clientWidth;
        canvas.height = container.clientHeight;
        resetGame();
      }
    };

    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);
    return () => window.removeEventListener('resize', resizeCanvas);
  }, [resetGame]);

  const UIMessages = () => {
    if (gameState === 'ready') {
      return (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/30 text-white p-4 text-center">
          <Bird className="w-20 h-20 text-accent mb-4 animate-bounce" />
          <h2 className="font-headline text-4xl font-bold drop-shadow-lg">Tap to Start</h2>
        </div>
      );
    }
    if (gameState === 'gameOver') {
      return (
        <div className="absolute inset-0 flex items-center justify-center bg-black/50 p-4">
          <Card className="w-full max-w-sm text-center animate-in fade-in zoom-in-95">
            <CardHeader>
              <CardTitle className="font-headline text-3xl">Game Over</CardTitle>
              <CardDescription>You flew into something. Ouch.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-lg">
                <p>Score</p>
                <p className="font-bold text-5xl text-primary-foreground">{score}</p>
              </div>
              <div className="text-lg">
                <p>High Score</p>
                <p className="font-bold text-3xl text-accent flex items-center justify-center gap-2">
                  <Award className="w-6 h-6"/> {highScore}
                </p>
              </div>
              <Button onClick={() => { resetGame(); }} size="lg" className="w-full font-bold bg-accent text-accent-foreground hover:bg-accent/90">
                <RefreshCw className="mr-2" /> Try Again
              </Button>
            </CardContent>
          </Card>
        </div>
      );
    }
    return null;
  }

  return (
    <div ref={gameContainerRef} className="w-full h-full relative cursor-pointer select-none" tabIndex={0}>
      <canvas ref={canvasRef} className="w-full h-full block" />
      <UIMessages />
    </div>
  );
}

import { SkyFlapperGame } from '@/components/game/sky-flapper-game';

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-4 sm:p-8 md:p-12 lg:p-24">
      <div className="text-center mb-8">
        <h1 className="font-headline text-5xl md:text-7xl font-bold tracking-tight text-primary-foreground/90 drop-shadow-lg">
          Sky Flapper
        </h1>
        <p className="font-body text-lg text-muted-foreground mt-2">
          Use spacebar or tap the screen to fly.
        </p>
      </div>
      <div className="relative w-full max-w-lg aspect-[9/16] md:max-w-sm rounded-lg overflow-hidden shadow-2xl border-4 border-primary bg-background">
        <SkyFlapperGame />
      </div>
    </main>
  );
}

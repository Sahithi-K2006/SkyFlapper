# **App Name**: Sky Flapper

## Core Features:

- Bird Control: Control the bird's flight using spacebar (desktop) or screen tap (mobile) to flap upwards against gravity.
- Obstacle Generation: Dynamically generate pipes at intervals with random gap positions to challenge the player.
- Collision Detection: Detect collisions between the bird and pipes, top boundary, or ground, triggering game over.
- Score Tracking: Calculate the score, incrementing each time the bird successfully passes a pipe.
- High Score Storage: Store and retrieve the highest score using localStorage to persist player achievements.
- Game Lifecycle Management: Manage game states including start screen, active gameplay, and game over screen with restart option.
- Adaptive Difficulty Tool: AI tool to learn the user's play patterns. Automatically increase the speed and complexity after 5 successful pipe passes by reducing the size of the gap. Adjust this in small increments each 5 pipes until difficulty reaches 'max'

## Style Guidelines:

- Primary color: Light pastel blue (#A7D1AB) evokes a refreshing, playful and inviting tone.
- Background color: Very light pastel blue (#D7FADA) complements the primary, providing a gentle backdrop.
- Accent color: Vibrant yellow (#E6D456) adds a striking and noticeable contrast, ideal for drawing attention to interactive elements.
- Headline font: 'Poppins' sans-serif for headlines; Body font: 'PT Sans' sans-serif for body text.
- Use simple, outlined icons for UI elements to maintain a clean and modern look.
- Keep the layout clean and centered, using a responsive design that adapts to different screen sizes for optimal playability on both desktop and mobile devices.
- Implement smooth transitions and subtle animations, like bird flapping and parallax scrolling, to enhance the visual appeal without overwhelming the user.
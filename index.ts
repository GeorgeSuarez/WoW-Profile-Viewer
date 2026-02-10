import { getCharacterProfile, getRealms } from './blizzard-api';
import index from './index.html';

Bun.serve({
  idleTimeout: 60, // 60 seconds timeout for long API requests
  routes: {
    '/': index,
    '/api/realms': {
      GET: async () => {
        try {
          const realms = await getRealms();
          return Response.json(realms);
        } catch (error: any) {
          console.error('Error fetching realms:', error);
          return new Response(
            JSON.stringify({ error: error.message || 'Failed to fetch realms' }),
            { status: 500, headers: { 'Content-Type': 'application/json' } }
          );
        }
      },
    },
    '/api/character/:realm/:name': {
      GET: async (req) => {
        const { realm, name } = req.params;
        
        try {
          const profile = await getCharacterProfile(realm, name);
          return Response.json(profile);
        } catch (error: any) {
          console.error('Error fetching character:', error);
          const status = error.message?.includes('does not exist') ? 404 : 500;
          return new Response(
            JSON.stringify({ error: error.message || 'Failed to fetch character data' }),
            { status, headers: { 'Content-Type': 'application/json' } }
          );
        }
      },
    },
  },
  development: {
    hmr: true,
    console: true,
  },
});

console.log('🎮 WoW Profile Viewer server running on http://localhost:3000');
console.log('Press Ctrl+C to stop');

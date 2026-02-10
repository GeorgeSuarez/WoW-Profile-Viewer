import { getCharacterProfile } from './blizzard-api';
import index from './index.html';

Bun.serve({
  routes: {
    '/': index,
    '/api/character/:realm/:name': {
      GET: async (req) => {
        const { realm, name } = req.params;
        
        try {
          const profile = await getCharacterProfile(realm, name);
          return Response.json(profile);
        } catch (error: any) {
          console.error('Error fetching character:', error);
          return new Response(
            JSON.stringify({ error: error.message || 'Failed to fetch character data' }),
            { status: 500, headers: { 'Content-Type': 'application/json' } }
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

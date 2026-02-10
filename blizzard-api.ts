import type { 
  WoWCharacter, 
  WoWAchievement, 
  WoWMount, 
  WoWToy, 
  CharacterProfile,
  BlizzardTokenResponse 
} from './types';

const CLIENT_ID = process.env.BLIZZARD_CLIENT_ID;
const CLIENT_SECRET = process.env.BLIZZARD_CLIENT_SECRET;
const REGION = process.env.BLIZZARD_REGION || 'us';
const NAMESPACE = process.env.BLIZZARD_NAMESPACE || 'profile-us';
const LOCALE = process.env.BLIZZARD_LOCALE || 'en_US';

let accessToken: string | null = null;
let tokenExpiry: number = 0;

async function getAccessToken(): Promise<string> {
  if (accessToken && Date.now() < tokenExpiry) {
    return accessToken;
  }

  if (!CLIENT_ID || !CLIENT_SECRET) {
    throw new Error('BLIZZARD_CLIENT_ID and BLIZZARD_CLIENT_SECRET must be set in .env');
  }

  const credentials = Buffer.from(`${CLIENT_ID}:${CLIENT_SECRET}`).toString('base64');
  
  const response = await fetch(`https://${REGION}.battle.net/oauth/token`, {
    method: 'POST',
    headers: {
      'Authorization': `Basic ${credentials}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: 'grant_type=client_credentials',
  });

  if (!response.ok) {
    throw new Error(`Failed to get access token: ${response.statusText}`);
  }

  const data = await response.json() as BlizzardTokenResponse;
  accessToken = data.access_token;
  tokenExpiry = Date.now() + (data.expires_in * 1000) - 60000; // Refresh 1 min early
  
  return accessToken;
}

async function blizzardFetch<T>(endpoint: string): Promise<T> {
  const token = await getAccessToken();
  const separator = endpoint.includes('?') ? '&' : '?';
  const url = `https://${REGION}.api.blizzard.com${endpoint}${separator}namespace=${NAMESPACE}&locale=${LOCALE}`;
  
  console.log('Fetching:', url);
  
  const response = await fetch(url, {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.error('Blizzard API error:', response.status, errorText);
    throw new Error(`Blizzard API error: ${response.status} ${response.statusText}`);
  }

  return response.json() as T;
}

export async function getCharacterProfile(realm: string, characterName: string): Promise<CharacterProfile> {
  const encodedRealm = encodeURIComponent(realm.toLowerCase().replace(/\s+/g, '-'));
  const encodedName = encodeURIComponent(characterName.toLowerCase());
  
  // Fetch character summary
  const characterData = await blizzardFetch<any>(`/profile/wow/character/${encodedRealm}/${encodedName}`);
  
  const character: WoWCharacter = {
    name: characterData.name,
    realm: characterData.realm.name,
    level: characterData.level,
    faction: characterData.faction.type === 'ALLIANCE' ? 'Alliance' : 'Horde',
    race: characterData.race.name,
    class: characterData.character_class.name,
    active_spec: characterData.active_spec?.name || '',
    gender: characterData.gender.type === 'MALE' ? 'Male' : 'Female',
  };

  // Fetch achievements
  const achievementsData = await blizzardFetch<any>(`/profile/wow/character/${encodedRealm}/${encodedName}/achievements`);
  const achievements: WoWAchievement[] = (achievementsData.achievements || []).map((ach: any) => ({
    id: ach.achievement.id,
    name: ach.achievement.name,
    description: ach.achievement.description || '',
    points: ach.achievement.points || 0,
    is_completed: ach.completed_timestamp !== undefined,
    completed_timestamp: ach.completed_timestamp,
    category: ach.achievement.category?.name,
  }));

  // Fetch mounts
  const mountsData = await blizzardFetch<any>(`/profile/wow/character/${encodedRealm}/${encodedName}/collections/mounts`);
  const collectedMounts = mountsData.mounts || [];
  
  // Fetch all mounts to get total count
  const allMountsData = await blizzardFetch<any>(`/data/wow/mount/index`);
  const allMounts = allMountsData.mounts || [];
  
  const mounts: WoWMount[] = collectedMounts.map((mount: any) => ({
    id: mount.mount.id,
    name: mount.mount.name,
    description: mount.mount.description || '',
    source: mount.mount.source?.name,
    is_collected: true,
    is_useable: mount.is_useable !== false,
  }));

  // Fetch toys
  const toysData = await blizzardFetch<any>(`/profile/wow/character/${encodedRealm}/${encodedName}/collections/toys`);
  const collectedToys = toysData.toys || [];
  
  // Fetch all toys to get total count
  const allToysData = await blizzardFetch<any>(`/data/wow/toy/index`);
  const allToys = allToysData.toys || [];
  
  const toys: WoWToy[] = collectedToys.map((toy: any) => ({
    id: toy.toy.id,
    name: toy.toy.name,
    description: toy.toy.description || '',
    source: toy.toy.source?.name,
    is_collected: true,
  }));

  return {
    character,
    achievements,
    mounts,
    toys,
    achievementStats: {
      total: achievements.length,
      completed: achievements.filter(a => a.is_completed).length,
      points: achievements.reduce((sum, a) => sum + (a.is_completed ? a.points : 0), 0),
    },
    mountStats: {
      total: allMounts.length,
      collected: mounts.length,
    },
    toyStats: {
      total: allToys.length,
      collected: toys.length,
    },
  };
}

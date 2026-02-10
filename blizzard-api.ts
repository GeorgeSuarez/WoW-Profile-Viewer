import type {
  WoWCharacter,
  WoWAchievement,
  WoWMount,
  WoWToy,
  WoWRealm,
  CharacterProfile,
  BlizzardTokenResponse
} from './types';
import { US_REALMS } from './realms-data';

const CLIENT_ID = process.env.BLIZZARD_CLIENT_ID;
const CLIENT_SECRET = process.env.BLIZZARD_CLIENT_SECRET;
const REGION = process.env.BLIZZARD_REGION || 'us';
const PROFILE_NAMESPACE = process.env.BLIZZARD_NAMESPACE || 'profile-us';
const STATIC_NAMESPACE = `static-${REGION}`;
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

async function blizzardFetch<T>(endpoint: string, namespace: string = PROFILE_NAMESPACE): Promise<T> {
  const token = await getAccessToken();
  const url = `https://${REGION}.api.blizzard.com${endpoint}&namespace=${namespace}&locale=${LOCALE}`;

  const response = await fetch(url, {
    headers: {
      'Authorization': `Bearer ${token}`,
    },
  });

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error('Character does not exist for that realm');
    }
    throw new Error(`Blizzard API error: ${response.status} ${response.statusText}`);
  }

  return response.json() as T;
}

async function fetchAchievementDetails(achievementId: number): Promise<{ points: number; icon_url?: string }> {
  try {
    const data = await blizzardFetch<any>(`/data/wow/achievement/${achievementId}?`, STATIC_NAMESPACE);
    // Return icon URL pattern - no need for extra API call
    const icon_url = `https://render.worldofwarcraft.com/us/icons/56/achievement_${achievementId}.jpg`;
    return { points: data?.points || 0, icon_url };
  } catch {
    return { points: 0 };
  }
}

async function fetchMountDetails(mountId: number): Promise<{ description?: string; image_url?: string }> {
  try {
    const data = await blizzardFetch<any>(`/data/wow/mount/${mountId}?`, STATIC_NAMESPACE);
    let image_url: string | undefined;
    
    // Get creature display ID from the data
    const creatureDisplayId = data?.creature_displays?.[0]?.id;
    if (creatureDisplayId) {
      image_url = `https://render.worldofwarcraft.com/us/npcs/zoom/creature-display-${creatureDisplayId}.jpg`;
    }
    
    return { description: data?.description?.en_US || data?.description, image_url };
  } catch {
    return {};
  }
}

async function fetchToyDetails(toyId: number): Promise<{ description?: string; source?: string; icon_url?: string }> {
  try {
    const data = await blizzardFetch<any>(`/data/wow/toy/${toyId}?`, STATIC_NAMESPACE);
    // Get item ID from toy data
    const itemId = data?.item?.id;
    const icon_url = itemId ? `https://render.worldofwarcraft.com/us/icons/56/item_${itemId}.jpg` : undefined;
    
    return {
      description: data?.source_description?.en_US || data?.source_description,
      source: data?.source?.name?.en_US || data?.source?.name,
      icon_url,
    };
  } catch {
    return {};
  }
}

export async function getRealms(): Promise<WoWRealm[]> {
  // Return static list of US realms (Blizzard API realms endpoint is unavailable)
  return US_REALMS.map(realm => ({
    id: realm.id,
    name: realm.name,
    slug: realm.slug,
  }));
}

function realmToSlug(realm: string): string {
  // Convert realm name to slug: lowercase, replace spaces and special chars with hyphens
  return realm
    .toLowerCase()
    .replace(/[\s']+/g, '-')  // Replace spaces and apostrophes with hyphens
    .replace(/-+/g, '-')      // Collapse multiple hyphens
    .replace(/^-|-$/g, '');   // Remove leading/trailing hyphens
}

async function fetchCharacterMedia(realm: string, characterName: string): Promise<{ profile_image_url?: string; avatar_url?: string }> {
  try {
    const encodedRealm = encodeURIComponent(realmToSlug(realm));
    const encodedName = encodeURIComponent(characterName.toLowerCase());
    const data = await blizzardFetch<any>(`/profile/wow/character/${encodedRealm}/${encodedName}/character-media?`);
    
    // Extract URLs from the assets array
    const assets = data.assets || [];
    const mainImage = assets.find((asset: any) => asset.key === 'main-raw') || assets.find((asset: any) => asset.key === 'main');
    const avatarImage = assets.find((asset: any) => asset.key === 'avatar');
    
    return {
      profile_image_url: mainImage?.value,
      avatar_url: avatarImage?.value,
    };
  } catch {
    return {};
  }
}

export async function getCharacterProfile(realm: string, characterName: string): Promise<CharacterProfile> {
  const encodedRealm = encodeURIComponent(realmToSlug(realm));
  const encodedName = encodeURIComponent(characterName.toLowerCase());
  
  // Fetch character summary and media concurrently
  const [characterData, mediaData] = await Promise.all([
    blizzardFetch<any>(`/profile/wow/character/${encodedRealm}/${encodedName}?`),
    fetchCharacterMedia(realm, characterName),
  ]);
  
  const character: WoWCharacter = {
    name: characterData.name,
    realm: characterData.realm.name,
    level: characterData.level,
    faction: characterData.faction.type === 'ALLIANCE' ? 'Alliance' : 'Horde',
    race: characterData.race.name,
    class: characterData.character_class.name,
    active_spec: characterData.active_spec?.name || '',
    gender: characterData.gender.type === 'MALE' ? 'Male' : 'Female',
    profile_image_url: mediaData.profile_image_url || mediaData.avatar_url,
  };

  // Fetch achievements
  const achievementsData = await blizzardFetch<any>(`/profile/wow/character/${encodedRealm}/${encodedName}/achievements?`);
  const achievementList = achievementsData.achievements || [];
  
  // Fetch detailed info for completed achievements (limit to recent 10 for performance)
  const completedAchievements = achievementList
    .filter((ach: any) => ach.completed_timestamp !== undefined)
    .sort((a: any, b: any) => (b.completed_timestamp || 0) - (a.completed_timestamp || 0))
    .slice(0, 10);
  
  // Fetch details concurrently for better performance
  const achievementDetailsPromises = completedAchievements.map(async (ach: any) => {
    const details = await fetchAchievementDetails(ach.achievement.id);
    return {
      id: ach.achievement.id,
      name: ach.achievement.name,
      description: ach.achievement.description || '',
      points: details.points,
      is_completed: true,
      completed_timestamp: ach.completed_timestamp,
      category: ach.achievement.category?.name,
      icon_url: details.icon_url,
    };
  });
  
  const completedAchievementsWithDetails = await Promise.all(achievementDetailsPromises);
  
  // Add incomplete achievements without details (for stats)
  const incompleteAchievements = achievementList
    .filter((ach: any) => ach.completed_timestamp === undefined)
    .map((ach: any) => ({
      id: ach.achievement.id,
      name: ach.achievement.name,
      description: ach.achievement.description || '',
      points: 0,
      is_completed: false,
      completed_timestamp: undefined,
      category: ach.achievement.category?.name,
    }));
  
  const achievements: WoWAchievement[] = [...completedAchievementsWithDetails, ...incompleteAchievements];

  // Fetch mounts
  const mountsData = await blizzardFetch<any>(`/profile/wow/character/${encodedRealm}/${encodedName}/collections/mounts?`);
  const collectedMounts = mountsData.mounts || [];
  
  // Fetch all mounts to get total count
  const allMountsData = await blizzardFetch<any>(`/data/wow/mount/index?`, STATIC_NAMESPACE);
  const allMounts = allMountsData.mounts || [];
  
  // Fetch details for first 10 mounts (for display) - concurrent for better performance
  const mountDetailsPromises = collectedMounts.slice(0, 10).map(async (mount: any) => {
    const details = await fetchMountDetails(mount.mount.id);
    return {
      id: mount.mount.id,
      name: mount.mount.name,
      description: details.description || mount.mount.description || '',
      source: mount.mount.source?.name,
      is_collected: true,
      is_useable: mount.is_useable !== false,
      image_url: details.image_url,
    };
  });
  
  const mountsWithDetails = await Promise.all(mountDetailsPromises);
  
  // Add remaining mounts without details
  const remainingMounts = collectedMounts.slice(10).map((mount: any) => ({
    id: mount.mount.id,
    name: mount.mount.name,
    description: mount.mount.description || '',
    source: mount.mount.source?.name,
    is_collected: true,
    is_useable: mount.is_useable !== false,
  }));
  
  const mounts: WoWMount[] = [...mountsWithDetails, ...remainingMounts];

  // Fetch toys
  const toysData = await blizzardFetch<any>(`/profile/wow/character/${encodedRealm}/${encodedName}/collections/toys?`);
  const collectedToys = toysData.toys || [];
  
  // Fetch all toys to get total count
  const allToysData = await blizzardFetch<any>(`/data/wow/toy/index?`, STATIC_NAMESPACE);
  const allToys = allToysData.toys || [];
  
  // Fetch details for first 10 toys (for display) - concurrent for better performance
  const toyDetailsPromises = collectedToys.slice(0, 10).map(async (toy: any) => {
    const details = await fetchToyDetails(toy.toy.id);
    return {
      id: toy.toy.id,
      name: toy.toy.name,
      description: details.description || toy.toy.description || '',
      source: details.source || toy.toy.source?.name,
      is_collected: true,
      icon_url: details.icon_url,
    };
  });
  
  const toysWithDetails = await Promise.all(toyDetailsPromises);
  
  // Add remaining toys without details
  const remainingToys = collectedToys.slice(10).map((toy: any) => ({
    id: toy.toy.id,
    name: toy.toy.name,
    description: toy.toy.description || '',
    source: toy.toy.source?.name,
    is_collected: true,
  }));
  
  const toys: WoWToy[] = [...toysWithDetails, ...remainingToys];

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

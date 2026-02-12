export interface WoWCharacter {
  name: string;
  realm: string;
  level: number;
  faction: 'Alliance' | 'Horde';
  race: string;
  class: string;
  active_spec: string;
  gender: string;
  profile_image_url?: string;
}

export interface WoWAchievement {
  id: number;
  name: string;
  description: string;
  points: number;
  is_completed: boolean;
  completed_timestamp?: number;
  category?: string;
  expansion?: string;
  icon_url?: string;
}

export interface WoWMount {
  id: number;
  name: string;
  description?: string;
  source?: string;
  is_collected: boolean;
  is_useable: boolean;
  image_url?: string;
  icon_url?: string;
}

export interface WoWToy {
  id: number;
  name: string;
  description?: string;
  source?: string;
  is_collected: boolean;
  icon_url?: string;
}

export interface CharacterProfile {
  character: WoWCharacter;
  achievements: WoWAchievement[];
  mounts: WoWMount[];
  toys: WoWToy[];
  achievementStats: {
    total: number;
    completed: number;
    points: number;
  };
  mountStats: {
    total: number;
    collected: number;
  };
  toyStats: {
    total: number;
    collected: number;
  };
}

export interface BlizzardTokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  scope: string;
}

export interface WoWRealm {
  id: number;
  name: string;
  slug: string;
}

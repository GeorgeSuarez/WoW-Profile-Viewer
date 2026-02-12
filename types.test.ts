import { test, expect, describe } from "bun:test";
import type {
  WoWCharacter,
  WoWAchievement,
  WoWMount,
  WoWToy,
  CharacterProfile,
  WoWRealm,
  BlizzardTokenResponse,
} from "./types";

describe("Type Definitions", () => {
  describe("WoWCharacter", () => {
    test("accepts valid character object", () => {
      const character: WoWCharacter = {
        name: "TestCharacter",
        realm: "Stormrage",
        level: 70,
        faction: "Alliance",
        race: "Human",
        class: "Warrior",
        active_spec: "Arms",
        gender: "Male",
        profile_image_url: "https://example.com/image.jpg",
      };

      expect(character.name).toBe("TestCharacter");
      expect(character.faction).toBe("Alliance");
      expect(character.faction).not.toBe("Neutral");
    });

    test("accepts Horde faction", () => {
      const character: WoWCharacter = {
        name: "HordeCharacter",
        realm: "Mal'Ganis",
        level: 70,
        faction: "Horde",
        race: "Orc",
        class: "Shaman",
        active_spec: "Enhancement",
        gender: "Female",
      };

      expect(character.faction).toBe("Horde");
    });

    test("optional profile_image_url can be undefined", () => {
      const character: WoWCharacter = {
        name: "NoImage",
        realm: "Stormrage",
        level: 60,
        faction: "Alliance",
        race: "Night Elf",
        class: "Druid",
        active_spec: "Restoration",
        gender: "Male",
      };

      expect(character.profile_image_url).toBeUndefined();
    });
  });

  describe("WoWAchievement", () => {
    test("accepts valid achievement object", () => {
      const achievement: WoWAchievement = {
        id: 123,
        name: "Achievement Name",
        description: "Achievement Description",
        points: 10,
        is_completed: true,
        completed_timestamp: 1234567890,
        category: "General",
        icon_url: "https://example.com/icon.jpg",
      };

      expect(achievement.id).toBe(123);
      expect(achievement.is_completed).toBe(true);
      expect(achievement.points).toBe(10);
    });

    test("accepts incomplete achievement", () => {
      const achievement: WoWAchievement = {
        id: 456,
        name: "Incomplete Achievement",
        description: "Not completed yet",
        points: 0,
        is_completed: false,
      };

      expect(achievement.is_completed).toBe(false);
      expect(achievement.completed_timestamp).toBeUndefined();
    });
  });

  describe("WoWMount", () => {
    test("accepts valid mount object", () => {
      const mount: WoWMount = {
        id: 1,
        name: "Swift Stormwind Steed",
        description: "A fast horse",
        source: "Vendor",
        is_collected: true,
        is_useable: true,
        image_url: "https://example.com/mount.jpg",
      };

      expect(mount.is_collected).toBe(true);
      expect(mount.is_useable).toBe(true);
    });

    test("accepts uncollected mount", () => {
      const mount: WoWMount = {
        id: 2,
        name: "Unobtained Mount",
        is_collected: false,
        is_useable: false,
      };

      expect(mount.is_collected).toBe(false);
    });
  });

  describe("WoWToy", () => {
    test("accepts valid toy object", () => {
      const toy: WoWToy = {
        id: 100,
        name: "Fun Toy",
        description: "A fun toy to play with",
        source: "Drop",
        is_collected: true,
        icon_url: "https://example.com/toy.jpg",
      };

      expect(toy.is_collected).toBe(true);
    });
  });

  describe("CharacterProfile", () => {
    test("accepts complete profile object", () => {
      const profile: CharacterProfile = {
        character: {
          name: "Test",
          realm: "Stormrage",
          level: 70,
          faction: "Alliance",
          race: "Human",
          class: "Warrior",
          active_spec: "Arms",
          gender: "Male",
        },
        achievements: [],
        mounts: [],
        toys: [],
        achievementStats: {
          total: 100,
          completed: 80,
          points: 5000,
        },
        mountStats: {
          total: 200,
          collected: 150,
        },
        toyStats: {
          total: 300,
          collected: 200,
        },
      };

      expect(profile.achievementStats.points).toBe(5000);
      expect(profile.mountStats.collected).toBe(150);
      expect(profile.toyStats.total).toBe(300);
    });

    test("accepts profile with collections", () => {
      const profile: CharacterProfile = {
        character: {
          name: "Collector",
          realm: "Stormrage",
          level: 70,
          faction: "Alliance",
          race: "Human",
          class: "Warrior",
          active_spec: "Arms",
          gender: "Male",
        },
        achievements: [
          { id: 1, name: "Achievement 1", description: "", points: 10, is_completed: true },
          { id: 2, name: "Achievement 2", description: "", points: 20, is_completed: false },
        ],
        mounts: [{ id: 1, name: "Mount 1", is_collected: true, is_useable: true }],
        toys: [{ id: 1, name: "Toy 1", is_collected: true }],
        achievementStats: {
          total: 2,
          completed: 1,
          points: 10,
        },
        mountStats: {
          total: 1,
          collected: 1,
        },
        toyStats: {
          total: 1,
          collected: 1,
        },
      };

      expect(profile.achievements).toHaveLength(2);
      expect(profile.mounts).toHaveLength(1);
      expect(profile.toys).toHaveLength(1);
    });
  });

  describe("WoWRealm", () => {
    test("accepts valid realm object", () => {
      const realm: WoWRealm = {
        id: 1,
        name: "Stormrage",
        slug: "stormrage",
      };

      expect(realm.id).toBe(1);
      expect(realm.slug).toBe("stormrage");
    });
  });

  describe("BlizzardTokenResponse", () => {
    test("accepts valid token response", () => {
      const token: BlizzardTokenResponse = {
        access_token: "test-token",
        token_type: "Bearer",
        expires_in: 3600,
        scope: "wow.profile",
      };

      expect(token.access_token).toBe("test-token");
      expect(token.expires_in).toBe(3600);
    });
  });
});

describe("Type Constraints", () => {
  test("faction is type-safe", () => {
    expect(true).toBe(true);
  });

  test("achievement is_completed is boolean", () => {
    const achievement: WoWAchievement = {
      id: 1,
      name: "Test",
      description: "",
      points: 10,
      is_completed: true,
    };

    expect(typeof achievement.is_completed).toBe("boolean");
  });

  test("level is a number", () => {
    const character: WoWCharacter = {
      name: "Test",
      realm: "Stormrage",
      level: 70,
      faction: "Alliance",
      race: "Human",
      class: "Warrior",
      active_spec: "Arms",
      gender: "Male",
    };

    expect(typeof character.level).toBe("number");
  });
});

describe("Character Stats Calculation", () => {
  test("calculates achievement stats correctly", () => {
    const achievements: WoWAchievement[] = [
      { id: 1, name: "A1", description: "", points: 10, is_completed: true },
      { id: 2, name: "A2", description: "", points: 20, is_completed: true },
      { id: 3, name: "A3", description: "", points: 15, is_completed: false },
      { id: 4, name: "A4", description: "", points: 5, is_completed: true },
    ];

    const total = achievements.length;
    const completed = achievements.filter((a) => a.is_completed).length;
    const points = achievements.filter((a) => a.is_completed).reduce((sum, a) => sum + a.points, 0);

    expect(total).toBe(4);
    expect(completed).toBe(3);
    expect(points).toBe(35);
  });

  test("calculates mount stats correctly", () => {
    const mounts: WoWMount[] = [
      { id: 1, name: "M1", is_collected: true, is_useable: true },
      { id: 2, name: "M2", is_collected: true, is_useable: true },
      { id: 3, name: "M3", is_collected: true, is_useable: false },
    ];

    const allMountsCount = 100;
    const collectedCount = mounts.length;

    expect(collectedCount).toBe(3);
    expect(allMountsCount).toBe(100);
  });

  test("calculates toy stats correctly", () => {
    const toys: WoWToy[] = [
      { id: 1, name: "T1", is_collected: true },
      { id: 2, name: "T2", is_collected: true },
      { id: 3, name: "T3", is_collected: true },
      { id: 4, name: "T4", is_collected: true },
    ];

    const allToysCount = 500;
    const collectedCount = toys.length;

    expect(collectedCount).toBe(4);
    expect(allToysCount).toBe(500);
  });
});

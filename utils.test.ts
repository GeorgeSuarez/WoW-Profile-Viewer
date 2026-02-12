import { test, expect, describe } from "bun:test";

// Copy of getItemQuality function for testing
function getItemQuality(name: string, index: number): string {
  const legendaryItems = [
    'Thunderfury', 'Sulfuras', 'Ashbringer', 'Warglaives', 'Thori\'dal',
    'Val\'anyr', 'Shadowmourne', 'Dragonwrath', 'Fangs', 'Golad', 'Tiriosh'
  ];
  
  const epicIndicators = ['Reins', 'Drake', 'Phoenix', 'Raven', 'Swift'];
  
  if (legendaryItems.some(item => name.toLowerCase().includes(item.toLowerCase()))) {
    return 'legendary';
  }
  
  if (epicIndicators.some(item => name.toLowerCase().includes(item.toLowerCase()))) {
    return 'epic';
  }
  
  const qualities = ['common', 'uncommon', 'rare', 'epic', 'legendary'];
  return qualities[index % qualities.length] ?? 'common';
}

describe("getItemQuality", () => {
  test("returns legendary for legendary items", () => {
    expect(getItemQuality("Thunderfury, Blessed Blade of the Windseeker", 0)).toBe("legendary");
    expect(getItemQuality("Sulfuras, Hand of Ragnaros", 0)).toBe("legendary");
    expect(getItemQuality("Ashbringer", 0)).toBe("legendary");
    expect(getItemQuality("Warglaives of Azzinoth", 0)).toBe("legendary");
    expect(getItemQuality("Thori'dal, the Stars' Fury", 0)).toBe("legendary");
    expect(getItemQuality("Val'anyr, Hammer of Ancient Kings", 0)).toBe("legendary");
    expect(getItemQuality("Shadowmourne", 0)).toBe("legendary");
    expect(getItemQuality("Dragonwrath, Tarecgosa's Rest", 0)).toBe("legendary");
    expect(getItemQuality("Fangs of the Father", 0)).toBe("legendary");
    expect(getItemQuality("Golad, Twilight of Aspects", 0)).toBe("legendary");
    expect(getItemQuality("Tiriosh, Nightmare of Ages", 0)).toBe("legendary");
  });

  test("returns epic for epic indicators", () => {
    expect(getItemQuality("Reins of the Onyxian Drake", 0)).toBe("epic");
    expect(getItemQuality("Reins of the Raven Lord", 0)).toBe("epic");
    expect(getItemQuality("Ashes of Al'ar Phoenix", 0)).toBe("epic");
    expect(getItemQuality("Swift Zulian Tiger", 0)).toBe("epic");
  });

  test("distributes qualities based on index for regular items", () => {
    expect(getItemQuality("Regular Item 1", 0)).toBe("common");
    expect(getItemQuality("Regular Item 2", 1)).toBe("uncommon");
    expect(getItemQuality("Regular Item 3", 2)).toBe("rare");
    expect(getItemQuality("Regular Item 4", 3)).toBe("epic");
    expect(getItemQuality("Regular Item 5", 4)).toBe("legendary");
    expect(getItemQuality("Regular Item 6", 5)).toBe("common");
  });

  test("case insensitive matching for legendary items", () => {
    expect(getItemQuality("thunderfury", 0)).toBe("legendary");
    expect(getItemQuality("THUNDERFURY", 0)).toBe("legendary");
    expect(getItemQuality("ThunderFury", 0)).toBe("legendary");
  });

  test("case insensitive matching for epic indicators", () => {
    expect(getItemQuality("reins of something", 0)).toBe("epic");
    expect(getItemQuality("REINS OF SOMETHING", 0)).toBe("epic");
    expect(getItemQuality("Reins Of Something", 0)).toBe("epic");
  });
});

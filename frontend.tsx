import React, { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import type { CharacterProfile, WoWRealm } from "./types";
import { US_REALMS } from "./realms-data";
import "./styles.css";

const root = createRoot(document.getElementById("root")!);

function ParticlesBackground() {
  return (
    <div className="particles-container">
      {[...Array(8)].map((_, i) => (
        <div key={i} className="particle" />
      ))}
    </div>
  );
}

function RuneDecorations() {
  return (
    <>
      <div className="rune-decoration top-left">᚛</div>
      <div className="rune-decoration bottom-right">᚜</div>
    </>
  );
}

function RealmDropdown({
  value,
  onChange,
}: {
  value: string;
  onChange: (realm: string) => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [filter, setFilter] = useState(value);
  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Filter realms based on input
  const filteredRealms = US_REALMS.filter(realm =>
    realm.name.toLowerCase().includes(filter.toLowerCase())
  );

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Update filter when value prop changes
  useEffect(() => {
    setFilter(value);
  }, [value]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setFilter(newValue);
    onChange(newValue);
    setIsOpen(true);
    setHighlightedIndex(0);
  };

  const handleSelectRealm = (realmName: string) => {
    onChange(realmName);
    setFilter(realmName);
    setIsOpen(false);
    inputRef.current?.blur();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isOpen) return;

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setHighlightedIndex(prev => 
          prev < filteredRealms.length - 1 ? prev + 1 : prev
        );
        break;
      case "ArrowUp":
        e.preventDefault();
        setHighlightedIndex(prev => prev > 0 ? prev - 1 : 0);
        break;
      case "Enter":
        e.preventDefault();
        if (filteredRealms[highlightedIndex]) {
          handleSelectRealm(filteredRealms[highlightedIndex].name);
        }
        break;
      case "Escape":
        setIsOpen(false);
        break;
    }
  };

  return (
    <div className="realm-dropdown-container" ref={containerRef}>
      <div className="realm-input-wrapper">
        <input
          ref={inputRef}
          type="text"
          placeholder="Select Realm..."
          value={filter}
          onChange={handleInputChange}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          className="realm-input"
          autoComplete="off"
        />
        <span className={`realm-dropdown-arrow ${isOpen ? "open" : ""}`}>▼</span>
      </div>
      
      {isOpen && filteredRealms.length > 0 && (
        <div className="realm-dropdown-list">
          {filteredRealms.map((realm, index) => (
            <div
              key={realm.id}
              className={`realm-dropdown-item ${index === highlightedIndex ? "highlighted" : ""}`}
              onClick={() => handleSelectRealm(realm.name)}
              onMouseEnter={() => setHighlightedIndex(index)}
            >
              <span className="realm-name">{realm.name}</span>
              <span className="realm-category">{realm.category}</span>
            </div>
          ))}
        </div>
      )}
      
      {isOpen && filter && filteredRealms.length === 0 && (
        <div className="realm-dropdown-empty">
          No realms found matching "{filter}"
        </div>
      )}
    </div>
  );
}

// Get quality class based on item characteristics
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
  
  // Distribute qualities based on index for variety
  const qualities = ['common', 'uncommon', 'rare', 'epic', 'legendary'];
  return qualities[index % qualities.length] ?? 'common';
}

function App() {
  const [realm, setRealm] = useState("");
  const [characterName, setCharacterName] = useState("");
  const [profile, setProfile] = useState<CharacterProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!realm.trim() || !characterName.trim()) return;

    setLoading(true);
    setError(null);
    setProfile(null);

    try {
      const response = await fetch(
        `/api/character/${encodeURIComponent(realm)}/${encodeURIComponent(characterName)}`,
      );
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch character data");
      }

      setProfile(data);
    } catch (err: any) {
      setError(err.message || "An error occurred while fetching the character");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <ParticlesBackground />
      <RuneDecorations />
      
      <header className="header">
        <h1>WoW Profile Viewer</h1>
        <form onSubmit={handleSearch} className="search-container">
          <RealmDropdown value={realm} onChange={setRealm} />
          <input
            type="text"
            placeholder="Character Name"
            value={characterName}
            onChange={(e) => setCharacterName(e.target.value)}
          />
          <button
            type="submit"
            disabled={loading || !realm.trim() || !characterName.trim()}
          >
            {loading ? "Searching..." : "Search"}
          </button>
        </form>
      </header>

      <main className="main-content">
        {loading && (
          <div className="loading">
            <div className="loading-rune"></div>
            <p>Summoning character data from the Twisting Nether...</p>
          </div>
        )}

        {error && (
          <div className="error">
            <h2>⚠ The Spirits Are Silent</h2>
            <p>{error}</p>
          </div>
        )}

        {!loading && !error && !profile && (
          <div className="welcome">
            <h2>Welcome, Champion</h2>
            <p>
              Enter a realm and character name to reveal their legendary achievements,
              prized mounts, and treasured toys from across Azeroth.
            </p>
          </div>
        )}

        {profile && !loading && <CharacterDisplay profile={profile} />}
      </main>
    </div>
  );
}

function CharacterDisplay({ profile }: { profile: CharacterProfile }) {
  const {
    character,
    achievementStats,
    mountStats,
    toyStats,
    achievements,
    mounts,
    toys,
  } = profile;

  const factionName = character.faction.toLowerCase();

  return (
    <div className="character-profile">
      <div className="character-header">
        <div className={`character-avatar ${factionName}`}>
          {character.profile_image_url ? (
            <img 
              src={character.profile_image_url} 
              alt={character.name}
              className="character-profile-img"
              onError={(e) => {
                // Fallback to initial if image fails to load
                (e.target as HTMLImageElement).style.display = 'none';
                (e.target as HTMLImageElement).parentElement!.setAttribute('data-fallback', character.name.charAt(0));
              }}
            />
          ) : (
            character.name.charAt(0)
          )}
        </div>
        <div className="character-info">
          <h2>
            {character.name}
            <span className={`faction-badge ${factionName}`}>
              {character.faction}
            </span>
          </h2>
          <p>
            <span className="level">Level {character.level}</span> •{" "}
            {character.race} {character.class}
            {character.active_spec && ` (${character.active_spec})`} •{" "}
            {character.realm}
          </p>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard
          title="Achievement Points"
          value={achievementStats.points}
          details={`${achievementStats.completed} of ${achievementStats.total} completed`}
          icon="✦"
        />
        <StatCard
          title="Mounts Collected"
          value={mountStats.collected}
          details={`of ${mountStats.total} total mounts`}
          icon="🐎"
        />
        <StatCard
          title="Toys Collected"
          value={toyStats.collected}
          details={`of ${toyStats.total} total toys`}
          icon="🎲"
        />
      </div>

      <div className="collections-container">
        <CollectionPanel
          type="achievements"
          title="Achievements"
          icon="🏆"
          current={achievementStats.completed}
          total={achievementStats.total}
          items={achievements
            .filter((a) => a.is_completed)
            .sort(
              (a, b) =>
                (b.completed_timestamp || 0) - (a.completed_timestamp || 0),
            )
            .slice(0, 15)
            .map((a, index) => ({
              id: a.id,
              name: a.name,
              description: a.category || "General",
              meta: `${a.points} pts`,
              icon: "🏆",
              image_url: a.icon_url,
              quality: getItemQuality(a.name, index),
            }))}
        />

        <CollectionPanel
          type="mounts"
          title="Mounts"
          icon="🐎"
          current={mountStats.collected}
          total={mountStats.total}
          items={mounts.slice(0, 15).map((m, index) => ({
            id: m.id,
            name: m.name,
            description: m.source || "Unknown Source",
            icon: "🐎",
            image_url: m.image_url,
            quality: getItemQuality(m.name, index),
          }))}
        />

        <CollectionPanel
          type="toys"
          title="Toys"
          icon="🎲"
          current={toyStats.collected}
          total={toyStats.total}
          items={toys.slice(0, 15).map((t, index) => ({
            id: t.id,
            name: t.name,
            description: t.source || "Unknown Source",
            icon: "🎲",
            image_url: t.icon_url,
            quality: getItemQuality(t.name, index),
          }))}
        />
      </div>
    </div>
  );
}

function StatCard({
  title,
  value,
  details,
  icon,
}: {
  title: string;
  value: number;
  details: string;
  icon: string;
}) {
  return (
    <div className="stat-card">
      <h3>{icon} {title}</h3>
      <div className="stat-value">{value.toLocaleString()}</div>
      <div className="stat-details">{details}</div>
    </div>
  );
}

function CollectionPanel({
  type,
  title,
  icon,
  current,
  total,
  items,
}: {
  type: 'achievements' | 'mounts' | 'toys';
  title: string;
  icon: string;
  current: number;
  total: number;
  items: { id: number; name: string; description: string; meta?: string; icon: string; image_url?: string; quality?: string }[];
}) {
  const qualityLabels: Record<string, string> = {
    poor: 'Poor',
    common: 'Common',
    uncommon: 'Uncommon',
    rare: 'Rare',
    epic: 'Epic',
    legendary: 'Legendary',
    artifact: 'Artifact',
  };

  return (
    <div className={`collection-panel ${type}`}>
      <div className="collection-panel-header">
        <div className="collection-panel-title">
          <span className="icon">{icon}</span>
          <h3>{title}</h3>
        </div>
        <div className="collection-panel-count">
          <span className="current">{current.toLocaleString()}</span>
          <span> / {total.toLocaleString()}</span>
        </div>
      </div>
      
      <div className="collection-list">
        {items.length === 0 ? (
          <div className="empty-collection">
            <div className="empty-collection-icon">📭</div>
            <p>No items collected</p>
          </div>
        ) : (
          items.map((item, index) => (
            <div 
              key={item.id} 
              className={`collection-card quality-${item.quality || 'common'}`}
              style={{ animationDelay: `${index * 0.03}s` }}
            >
              {(item.image_url || type !== 'achievements') && (
                <div className="collection-card-icon">
                  {item.image_url ? (
                    <img src={item.image_url} alt={item.name} />
                  ) : (
                    item.icon
                  )}
                </div>
              )}
              <div className="collection-card-content">
                <div className={`collection-card-name quality-text-${item.quality || 'common'}`}>
                  {item.name}
                </div>
                <div className="collection-card-meta">
                  {item.quality && item.quality !== 'common' && (
                    <span className={`quality-badge ${item.quality}`}>
                      {qualityLabels[item.quality]}
                    </span>
                  )}
                  <span>{item.description}</span>
                </div>
              </div>
              {item.meta && <div className="achievement-points">{item.meta}</div>}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

root.render(<App />);

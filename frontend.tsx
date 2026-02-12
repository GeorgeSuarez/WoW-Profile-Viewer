import React, { useState, useEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import type { CharacterProfile, WoWRealm, WoWAchievement, WoWMount, WoWToy } from "./types";
import { US_REALMS } from "./realms-data";
import "./styles.css";

const root = createRoot(document.getElementById("root")!);

type Page = 'overview' | 'achievements' | 'mounts' | 'toys';

// Hook to refresh Wowhead tooltips when content changes
declare global {
  interface Window {
    $WowheadPower?: {
      refreshLinks?: () => void;
    };
  }
}

function useWowheadTooltips(dependencies: unknown[]) {
  useEffect(() => {
    // Give React time to render, then refresh tooltips
    const timer = setTimeout(() => {
      if (typeof window !== 'undefined' && window.$WowheadPower?.refreshLinks) {
        window.$WowheadPower.refreshLinks();
      }
    }, 100);
    return () => clearTimeout(timer);
  }, dependencies);
}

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

function Navigation({ currentPage, onPageChange, profile }: { 
  currentPage: Page; 
  onPageChange: (page: Page) => void;
  profile: CharacterProfile | null;
}) {
  if (!profile) return null;

  const navItems: { id: Page; label: string; count: number }[] = [
    { id: 'overview', label: 'Overview', count: 0 },
    { id: 'achievements', label: 'Achievements', count: profile.achievementStats.completed },
    { id: 'mounts', label: 'Mounts', count: profile.mountStats.collected },
    { id: 'toys', label: 'Toys', count: profile.toyStats.collected },
  ];

  return (
    <nav className="main-navigation">
      <div className="nav-container">
        {navItems.map((item) => (
          <button
            key={item.id}
            className={`nav-item ${currentPage === item.id ? 'active' : ''}`}
            onClick={() => onPageChange(item.id)}
          >
            <span className="nav-label">{item.label}</span>
            {item.count > 0 && <span className="nav-count">{item.count.toLocaleString()}</span>}
          </button>
        ))}
      </div>
    </nav>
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

  const filteredRealms = US_REALMS.filter(realm =>
    realm.name.toLowerCase().includes(filter.toLowerCase())
  );

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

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
        setHighlightedIndex(prev => prev < filteredRealms.length - 1 ? prev + 1 : prev);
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

export function getItemQuality(name: string, index: number): string {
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

function StatCard({ title, value, details, icon }: {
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

function OverviewPage({ profile }: { profile: CharacterProfile }) {
  const { character, achievementStats, mountStats, toyStats, achievements, mounts, toys } = profile;
  const factionName = character.faction.toLowerCase();

  const recentAchievements = achievements
    .filter((a) => a.is_completed)
    .sort((a, b) => (b.completed_timestamp || 0) - (a.completed_timestamp || 0))
    .slice(0, 5);

  useWowheadTooltips([recentAchievements]);

  return (
    <div className="overview-page">
      <div className="character-header">
        <div className={`character-avatar ${factionName}`}>
          {character.profile_image_url ? (
            <img 
              src={character.profile_image_url} 
              alt={character.name}
              className="character-profile-img"
              onError={(e) => {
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
            <span className={`faction-badge ${factionName}`}>{character.faction}</span>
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
        <StatCard title="Achievement Points" value={achievementStats.points} details={`${achievementStats.completed} of ${achievementStats.total} completed`} icon="✦" />
        <StatCard title="Mounts Collected" value={mountStats.collected} details={`of ${mountStats.total} total mounts`} icon="🐎" />
        <StatCard title="Toys Collected" value={toyStats.collected} details={`of ${toyStats.total} total toys`} icon="🎲" />
      </div>

      {recentAchievements.length > 0 && (
        <div className="recent-achievements">
          <h3>Recently Completed Achievements</h3>
          <div className="recent-list">
            {recentAchievements.map((a, i) => (
              <a 
                key={a.id} 
                href={`https://www.wowhead.com/achievement=${a.id}`}
                className={`recent-item quality-${getItemQuality(a.name, i)}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <div className="recent-item-main">
                  <span className="recent-name">{a.name}</span>
                  <span className="recent-points">{a.points} pts</span>
                </div>
                {a.completed_timestamp && (
                  <span className="recent-date">
                    {new Date(a.completed_timestamp).toLocaleDateString()}
                  </span>
                )}
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function AchievementsPage({ achievements, stats }: { achievements: WoWAchievement[]; stats: CharacterProfile['achievementStats'] }) {
  const [filter, setFilter] = useState<'all' | 'completed' | 'incomplete'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedExpansions, setExpandedExpansions] = useState<Set<string>>(new Set());
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());

  // Define expansion order for sorting (newest to oldest)
  const expansionOrder = [
    'The War Within',
    'Dragonflight', 
    'Shadowlands',
    'Battle for Azeroth',
    'Legion',
    'Warlords of Draenor',
    'Mists of Pandaria',
    'Cataclysm',
    'Wrath of the Lich King',
    'The Burning Crusade',
    'Classic'
  ];

  // Filter achievements
  const filteredAchievements = achievements
    .filter(a => {
      if (filter === 'completed') return a.is_completed;
      if (filter === 'incomplete') return !a.is_completed;
      return true;
    })
    .filter(a => a.name.toLowerCase().includes(searchTerm.toLowerCase()));

  // Group achievements by expansion first
  const achievementsByExpansion = filteredAchievements.reduce((acc, achievement) => {
    const expansion = achievement.expansion || 'Other';
    if (!acc[expansion]) {
      acc[expansion] = [];
    }
    acc[expansion].push(achievement);
    return acc;
  }, {} as Record<string, WoWAchievement[]>);

  // Sort expansions by defined order
  const sortedExpansions = Object.keys(achievementsByExpansion).sort((a, b) => {
    const indexA = expansionOrder.indexOf(a);
    const indexB = expansionOrder.indexOf(b);
    if (indexA === -1 && indexB === -1) return a.localeCompare(b);
    if (indexA === -1) return 1;
    if (indexB === -1) return -1;
    return indexA - indexB;
  });

  // For each expansion, group by category
  const getAchievementsByCategory = (expansionAchievements: WoWAchievement[]) => {
    const byCategory = expansionAchievements.reduce((acc, achievement) => {
      const category = achievement.category || 'General';
      if (!acc[category]) {
        acc[category] = [];
      }
      acc[category].push(achievement);
      return acc;
    }, {} as Record<string, WoWAchievement[]>);

    // Sort categories alphabetically
    return Object.keys(byCategory).sort().map(category => ({
      category,
      achievements: byCategory[category]
    }));
  };

  const toggleExpansion = (expansion: string) => {
    const newExpanded = new Set(expandedExpansions);
    if (newExpanded.has(expansion)) {
      newExpanded.delete(expansion);
    } else {
      newExpanded.add(expansion);
    }
    setExpandedExpansions(newExpanded);
  };

  const toggleCategory = (key: string) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(key)) {
      newExpanded.delete(key);
    } else {
      newExpanded.add(key);
    }
    setExpandedCategories(newExpanded);
  };

  const completionPercentage = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

  useWowheadTooltips([filteredAchievements, filter, searchTerm]);

  return (
    <div className="achievements-page">
      <div className="page-header">
        <h2>Achievements</h2>
        <div className="achievement-progress">
          <div className="progress-bar">
            <div className="progress-fill" style={{ width: `${completionPercentage}%` }} />
          </div>
          <span className="progress-text">{stats.completed} / {stats.total} ({completionPercentage}%)</span>
        </div>
      </div>

      <div className="page-filters">
        <input
          type="text"
          placeholder="Search achievements..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
        />
        <div className="filter-buttons">
          <button className={filter === 'all' ? 'active' : ''} onClick={() => setFilter('all')}>All</button>
          <button className={filter === 'completed' ? 'active' : ''} onClick={() => setFilter('completed')}>Completed</button>
          <button className={filter === 'incomplete' ? 'active' : ''} onClick={() => setFilter('incomplete')}>Incomplete</button>
        </div>
      </div>

      <div className="achievements-expansions">
        {sortedExpansions.length === 0 ? (
          <div className="empty-state">
            <p>No achievements found matching your criteria.</p>
          </div>
        ) : (
          sortedExpansions.map(expansion => {
            const expansionAchievements = achievementsByExpansion[expansion] || [];
            const completedCount = expansionAchievements.filter(a => a.is_completed).length;
            const isExpanded = expandedExpansions.has(expansion);
            const achievementsByCategory = getAchievementsByCategory(expansionAchievements);

            return (
              <div key={expansion} className="achievement-expansion-section">
                <button 
                  className="expansion-header-main"
                  onClick={() => toggleExpansion(expansion)}
                >
                  <span className="expansion-toggle">{isExpanded ? '▼' : '▶'}</span>
                  <h3 className="expansion-name-main">{expansion}</h3>
                  <span className="expansion-count-main">
                    {completedCount} / {expansionAchievements.length}
                  </span>
                </button>
                
                {isExpanded && (
                  <div className="expansion-content">
                    {achievementsByCategory.map(({ category, achievements: categoryAchievements }) => {
                      const categoryKey = `${expansion}-${category}`;
                      const isCategoryExpanded = expandedCategories.has(categoryKey);
                      const categoryCompleted = categoryAchievements?.filter(a => a.is_completed).length ?? 0;
                      
                      return (
                        <div key={category} className="category-section">
                          <button 
                            className="category-header-sub"
                            onClick={() => toggleCategory(categoryKey)}
                          >
                            <span className="category-toggle">{isCategoryExpanded ? '▼' : '▶'}</span>
                            <span className="category-name-sub">{category}</span>
                            <span className="category-count-sub">
                              {categoryCompleted} / {categoryAchievements?.length ?? 0}
                            </span>
                          </button>
                          
                          {isCategoryExpanded && categoryAchievements && (
                            <div className="category-achievements-sub">
                              {categoryAchievements
                                .sort((a, b) => {
                                  if (a.is_completed !== b.is_completed) return b.is_completed ? 1 : -1;
                                  return (b.completed_timestamp || 0) - (a.completed_timestamp || 0);
                                })
                                .map((achievement, index) => (
                                  <AchievementCard key={achievement.id} achievement={achievement} index={index} />
                                ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

function AchievementCard({ achievement, index }: { achievement: WoWAchievement; index: number }) {
  return (
    <a 
      href={`https://www.wowhead.com/achievement=${achievement.id}`}
      className={`achievement-detail-card ${achievement.is_completed ? 'completed' : ''}`}
      target="_blank"
      rel="noopener noreferrer"
    >
      <div className="achievement-header">
        <h4 className={`quality-text-${getItemQuality(achievement.name, index)}`}>{achievement.name}</h4>
        <span className="achievement-points-badge">{achievement.points} pts</span>
      </div>
      <p className="achievement-description">{achievement.description}</p>
      <div className="achievement-footer">
        <span className="achievement-category">{achievement.category || 'General'}</span>
        {achievement.is_completed && achievement.completed_timestamp && (
          <span className="achievement-date">
            Completed {new Date(achievement.completed_timestamp).toLocaleDateString()}
          </span>
        )}
        {!achievement.is_completed && <span className="achievement-incomplete">Not Completed</span>}
      </div>
    </a>
  );
}

function MountsPage({ mounts, stats }: { mounts: WoWMount[]; stats: CharacterProfile['mountStats'] }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'quality'>('name');

  const filteredMounts = mounts
    .filter(m => m.name.toLowerCase().includes(searchTerm.toLowerCase()))
    .sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      return 0;
    });

  const mountTypes = {
    ground: mounts.filter(m => !m.description?.toLowerCase().includes('flying') && !m.description?.toLowerCase().includes('aquatic')).length,
    flying: mounts.filter(m => m.description?.toLowerCase().includes('flying')).length,
    aquatic: mounts.filter(m => m.description?.toLowerCase().includes('aquatic') || m.description?.toLowerCase().includes('water')).length,
  };

  useWowheadTooltips([filteredMounts, searchTerm, sortBy]);

  return (
    <div className="mounts-page">
      <div className="page-header">
        <h2>Mounts Collection</h2>
        <div className="mount-stats-summary">
          <div className="mount-type-stat">
            <span className="mount-type-label">Ground</span>
            <span className="mount-type-count">{mountTypes.ground}</span>
          </div>
          <div className="mount-type-stat">
            <span className="mount-type-label">Flying</span>
            <span className="mount-type-count">{mountTypes.flying}</span>
          </div>
          <div className="mount-type-stat">
            <span className="mount-type-label">Aquatic</span>
            <span className="mount-type-count">{mountTypes.aquatic}</span>
          </div>
          <div className="mount-total">
            <span>{stats.collected}</span> / {stats.total}
          </div>
        </div>
      </div>

      <div className="page-filters">
        <input
          type="text"
          placeholder="Search mounts..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
        />
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value as 'name' | 'quality')} className="sort-select">
          <option value="name">Sort by Name</option>
          <option value="quality">Sort by Quality</option>
        </select>
      </div>

      <div className="mounts-grid">
        {filteredMounts.length === 0 ? (
          <div className="empty-state">
            <p>No mounts found matching your search.</p>
          </div>
        ) : (
          filteredMounts.map((mount, index) => (
            <a 
              key={mount.id} 
              href={`https://www.wowhead.com/mount=${mount.id}`}
              className={`mount-card quality-${getItemQuality(mount.name, index)}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <div className="mount-content">
                <h4 className={`mount-name quality-text-${getItemQuality(mount.name, index)}`}>{mount.name}</h4>
                <p className="mount-description">{mount.description || 'No description available'}</p>
                <div className="mount-footer">
                  <span className="mount-source">{mount.source || 'Unknown Source'}</span>
                  {!mount.is_useable && <span className="mount-unusable">Requires Riding Skill</span>}
                </div>
              </div>
            </a>
          ))
        )}
      </div>
    </div>
  );
}

function ToysPage({ toys, stats }: { toys: WoWToy[]; stats: CharacterProfile['toyStats'] }) {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredToys = toys
    .filter(t => t.name.toLowerCase().includes(searchTerm.toLowerCase()))
    .sort((a, b) => a.name.localeCompare(b.name));

  const sourceGroups = filteredToys.reduce((acc, toy) => {
    const source = toy.source || 'Unknown';
    if (!acc[source]) acc[source] = [];
    acc[source].push(toy);
    return acc;
  }, {} as Record<string, WoWToy[]>);

  useWowheadTooltips([filteredToys, searchTerm]);

  return (
    <div className="toys-page">
      <div className="page-header">
        <h2>Toy Box</h2>
        <div className="toy-progress">
          <span className="toy-count">{stats.collected}</span>
          <span className="toy-total">of {stats.total} toys collected</span>
          <span className="toy-percentage">{Math.round((stats.collected / stats.total) * 100)}%</span>
        </div>
      </div>

      <div className="page-filters">
        <input
          type="text"
          placeholder="Search toys..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="search-input"
        />
      </div>

      <div className="toys-container">
        {filteredToys.length === 0 ? (
          <div className="empty-state">
            <p>No toys found matching your search.</p>
          </div>
        ) : (
          Object.entries(sourceGroups).map(([source, sourceToys]) => (
            <div key={source} className="toy-source-group">
              <h3 className="toy-source-header">{source}</h3>
              <div className="toys-list">
                {sourceToys.map((toy, index) => (
                  <a 
                    key={toy.id} 
                    href={`https://www.wowhead.com/toy=${toy.id}`}
                    className={`toy-card quality-${getItemQuality(toy.name, index)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    <h4 className={`toy-name quality-text-${getItemQuality(toy.name, index)}`}>{toy.name}</h4>
                    <p className="toy-description">{toy.description || 'No description available'}</p>
                  </a>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function App() {
  const [realm, setRealm] = useState("");
  const [characterName, setCharacterName] = useState("");
  const [profile, setProfile] = useState<CharacterProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState<Page>('overview');

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!realm.trim() || !characterName.trim()) return;

    setLoading(true);
    setError(null);
    setProfile(null);
    setCurrentPage('overview');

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

  const renderPage = () => {
    if (!profile) return null;

    switch (currentPage) {
      case 'achievements':
        return <AchievementsPage achievements={profile.achievements} stats={profile.achievementStats} />;
      case 'mounts':
        return <MountsPage mounts={profile.mounts} stats={profile.mountStats} />;
      case 'toys':
        return <ToysPage toys={profile.toys} stats={profile.toyStats} />;
      case 'overview':
      default:
        return <OverviewPage profile={profile} />;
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
          <button type="submit" disabled={loading || !realm.trim() || !characterName.trim()}>
            {loading ? "Searching..." : "Search"}
          </button>
        </form>
      </header>

      {profile && (
        <Navigation 
          currentPage={currentPage} 
          onPageChange={setCurrentPage} 
          profile={profile} 
        />
      )}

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

        {!loading && profile && renderPage()}
      </main>
    </div>
  );
}

root.render(<App />);

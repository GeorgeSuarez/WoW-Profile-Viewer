import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { CharacterProfile } from './types';
import './styles.css';

const root = createRoot(document.getElementById('root')!);

function App() {
  const [realm, setRealm] = useState('');
  const [characterName, setCharacterName] = useState('');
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
      const response = await fetch(`/api/character/${encodeURIComponent(realm)}/${encodeURIComponent(characterName)}`);
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch character data');
      }
      
      setProfile(data);
    } catch (err: any) {
      setError(err.message || 'An error occurred while fetching the character');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <header className="header">
        <h1>WoW Profile Viewer</h1>
        <form onSubmit={handleSearch} className="search-container">
          <input
            type="text"
            placeholder="Realm (e.g., Stormrage)"
            value={realm}
            onChange={(e) => setRealm(e.target.value)}
          />
          <input
            type="text"
            placeholder="Character Name"
            value={characterName}
            onChange={(e) => setCharacterName(e.target.value)}
          />
          <button type="submit" disabled={loading || !realm.trim() || !characterName.trim()}>
            {loading ? 'Searching...' : 'Search'}
          </button>
        </form>
      </header>

      <main className="main-content">
        {loading && (
          <div className="loading">
            <div className="loading-spinner"></div>
            <p>Loading character data...</p>
          </div>
        )}

        {error && (
          <div className="error">
            <h2>Error</h2>
            <p>{error}</p>
          </div>
        )}

        {!loading && !error && !profile && (
          <div className="welcome">
            <h2>Welcome to WoW Profile Viewer</h2>
            <p>Enter a realm and character name above to view their achievements, mounts, and toys.</p>
          </div>
        )}

        {profile && !loading && (
          <CharacterDisplay profile={profile} />
        )}
      </main>
    </div>
  );
}

function CharacterDisplay({ profile }: { profile: CharacterProfile }) {
  const { character, achievementStats, mountStats, toyStats, achievements, mounts, toys } = profile;

  return (
    <div className="character-profile">
      <div className="character-header">
        <div className={`character-avatar ${character.faction.toLowerCase()}`}>
          {character.name.charAt(0)}
        </div>
        <div className="character-info">
          <h2>{character.name}</h2>
          <p>
            <span className="level">Level {character.level}</span> • {character.race} {character.class}
            {character.active_spec && ` (${character.active_spec})`} • {character.realm}
          </p>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard 
          title="Achievement Points" 
          value={achievementStats.points} 
          details={`${achievementStats.completed} of ${achievementStats.total} completed`}
        />
        <StatCard 
          title="Mounts Collected" 
          value={mountStats.collected} 
          details={`of ${mountStats.total} total mounts`}
        />
        <StatCard 
          title="Toys Collected" 
          value={toyStats.collected} 
          details={`of ${toyStats.total} total toys`}
        />
      </div>

      <CollectionSection 
        title="Recent Achievements" 
        icon="🏆"
        items={achievements
          .filter(a => a.is_completed)
          .sort((a, b) => (b.completed_timestamp || 0) - (a.completed_timestamp || 0))
          .slice(0, 20)
          .map(a => ({
            id: a.id,
            name: a.name,
            description: `${a.points} points • ${a.category || 'General'}`,
            icon: '🏆'
          }))}
      />

      <CollectionSection 
        title={`Mounts (${mountStats.collected})`}
        icon="🐎"
        items={mounts.slice(0, 20).map(m => ({
          id: m.id,
          name: m.name,
          description: m.source || 'Unknown Source',
          icon: '🐎'
        }))}
      />

      <CollectionSection 
        title={`Toys (${toyStats.collected})`}
        icon="🎮"
        items={toys.slice(0, 20).map(t => ({
          id: t.id,
          name: t.name,
          description: t.source || 'Unknown Source',
          icon: '🎮'
        }))}
      />
    </div>
  );
}

function StatCard({ title, value, details }: { title: string; value: number; details: string }) {
  return (
    <div className="stat-card">
      <h3>{title}</h3>
      <div className="stat-value">{value.toLocaleString()}</div>
      <div className="stat-details">{details}</div>
    </div>
  );
}

function CollectionSection({ title, icon, items }: { 
  title: string; 
  icon: string;
  items: { id: number; name: string; description: string; icon: string }[];
}) {
  if (items.length === 0) {
    return (
      <div className="collection-section">
        <h3>{icon} {title}</h3>
        <p style={{ color: '#9ca3af', textAlign: 'center', padding: '2rem' }}>
          No items found in this collection.
        </p>
      </div>
    );
  }

  return (
    <div className="collection-section">
      <h3>{icon} {title}</h3>
      <div className="collection-grid">
        {items.map(item => (
          <div key={item.id} className="collection-item">
            <div className="item-icon">{item.icon}</div>
            <div className="item-info">
              <h4>{item.name}</h4>
              <p>{item.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

root.render(<App />);

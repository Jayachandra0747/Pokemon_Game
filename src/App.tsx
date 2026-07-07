import { useState, useEffect } from 'react';
import { fetchRandomPokemon } from './utils/pokeApi';
import type { Pokemon } from './utils/pokeApi';
import { BattleArena } from './components/BattleArena';
import { BattleControls } from './components/BattleControls';
import { BattleLog } from './components/BattleLog';
import type { LogLine } from './components/BattleLog';
import { audio } from './utils/audio';

function App() {
  const [pokemon1, setPokemon1] = useState<Pokemon | null>(null);
  const [pokemon2, setPokemon2] = useState<Pokemon | null>(null);
  
  const [hp1, setHp1] = useState<number>(0);
  const [hp2, setHp2] = useState<number>(0);
  
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  
  // 'idle' | 'loading' | 'fighting' | 'finished'
  const [battleStatus, setBattleStatus] = useState<'idle' | 'loading' | 'fighting' | 'finished'>('idle');
  const [battleLog, setBattleLog] = useState<LogLine[]>([]);
  
  const [soundEnabled, setSoundEnabled] = useState<boolean>(true);
  
  const [animatingPlayer, setAnimatingPlayer] = useState<string>('idle');
  const [animatingOpponent, setAnimatingOpponent] = useState<string>('idle');

  // Synchronize audio manager with our setting
  useEffect(() => {
    audio.enabled = soundEnabled;
  }, [soundEnabled]);

  // Load initial Pokemon pair on mount
  useEffect(() => {
    drawNewPokemon();
  }, []);

  // Fetch two new random Pokemon
  const drawNewPokemon = async () => {
    setLoading(true);
    setError(null);
    setBattleStatus('idle');
    setAnimatingPlayer('idle');
    setAnimatingOpponent('idle');
    
    try {
      // Fetch both concurrently
      const [p1, p2] = await Promise.all([
        fetchRandomPokemon(),
        fetchRandomPokemon(),
      ]);

      setPokemon1(p1);
      setHp1(p1.maxHp);
      
      setPokemon2(p2);
      setHp2(p2.maxHp);
      
      setBattleLog([
        { text: `New challengers appeared!`, type: 'system' },
        { text: `${p1.name.toUpperCase()} (Type: ${p1.type.toUpperCase()}) vs ${p2.name.toUpperCase()} (Type: ${p2.type.toUpperCase()})`, type: 'default' },
        { text: `${p1.name.toUpperCase()} will use ${p1.activeMove.name.toUpperCase()} (Power: ${p1.activeMove.power})`, type: 'default' },
        { text: `${p2.name.toUpperCase()} will use ${p2.activeMove.name.toUpperCase()} (Power: ${p2.activeMove.power})`, type: 'default' },
      ]);
      
      audio.playSelect();
    } catch (err: any) {
      console.error(err);
      setError("Failed to fetch Pokémon from PokéAPI. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Run the animated battle simulation
  const startBattle = () => {
    if (!pokemon1 || !pokemon2) return;
    
    setBattleStatus('fighting');
    setBattleLog(prev => [...prev, { text: "Battle Begin!", type: 'system' }]);
    
    const power1 = pokemon1.activeMove.power;
    const power2 = pokemon2.activeMove.power;
    
    // Timeline of animations and logs
    if (power1 > power2) {
      // Player wins
      // T=0: Player attacks
      setAnimatingPlayer('attack');
      audio.playAttack();
      setBattleLog(prev => [...prev, { 
        text: `${pokemon1.name.toUpperCase()} uses ${pokemon1.activeMove.name.toUpperCase()}!`, 
        type: 'default' 
      }]);
      
      // T=500ms: Opponent takes damage
      setTimeout(() => {
        setAnimatingPlayer('idle');
        setAnimatingOpponent('blink');
        audio.playHit();
        setHp2(0);
        setBattleLog(prev => [...prev, { 
          text: `It deals massive damage to ${pokemon2.name.toUpperCase()}!`, 
          type: 'critical' 
        }]);
      }, 500);

      // T=1000ms: Opponent faints
      setTimeout(() => {
        setAnimatingOpponent('faint');
        audio.playFaint();
      }, 1000);

      // T=1800ms: Final outcome
      setTimeout(() => {
        setBattleLog(prev => [...prev, { 
          text: `${pokemon1.name.toUpperCase()} lands a decisive blow with ${pokemon1.activeMove.name.toUpperCase()} knocking out ${pokemon2.name.toUpperCase()}!`, 
          type: 'outcome' 
        }]);
        setBattleStatus('finished');
        audio.playVictory();
      }, 1800);
      
    } else if (power2 > power1) {
      // Opponent wins
      // T=0: Player attacks first but opponent survives with low health
      setAnimatingPlayer('attack');
      audio.playAttack();
      setBattleLog(prev => [...prev, { 
        text: `${pokemon1.name.toUpperCase()} uses ${pokemon1.activeMove.name.toUpperCase()}!`, 
        type: 'default' 
      }]);
      
      // T=500ms: Opponent takes hit, survives
      setTimeout(() => {
        setAnimatingPlayer('idle');
        setAnimatingOpponent('shake');
        audio.playHit();
        setHp2(prev => Math.floor(prev * 0.3)); // Opponent down to 30% HP
        setBattleLog(prev => [...prev, { 
          text: `It hit ${pokemon2.name.toUpperCase()}! But they held on!`, 
          type: 'default' 
        }]);
      }, 500);

      // T=1300ms: Opponent counterattacks
      setTimeout(() => {
        setAnimatingOpponent('attack');
        audio.playAttack();
        setBattleLog(prev => [...prev, { 
          text: `${pokemon2.name.toUpperCase()} counterattacks with ${pokemon2.activeMove.name.toUpperCase()}!`, 
          type: 'default' 
        }]);
      }, 1300);

      // T=1800ms: Player takes damage and faints
      setTimeout(() => {
        setAnimatingOpponent('idle');
        setAnimatingPlayer('blink');
        audio.playHit();
        setHp1(0);
      }, 1800);

      // T=2300ms: Player faints
      setTimeout(() => {
        setAnimatingPlayer('faint');
        audio.playFaint();
      }, 2300);

      // T=3000ms: Final outcome
      setTimeout(() => {
        setBattleLog(prev => [...prev, { 
          text: `${pokemon2.name.toUpperCase()} lands a decisive blow with ${pokemon2.activeMove.name.toUpperCase()} knocking out ${pokemon1.name.toUpperCase()}!`, 
          type: 'outcome' 
        }]);
        setBattleStatus('finished');
      }, 3000);
      
    } else {
      // Draw
      // T=0: Both charge
      setAnimatingPlayer('attack');
      setAnimatingOpponent('attack');
      audio.playAttack();
      setBattleLog(prev => [...prev, { 
        text: `Both Pokémon clash with full power!`, 
        type: 'default' 
      }]);

      // T=500ms: Impact on both
      setTimeout(() => {
        setAnimatingPlayer('shake');
        setAnimatingOpponent('shake');
        audio.playHit();
        setHp1(prev => Math.floor(prev * 0.2));
        setHp2(prev => Math.floor(prev * 0.2));
        setBattleLog(prev => [...prev, { 
          text: `Both attacks deal equal damage!`, 
          type: 'default' 
        }]);
      }, 500);

      // T=1200ms: Shake completes
      setTimeout(() => {
        setAnimatingPlayer('idle');
        setAnimatingOpponent('idle');
      }, 1200);

      // T=1800ms: Draw outcome
      setTimeout(() => {
        setBattleLog(prev => [...prev, { 
          text: `Draw! Both attacks are of equal strength (${power1}).`, 
          type: 'outcome' 
        }]);
        setBattleStatus('finished');
        audio.playFaint();
      }, 1800);
    }
  };

  // Reset the arena with the current pair
  const resetArena = () => {
    if (!pokemon1 || !pokemon2) return;
    setHp1(pokemon1.maxHp);
    setHp2(pokemon2.maxHp);
    setBattleStatus('idle');
    setAnimatingPlayer('idle');
    setAnimatingOpponent('idle');
    setBattleLog([
      { text: `Arena reset!`, type: 'system' },
      { text: `${pokemon1.name.toUpperCase()} vs ${pokemon2.name.toUpperCase()}`, type: 'default' },
    ]);
    audio.playSelect();
  };

  return (
    <div className="simulator-container">
      <header className="app-header">
        <h1>PokéBattle Arena</h1>
        <p>A Frontend Technical Challenge Pokémon Simulator</p>
      </header>

      {loading ? (
        <div className="glass-panel" style={{ height: '480px' }}>
          <div className="loader-wrapper">
            <div className="pokeball-spinner"></div>
            <p>Searching wild grass for Pokémon...</p>
          </div>
        </div>
      ) : error ? (
        <div className="glass-panel" style={{ height: '480px' }}>
          <div className="loader-wrapper">
            <div className="error-message">
              <p>{error}</p>
              <button type="button" className="btn btn-secondary" onClick={drawNewPokemon}>
                Retry Fetching
              </button>
            </div>
          </div>
        </div>
      ) : (
        <BattleArena
          pokemon1={pokemon1}
          pokemon2={pokemon2}
          hp1={hp1}
          hp2={hp2}
          animatingPlayer={animatingPlayer}
          animatingOpponent={animatingOpponent}
        />
      )}

      <BattleControls
        onDraw={drawNewPokemon}
        onBattle={startBattle}
        onReset={resetArena}
        loading={loading}
        battleStatus={battleStatus}
        soundEnabled={soundEnabled}
        setSoundEnabled={setSoundEnabled}
      />

      <BattleLog logs={battleLog} />
    </div>
  );
}

export default App;

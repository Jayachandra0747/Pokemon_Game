import React from 'react';
import type { Pokemon } from '../utils/pokeApi';
import { Heart } from 'lucide-react';

interface BattleArenaProps {
  pokemon1: Pokemon | null;
  pokemon2: Pokemon | null;
  hp1: number;
  hp2: number;
  animatingPlayer: string;
  animatingOpponent: string;
}

export const BattleArena: React.FC<BattleArenaProps> = ({
  pokemon1,
  pokemon2,
  hp1,
  hp2,
  animatingPlayer,
  animatingOpponent,
}) => {
  if (!pokemon1 || !pokemon2) return null;

  const getHpPercentage = (current: number, max: number) => {
    return Math.max(0, Math.min(100, (current / max) * 100));
  };

  const getHpClass = (percent: number) => {
    if (percent <= 20) return 'danger';
    if (percent <= 50) return 'warning';
    return '';
  };

  const pct1 = getHpPercentage(hp1, pokemon1.maxHp);
  const pct2 = getHpPercentage(hp2, pokemon2.maxHp);

  return (
    <div className="glass-panel battle-arena">
      {/* Opponent (Top Right) Platform */}
      <div className={`pokemon-platform platform-opponent type-glow-${pokemon2.type} ${
        animatingOpponent === 'attack' ? 'animate-attack-opponent' : 
        animatingOpponent === 'idle' ? 'animate-idle' : ''
      }`}>
        <div className="sprite-wrapper">
          <img
            src={pokemon2.frontSprite}
            alt={pokemon2.name}
            className={`pokemon-sprite ${
              animatingOpponent === 'shake' ? 'animate-shake' : ''
            } ${animatingOpponent === 'blink' ? 'animate-blink' : ''} ${
              animatingOpponent === 'faint' ? 'animate-faint' : ''
            }`}
          />
        </div>
        <div className="platform-shadow"></div>
      </div>

      {/* Opponent HUD (Top Left / Next to Opponent) */}
      <div className="pokemon-hud hud-opponent">
        <div className="hud-header">
          <span className="pokemon-name">{pokemon2.name}</span>
          <span className={`pokemon-type-badge type-badge-${pokemon2.type}`}>
            {pokemon2.type}
          </span>
        </div>
        
        {/* HP Bar */}
        <div className="hp-container">
          <div className="hp-bar-outer">
            <div 
              className={`hp-bar-inner ${getHpClass(pct2)}`} 
              style={{ width: `${pct2}%` }}
            ></div>
          </div>
          <div className="hp-stats">
            <span className="flex items-center gap-1">
              <Heart size={10} className="inline" /> HP
            </span>
            <span>{Math.round(hp2)} / {pokemon2.maxHp}</span>
          </div>
        </div>

        {/* Move Info */}
        <div className="hud-move">
          <span className="move-label">Selected Move</span>
          <div className="move-name-display">
            <span>{pokemon2.activeMove.name}</span>
            <span className="move-power-badge">PW:{pokemon2.activeMove.power}</span>
          </div>
        </div>
      </div>

      {/* Player (Bottom Left) Platform */}
      <div className={`pokemon-platform platform-player type-glow-${pokemon1.type} ${
        animatingPlayer === 'attack' ? 'animate-attack-player' : 
        animatingPlayer === 'idle' ? 'animate-idle' : ''
      }`}>
        <div className="sprite-wrapper">
          <img
            src={pokemon1.backSprite}
            alt={pokemon1.name}
            className={`pokemon-sprite ${
              animatingPlayer === 'shake' ? 'animate-shake' : ''
            } ${animatingPlayer === 'blink' ? 'animate-blink' : ''} ${
              animatingPlayer === 'faint' ? 'animate-faint' : ''
            }`}
          />
        </div>
        <div className="platform-shadow"></div>
      </div>

      {/* Player HUD (Bottom Right / Next to Player) */}
      <div className="pokemon-hud hud-player">
        <div className="hud-header">
          <span className="pokemon-name">{pokemon1.name}</span>
          <span className={`pokemon-type-badge type-badge-${pokemon1.type}`}>
            {pokemon1.type}
          </span>
        </div>
        
        {/* HP Bar */}
        <div className="hp-container">
          <div className="hp-bar-outer">
            <div 
              className={`hp-bar-inner ${getHpClass(pct1)}`} 
              style={{ width: `${pct1}%` }}
            ></div>
          </div>
          <div className="hp-stats">
            <span className="flex items-center gap-1">
              <Heart size={10} className="inline" /> HP
            </span>
            <span>{Math.round(hp1)} / {pokemon1.maxHp}</span>
          </div>
        </div>

        {/* Move Info */}
        <div className="hud-move">
          <span className="move-label">Selected Move</span>
          <div className="move-name-display">
            <span>{pokemon1.activeMove.name}</span>
            <span className="move-power-badge">PW:{pokemon1.activeMove.power}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

import React from 'react';
import { RefreshCw, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';

interface BattleControlsProps {
  onDraw: () => void;
  onBattle: () => void;
  onReset: () => void;
  loading: boolean;
  battleStatus: 'idle' | 'loading' | 'fighting' | 'finished';
  soundEnabled: boolean;
  setSoundEnabled: (v: boolean) => void;
}

export const BattleControls: React.FC<BattleControlsProps> = ({
  onDraw,
  onBattle,
  onReset,
  loading,
  battleStatus,
  soundEnabled,
  setSoundEnabled,
}) => {
  const isFighting = battleStatus === 'fighting';
  const isFinished = battleStatus === 'finished';
  
  return (
    <div className="glass-panel controls-panel">
      {/* Sound Toggle */}
      <button 
        type="button"
        className="btn btn-outline"
        onClick={() => setSoundEnabled(!soundEnabled)}
        title={soundEnabled ? "Mute Retro Sounds" : "Unmute Retro Sounds"}
        disabled={loading || isFighting}
      >
        {soundEnabled ? <Volume2 size={18} /> : <VolumeX size={18} />}
        <span>{soundEnabled ? "SFX On" : "SFX Off"}</span>
      </button>

      {/* Draw New Pokémon */}
      <button
        type="button"
        className="btn btn-secondary"
        onClick={onDraw}
        disabled={loading || isFighting}
      >
        <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
        <span>{loading ? "Finding Pokemon..." : "Draw Pokémon"}</span>
      </button>

      {/* Start Battle */}
      <button
        type="button"
        className="btn btn-primary"
        onClick={onBattle}
        disabled={loading || isFighting || isFinished || battleStatus === 'loading'}
      >
        <Play size={18} />
        <span>{isFighting ? "Fighting..." : "Start Battle!"}</span>
      </button>

      {/* Reset Arena */}
      <button
        type="button"
        className="btn btn-danger"
        onClick={onReset}
        disabled={loading || isFighting || (battleStatus === 'idle' && !isFinished)}
      >
        <RotateCcw size={18} />
        <span>Reset</span>
      </button>
    </div>
  );
};

import React, { useEffect, useRef } from 'react';
import { Terminal } from 'lucide-react';

export interface LogLine {
  text: string;
  type: 'system' | 'critical' | 'outcome' | 'default';
}

interface BattleLogProps {
  logs: LogLine[];
}

export const BattleLog: React.FC<BattleLogProps> = ({ logs }) => {
  const terminalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div className="glass-panel log-panel">
      <div className="log-title">
        <Terminal size={18} className="text-pink-500" />
        <span>Battle Log</span>
      </div>
      <div className="log-terminal" ref={terminalRef}>
        {logs.length === 0 ? (
          <div className="log-line system">&gt; Arena ready. Draw Pokémon to begin.</div>
        ) : (
          logs.map((log, index) => (
            <div key={index} className={`log-line ${log.type}`}>
              &gt; {log.text}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

import { useState, useEffect, useCallback } from 'react';
import KanbanBoard from './components/KanbanBoard';
import PomodoroTimer from './components/PomodoroTimer';

const getWindowAPI = () => {
  if (typeof window !== 'undefined' && window.electronAPI) {
    return window.electronAPI;
  }
  return {
    getWindowState: async () => ({ isAlwaysOnTop: true, opacity: 0.92 }),
    toggleAlwaysOnTop: async () => true,
    setOpacity: async () => 0.92,
    setWindowSize: async () => {},
  };
};

function App() {
  const { getWindowState, toggleAlwaysOnTop: toggleOnTop, setOpacity: setWinOpacity, setWindowSize } = getWindowAPI();
  const [isAlwaysOnTop, setIsAlwaysOnTop] = useState(true);
  const [opacity, setOpacity] = useState(0.92);
  const [pomodoro, setPomodoro] = useState<{ taskTitle: string; isMini: boolean } | null>(null);

  useEffect(() => {
    getWindowState().then((state: { isAlwaysOnTop: boolean; opacity: number }) => {
      setIsAlwaysOnTop(state.isAlwaysOnTop);
      setOpacity(state.opacity);
    });
  }, []);

  const handleToggleOnTop = () => {
    const next = !isAlwaysOnTop;
    setIsAlwaysOnTop(next);
    toggleOnTop(next);
  };

  const handleOpacityChange = (value: number) => {
    setOpacity(value);
    setWinOpacity(value);
  };

  const handleStartPomodoro = useCallback((taskTitle: string) => {
    setPomodoro({ taskTitle, isMini: false });
    setWindowSize(360, 620);
  }, [setWindowSize]);

  const handleStopPomodoro = useCallback(() => {
    setPomodoro(null);
    setWindowSize(360, 620);
  }, [setWindowSize]);

  const handleToggleMini = useCallback((mini: boolean) => {
    setPomodoro((prev) => prev ? { ...prev, isMini: mini } : null);
    setWindowSize(360, mini ? 52 : 620);
  }, [setWindowSize]);

  return (
    <div
      className="h-full flex flex-col bg-gray-950/85 backdrop-blur-xl rounded-2xl border border-white/10 shadow-2xl select-none"
      style={{ opacity }}
    >
      {!pomodoro && (
        <div
          className="flex items-center justify-between px-3 py-2 bg-white/[0.04] border-b border-white/5 rounded-t-2xl shrink-0"
          style={{ WebkitAppRegion: 'drag' } as React.CSSProperties}
        >
          <span className="text-white/70 text-[11px] font-semibold tracking-wider">
            看板
          </span>

          <div
            className="flex items-center gap-2"
            style={{ WebkitAppRegion: 'no-drag' } as React.CSSProperties}
          >
            <div className="flex items-center gap-1">
              <span className="text-white/25 text-[10px] w-7 text-right tabular-nums">
                {Math.round(opacity * 100)}%
              </span>
              <input
                type="range"
                min={0.3}
                max={1}
                step={0.05}
                value={opacity}
                onChange={(e) => handleOpacityChange(parseFloat(e.target.value))}
                className="w-14 h-[3px] accent-indigo-500 cursor-pointer"
              />
            </div>

            <button
              onClick={handleToggleOnTop}
              className={`text-[10px] px-2 py-0.5 rounded-full transition-colors ${
                isAlwaysOnTop
                  ? 'bg-indigo-600/80 text-white'
                  : 'bg-white/10 text-white/35 hover:bg-white/20'
              }`}
              title={isAlwaysOnTop ? '取消置顶' : '窗口置顶'}
            >
              {isAlwaysOnTop ? '已置顶' : '置顶'}
            </button>
          </div>
        </div>
      )}

      {pomodoro ? (
        <PomodoroTimer
          taskTitle={pomodoro.taskTitle}
          isMini={pomodoro.isMini}
          onStop={handleStopPomodoro}
          onToggleMini={handleToggleMini}
        />
      ) : (
        <KanbanBoard onStartPomodoro={handleStartPomodoro} />
      )}
    </div>
  );
}

export default App;

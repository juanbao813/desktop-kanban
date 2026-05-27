import { useState, useEffect, useRef, useCallback } from 'react';

interface Props {
  taskTitle: string;
  onStop: () => void;
  onToggleMini: (mini: boolean) => void;
  isMini: boolean;
}

const FOCUS_MINUTES = 25;

export default function PomodoroTimer({
  taskTitle,
  onStop,
  onToggleMini,
  isMini,
}: Props) {
  const [endTime, setEndTime] = useState<number>(Date.now() + FOCUS_MINUTES * 60 * 1000);
  const [paused, setPaused] = useState(false);
  const [pausedRemaining, setPausedRemaining] = useState<number>(FOCUS_MINUTES * 60 * 1000);
  const [remaining, setRemaining] = useState(FOCUS_MINUTES * 60 * 1000);
  const [finished, setFinished] = useState(false);
  const rafRef = useRef<number>(0);

  const tick = useCallback(() => {
    if (paused) return;
    const now = Date.now();
    const left = Math.max(0, endTime - now);
    setRemaining(left);
    if (left <= 0) {
      setFinished(true);
      onToggleMini(false);
    } else {
      rafRef.current = requestAnimationFrame(tick);
    }
  }, [endTime, paused, onToggleMini]);

  useEffect(() => {
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [tick]);

  const handlePause = () => {
    if (paused) {
      setEndTime(Date.now() + pausedRemaining);
      setPaused(false);
    } else {
      setPausedRemaining(remaining);
      setPaused(true);
    }
  };

  const handleAddTime = (minutes: number) => {
    setEndTime((prev) => prev + minutes * 60 * 1000);
  };

  const mins = Math.floor(remaining / 60000);
  const secs = Math.floor((remaining % 60000) / 1000);
  const total = FOCUS_MINUTES * 60 * 1000;
  const progress = ((total - remaining) / total) * 100;

  if (isMini) {
    return (
      <div className="h-full flex items-center justify-between px-3 bg-gray-950/90 backdrop-blur-xl rounded-2xl border border-white/10">
        <span className="text-white/50 text-[10px] truncate max-w-[120px]">{taskTitle}</span>
        <span className={`text-sm font-mono font-bold tabular-nums ${remaining < 60000 ? 'text-red-400' : 'text-white/80'}`}>
          {mins}:{secs.toString().padStart(2, '0')}
        </span>
        <div className="flex gap-1">
          <button
            onClick={handlePause}
            className="text-[10px] text-white/50 hover:text-white/80 px-1"
          >
            {paused ? '▶' : '⏸'}
          </button>
          <button
            onClick={() => onToggleMini(false)}
            className="text-[10px] text-white/50 hover:text-white/80 px-1"
          >
            □
          </button>
          <button
            onClick={onStop}
            className="text-[10px] text-red-400/50 hover:text-red-400 px-1"
          >
            ×
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 gap-4">
      {finished ? (
        <>
          <div className="text-3xl">✅</div>
          <p className="text-white/80 text-sm">专注完成！</p>
          <p className="text-white/30 text-[10px]">{taskTitle}</p>
          <button
            onClick={onStop}
            className="text-[11px] px-4 py-1.5 rounded-lg bg-indigo-600 text-white hover:bg-indigo-500"
          >
            返回看板
          </button>
        </>
      ) : (
        <>
          <p className="text-white/40 text-[10px] text-center truncate max-w-[250px]">
            专注中：{taskTitle}
          </p>

          {/* Timer display */}
          <span className={`text-5xl font-mono font-bold tabular-nums tracking-tight ${remaining < 60000 ? 'text-red-400' : 'text-white/90'}`}>
            {mins}:{secs.toString().padStart(2, '0')}
          </span>

          {/* Progress bar */}
          <div className="w-48 h-1 bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-indigo-500 rounded-full transition-all duration-1000"
              style={{ width: `${progress}%` }}
            />
          </div>

          {/* Controls */}
          <div className="flex gap-3 mt-2">
            <button
              onClick={handlePause}
              className="text-[11px] px-4 py-1.5 rounded-lg bg-white/10 text-white/70 hover:bg-white/20"
            >
              {paused ? '继续' : '暂停'}
            </button>
            <button
              onClick={() => handleAddTime(5)}
              className="text-[11px] px-3 py-1.5 rounded-lg bg-white/5 text-white/40 hover:bg-white/10"
            >
              +5分钟
            </button>
            <button
              onClick={() => onToggleMini(true)}
              className="text-[11px] px-3 py-1.5 rounded-lg bg-white/5 text-white/40 hover:bg-white/10"
            >
              折叠
            </button>
          </div>

          <button
            onClick={onStop}
            className="text-[10px] text-white/25 hover:text-red-400/60 mt-2"
          >
            结束专注
          </button>
        </>
      )}
    </div>
  );
}

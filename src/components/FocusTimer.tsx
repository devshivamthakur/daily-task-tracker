import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { FiClock, FiPause, FiPlay, FiRotateCcw } from "react-icons/fi";
import { toast } from "sonner";

const PRESETS = [
  { label: "Focus", minutes: 25 },
  { label: "Break", minutes: 5 },
];

export function FocusTimer() {
  const [minutes, setMinutes] = useState(25);
  const [left, setLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          setRunning(false);
          toast.success("Session complete — take a breath.");
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  const choose = (m: number) => {
    setMinutes(m);
    setLeft(m * 60);
    setRunning(false);
  };

  const reset = () => {
    setRunning(false);
    setLeft(minutes * 60);
  };

  const mm = String(Math.floor(left / 60)).padStart(2, "0");
  const ss = String(left % 60).padStart(2, "0");
  const progress = ((minutes * 60 - left) / (minutes * 60)) * 100;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="surface p-4"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <FiClock className="h-4 w-4 text-primary" />
          <h3 className="text-sm font-semibold">Focus timer</h3>
        </div>
        <div className="flex gap-1 rounded-lg bg-muted p-1">
          {PRESETS.map((p) => (
            <button
              key={p.label}
              onClick={() => choose(p.minutes)}
              aria-pressed={minutes === p.minutes}
              className={`min-h-11 rounded-md px-2.5 text-[11px] font-semibold transition-colors sm:min-h-8 ${
                minutes === p.minutes
                  ? "bg-card text-foreground shadow-soft"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <p className="num mt-4 text-center text-4xl font-bold leading-none tracking-tight sm:text-5xl">
        {mm}:{ss}
      </p>
      <p className="mt-2 text-center text-xs text-muted-foreground">
        {running
          ? "Stay with it — you've got this."
          : left === 0
            ? "Session finished."
            : "Ready when you are."}
      </p>

      <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-muted" aria-hidden="true">
        <div
          className="h-full rounded-full bg-primary transition-[width] duration-500"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="mt-4 flex gap-2">
        <button
          className="btn btn-primary flex-1"
          onClick={() => setRunning((r) => !r)}
          aria-label={running ? "Pause timer" : "Start timer"}
        >
          {running ? <FiPause className="h-4 w-4" /> : <FiPlay className="h-4 w-4" />}
          {running ? "Pause" : left === minutes * 60 ? "Start" : "Resume"}
        </button>
        <button className="icon-btn" onClick={reset} aria-label="Reset timer">
          <FiRotateCcw className="h-4 w-4" />
        </button>
      </div>
    </motion.div>
  );
}

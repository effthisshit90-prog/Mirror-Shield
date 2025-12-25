import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";

interface TerminalLogProps {
  logs: string[];
  isScanning: boolean;
}

export function TerminalLog({ logs, isScanning }: TerminalLogProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [displayLogs, setDisplayLogs] = useState<string[]>([]);

  // Simulate typing effect for logs
  useEffect(() => {
    if (logs.length > displayLogs.length) {
      const timeout = setTimeout(() => {
        setDisplayLogs(logs);
      }, 100); // Small delay to stagger updates
      return () => clearTimeout(timeout);
    }
  }, [logs, displayLogs]);

  // Auto scroll to bottom
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [displayLogs]);

  return (
    <div className="relative w-full h-64 bg-black/80 border border-primary/30 rounded-lg overflow-hidden font-mono text-sm shadow-[0_0_15px_rgba(0,0,0,0.5)]">
      {/* Header */}
      <div className="flex items-center px-4 py-2 bg-primary/10 border-b border-primary/20">
        <div className="flex space-x-2">
          <div className="w-3 h-3 rounded-full bg-red-500/50" />
          <div className="w-3 h-3 rounded-full bg-yellow-500/50" />
          <div className="w-3 h-3 rounded-full bg-green-500/50" />
        </div>
        <span className="ml-4 text-xs text-primary/60 uppercase tracking-widest">
          sys_diagnostic_terminal_v4.0.2
        </span>
      </div>

      {/* Content */}
      <div ref={scrollRef} className="p-4 h-[calc(100%-2.5rem)] overflow-y-auto space-y-1">
        {displayLogs.map((log, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-primary/80"
          >
            <span className="text-primary/40 mr-2">{">"}</span>
            {log}
          </motion.div>
        ))}
        {isScanning && (
          <motion.div
            animate={{ opacity: [0, 1, 0] }}
            transition={{ repeat: Infinity, duration: 0.8 }}
            className="w-2 h-4 bg-primary inline-block ml-2 align-middle"
          />
        )}
      </div>

      {/* CRT Scanline overlay */}
      <div className="absolute inset-0 pointer-events-none bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] z-10 bg-[length:100%_2px,3px_100%] opacity-20" />
    </div>
  );
}

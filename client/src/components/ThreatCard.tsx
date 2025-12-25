import { motion } from "framer-motion";
import { AlertTriangle, Wifi, Smartphone, Lock } from "lucide-react";

interface ThreatCardProps {
  threats: { type: string; source: string; details: string; }[];
  onReverse: () => void;
  isReversing: boolean;
}

export function ThreatCard({ threats, onReverse, isReversing }: ThreatCardProps) {
  if (threats.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-black/90 border-2 border-destructive rounded-xl p-6 shadow-[0_0_30px_rgba(239,68,68,0.2)] relative overflow-hidden"
    >
      {/* Header */}
      <div className="flex items-center justify-between mb-6 border-b border-destructive/30 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-destructive/10 rounded-lg animate-pulse">
            <AlertTriangle className="w-6 h-6 text-destructive" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-destructive tracking-widest">THREAT DETECTED</h3>
            <p className="text-xs text-destructive/70 font-mono">UNAUTHORIZED MIRRORING ACTIVE</p>
          </div>
        </div>
        <div className="px-3 py-1 bg-destructive/20 rounded border border-destructive/50 text-destructive text-xs font-bold animate-pulse">
          CRITICAL
        </div>
      </div>

      {/* Threats List */}
      <div className="space-y-4 mb-8">
        {threats.map((threat, i) => (
          <div key={i} className="flex flex-col md:flex-row md:items-center justify-between p-4 bg-destructive/5 rounded border border-destructive/20 hover:bg-destructive/10 transition-colors gap-4">
            <div className="flex items-center gap-4">
              {threat.type.includes('Mirror') ? <Smartphone className="w-5 h-5 text-destructive" /> : <Wifi className="w-5 h-5 text-destructive" />}
              <div>
                <div className="text-sm font-bold text-destructive/90">{threat.type}</div>
                <div className="text-xs font-mono text-destructive/60">{threat.source}</div>
              </div>
            </div>
            <div className="font-mono text-xs text-destructive/80 bg-black/50 px-2 py-1 rounded">
              {threat.details}
            </div>
          </div>
        ))}
      </div>

      {/* Action Button */}
      <button
        onClick={onReverse}
        disabled={isReversing}
        className="w-full group relative px-6 py-4 rounded bg-destructive text-white font-bold uppercase tracking-widest overflow-hidden hover:shadow-[0_0_20px_rgba(239,68,68,0.6)] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <div className="absolute inset-0 w-full h-full bg-[linear-gradient(45deg,transparent_25%,rgba(255,255,255,0.2)_50%,transparent_75%)] -translate-x-full group-hover:animate-[shimmer_1s_infinite]" />
        <span className="relative flex items-center justify-center gap-2">
          {isReversing ? (
            <>
              <Lock className="w-5 h-5 animate-spin" />
              Counter-Hacking...
            </>
          ) : (
            <>
              <Lock className="w-5 h-5" />
              Initiate Reverse Hack
            </>
          )}
        </span>
      </button>

      {/* Decorative corners */}
      <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-destructive" />
      <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-destructive" />
      <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-destructive" />
      <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-destructive" />
    </motion.div>
  );
}

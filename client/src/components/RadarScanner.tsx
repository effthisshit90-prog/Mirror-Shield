import { motion } from "framer-motion";

interface RadarScannerProps {
  status: 'idle' | 'scanning' | 'detected' | 'secure';
}

export function RadarScanner({ status }: RadarScannerProps) {
  const isScanning = status === 'scanning';
  const isDetected = status === 'detected';
  const isSecure = status === 'secure';

  const color = isDetected ? "rgb(239, 68, 68)" : "rgb(22, 163, 74)"; // Red or Green

  return (
    <div className="relative w-64 h-64 md:w-80 md:h-80 mx-auto flex items-center justify-center">
      {/* Outer Rings */}
      <div className="absolute inset-0 rounded-full border border-primary/20" />
      <div className="absolute inset-4 rounded-full border border-primary/10 border-dashed" />
      <div className="absolute inset-12 rounded-full border border-primary/20" />
      
      {/* Center Grid */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(22,163,74,0.1)_1px,transparent_1px)] bg-[length:20px_20px] opacity-30 rounded-full" />

      {/* Scanning Line */}
      {isScanning && (
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="absolute inset-0 rounded-full overflow-hidden"
        >
          <div className="w-1/2 h-full bg-gradient-to-r from-transparent to-primary/30 origin-right ml-[50%]" 
               style={{ borderRight: '1px solid var(--primary)' }} />
        </motion.div>
      )}

      {/* Detected Pulse */}
      {isDetected && (
        <>
          <motion.div
            animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0, 0.5] }}
            transition={{ duration: 1, repeat: Infinity }}
            className="absolute inset-0 rounded-full bg-destructive/20 border border-destructive"
          />
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute w-4 h-4 bg-destructive rounded-full shadow-[0_0_15px_red]"
          />
        </>
      )}
      
      {/* Secure Pulse */}
      {isSecure && (
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="absolute inset-0 rounded-full border-2 border-primary shadow-[0_0_20px_rgba(22,163,74,0.4)]"
        />
      )}

      {/* Crosshairs */}
      <div className="absolute top-0 bottom-0 left-1/2 w-px bg-primary/20" />
      <div className="absolute left-0 right-0 top-1/2 h-px bg-primary/20" />
    </div>
  );
}

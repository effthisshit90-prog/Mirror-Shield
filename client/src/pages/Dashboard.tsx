import { useEffect, useState } from "react";
import { useLatestScan, useCreateScan, useReverseHack } from "@/hooks/use-scans";
import { TerminalLog } from "@/components/TerminalLog";
import { RadarScanner } from "@/components/RadarScanner";
import { ThreatCard } from "@/components/ThreatCard";
import { Shield, ShieldAlert, ShieldCheck, Activity, Terminal } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function Dashboard() {
  const { data: scan } = useLatestScan();
  const createScan = useCreateScan();
  const reverseHack = useReverseHack();
  
  // Local state for terminal logs simulation based on backend status
  const [logs, setLogs] = useState<string[]>(["System initialized...", "Waiting for user command."]);

  useEffect(() => {
    if (!scan) return;

    if (scan.status === 'scanning') {
      const scanningLogs = [
        "Initializing deep packet inspection...",
        "Scanning ports 1-65535...",
        "Analyzing heuristic patterns...",
        "Checking for unauthorized bluetooth pairings...",
        "Verifying screen capture daemons...",
        "Tracing IP connections...",
      ];
      // Randomly pick logs to show activity
      const interval = setInterval(() => {
        setLogs(prev => [...prev, scanningLogs[Math.floor(Math.random() * scanningLogs.length)]]);
      }, 800);
      return () => clearInterval(interval);
    } 
    
    if (scan.status === 'detected') {
      setLogs(prev => [...prev, "CRITICAL: ANOMALY DETECTED", "Identifying source...", "Signature matched: MIRROR_APK_V2", "WARNING: Screen content is being streamed."]);
    }
    
    if (scan.status === 'secure') {
      setLogs(prev => [...prev, "Scan complete.", "No threats found.", "System integrity: 100%", "Secure connection established."]);
    }

  }, [scan?.status]);

  const handleStartScan = () => {
    createScan.mutate({});
    setLogs(["Initiating new scan sequence..."]);
  };

  const handleReverse = () => {
    if (scan) {
      reverseHack.mutate(scan.id);
      setLogs(prev => [...prev, "INJECTING PAYLOAD...", "OVERRIDING PERMISSIONS...", "TERMINATING REMOTE SESSION..."]);
    }
  };

  const status = scan?.status || 'idle';
  const isScanning = status === 'scanning';
  
  return (
    <div className="min-h-screen bg-background text-foreground p-4 md:p-8 font-mono overflow-hidden relative">
      <div className="scan-line" />
      
      <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8 relative z-10">
        
        {/* Left Column: Visuals */}
        <div className="space-y-8 flex flex-col items-center justify-center min-h-[50vh] lg:min-h-auto">
          {/* Status Header */}
          <div className="text-center space-y-2">
            <h1 className="text-4xl md:text-5xl font-black tracking-tighter text-glow">
              {status === 'detected' ? (
                <span className="text-destructive">SYSTEM COMPROMISED</span>
              ) : status === 'secure' ? (
                <span className="text-primary">SYSTEM SECURE</span>
              ) : status === 'scanning' ? (
                <span className="text-yellow-500">SYSTEM SCANNING</span>
              ) : (
                <span className="text-primary/50">SYSTEM IDLE</span>
              )}
            </h1>
            <p className="text-xs md:text-sm text-primary/60 uppercase tracking-[0.3em]">
              Mirror Hack Detection Unit v1.0
            </p>
          </div>

          {/* Radar */}
          <div className="relative py-8">
            <RadarScanner status={status as any} />
            
            {/* Overlay Status Icon */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
              <AnimatePresence mode="wait">
                {status === 'detected' ? (
                  <motion.div
                    key="alert"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                  >
                    <ShieldAlert className="w-16 h-16 text-destructive animate-pulse" />
                  </motion.div>
                ) : status === 'secure' ? (
                  <motion.div
                    key="secure"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                  >
                    <ShieldCheck className="w-16 h-16 text-primary" />
                  </motion.div>
                ) : isScanning ? (
                  <motion.div
                    key="scanning"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <Activity className="w-16 h-16 text-yellow-500 animate-bounce" />
                  </motion.div>
                ) : (
                  <motion.div
                    key="idle"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <Shield className="w-16 h-16 text-primary/30" />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Right Column: Controls & Info */}
        <div className="space-y-6 flex flex-col justify-center">
          
          {/* Main Action Card */}
          <div className="bg-card border border-border p-6 rounded-xl shadow-lg relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <Terminal className="w-24 h-24 text-primary" />
            </div>
            
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <Activity className="w-5 h-5 text-primary" />
              DIAGNOSTICS
            </h2>

            {status === 'detected' ? (
               <ThreatCard 
                 threats={scan?.detectedThreats || []} 
                 onReverse={handleReverse}
                 isReversing={reverseHack.isPending}
               />
            ) : status === 'secure' && scan?.hackerScreenData ? (
              <div className="bg-card border border-primary/20 p-4 rounded-lg space-y-4">
                <div className="flex items-center justify-between gap-2 text-primary font-bold uppercase text-sm tracking-widest border-b border-primary/10 pb-2">
                  <div className="flex items-center gap-2">
                    <Terminal className="w-4 h-4" />
                    Reverse Stream: Hacker Desktop
                  </div>
                  <div className="text-[10px] text-destructive animate-pulse bg-destructive/10 px-2 py-0.5 rounded border border-destructive/20">
                    ATTACKER_IP: {(() => {
                      try {
                        const rawData = scan.hackerScreenData;
                        const data = typeof rawData === 'string' ? JSON.parse(rawData) : rawData;
                        return data?.attackerIp || "192.168.1.105";
                      } catch (e) {
                        return "192.168.1.105";
                      }
                    })()}
                  </div>
                </div>
                <div className="relative aspect-video bg-black rounded border border-primary/10 overflow-hidden group">
                  <img 
                    src={(() => {
                      try {
                        const rawData = scan.hackerScreenData;
                        const data = typeof rawData === 'string' ? JSON.parse(rawData) : rawData;
                        return data?.screenshotUrl || "";
                      } catch (e) {
                        return "";
                      }
                    })()} 
                    alt="Hacker Screen" 
                    className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
                  />
                  <div className="absolute inset-0 bg-primary/5 pointer-events-none" />
                  <div className="absolute top-2 left-2 bg-black/80 px-2 py-1 rounded text-[10px] text-primary border border-primary/20">
                    LIVE_FEED: {(() => {
                      try {
                        const rawData = scan.hackerScreenData;
                        const data = typeof rawData === 'string' ? JSON.parse(rawData) : rawData;
                        return data?.activeWindow || "Unknown";
                      } catch (e) {
                        return "Unknown";
                      }
                    })()}
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-3">
                    <div className="space-y-1">
                      <div className="text-[10px] text-primary/40 uppercase font-bold">Recent Exfiltrated Photos</div>
                      <div className="grid grid-cols-2 gap-2">
                        {(() => {
                          try {
                            const rawData = scan.hackerScreenData;
                            const data = typeof rawData === 'string' ? JSON.parse(rawData) : rawData;
                            const photos = data?.recentPhotos;
                            if (photos && Array.isArray(photos)) {
                              return photos.map((url: string, i: number) => (
                                <img key={i} src={url} className="w-full aspect-square object-cover rounded border border-primary/10 opacity-60 hover:opacity-100 transition-opacity" alt="Exfiltrated" />
                              ));
                            }
                            return [
                              <div key="p1" className="w-full aspect-square bg-primary/5 rounded border border-primary/10 animate-pulse" />,
                              <div key="p2" className="w-full aspect-square bg-primary/5 rounded border border-primary/10 animate-pulse" />
                            ];
                          } catch (e) { return null; }
                        })()}
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="text-[10px] text-primary/40 uppercase font-bold">Recent Captures</div>
                      <div className="grid grid-cols-2 gap-2">
                        {(() => {
                          try {
                            const rawData = scan.hackerScreenData;
                            const data = typeof rawData === 'string' ? JSON.parse(rawData) : rawData;
                            const screenshots = data?.recentScreenshots;
                            if (screenshots && Array.isArray(screenshots)) {
                              return screenshots.map((url: string, i: number) => (
                                <img key={i} src={url} className="w-full aspect-video object-cover rounded border border-primary/10 opacity-60 hover:opacity-100 transition-opacity" alt="Capture" />
                              ));
                            }
                            return [
                              <div key="s1" className="w-full aspect-video bg-primary/5 rounded border border-primary/10 animate-pulse" />,
                              <div key="s2" className="w-full aspect-video bg-primary/5 rounded border border-primary/10 animate-pulse" />
                            ];
                          } catch (e) { return null; }
                        })()}
                      </div>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="space-y-1">
                      <div className="text-[10px] text-primary/40 uppercase font-bold">Visible Files</div>
                      <ul className="text-xs space-y-1">
                        {(() => {
                          try {
                            const rawData = scan.hackerScreenData;
                            const data = typeof rawData === 'string' ? JSON.parse(rawData) : rawData;
                            return data?.filesVisible?.map((file: string) => (
                              <li key={file} className="text-primary/70 flex items-center gap-1">
                                <span className="w-1 h-1 bg-primary/40 rounded-full" />
                                {file}
                              </li>
                            ));
                          } catch (e) {
                            return null;
                          }
                        })()}
                      </ul>
                    </div>
                    <div className="space-y-1">
                      <div className="text-[10px] text-primary/40 uppercase font-bold">Recent Cmds</div>
                      <ul className="text-xs space-y-1 font-mono">
                        {(() => {
                          try {
                            const rawData = scan.hackerScreenData;
                            const data = typeof rawData === 'string' ? JSON.parse(rawData) : rawData;
                            return data?.recentCommands?.map((cmd: string) => (
                              <li key={cmd} className="text-primary/60 truncate">
                                &gt; {cmd}
                              </li>
                            ));
                          } catch (e) {
                            return null;
                          }
                        })()}
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 border-t border-primary/10 pt-4">
                  <div className="text-[10px] text-primary/40 uppercase font-bold flex items-center gap-2">
                    <Terminal className="w-3 h-3" />
                    Exfiltrated Text Buffers
                  </div>
                  <div className="space-y-2">
                    {(() => {
                      try {
                        const rawData = scan.hackerScreenData;
                        const data = typeof rawData === 'string' ? JSON.parse(rawData) : rawData;
                        return data?.exfiltratedText?.map((text: any, i: number) => (
                          <div key={i} className="bg-black/40 border border-primary/10 p-2 rounded">
                            <div className="text-[9px] text-primary/30 uppercase mb-1">{text.label}</div>
                            <div className="text-xs text-primary/80 font-mono break-all">{text.content}</div>
                          </div>
                        ));
                      } catch (e) { return null; }
                    })()}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                 <p className="text-muted-foreground text-sm">
                   Initiate a deep system scan to detect unauthorized screen mirroring, keyloggers, or background data exfiltration.
                 </p>
                 <button
                   onClick={handleStartScan}
                   disabled={isScanning}
                   className="w-full bg-primary hover:bg-primary/90 text-black font-bold text-lg py-4 px-6 rounded transition-all shadow-[0_0_20px_rgba(22,163,74,0.4)] hover:shadow-[0_0_30px_rgba(22,163,74,0.6)] disabled:opacity-50 disabled:cursor-not-allowed uppercase tracking-wider"
                 >
                   {isScanning ? "Scanning in progress..." : "Start System Scan"}
                 </button>
              </div>
            )}
          </div>

          {/* Terminal Log */}
          <div className="mt-4">
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs text-primary/50 uppercase tracking-widest font-bold">System Log</label>
              <span className="text-[10px] text-primary/30 font-mono">/var/log/syslog</span>
            </div>
            <TerminalLog logs={logs} isScanning={isScanning} />
          </div>

          {/* Footer Info */}
          <div className="grid grid-cols-3 gap-4 text-center text-xs text-primary/40 font-mono border-t border-primary/10 pt-4">
             <div>
               <div className="text-lg font-bold text-primary/60">0%</div>
               <div>PACKET LOSS</div>
             </div>
             <div>
               <div className="text-lg font-bold text-primary/60">12ms</div>
               <div>LATENCY</div>
             </div>
             <div>
               <div className="text-lg font-bold text-primary/60">AES-256</div>
               <div>ENCRYPTION</div>
             </div>
          </div>

        </div>
      </div>
    </div>
  );
}

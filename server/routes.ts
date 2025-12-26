
import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.post(api.scans.create.path, async (req, res) => {
    try {
      const input = api.scans.create.input.parse(req.body);
      const scan = await storage.createScan(input);
      res.status(201).json(scan);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.get(api.scans.latest.path, async (req, res) => {
    const scan = await storage.getLatestScan();
    if (!scan) {
      // Return a default empty scan object instead of 404 to satisfy the frontend if it's polling
      return res.json({ id: 0, status: "idle", threatLevel: "none", detectedThreats: [] });
    }
    res.json(scan);
  });

  app.get(api.scans.get.path, async (req, res) => {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ message: 'Invalid scan ID' });
    }
    const scan = await storage.getScan(id);
    if (!scan) {
      return res.status(404).json({ message: 'Scan not found' });
    }
    res.json(scan);
  });

  // Simulation endpoint to progress the scan state
  // In a real app, this would be a background job, but here we trigger it via API for simplicity
  app.post(api.scans.simulate.path, async (req, res) => {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ message: 'Invalid scan ID' });
    }
    const scan = await storage.getScan(id);
    
    if (!scan) {
      return res.status(404).json({ message: 'Scan not found' });
    }

    // Simulate finding a threat
    const updated = await storage.updateScan(id, {
      status: "detected",
      threatLevel: "critical",
      detectedThreats: [
        {
          type: "Screen Mirroring",
          source: "192.168.1.105 (Remote Attacker)",
          timestamp: new Date().toISOString(),
          details: "Unauthorized VNC/Mirroring session detected. Protocol: RDP-Sim. Location: Remote Proxy."
        },
        {
          type: "Active Mirror Reveal",
          source: "MAC: 00:1A:2B:3C:4D:5E",
          timestamp: new Date().toISOString(),
          details: "Revealing mirror stream: Attacker is viewing active desktop. Stream ID: HACK_99."
        },
        {
          type: "Data Exfiltration",
          source: "Unknown Device (Android)",
          timestamp: new Date().toISOString(),
          details: "Background data transfer active. Transferring: Contacts, Photos."
        }
      ]
    } as any);

    res.json(updated);
  });

  app.post(api.scans.reverse.path, async (req, res) => {
    const id = Number(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ message: 'Invalid scan ID' });
    }
    const scan = await storage.getScan(id);
    
    if (!scan) {
      return res.status(404).json({ message: 'Scan not found' });
    }

    // Simulate reversing the hack, countering, and blocking
    const updated = await storage.updateScan(id, {
      status: "secure",
      threatLevel: "none",
      hackerScreenData: JSON.stringify({
        activeWindow: "Terminal - root@kali",
        attackerIp: "192.168.1.105",
        filesVisible: ["passwords.txt", "exploit.py", "targets.json", "vault_key.pgp"],
        recentCommands: ["nmap -sV 192.168.1.1", "nc -lvp 4444", "ls -la /root/exfiltrated/"],
        screenshotUrl: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80&w=800",
        recentPhotos: [
          "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&q=80&w=200",
          "https://images.unsplash.com/photo-1558494949-ef010cbdcc51?auto=format&fit=crop&q=80&w=200"
        ],
        recentScreenshots: [
          "https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&q=80&w=200",
          "https://images.unsplash.com/photo-1510511459019-5dee995d3ff4?auto=format&fit=crop&q=80&w=200"
        ],
        exfiltratedText: [
          { label: "Draft Message", content: "Transfer the funds to the offshore account by midnight. Do not leave a trace." },
          { label: "System Note", content: "Target device identified. Mirroring session stable. Initializing payload delivery..." },
          { label: "Clipboard Data", content: "https://secure-vault.onion/access/7712-4491-0012" }
        ]
      }),
      detectedThreats: [
        {
          type: "Remote Proxy Deactivated",
          source: "Global Network Guard",
          timestamp: new Date().toISOString(),
          details: "Intercepted attacker proxy at 192.168.1.105. Tunnel collapsed. Connection terminated permanently."
        },
        {
          type: "Attacker Blocked & Blacklisted",
          source: "Hardware Firewall",
          timestamp: new Date().toISOString(),
          details: "MAC: 00:1A:2B:3C:4D:5E and IP range 192.168.1.0/24 blacklisted. All inbound traffic dropped."
        },
        {
          type: "Counter-Mirror Active",
          source: "Hacker Device (Kali-Linux-VM)",
          timestamp: new Date().toISOString(),
          details: "Reverse stream established. Attacker's active session is isolated. Mirroring hacker's screen..."
        }
      ]
    } as any);

    res.json(updated);
  });

  // Seed data
  const existingScans = await storage.getLatestScan();
  if (!existingScans || existingScans.id === 0) {
    await storage.createScan({
      status: "secure",
      threatLevel: "none",
      deviceInfo: "iPhone 13 Pro - iOS 17.2",
      detectedThreats: []
    } as any);
    await storage.createScan({
      status: "detected",
      threatLevel: "medium",
      deviceInfo: "Samsung Galaxy S23 - Android 14",
      detectedThreats: [{
        type: "Suspicious Connection",
        source: "192.168.0.101",
        timestamp: new Date().toISOString(),
        details: "Unusual outbound traffic on port 443"
      }]
    } as any);
  }

  return httpServer;
}

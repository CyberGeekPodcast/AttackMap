import { internalAction, internalMutation } from "./_generated/server";
import { v } from "convex/values";
import { internal } from "./_generated/api";

// Simulate threat intelligence data
export const simulateAttacks = internalAction({
  args: {},
  handler: async (ctx) => {
    // Sample countries with coordinates
    const countries = [
      { name: "United States", coords: [39.8283, -98.5795] },
      { name: "China", coords: [35.8617, 104.1954] },
      { name: "Russia", coords: [61.5240, 105.3188] },
      { name: "Germany", coords: [51.1657, 10.4515] },
      { name: "United Kingdom", coords: [55.3781, -3.4360] },
      { name: "Japan", coords: [36.2048, 138.2529] },
      { name: "South Korea", coords: [35.9078, 127.7669] },
      { name: "Brazil", coords: [-14.2350, -51.9253] },
      { name: "India", coords: [20.5937, 78.9629] },
      { name: "France", coords: [46.2276, 2.2137] },
      { name: "Iran", coords: [32.4279, 53.6880] },
      { name: "North Korea", coords: [40.3399, 127.5101] },
    ];
    
    const attackTypes = [
      { type: "DDoS", severity: 0.8, source: "AbuseIPDB" },
      { type: "Exploit", severity: 0.9, source: "URLhaus" },
      { type: "Malware", severity: 0.85, source: "URLhaus" },
      { type: "Scan", severity: 0.3, source: "GreyNoise" },
      { type: "Brute Force", severity: 0.6, source: "AbuseIPDB" },
      { type: "Botnet", severity: 0.75, source: "GreyNoise" },
    ];
    
    const campaigns = [
      "Lazarus Group",
      "APT28",
      "Carbanak",
      "Anonymous",
      "LockBit",
      null, // No campaign
    ];
    
    // Generate 3-8 attacks
    const numAttacks = Math.floor(Math.random() * 6) + 3;
    
    for (let i = 0; i < numAttacks; i++) {
      const sourceCountry = countries[Math.floor(Math.random() * countries.length)];
      const targetCountry = countries[Math.floor(Math.random() * countries.length)];
      const attackType = attackTypes[Math.floor(Math.random() * attackTypes.length)];
      const campaign = campaigns[Math.floor(Math.random() * campaigns.length)];
      
      // Add some randomness to coordinates
      const sourceCoords = [
        sourceCountry.coords[0] + (Math.random() - 0.5) * 10,
        sourceCountry.coords[1] + (Math.random() - 0.5) * 20
      ];
      const targetCoords = [
        targetCountry.coords[0] + (Math.random() - 0.5) * 10,
        targetCountry.coords[1] + (Math.random() - 0.5) * 20
      ];
      
      // Generate fake IPs
      const sourceIp = `${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;
      const targetIp = `${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;
      
      await ctx.runMutation(internal.attacks.createAttack, {
        type: attackType.type,
        sourceIp,
        targetIp,
        sourceCountry: sourceCountry.name,
        targetCountry: targetCountry.name,
        sourceCoords,
        targetCoords,
        severity: attackType.severity + (Math.random() - 0.5) * 0.2,
        source: attackType.source,
        campaign: campaign || undefined,
      });
    }
    
    return `Generated ${numAttacks} simulated attacks`;
  },
});

// Schedule regular attack simulation
export const scheduleAttackSimulation = internalAction({
  args: {},
  handler: async (ctx) => {
    // Schedule next simulation in 2-5 seconds
    const delay = Math.floor(Math.random() * 3000) + 2000;
    await ctx.scheduler.runAfter(delay, internal.simulator.simulateAttacks, {});
    await ctx.scheduler.runAfter(delay + 100, internal.simulator.scheduleAttackSimulation, {});
  },
});

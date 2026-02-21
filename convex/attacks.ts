import { query, mutation, internalMutation } from "./_generated/server";
import { v } from "convex/values";
import { internal } from "./_generated/api";

// Get recent attacks for the map
export const getRecentAttacks = query({
  args: { 
    limit: v.optional(v.number()),
    since: v.optional(v.number())
  },
  handler: async (ctx, args) => {
    const limit = args.limit ?? 100;
    const since = args.since ?? Date.now() - 60000; // Last minute by default
    
    return await ctx.db
      .query("attacks")
      .withIndex("by_timestamp", (q) => q.gte("timestamp", since))
      .order("desc")
      .take(limit);
  },
});

// Get attack statistics
export const getAttackStats = query({
  args: {},
  handler: async (ctx) => {
    const attacks = await ctx.db.query("attacks").collect();
    const now = Date.now();
    const oneHourAgo = now - 3600000;
    const oneDayAgo = now - 86400000;
    
    const recentAttacks = attacks.filter(a => a.timestamp > oneHourAgo);
    const dailyAttacks = attacks.filter(a => a.timestamp > oneDayAgo);
    
    const severityDistribution = {
      low: attacks.filter(a => a.severity < 0.3).length,
      medium: attacks.filter(a => a.severity >= 0.3 && a.severity < 0.7).length,
      high: attacks.filter(a => a.severity >= 0.7).length,
    };
    
    const typeDistribution = attacks.reduce((acc, attack) => {
      acc[attack.type] = (acc[attack.type] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    return {
      total: attacks.length,
      lastHour: recentAttacks.length,
      lastDay: dailyAttacks.length,
      severityDistribution,
      typeDistribution,
    };
  },
});

// Get threat sources
export const getThreatSources = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("threatSources").collect();
  },
});

// Internal function to create simulated attack
export const createAttack = internalMutation({
  args: {
    type: v.string(),
    sourceIp: v.string(),
    targetIp: v.string(),
    sourceCountry: v.string(),
    targetCountry: v.string(),
    sourceCoords: v.array(v.number()),
    targetCoords: v.array(v.number()),
    severity: v.number(),
    source: v.string(),
    campaign: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("attacks", {
      ...args,
      timestamp: Date.now(),
      processed: false,
    });
  },
});

// Initialize threat sources
export const initializeThreatSources = mutation({
  args: {},
  handler: async (ctx) => {
    const sources = [
      {
        name: "AbuseIPDB",
        description: "Live stream of reported malicious IPs (DDoS, Brute Force)",
        isActive: true,
        totalAttacks: 0,
      },
      {
        name: "URLhaus",
        description: "Tracks active malware distribution sites",
        isActive: true,
        totalAttacks: 0,
      },
      {
        name: "GreyNoise",
        description: "Detects Internet Noise - automated bots scanning the globe",
        isActive: true,
        totalAttacks: 0,
      },
    ];
    
    for (const source of sources) {
      await ctx.db.insert("threatSources", source);
    }
    
    return "Threat sources initialized";
  },
});

// Mark attacks as processed
export const markAttacksProcessed = mutation({
  args: { attackIds: v.array(v.id("attacks")) },
  handler: async (ctx, args) => {
    for (const id of args.attackIds) {
      await ctx.db.patch(id, { processed: true });
    }
  },
});

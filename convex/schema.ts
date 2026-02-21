import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

const applicationTables = {
  attacks: defineTable({
    type: v.string(), // "Exploit", "DDoS", "Malware", "Scan"
    sourceIp: v.string(),
    targetIp: v.string(),
    sourceCountry: v.string(),
    targetCountry: v.string(),
    sourceCoords: v.array(v.number()), // [lat, lng]
    targetCoords: v.array(v.number()), // [lat, lng]
    severity: v.number(), // 0.0 - 1.0
    source: v.string(), // "AbuseIPDB", "URLhaus", "GreyNoise"
    campaign: v.optional(v.string()),
    timestamp: v.number(),
    processed: v.boolean(),
  })
    .index("by_timestamp", ["timestamp"])
    .index("by_processed", ["processed"])
    .index("by_source", ["source"]),

  threatSources: defineTable({
    name: v.string(),
    description: v.string(),
    isActive: v.boolean(),
    lastPoll: v.optional(v.number()),
    totalAttacks: v.number(),
  }),

  geoData: defineTable({
    ip: v.string(),
    country: v.string(),
    city: v.optional(v.string()),
    coords: v.array(v.number()), // [lat, lng]
    lastUpdated: v.number(),
  }).index("by_ip", ["ip"]),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});

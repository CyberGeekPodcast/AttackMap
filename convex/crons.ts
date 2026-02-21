import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons = cronJobs();

// Start attack simulation every 3 seconds
crons.interval("simulate attacks", { seconds: 3 }, internal.simulator.simulateAttacks, {});

export default crons;

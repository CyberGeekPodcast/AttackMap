import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";

export function AttackStats() {
  const stats = useQuery(api.attacks.getAttackStats);

  if (!stats) {
    return (
      <div className="bg-gray-900/50 backdrop-blur-sm border border-green-500/30 rounded-xl p-4 shadow-xl shadow-green-500/10">
        <div className="animate-pulse">
          <div className="h-4 bg-green-500/20 rounded mb-2"></div>
          <div className="h-8 bg-green-500/20 rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-900/50 backdrop-blur-sm border border-green-500/30 rounded-xl p-4 shadow-xl shadow-green-500/10">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
        <h3 className="text-green-400 font-bold text-sm">ATTACK STATISTICS</h3>
      </div>
      
      <div className="space-y-4">
        {/* Total Stats */}
        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="bg-black/40 backdrop-blur-sm p-3 rounded-lg border border-green-500/20 shadow-lg">
            <div className="text-green-300/70 mb-1">Total Attacks</div>
            <div className="text-green-400 text-xl font-bold bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent">
              {stats.total.toLocaleString()}
            </div>
          </div>
          <div className="bg-black/40 backdrop-blur-sm p-3 rounded-lg border border-red-500/20 shadow-lg">
            <div className="text-red-300/70 mb-1">Last Hour</div>
            <div className="text-red-400 text-xl font-bold">{stats.lastHour}</div>
          </div>
        </div>

        {/* Severity Distribution */}
        <div className="bg-black/30 backdrop-blur-sm p-3 rounded-lg border border-green-500/20">
          <div className="text-green-300/70 text-xs mb-3 font-semibold">Threat Severity</div>
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-red-400 rounded-full shadow-lg shadow-red-400/50"></div>
                <span className="text-red-300 text-xs">Critical</span>
              </div>
              <span className="text-red-400 font-mono font-bold">{stats.severityDistribution.high}</span>
            </div>
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-orange-400 rounded-full shadow-lg shadow-orange-400/50"></div>
                <span className="text-orange-300 text-xs">Medium</span>
              </div>
              <span className="text-orange-400 font-mono font-bold">{stats.severityDistribution.medium}</span>
            </div>
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-yellow-400 rounded-full shadow-lg shadow-yellow-400/50"></div>
                <span className="text-yellow-300 text-xs">Low</span>
              </div>
              <span className="text-yellow-400 font-mono font-bold">{stats.severityDistribution.low}</span>
            </div>
          </div>
        </div>

        {/* Attack Types */}
        <div className="bg-black/30 backdrop-blur-sm p-3 rounded-lg border border-green-500/20">
          <div className="text-green-300/70 text-xs mb-3 font-semibold">Attack Vectors</div>
          <div className="space-y-2">
            {Object.entries(stats.typeDistribution).map(([type, count]) => (
              <div key={type} className="flex justify-between items-center text-xs">
                <span className="text-green-300">{type}</span>
                <span className="text-green-400 font-mono font-bold bg-green-400/10 px-2 py-1 rounded">
                  {count}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

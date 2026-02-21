import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useEffect } from "react";

export function ThreatSources() {
  const sources = useQuery(api.attacks.getThreatSources);
  const initializeSources = useMutation(api.attacks.initializeThreatSources);

  useEffect(() => {
    if (sources && sources.length === 0) {
      initializeSources();
    }
  }, [sources, initializeSources]);

  if (!sources) {
    return (
      <div className="bg-gray-900/50 backdrop-blur-sm border border-green-500/30 rounded-xl p-4 shadow-xl shadow-green-500/10">
        <div className="animate-pulse">
          <div className="h-4 bg-green-500/20 rounded mb-2"></div>
          <div className="space-y-2">
            <div className="h-12 bg-green-500/20 rounded"></div>
            <div className="h-12 bg-green-500/20 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gray-900/50 backdrop-blur-sm border border-green-500/30 rounded-xl p-4 shadow-xl shadow-green-500/10">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
        <h3 className="text-green-400 font-bold text-sm">THREAT SOURCES</h3>
      </div>
      
      <div className="space-y-3">
        {sources.map((source) => (
          <div key={source._id} className="bg-black/40 backdrop-blur-sm p-3 rounded-lg border border-green-500/20 shadow-lg hover:border-green-400/40 transition-colors">
            <div className="flex items-center justify-between mb-2">
              <div className="text-green-400 font-bold text-sm">{source.name}</div>
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${source.isActive ? 'bg-green-400 shadow-lg shadow-green-400/50' : 'bg-red-400 shadow-lg shadow-red-400/50'}`}></div>
                <span className={`text-xs font-semibold ${source.isActive ? 'text-green-300' : 'text-red-300'}`}>
                  {source.isActive ? 'ACTIVE' : 'OFFLINE'}
                </span>
              </div>
            </div>
            <div className="text-green-300/70 text-xs mb-3 leading-relaxed">{source.description}</div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-green-300/70">Total Detections</span>
              <span className="text-green-400 font-mono font-bold bg-green-400/10 px-2 py-1 rounded">
                {source.totalAttacks.toLocaleString()}
              </span>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 p-3 bg-gradient-to-r from-yellow-900/30 to-orange-900/30 backdrop-blur-sm rounded-lg border border-yellow-500/30 shadow-lg">
        <div className="flex items-center gap-2 mb-2">
          <div className="text-yellow-400 text-sm">⚠</div>
          <div className="text-yellow-400 text-xs font-bold">SIMULATION MODE</div>
        </div>
        <div className="text-yellow-300/70 text-xs leading-relaxed">
          This demonstration uses simulated threat data. Production deployment connects to live threat intelligence feeds.
        </div>
      </div>
    </div>
  );
}

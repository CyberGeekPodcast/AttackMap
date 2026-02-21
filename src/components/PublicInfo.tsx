import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";

export function PublicInfo() {
  const stats = useQuery(api.attacks.getAttackStats);

  return (
    <>
      {/* Top Info Banner */}
      <div className="absolute top-4 left-4 right-4 z-10">
        <div className="bg-black/90 backdrop-blur-md border border-green-500/50 rounded-xl p-4 shadow-2xl shadow-green-500/20">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h2 className="text-xl font-bold text-green-400 mb-1">
                Global Cyber Threat Monitor
              </h2>
              <p className="text-green-300/70 text-sm">
                Real-time visualization of cyber attacks worldwide
              </p>
            </div>
            <div className="flex items-center gap-6 text-sm">
              {stats && (
                <>
                  <div className="text-center">
                    <div className="text-green-400 font-bold text-2xl">{stats.total.toLocaleString()}</div>
                    <div className="text-green-300/70 text-xs">Total Attacks</div>
                  </div>
                  <div className="text-center">
                    <div className="text-red-400 font-bold text-2xl">{stats.lastHour}</div>
                    <div className="text-green-300/70 text-xs">Last Hour</div>
                  </div>
                  <div className="text-center">
                    <div className="text-orange-400 font-bold text-2xl">{stats.lastDay}</div>
                    <div className="text-green-300/70 text-xs">Last 24h</div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Info Panel */}
      <div className="absolute bottom-4 left-4 right-4 z-10">
        <div className="bg-black/90 backdrop-blur-md border border-green-500/50 rounded-xl p-4 shadow-2xl shadow-green-500/20">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 text-center">
            <div className="space-y-2">
              <div className="text-green-400 font-bold text-sm">THREAT LEVELS</div>
              <div className="flex justify-center gap-3">
                <div className="flex items-center gap-1 text-xs">
                  <div className="w-3 h-3 bg-yellow-400 rounded-full shadow-lg shadow-yellow-400/50"></div>
                  <span className="text-yellow-300">Low</span>
                </div>
                <div className="flex items-center gap-1 text-xs">
                  <div className="w-3 h-3 bg-orange-400 rounded-full shadow-lg shadow-orange-400/50"></div>
                  <span className="text-orange-300">Med</span>
                </div>
                <div className="flex items-center gap-1 text-xs">
                  <div className="w-3 h-3 bg-red-400 rounded-full shadow-lg shadow-red-400/50"></div>
                  <span className="text-red-300">High</span>
                </div>
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="text-green-400 font-bold text-sm">DATA SOURCES</div>
              <div className="text-green-300/70 text-xs">
                AbuseIPDB • URLhaus • GreyNoise
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="text-green-400 font-bold text-sm">UPDATE RATE</div>
              <div className="text-green-300/70 text-xs">
                Real-time • 3s intervals
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-yellow-400 font-bold text-sm">⚠ DEMO MODE</div>
              <div className="text-yellow-300/70 text-xs">
                Simulated threat data
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Premium Features Notice */}
      <div className="absolute top-1/2 right-4 transform -translate-y-1/2 z-10">
        <div className="bg-black/95 backdrop-blur-md border border-blue-500/50 rounded-xl p-4 shadow-2xl shadow-blue-500/20 max-w-xs">
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 bg-gradient-to-br from-blue-400 to-cyan-500 rounded-lg flex items-center justify-center">
                <svg className="w-3 h-3 text-black" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
              </div>
              <h3 className="text-blue-400 font-bold text-sm">Premium Features</h3>
            </div>
            
            <div className="space-y-2 text-xs text-blue-300/70">
              <div className="flex items-center gap-2">
                <div className="w-1 h-1 bg-blue-400 rounded-full"></div>
                <span>Detailed attack analytics</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-1 h-1 bg-blue-400 rounded-full"></div>
                <span>Threat source monitoring</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-1 h-1 bg-blue-400 rounded-full"></div>
                <span>Historical data access</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-1 h-1 bg-blue-400 rounded-full"></div>
                <span>Advanced filtering</span>
              </div>
            </div>
            
            <div className="text-blue-300/50 text-xs">
              Sign in to access full system capabilities
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

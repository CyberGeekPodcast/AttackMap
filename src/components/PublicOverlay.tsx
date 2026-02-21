import { useState } from "react";
import { SignInForm } from "../SignInForm";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";

export function PublicOverlay() {
  const [showLogin, setShowLogin] = useState(false);
  const stats = useQuery(api.attacks.getAttackStats);

  return (
    <>
      {/* Top Banner */}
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
            <div className="flex items-center gap-4 text-sm">
              {stats && (
                <div className="flex items-center gap-4">
                  <div className="text-center">
                    <div className="text-green-400 font-bold text-lg">{stats.total.toLocaleString()}</div>
                    <div className="text-green-300/70 text-xs">Total Attacks</div>
                  </div>
                  <div className="text-center">
                    <div className="text-red-400 font-bold text-lg">{stats.lastHour}</div>
                    <div className="text-green-300/70 text-xs">Last Hour</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Center Access Panel */}
      <div className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none">
        <div className="bg-black/95 backdrop-blur-md border border-green-500/50 rounded-2xl p-8 shadow-2xl shadow-green-500/30 max-w-md w-full mx-4 pointer-events-auto">
          {!showLogin ? (
            <div className="text-center space-y-6">
              <div className="space-y-2">
                <div className="w-16 h-16 bg-gradient-to-br from-green-400 to-emerald-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
                  <svg className="w-8 h-8 text-black" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                  </svg>
                </div>
                <h3 className="text-2xl font-bold text-green-400">
                  CLASSIFIED ACCESS
                </h3>
                <p className="text-green-300/70">
                  You're viewing the public threat monitor. Sign in to access detailed analytics, threat intelligence, and advanced features.
                </p>
              </div>
              
              <div className="space-y-3">
                <button
                  onClick={() => setShowLogin(true)}
                  className="w-full px-6 py-3 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-500 hover:to-emerald-500 text-black font-bold rounded-lg transition-all duration-200 shadow-lg shadow-green-500/25 hover:shadow-green-500/40"
                >
                  Access Full System
                </button>
                
                <div className="text-xs text-green-300/50 space-y-1">
                  <div>• Real-time attack details</div>
                  <div>• Threat source analysis</div>
                  <div>• Advanced filtering & search</div>
                  <div>• Historical data access</div>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-bold text-green-400">System Access</h3>
                <button
                  onClick={() => setShowLogin(false)}
                  className="text-green-300/70 hover:text-green-300 transition-colors"
                >
                  ✕
                </button>
              </div>
              <SignInForm />
            </div>
          )}
        </div>
      </div>

      {/* Bottom Info Panel */}
      <div className="absolute bottom-4 left-4 right-4 z-10">
        <div className="bg-black/90 backdrop-blur-md border border-green-500/50 rounded-xl p-4 shadow-2xl shadow-green-500/20">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
            <div className="space-y-1">
              <div className="text-green-400 font-bold text-sm">THREAT LEVELS</div>
              <div className="flex justify-center gap-2">
                <div className="flex items-center gap-1 text-xs">
                  <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
                  <span className="text-yellow-300">Low</span>
                </div>
                <div className="flex items-center gap-1 text-xs">
                  <div className="w-2 h-2 bg-orange-400 rounded-full"></div>
                  <span className="text-orange-300">Med</span>
                </div>
                <div className="flex items-center gap-1 text-xs">
                  <div className="w-2 h-2 bg-red-400 rounded-full"></div>
                  <span className="text-red-300">High</span>
                </div>
              </div>
            </div>
            
            <div className="space-y-1">
              <div className="text-green-400 font-bold text-sm">DATA SOURCES</div>
              <div className="text-green-300/70 text-xs">
                AbuseIPDB • URLhaus • GreyNoise
              </div>
            </div>
            
            <div className="space-y-1">
              <div className="text-green-400 font-bold text-sm">UPDATE RATE</div>
              <div className="text-green-300/70 text-xs">
                Real-time • 3s intervals
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Simulation Warning */}
      <div className="absolute top-20 right-4 z-10">
        <div className="bg-yellow-900/90 backdrop-blur-md border border-yellow-500/50 rounded-lg p-3 shadow-xl shadow-yellow-500/20 max-w-xs">
          <div className="flex items-start gap-2">
            <div className="text-yellow-400 text-sm">⚠</div>
            <div>
              <div className="text-yellow-400 font-bold text-xs">DEMO MODE</div>
              <div className="text-yellow-300/70 text-xs">
                Simulated data for demonstration purposes
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

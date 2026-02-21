import { Authenticated, Unauthenticated, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { SignInForm } from "./SignInForm";
import { SignOutButton } from "./SignOutButton";
import { Toaster } from "sonner";
import { CyberMap } from "./components/CyberMap";
import { AttackStats } from "./components/AttackStats";
import { ThreatSources } from "./components/ThreatSources";
import { PublicInfo } from "./components/PublicInfo";

export default function App() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-black text-green-400 font-mono overflow-hidden">
      <header className="sticky top-0 z-50 bg-black/95 backdrop-blur-md border-b border-green-500/30 px-4 py-3 shadow-lg shadow-green-500/10">
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-green-400 to-emerald-500 rounded-lg flex items-center justify-center">
                <div className="w-4 h-4 bg-black rounded-sm"></div>
              </div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-green-400 via-emerald-400 to-cyan-400 bg-clip-text text-transparent">
                ACE <span className="text-red-400">CYBER MAP</span>
              </h1>
            </div>
            <div className="text-xs text-green-300/70 hidden sm:block">
              Real-time Global Threat Intelligence
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2 text-xs">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span className="text-green-300">LIVE</span>
            </div>
            <AuthSection />
          </div>
        </div>
      </header>
      
      <main className="flex-1 relative">
        <Content />
      </main>
      
      <Toaster theme="dark" />
    </div>
  );
}

function AuthSection() {
  const loggedInUser = useQuery(api.auth.loggedInUser);

  if (loggedInUser === undefined) {
    return (
      <div className="flex items-center gap-2">
        <div className="animate-spin rounded-full h-4 w-4 border border-green-400/20 border-t-green-400"></div>
        <span className="text-green-300 text-xs">Loading...</span>
      </div>
    );
  }

  return (
    <>
      <Authenticated>
        <div className="flex items-center gap-3">
          <div className="text-green-300 text-sm">
            Welcome, <span className="text-green-400 font-semibold">{loggedInUser?.name || "Agent"}</span>
          </div>
          <SignOutButton />
        </div>
      </Authenticated>
      
      <Unauthenticated>
        <div className="flex items-center gap-3">
          <div className="text-green-300/70 text-sm hidden sm:block">
            Sign in for full access
          </div>
          <div className="bg-black/50 backdrop-blur-sm border border-green-500/30 rounded-lg p-3 min-w-[280px]">
            <SignInForm />
          </div>
        </div>
      </Unauthenticated>
    </>
  );
}

function Content() {
  const loggedInUser = useQuery(api.auth.loggedInUser);

  if (loggedInUser === undefined) {
    return (
      <div className="flex justify-center items-center min-h-[50vh]">
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <div className="animate-spin rounded-full h-12 w-12 border-2 border-green-400/20"></div>
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-green-400 absolute top-0"></div>
          </div>
          <div className="text-green-300 animate-pulse">Initializing ACE Systems...</div>
        </div>
      </div>
    );
  }

  return (
    <>
      <Authenticated>
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 p-4 h-[calc(100vh-80px)]">
          {/* Main Map */}
          <div className="lg:col-span-3 bg-gray-900/30 backdrop-blur-sm border border-green-500/30 rounded-xl overflow-hidden shadow-2xl shadow-green-500/10">
            <CyberMap />
          </div>
          
          {/* Side Panel */}
          <div className="space-y-4">
            <AttackStats />
            <ThreatSources />
          </div>
        </div>
      </Authenticated>
      
      <Unauthenticated>
        <div className="relative h-[calc(100vh-80px)]">
          {/* Public Map View */}
          <div className="absolute inset-0 bg-gray-900/30 backdrop-blur-sm border border-green-500/30 rounded-xl overflow-hidden shadow-2xl shadow-green-500/10 m-4">
            <CyberMap />
          </div>
          
          {/* Public Info Panels */}
          <PublicInfo />
        </div>
      </Unauthenticated>
    </>
  );
}

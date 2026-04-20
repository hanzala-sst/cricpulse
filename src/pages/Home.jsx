import { Link } from 'react-router-dom';
import { Activity, Users, Trophy } from 'lucide-react';
import { loginWithGoogle } from '../services/firebase';

export default function Home() {
  return (
    <div className="w-full">
      {/* Cinematic Hero */}
      <section className="relative px-4 sm:px-6 lg:px-8 py-28 md:py-36 flex flex-col items-center justify-center overflow-hidden">
        {/* Subtle hero glow */}
        <div className="absolute inset-x-0 top-0 h-[420px] bg-gradient-to-b from-transparent via-blue-500/5 to-transparent pointer-events-none" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-accent-blue/20 blur-[120px] rounded-full pointer-events-none"></div>

        <div className="relative z-10 max-w-4xl lg:max-w-5xl mx-auto text-center">          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-accent-blue/10 border border-accent-blue/20 text-accent-blue text-base font-semibold mb-8">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-accent-blue opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-accent-blue"></span>
          </span>
          Next-Gen Cricket Analytics
        </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-display font-bold text-white tracking-tight mb-6 leading-tight">            The pulse of <br className="hidden md:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent-blue to-cyan-400">
              College Cricket
            </span>
          </h1>

          <p className="text-base sm:text-lg md:text-xl text-text-secondary mb-10 leading-relaxed">            Professional-grade performance tracking, real-time match analytics, and deep player insights—built specifically for high-stakes college tournaments.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mt-6 justify-center items-center flex-wrap">
            <Link
              to="/setup-match"
              className="w-full sm:w-auto inline-flex items-center justify-center bg-gradient-to-r from-blue-600 to-cyan-500 text-white font-semibold text-base sm:text-lg rounded-xl px-7 py-3.5 shadow-xl shadow-cyan-500/20 hover:scale-105 transition-all duration-300"
            >
              Start Quick Match
            </Link>
            <Link
              to="/setup-tournament"
              className="w-full sm:w-auto inline-flex items-center justify-center border border-accent-blue/40 text-accent-blue font-semibold text-base sm:text-lg rounded-xl px-7 py-3.5 hover:bg-accent-blue hover:text-white transition-all duration-300"
            >
              Create Tournament
            </Link>
            <Link
              to="/tournaments"
              className="w-full sm:w-auto inline-flex items-center justify-center border border-accent-blue/40 text-accent-blue font-semibold text-base sm:text-lg rounded-xl px-7 py-3.5 hover:bg-accent-blue/10 hover:text-white transition-all duration-300"
            >
              View Recent Tournaments
            </Link>
          </div>
        </div>
      </section>

      {/* Feature Grids */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">

          <div className="card hover:-translate-y-1 hover:shadow-glow-blue border-border/50 group">
            <div className="w-14 h-14 rounded-xl bg-accent-blue/10 text-accent-blue flex items-center justify-center mb-6 group-hover:bg-accent-blue group-hover:text-white transition-colors duration-300">
              <Activity className="w-7 h-7" />
            </div>
            <h3 className="text-xl font-bold text-white mb-3">Live Telemetry</h3>
            <p className="text-text-secondary leading-relaxed">
              Track every ball in real-time. Instantly push updates and watch live predictive run-rate models shift dynamically.
            </p>
          </div>

          <div className="card hover:-translate-y-1 hover:shadow-glow-green border-border/50 group">
            <div className="w-14 h-14 rounded-xl bg-perf-green/10 text-perf-green flex items-center justify-center mb-6 group-hover:bg-perf-green group-hover:text-background transition-colors duration-300">
              <Trophy className="w-7 h-7" />
            </div>
            <h3 className="text-xl font-bold text-white mb-3">Tournament Standings</h3>
            <p className="text-text-secondary leading-relaxed">
              Automated points tables accounting for advanced NRR constraints, instantly updated as the final ball is bowled.
            </p>
          </div>

          <div className="card hover:-translate-y-1 hover:shadow-glow-blue border-border/50 group">
            <div className="w-14 h-14 rounded-xl bg-accent-blue/10 text-accent-blue flex items-center justify-center mb-6 group-hover:bg-accent-blue group-hover:text-white transition-colors duration-300">
              <Users className="w-7 h-7" />
            </div>
            <h3 className="text-xl font-bold text-white mb-3">Player Deep Dives</h3>
            <p className="text-text-secondary leading-relaxed">
              Vast player databases tracking individual wagon wheels, strike-rates, and historic form lines across tournaments.
            </p>
          </div>

        </div>
      </section>
    </div>
  );
}

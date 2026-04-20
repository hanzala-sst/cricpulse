import { useState, useMemo } from 'react';
import { X, UserPlus, User } from 'lucide-react';

export default function AddPlayerModal({ team, tournament, onAdd, onClose, currentUser }) {
  const [mode, setMode] = useState(null); // null | 'manual' | 'link'
  const [playerName, setPlayerName] = useState('');
  const [playerRole, setPlayerRole] = useState('All-rounder');

  const normalize = (value) => value.trim().toLowerCase();

  const playerConflict = useMemo(() => {
    if (!tournament?.teams) return false;

    const lookupName = playerName.trim();
    const isManual = mode === 'manual';
    const compareName = normalize(lookupName);
    const duplicateName = isManual && compareName.length > 0
      ? tournament.teams.some((teamItem) =>
          (teamItem.players || []).some((player) =>
            !player.userId && normalize(player.name) === compareName,
          ),
        )
      : false;

    const selfDuplicate = currentUser?.uid
      ? tournament.teams.some((teamItem) =>
          (teamItem.players || []).some((player) => player.userId === currentUser.uid),
        )
      : false;

    return {
      selfDuplicate,
      duplicateName,
      isManual,
    };
  }, [tournament, playerName, currentUser, mode]);

  const canSubmitSelf = currentUser?.uid && !playerConflict.selfDuplicate;
  const canSubmitManual = playerName.trim().length > 0 && !playerConflict.duplicateName;

  const handleAddMyself = () => {
    if (!currentUser?.uid) {
      alert('You must be logged in to link your account.');
      return;
    }

    if (!canSubmitSelf) {
      alert('This player is already assigned to another team.');
      return;
    }

    const newPlayer = {
      id: `${team.id}-p${Date.now()}`,
      name: currentUser.displayName || currentUser.email || 'Linked User',
      role: playerRole,
      userId: currentUser.uid,
      stats: {
        runs: 0,
        balls: 0,
        fours: 0,
        sixes: 0,
        wickets: 0,
        overs: 0,
        runsConceded: 0,
        bowlingBalls: 0,
      },
    };

    onAdd(newPlayer);
    resetForm();
  };

  const handleAddManual = (e) => {
    e.preventDefault();
    const trimmedName = playerName.trim();

    if (!trimmedName) {
      alert('Please enter a player name.');
      return;
    }

    if (!canSubmitManual) {
      alert('This player is already assigned to another team.');
      return;
    }

    const newPlayer = {
      id: `${team.id}-p${Date.now()}`,
      name: trimmedName,
      role: playerRole,
      userId: null,
      stats: {
        runs: 0,
        balls: 0,
        fours: 0,
        sixes: 0,
        wickets: 0,
        overs: 0,
        runsConceded: 0,
        bowlingBalls: 0,
      },
    };

    onAdd(newPlayer);
    resetForm();
  };

  const resetForm = () => {
    setMode(null);
    setPlayerName('');
    setPlayerRole('All-rounder');
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-surface border border-border rounded-3xl w-full max-w-md shadow-2xl">
        <div className="flex items-center justify-between bg-surfaceHover px-6 py-4 border-b border-border rounded-t-3xl">
          <h3 className="text-lg font-bold text-white">Add Player to {team.name}</h3>
          <button onClick={resetForm} className="text-text-muted hover:text-white transition">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {mode === null ? (
            <div className="space-y-3">
              {currentUser && (
                <button
                  onClick={() => setMode('link')}
                  className="w-full flex items-center gap-3 px-4 py-4 rounded-2xl border-2 border-accent-blue bg-accent-blue/10 hover:bg-accent-blue/20 transition text-white font-semibold text-left group"
                >
                  <UserPlus className="w-6 h-6 text-accent-blue group-hover:scale-110 transition" />
                  <div>
                    <p className="font-bold">Add Myself</p>
                    <p className="text-sm text-text-secondary">{currentUser.displayName || currentUser.email}</p>
                  </div>
                </button>
              )}

              <button
                onClick={() => setMode('manual')}
                className="w-full flex items-center gap-3 px-4 py-4 rounded-2xl border-2 border-border hover:border-accent-blue/50 bg-background transition text-white font-semibold text-left group"
              >
                <User className="w-6 h-6 text-text-muted group-hover:text-accent-blue transition" />
                <div>
                  <p className="font-bold">Add Other Player</p>
                  <p className="text-sm text-text-secondary">Create a manual player entry</p>
                </div>
              </button>
            </div>
          ) : mode === 'link' ? (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-text-secondary mb-2">Role *</label>
                <select
                  value={playerRole}
                  onChange={(e) => setPlayerRole(e.target.value)}
                  className="w-full bg-background border border-border rounded-lg px-4 py-3 text-white outline-none focus:border-accent-blue transition-colors"
                >
                  <option value="Batsman">Batsman</option>
                  <option value="Bowler">Bowler</option>
                  <option value="All-rounder">All-rounder</option>
                  <option value="Wicketkeeper">Wicketkeeper</option>
                </select>
              </div>

              <div className="rounded-2xl bg-accent-blue/10 border border-accent-blue/30 p-4">
                <p className="text-sm text-white font-semibold mb-1">Your Account</p>
                <p className="text-sm text-text-secondary">{currentUser.displayName || currentUser.email}</p>
                <p className="text-xs text-text-muted mt-2">Your stats will be linked to this account.</p>
              </div>

              {playerConflict.selfDuplicate && (
                <p className="text-sm text-perf-red">This player is already assigned to another team.</p>
              )}
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setMode(null)}
                  className="flex-1 px-4 py-3 bg-surface border border-border text-white font-bold rounded-lg hover:border-accent-blue/50 transition"
                >
                  Back
                </button>
                <button
                  type="button"
                  onClick={handleAddMyself}
                  disabled={!canSubmitSelf}
                  className="flex-1 px-4 py-3 bg-accent-blue text-white font-bold rounded-lg hover:bg-accent-blue/90 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Confirm
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleAddManual} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-text-secondary mb-2">Player Name *</label>
                <input
                  type="text"
                  value={playerName}
                  onChange={(e) => setPlayerName(e.target.value)}
                  placeholder="e.g., Rohit Sharma"
                  className="w-full bg-background border border-border rounded-lg px-4 py-3 text-white placeholder:text-text-muted outline-none focus:border-accent-blue transition-colors"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-text-secondary mb-2">Role *</label>
                <select
                  value={playerRole}
                  onChange={(e) => setPlayerRole(e.target.value)}
                  className="w-full bg-background border border-border rounded-lg px-4 py-3 text-white outline-none focus:border-accent-blue transition-colors"
                >
                  <option value="Batsman">Batsman</option>
                  <option value="Bowler">Bowler</option>
                  <option value="All-rounder">All-rounder</option>
                  <option value="Wicketkeeper">Wicketkeeper</option>
                </select>
              </div>

              {playerConflict.duplicateName && (
                <p className="text-sm text-perf-red">This player is already assigned to another team.</p>
              )}
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setMode(null)}
                  className="flex-1 px-4 py-3 bg-surface border border-border text-white font-bold rounded-lg hover:border-accent-blue/50 transition"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={!canSubmitManual}
                  className="flex-1 px-4 py-3 bg-accent-blue text-white font-bold rounded-lg hover:bg-accent-blue/90 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Add Player
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

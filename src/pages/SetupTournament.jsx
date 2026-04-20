import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { X } from 'lucide-react';
import { initializeStandings } from '../services/standingsEngine';
import { persistTournament } from '../services/tournamentStorage';

export default function SetupTournament() {
  const navigate = useNavigate();

  const [tournamentName, setTournamentName] = useState('');
  const [teams, setTeams] = useState([]);
  const [currentTeamName, setCurrentTeamName] = useState('');

  const addTeam = () => {
    if (!currentTeamName.trim()) return;
    if (teams.length >= 16) {
      alert('Maximum 16 teams allowed per tournament.');
      return;
    }

    if (teams.some(t => t.name.toLowerCase() === currentTeamName.trim().toLowerCase())) {
      alert('Team name already exists.');
      return;
    }

    const newTeam = {
      id: `team-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      name: currentTeamName.trim(),
    };

    setTeams([...teams, newTeam]);
    setCurrentTeamName('');
  };

  const removeTeam = (id) => {
    setTeams(teams.filter(t => t.id !== id));
  };

  const handleCreateTournament = () => {
    if (!tournamentName.trim()) {
      alert('Please enter a tournament name.');
      return;
    }

    if (teams.length < 4) {
      alert('Please add at least 4 teams to create a tournament.');
      return;
    }

    // Create tournament object
    const newTournament = {
      id: `trn-${Date.now()}`,
      name: tournamentName.trim(),
      teams: teams.map((t) => ({
        id: t.id,
        name: t.name,
        players: [],
      })),
      standings: initializeStandings(teams),
      createdAt: new Date().toISOString(),
      status: 'setup',
      fixtures: [],
    };

    persistTournament(newTournament);

    navigate(`/tournament/${newTournament.id}`, {
      state: {
        tournament: newTournament,
      },
    });
  };

  return (
    <div className="max-w-4xl mx-auto p-4 md:p-8 my-8">
      <div className="mb-8">
        <p className="text-sm uppercase tracking-widest text-accent-blue font-bold mb-2">Create</p>
        <h1 className="text-4xl font-display font-bold text-white">New Tournament</h1>
        <p className="text-text-secondary max-w-2xl mt-3">Set up a tournament with multiple teams and begin organizing matches.</p>
      </div>

      <div className="space-y-8">
        {/* Tournament Name */}
        <div className="card space-y-4">
          <h3 className="text-xl font-bold text-white border-b border-border pb-3">Tournament Details</h3>
          <div>
            <label htmlFor="tournament-name" className="block text-sm font-semibold text-text-secondary mb-2">
              Tournament Name
            </label>
            <input
              id="tournament-name"
              type="text"
              value={tournamentName}
              onChange={(e) => setTournamentName(e.target.value)}
              placeholder="e.g., Inter-College Championship 2026"
              className="w-full bg-surface border border-border rounded-lg px-4 py-3 text-white placeholder:text-text-muted outline-none focus:border-accent-blue transition-colors"
            />
          </div>
        </div>

        {/* Teams Section */}
        <div className="card space-y-6">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <h3 className="text-xl font-bold text-white">Teams</h3>
            <span className="text-sm font-semibold text-accent-blue bg-accent-blue/10 px-3 py-1 rounded-full">
              {teams.length}/16
            </span>
          </div>

          {/* Add Team Input */}
          <div>
            <label htmlFor="team-name" className="block text-sm font-semibold text-text-secondary mb-2">
              Add Team
            </label>
            <div className="flex gap-2">
              <input
                id="team-name"
                type="text"
                value={currentTeamName}
                onChange={(e) => setCurrentTeamName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addTeam()}
                placeholder="Team name..."
                className="flex-1 bg-surface border border-border rounded-lg px-4 py-3 text-white placeholder:text-text-muted outline-none focus:border-accent-blue transition-colors"
                disabled={teams.length >= 16}
              />
              <button
                onClick={addTeam}
                disabled={teams.length >= 16 || !currentTeamName.trim()}
                className="px-6 py-3 bg-accent-blue text-white font-bold rounded-lg disabled:opacity-50 hover:bg-accent-blue/90 transition-colors"
              >
                Add
              </button>
            </div>
          </div>

          {/* Teams List */}
          <div>
            <p className="text-xs text-text-muted uppercase tracking-widest font-bold mb-3">Added Teams</p>
            <div className="space-y-2 max-h-80 overflow-y-auto pr-2">
              {teams.length === 0 ? (
                <p className="text-sm text-text-muted italic text-center py-6">No teams added yet.</p>
              ) : (
                teams.map((team, index) => (
                  <div
                    key={team.id}
                    className="flex items-center justify-between bg-surface border border-border rounded-lg p-3 hover:border-accent-blue/30 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-sm font-bold text-accent-blue w-6 text-center">{index + 1}</span>
                      <span className="font-medium text-white">{team.name}</span>
                    </div>
                    <button
                      onClick={() => removeTeam(team.id)}
                      className="text-text-muted hover:text-perf-red hover:bg-perf-red/10 p-1.5 rounded transition-colors"
                      title="Remove team"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Validation Message */}
          {teams.length < 4 && (
            <div className="rounded-lg bg-perf-orange/10 border border-perf-orange/30 p-3 text-sm text-perf-orange">
              Add at least {4 - teams.length} more team{4 - teams.length === 1 ? '' : 's'} to create a tournament.
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4">
          <button
            onClick={() => navigate(-1)}
            className="flex-1 py-4 px-6 text-white font-bold rounded-lg bg-surface border border-border hover:border-accent-blue/50 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleCreateTournament}
            disabled={teams.length < 4 || !tournamentName.trim()}
            className="flex-1 py-4 px-6 bg-gradient-to-r from-accent-blue to-cyan-500 text-white font-bold rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg hover:shadow-accent-blue/25 transition-all"
          >
            Create Tournament
          </button>
        </div>
      </div>
    </div>
  );
}

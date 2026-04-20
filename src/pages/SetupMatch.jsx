import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function SetupMatch() {
  const navigate = useNavigate();
  
  const [teamAName, setTeamAName] = useState('');
  const [teamBName, setTeamBName] = useState('');
  const [oversType, setOversType] = useState('20');
  const [customOvers, setCustomOvers] = useState(20);
  const [battingFirst, setBattingFirst] = useState('A');
  
  const [teamAPlayers, setTeamAPlayers] = useState([]);
  const [teamBPlayers, setTeamBPlayers] = useState([]);

  const [currentPlayerNameA, setCurrentPlayerNameA] = useState('');
  const [currentPlayerRoleA, setCurrentPlayerRoleA] = useState('Batter');
  const [currentPlayerNameB, setCurrentPlayerNameB] = useState('');
  const [currentPlayerRoleB, setCurrentPlayerRoleB] = useState('Batter');

  const normalizeName = (value) => value.trim().toLowerCase();
  const isDuplicateInTeam = (name, players) => players.some((player) => normalizeName(player.name) === normalizeName(name));
  const isDuplicateAcrossTeams = (name, isTeamA) => {
    const normalized = normalizeName(name);
    if (!normalized) return false;
    return isTeamA
      ? teamBPlayers.some((player) => normalizeName(player.name) === normalized)
      : teamAPlayers.some((player) => normalizeName(player.name) === normalized);
  };

  const addPlayer = (team) => {
    const isTeamA = team === 'A';
    const name = isTeamA ? currentPlayerNameA : currentPlayerNameB;
    const role = isTeamA ? currentPlayerRoleA : currentPlayerRoleB;
    const players = isTeamA ? teamAPlayers : teamBPlayers;
    const trimmedName = name.trim();
    
    if (!trimmedName) return;
    if (players.length >= 11) {
      alert('Maximum 11 players allowed per team.');
      return;
    }

    if (role === 'Wicketkeeper' && players.some((p) => p.role === 'Wicketkeeper')) {
      alert('Only one Wicketkeeper is allowed per team.');
      return;
    }

    if (isDuplicateInTeam(trimmedName, players)) {
      alert('This player is already assigned to this team.');
      return;
    }

    if (isDuplicateAcrossTeams(trimmedName, isTeamA)) {
      alert('Player already exists in the opposing team');
      return;
    }

    const newPlayer = {
      id: `${team}-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      name: trimmedName,
      role: role,
    };

    if (isTeamA) {
      setTeamAPlayers([...teamAPlayers, newPlayer]);
      setCurrentPlayerNameA('');
      setCurrentPlayerRoleA('Batter');
    } else {
      setTeamBPlayers([...teamBPlayers, newPlayer]);
      setCurrentPlayerNameB('');
      setCurrentPlayerRoleB('Batter');
    }
  };

  const removePlayer = (team, id) => {
    if (team === 'A') {
      setTeamAPlayers(teamAPlayers.filter(p => p.id !== id));
    } else {
      setTeamBPlayers(teamBPlayers.filter(p => p.id !== id));
    }
  };

  const handleStartMatch = () => {
    if (!teamAName.trim() || !teamBName.trim()) {
      alert('Please enter names for both teams.');
      return;
    }
    if (teamAPlayers.length === 0 || teamBPlayers.length === 0) {
      alert('Please add at least 1 player to each team.');
      return;
    }

    const finalOvers = oversType === 'custom' ? parseInt(customOvers, 10) : parseInt(oversType, 10);
    if (isNaN(finalOvers) || finalOvers < 1) {
      alert('Invalid overs selected.');
      return;
    }

    // Pass data via router state
    navigate('/scorer', {
      state: {
        teamA: { name: teamAName, players: teamAPlayers },
        teamB: { name: teamBName, players: teamBPlayers },
        overs: finalOvers,
        battingFirst: battingFirst
      }
    });
  };

  const hasWkA = teamAPlayers.some(p => p.role === 'Wicketkeeper');
  const hasWkB = teamBPlayers.some(p => p.role === 'Wicketkeeper');

  return (
    <div className="max-w-5xl mx-auto p-4 md:p-8 my-8">
      <h2 className="text-3xl font-display font-bold text-white mb-8 text-center">Match Setup</h2>

      <div className="grid md:grid-cols-2 gap-8 mb-8">
        {/* TEAM A SETUP */}
        <div className="card space-y-6">
          <h3 className="text-xl font-bold text-accent-blue border-b border-border pb-3">Team A</h3>
          <div>
            <label className="block text-sm font-semibold text-text-secondary mb-2">Team Name</label>
            <input 
              type="text" 
              value={teamAName} 
              onChange={e => setTeamAName(e.target.value)}
              className="w-full bg-surface border border-border rounded-lg px-4 py-2 text-white focus:border-accent-blue outline-none"
              placeholder="e.g. Royal Challengers"
            />
          </div>
          
          <div>
            <label className="block text-sm font-semibold text-text-secondary mb-2">Players ({teamAPlayers.length}/11)</label>
            <div className="flex gap-2 mb-3">
              <input 
                type="text" 
                value={currentPlayerNameA} 
                onChange={e => setCurrentPlayerNameA(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addPlayer('A')}
                className="flex-1 bg-surface border border-border rounded-lg px-3 py-2 text-white outline-none"
                placeholder="Player Name"
                disabled={teamAPlayers.length >= 11}
              />
              <select 
                value={currentPlayerRoleA}
                onChange={e => setCurrentPlayerRoleA(e.target.value)}
                className="bg-surface border border-border rounded-lg px-2 text-white outline-none max-w-[120px]"
                disabled={teamAPlayers.length >= 11}
              >
                <option>Batter</option>
                <option>Bowler</option>
                <option>All-rounder</option>
                <option disabled={hasWkA}>Wicketkeeper</option>
              </select>
              <button 
                onClick={() => addPlayer('A')}
                disabled={teamAPlayers.length >= 11 || !currentPlayerNameA.trim() || isDuplicateInTeam(currentPlayerNameA, teamAPlayers) || isDuplicateAcrossTeams(currentPlayerNameA, true)}
                className="px-4 py-2 bg-accent-blue text-background font-bold rounded-lg disabled:opacity-50 min-w-[70px]"
              >
                Add
              </button>
            </div>
            {currentPlayerNameA.trim() && isDuplicateInTeam(currentPlayerNameA, teamAPlayers) && (
              <p className="text-sm text-perf-red mb-3">This player is already assigned to this team.</p>
            )}
            {currentPlayerNameA.trim() && !isDuplicateInTeam(currentPlayerNameA, teamAPlayers) && isDuplicateAcrossTeams(currentPlayerNameA, true) && (
              <p className="text-sm text-perf-red mb-3">Player already exists in the opposing team.</p>
            )}
            <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
              {teamAPlayers.map(p => (
                <div key={p.id} className="flex justify-between items-center bg-surfaceHover p-2 rounded-md border border-border">
                  <div>
                    <span className="text-white font-medium">{p.name}</span>
                    <span className="text-xs text-text-muted ml-2 bg-surface px-2 py-0.5 rounded">{p.role}</span>
                  </div>
                  <button onClick={() => removePlayer('A', p.id)} className="text-perf-red hover:bg-perf-red/10 px-2 py-1 rounded text-sm transition-colors">
                    Remove
                  </button>
                </div>
              ))}
              {teamAPlayers.length === 0 && <p className="text-sm text-text-muted italic">No players added yet.</p>}
            </div>
          </div>
        </div>

        {/* TEAM B SETUP */}
        <div className="card space-y-6">
          <h3 className="text-xl font-bold text-perf-green border-b border-border pb-3">Team B</h3>
          <div>
            <label className="block text-sm font-semibold text-text-secondary mb-2">Team Name</label>
            <input 
              type="text" 
              value={teamBName} 
              onChange={e => setTeamBName(e.target.value)}
              className="w-full bg-surface border border-border rounded-lg px-4 py-2 text-white focus:border-perf-green outline-none"
              placeholder="e.g. Super Kings"
            />
          </div>
          
          <div>
            <label className="block text-sm font-semibold text-text-secondary mb-2">Players ({teamBPlayers.length}/11)</label>
            <div className="flex gap-2 mb-3">
              <input 
                type="text" 
                value={currentPlayerNameB} 
                onChange={e => setCurrentPlayerNameB(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addPlayer('B')}
                className="flex-1 bg-surface border border-border rounded-lg px-3 py-2 text-white outline-none"
                placeholder="Player Name"
                disabled={teamBPlayers.length >= 11}
              />
              <select 
                value={currentPlayerRoleB}
                onChange={e => setCurrentPlayerRoleB(e.target.value)}
                className="bg-surface border border-border rounded-lg px-2 text-white outline-none max-w-[120px]"
                disabled={teamBPlayers.length >= 11}
              >
                <option>Batter</option>
                <option>Bowler</option>
                <option>All-rounder</option>
                <option disabled={hasWkB}>Wicketkeeper</option>
              </select>
              <button 
                onClick={() => addPlayer('B')}
                disabled={teamBPlayers.length >= 11 || !currentPlayerNameB.trim() || isDuplicateInTeam(currentPlayerNameB, teamBPlayers) || isDuplicateAcrossTeams(currentPlayerNameB, false)}
                className="px-4 py-2 bg-perf-green text-background font-bold rounded-lg disabled:opacity-50 min-w-[70px]"
              >
                Add
              </button>
            </div>
            {currentPlayerNameB.trim() && isDuplicateInTeam(currentPlayerNameB, teamBPlayers) && (
              <p className="text-sm text-perf-red mb-3">This player is already assigned to this team.</p>
            )}
            {currentPlayerNameB.trim() && !isDuplicateInTeam(currentPlayerNameB, teamBPlayers) && isDuplicateAcrossTeams(currentPlayerNameB, false) && (
              <p className="text-sm text-perf-red mb-3">Player already exists in the opposing team.</p>
            )}
            <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
              {teamBPlayers.map(p => (
                <div key={p.id} className="flex justify-between items-center bg-surfaceHover p-2 rounded-md border border-border">
                  <div>
                    <span className="text-white font-medium">{p.name}</span>
                    <span className="text-xs text-text-muted ml-2 bg-surface px-2 py-0.5 rounded">{p.role}</span>
                  </div>
                  <button onClick={() => removePlayer('B', p.id)} className="text-perf-red hover:bg-perf-red/10 px-2 py-1 rounded text-sm transition-colors">
                    Remove
                  </button>
                </div>
              ))}
              {teamBPlayers.length === 0 && <p className="text-sm text-text-muted italic">No players added yet.</p>}
            </div>
          </div>
        </div>
      </div>

      {/* MATCH CONFIG */}
      <div className="card mb-8 space-y-6">
        <h3 className="text-xl font-bold text-white border-b border-border pb-3">Match Rules</h3>
        
        <div>
          <label className="block text-sm font-semibold text-text-secondary mb-3">Total Overs per Innings</label>
          <div className="flex flex-wrap gap-4 items-center">
            {[
              { value: '10', label: '10 Overs' },
              { value: '20', label: 'T20 (20 Overs)' },
              { value: '50', label: 'ODI (50 Overs)' },
              { value: 'custom', label: 'Custom' }
            ].map(opt => (
              <label key={opt.value} className="flex items-center gap-2 cursor-pointer text-white">
                <input 
                  type="radio" 
                  name="overs" 
                  value={opt.value}
                  checked={oversType === opt.value}
                  onChange={e => setOversType(e.target.value)}
                  className="text-accent-blue focus:ring-accent-blue"
                />
                {opt.label}
              </label>
            ))}
            
            {oversType === 'custom' && (
              <input 
                type="number" 
                min="1" max="50"
                value={customOvers}
                onChange={e => setCustomOvers(e.target.value)}
                className="w-24 bg-surface border border-border rounded-lg px-3 py-1.5 text-white outline-none"
                placeholder="e.g. 15"
              />
            )}
          </div>
        </div>

        <div className="pt-4 border-t border-border/50">
           <label className="block text-sm font-semibold text-text-secondary mb-3">Team Batting First</label>
           <div className="flex gap-6">
              <label className="flex items-center gap-2 cursor-pointer text-white font-medium">
                <input 
                  type="radio" name="battingFirst" value="A"
                  checked={battingFirst === 'A'} onChange={e => setBattingFirst(e.target.value)}
                  className="text-accent-blue focus:ring-accent-blue"
                />
                Team A {teamAName && `(${teamAName})`}
              </label>
              <label className="flex items-center gap-2 cursor-pointer text-white font-medium">
                <input 
                  type="radio" name="battingFirst" value="B"
                  checked={battingFirst === 'B'} onChange={e => setBattingFirst(e.target.value)}
                  className="text-accent-blue focus:ring-accent-blue"
                />
                Team B {teamBName && `(${teamBName})`}
              </label>
           </div>
        </div>
      </div>

      <button 
        onClick={handleStartMatch}
        className="w-full py-4 text-xl font-bold bg-gradient-to-r from-accent-blue to-cyan-500 text-white rounded-xl shadow-lg hover:shadow-cyan-500/25 transition-all transform hover:-translate-y-1"
      >
        Start Match
      </button>

    </div>
  );
}

export function loadTournaments() {
  if (typeof window === 'undefined') return [];
  return JSON.parse(localStorage.getItem('tournaments')) || [];
}

export function getTournamentById(id) {
  const tournaments = loadTournaments();
  return tournaments.find((t) => t.id === id) || null;
}

export function saveTournaments(tournaments) {
  if (typeof window === 'undefined') return;
  localStorage.setItem('tournaments', JSON.stringify(tournaments));
}

export function persistTournament(tournament) {
  if (typeof window === 'undefined') return;
  const tournaments = loadTournaments();
  const index = tournaments.findIndex((item) => item.id === tournament.id);
  const normalized = {
    ...tournament,
    matches: tournament.fixtures || tournament.matches || [],
    pointsTable: tournament.standings || tournament.pointsTable || [],
  };

  if (index === -1) {
    tournaments.push(normalized);
  } else {
    tournaments[index] = normalized;
  }

  saveTournaments(tournaments);
  localStorage.setItem(`tournament-${tournament.id}`, JSON.stringify(normalized));
}

export function getPersistedTournament(id) {
  if (typeof window === 'undefined') return null;
  const local = localStorage.getItem(`tournament-${id}`);
  if (local) return JSON.parse(local);
  return getTournamentById(id);
}

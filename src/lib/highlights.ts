import type { MatchRow, PlayerRow, TeamRow } from "@/types/database";

export type HighlightItem = {
  matchId: string;
  matchLabel: string;
  bestMale: string;
  bestFemale: string;
};

export type HighlightRankingRow = {
  playerId: string;
  playerName: string;
  teamName: string;
  awards: number;
};

export function buildHighlights(matches: MatchRow[], teams: TeamRow[], players: PlayerRow[]) {
  const finished = matches.filter((match) => match.status === "finished");

  const items: HighlightItem[] = finished.map((match) => {
    const teamA = teams.find((team) => team.id === match.team_a_id);
    const teamB = teams.find((team) => team.id === match.team_b_id);
    const male = players.find((player) => player.id === match.best_male_player_id);
    const female = players.find((player) => player.id === match.best_female_player_id);

    return {
      matchId: match.id,
      matchLabel: `${teamA?.name ?? "Time A"} x ${teamB?.name ?? "Time B"}`,
      bestMale: male ? `${male.name} - ${teamA?.id === male.team_id ? teamA?.name : teamB?.name ?? "Time"}` : "-",
      bestFemale: female ? `${female.name} - ${teamA?.id === female.team_id ? teamA?.name : teamB?.name ?? "Time"}` : "-",
    };
  });

  const maleMap = new Map<string, HighlightRankingRow>();
  const femaleMap = new Map<string, HighlightRankingRow>();

  finished.forEach((match) => {
    const male = players.find((player) => player.id === match.best_male_player_id && player.gender === "male");
    const female = players.find((player) => player.id === match.best_female_player_id && player.gender === "female");

    if (male) {
      const team = teams.find((item) => item.id === male.team_id);
      const key = male.id;
      const prev = maleMap.get(key);
      maleMap.set(key, {
        playerId: male.id,
        playerName: male.name,
        teamName: team?.name ?? "-",
        awards: (prev?.awards ?? 0) + 1,
      });
    }

    if (female) {
      const team = teams.find((item) => item.id === female.team_id);
      const key = female.id;
      const prev = femaleMap.get(key);
      femaleMap.set(key, {
        playerId: female.id,
        playerName: female.name,
        teamName: team?.name ?? "-",
        awards: (prev?.awards ?? 0) + 1,
      });
    }
  });

  const sortByAwards = (a: HighlightRankingRow, b: HighlightRankingRow) => {
    if (b.awards !== a.awards) return b.awards - a.awards;
    return a.playerName.localeCompare(b.playerName, "pt-BR");
  };

  return {
    items,
    maleRanking: [...maleMap.values()].sort(sortByAwards),
    femaleRanking: [...femaleMap.values()].sort(sortByAwards),
  };
}

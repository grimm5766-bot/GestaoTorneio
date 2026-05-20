import type { GroupRow, MatchRow, TeamRow } from "@/types/database";
import type { GroupStanding, SemifinalPrediction } from "@/types/tournament";

function createStandingsSeed(groups: GroupRow[], teams: TeamRow[]) {
  return teams
    .filter((team) => team.group_id)
    .map<GroupStanding>((team) => {
      const group = groups.find((item) => item.id === team.group_id);

      return {
        teamId: team.id,
        teamName: team.name,
        groupId: team.group_id!,
        groupName: group?.name ?? "Grupo",
        games: 0,
        wins: 0,
        losses: 0,
        points: 0,
        pointsFor: 0,
        pointsAgainst: 0,
        scoreDiff: 0,
      };
    });
}

export function calculateStandings(groups: GroupRow[], teams: TeamRow[], matches: MatchRow[]) {
  const standings = createStandingsSeed(groups, teams);
  const grouped = new Map<string, GroupStanding[]>();

  standings.forEach((standing) => {
    const key = standing.groupId;
    const list = grouped.get(key) ?? [];
    list.push(standing);
    grouped.set(key, list);
  });

  const finishedGroupMatches = matches.filter((match) => match.stage === "group" && match.status === "finished");

  finishedGroupMatches.forEach((match) => {
    if (!match.team_a_id || !match.team_b_id || !match.group_id) return;

    const groupStandings = grouped.get(match.group_id);
    if (!groupStandings) return;

    const teamA = groupStandings.find((item) => item.teamId === match.team_a_id);
    const teamB = groupStandings.find((item) => item.teamId === match.team_b_id);

    if (!teamA || !teamB) return;

    teamA.games += 1;
    teamB.games += 1;

    teamA.pointsFor += match.team_a_score;
    teamA.pointsAgainst += match.team_b_score;
    teamB.pointsFor += match.team_b_score;
    teamB.pointsAgainst += match.team_a_score;

    if (match.team_a_score > match.team_b_score) {
      teamA.wins += 1;
      teamB.losses += 1;
      teamA.points += 3;
    } else if (match.team_b_score > match.team_a_score) {
      teamB.wins += 1;
      teamA.losses += 1;
      teamB.points += 3;
    }
  });

  grouped.forEach((items) => {
    items.forEach((item) => {
      item.scoreDiff = item.pointsFor - item.pointsAgainst;
    });

    items.sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      if (b.wins !== a.wins) return b.wins - a.wins;
      if (b.scoreDiff !== a.scoreDiff) return b.scoreDiff - a.scoreDiff;
      if (b.pointsFor !== a.pointsFor) return b.pointsFor - a.pointsFor;
      if (a.pointsAgainst !== b.pointsAgainst) return a.pointsAgainst - b.pointsAgainst;
      return a.teamName.localeCompare(b.teamName, "pt-BR");
    });
  });

  return grouped;
}

export function getSemifinalsPrediction(groups: GroupRow[], standingsByGroup: Map<string, GroupStanding[]>): SemifinalPrediction {
  const groupA = groups.find((group) => group.name.toLowerCase().includes("a"));
  const groupB = groups.find((group) => group.name.toLowerCase().includes("b"));

  const aStandings = groupA ? standingsByGroup.get(groupA.id) ?? [] : [];
  const bStandings = groupB ? standingsByGroup.get(groupB.id) ?? [] : [];

  const semi1 = `${aStandings[0]?.teamName ?? "1º Grupo A"} x ${bStandings[1]?.teamName ?? "2º Grupo B"}`;
  const semi2 = `${bStandings[0]?.teamName ?? "1º Grupo B"} x ${aStandings[1]?.teamName ?? "2º Grupo A"}`;

  return { semi1, semi2 };
}

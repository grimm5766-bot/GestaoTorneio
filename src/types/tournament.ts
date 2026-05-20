export type GroupStanding = {
  teamId: string;
  teamName: string;
  groupId: string;
  groupName: string;
  games: number;
  wins: number;
  losses: number;
  points: number;
  pointsFor: number;
  pointsAgainst: number;
  scoreDiff: number;
};

export type SemifinalPrediction = {
  semi1: string;
  semi2: string;
};

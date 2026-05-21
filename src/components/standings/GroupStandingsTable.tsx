import type { GroupStanding } from "@/types/tournament";

import { Card } from "@/components/ui/Card";

export function GroupStandingsTable({ title, standings }: { title: string; standings: GroupStanding[] }) {
  return (
    <Card>
      <p className="mb-3 text-lg font-bold text-brand-blue dark:text-brand-ice">{title}</p>
      <div className="overflow-x-auto">
        <table className="w-full table-fixed text-left text-sm text-brand-black dark:text-brand-ice">
          <colgroup>
            <col className="w-7" />
            <col />
            <col className="w-10" />
            <col className="w-8" />
            <col className="w-8" />
          </colgroup>
          <thead>
            <tr className="border-b border-brand-blue/10 dark:border-white/10">
              <th>#</th>
              <th>Time</th>
              <th>PTS</th>
              <th>V</th>
              <th>SP</th>
            </tr>
          </thead>
          <tbody>
            {standings.map((row, index) => (
              <tr key={row.teamId} className="border-b border-brand-blue/5 dark:border-white/5">
                <td className="py-2 pr-1">{index + 1}</td>
                <td>
                  <div className="flex flex-wrap items-center gap-1">
                    <span>{row.teamName}</span>
                    {index < 2 ? <span className="rounded bg-brand-red px-1 py-0.5 text-[10px] text-white">CLASSIFICANDO</span> : null}
                  </div>
                </td>
                <td>{row.points}</td>
                <td>{row.wins}</td>
                <td>{row.scoreDiff}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}

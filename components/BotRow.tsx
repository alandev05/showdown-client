import { plural } from "@/lib/format";
import type { Bot } from "@/lib/types";
import CardLink from "./CardLink";
import StatusBadge from "./StatusBadge";


function BotRow({ bot }: { bot: Bot }) {
  return (
    <CardLink href={`/details/${bot.repoId}`} title={bot.fullName}>
      {bot.status === "failed" && <StatusBadge status="failed" />}
      <span className="tabular-nums text-sm text-gray-700">
        {plural(bot.tournaments, "tournament")} entered
      </span>
    </CardLink>
  );
}

export default BotRow;

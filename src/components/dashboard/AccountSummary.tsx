"use client";

import type { AccountSnapshot } from "@/lib/types";
import { Card } from "../ui/Card";
import { BalanceTrend } from "./BalanceTrend";

type Props = {
  accounts: AccountSnapshot[];
};

export function AccountSummary({ accounts }: Props) {
  return (
    <Card title="Accounts Overview">
      <div className="grid gap-4 md:grid-cols-2">
        {accounts.map((account) => (
          <div key={account.accountId} className="rounded-xl border border-white/5 bg-black/30 p-4">
            <div className="flex items-baseline justify-between">
              <div>
                <p className="text-xs uppercase tracking-wider text-gray-500">{account.broker}</p>
                <h4 className="text-lg font-semibold text-white">{account.accountId}</h4>
              </div>
              <span className="rounded-full bg-blue-500/20 px-3 py-1 text-xs uppercase text-blue-300">
                {account.mode}
              </span>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3 text-sm text-gray-400">
              <Metric label="Balance" value={account.balance} prefix="$" />
              <Metric label="Equity" value={account.equity} prefix="$" />
              <Metric label="Margin" value={account.marginUsed} suffix="%" precision={1} />
              <Metric label="Open PnL" value={account.openPnL} prefix="$" precision={2} />
              <Metric label="Today PnL" value={account.todayPnL} prefix="$" precision={2} />
              <Metric
                label="Risk Limit"
                value={account.riskLimitPercent}
                suffix="%"
                precision={1}
                highlight
              />
            </div>
            <div className="mt-6">
              <p className="text-xs text-gray-500">Open Positions</p>
              <div className="mt-2 flex flex-wrap gap-2">
                {account.openPositions.map((pos) => (
                  <span
                    key={`${pos.instrument}-${pos.direction}`}
                    className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-gray-300"
                  >
                    {pos.instrument} · {pos.direction} · {pos.size} @ {pos.avgPrice}
                  </span>
                ))}
              </div>
            </div>
            <div className="mt-6">
              <BalanceTrend balance={account.balance} equity={account.equity} />
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

function Metric({
  label,
  value,
  prefix,
  suffix,
  precision = 0,
  highlight
}: {
  label: string;
  value: number;
  prefix?: string;
  suffix?: string;
  precision?: number;
  highlight?: boolean;
}) {
  const formatted = `${prefix ?? ""}${value.toFixed(precision)}${suffix ?? ""}`;
  return (
    <div>
      <p className="text-xs text-gray-500">{label}</p>
      <p className={`text-sm font-semibold ${highlight ? "text-accent-yellow" : "text-gray-200"}`}>
        {formatted}
      </p>
    </div>
  );
}

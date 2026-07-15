"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { WeeklyPoint } from "@/lib/kpi";
import { uz } from "@/lib/i18n/uz";

type WeeklyChartProps = {
  data: WeeklyPoint[];
};

export function WeeklyChart({ data }: WeeklyChartProps) {
  return (
    <section className="rounded-xl border border-surface-container bg-white p-6 shadow-sm">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h3 className="text-headline-md text-on-surface">
            {uz.dashboard.weeklyTrend}
          </h3>
          <p className="text-label-sm text-on-surface-variant">
            {uz.dashboard.weeklySubtitle}
          </p>
        </div>
        <div className="flex gap-4">
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-primary" />
            <span className="text-label-sm">{uz.dashboard.weeklyReceived}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full bg-primary-fixed" />
            <span className="text-label-sm">{uz.dashboard.weeklyDone}</span>
          </div>
        </div>
      </div>
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} barGap={4}>
            <CartesianGrid strokeDasharray="3 3" stroke="#becabd" vertical={false} />
            <XAxis dataKey="day" tick={{ fill: "#3f4940", fontSize: 11 }} />
            <YAxis allowDecimals={false} tick={{ fill: "#3f4940", fontSize: 11 }} />
            <Tooltip
              contentStyle={{
                borderRadius: 12,
                borderColor: "#becabd",
                fontSize: 12,
              }}
            />
            <Bar
              dataKey="open"
              name={uz.dashboard.weeklyReceived}
              fill="#006030"
              radius={[2, 2, 0, 0]}
            />
            <Bar
              dataKey="resolved"
              name={uz.dashboard.weeklyDone}
              fill="#9bf6b2"
              radius={[2, 2, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}

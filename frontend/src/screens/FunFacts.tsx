import { useEffect, useMemo, useState, type ReactNode } from "react";

import {
  Armchair,
  BarChart3,
  CalendarDays,
  Clock,
  Languages,
  Tags,
  Film,
  RefreshCw,
  Ticket,
  TrendingUp,
  Users,
} from "lucide-react";
import { apiGet } from "@/lib/api";

type MovieRevenue = {
  movieId: number;
  movieTitle: string;
  totalRevenue: number;
  revenueRank: number;
  denseRevenueRank: number;
};

type AuditoriumOccupancy = {
  auditoriumId: number;
  auditoriumName: string;
  averageOccupancyPercent: number;
  occupancyRank: number;
};

type DailyRevenue = {
  date: string;
  dailyRevenue: number;
  cumulativeRevenue: number;
};

type WeekdayAttendance = {
  dayOfWeek: string;
  totalTickets: number;
  averageDailyTickets: number;
  attendanceRank: number;
};

type ActiveCustomer = {
  customerId: number;
  firstName: string;
  lastName: string;
  reservationCount: number;
  customerRank: number;
};

type MoviePopularity = {
  movieId: number;
  movieTitle: string;
  uniqueCustomerCount: number;
  popularityRank: number;
};

type TicketTypeSales = {
  ticketTypeId: number;
  ticketType: string;
  ticketsSold: number;
  salesSharePercent: number;
  salesRank: number;
};

type DailyTicketSales = {
  saleDate: string;
  ticketsSold: number;
  previousDayTickets: number | null;
  changeFromPreviousDay: number | null;
  changePercent: number | null;
};

type LanguageDiversity = {
  languageName: string;
  movieCount: number;
  averageHours: number;
};

type MovieDuration = {
  movieId: number;
  movieTitle: string;
  durationText: string;
  durationHours: number;
};

type GenreAudience = {
  genreId: number;
  genreName: string;
  movieCount: number;
  interestedUsers: number;
  ticketsSold: number;
  totalRevenue: number;
};

type Overview = {
  movies: MovieRevenue[];
  auditoriums: AuditoriumOccupancy[];
  weekdays: WeekdayAttendance[];
  customers: ActiveCustomer[];
  popularity: MoviePopularity[];
  ticketTypes: TicketTypeSales[];
  revenue: DailyRevenue[];
  ticketSales: DailyTicketSales[];
  languages: LanguageDiversity[];
  durations: MovieDuration[];
  genres: GenreAudience[];
};

function dailyReportParams() {
  const today = new Date();
  const start = new Date(today);
  start.setDate(today.getDate() - 29);

  // Use local calendar dates so the range doesn't shift near midnight.
  const isoDate = (date: Date) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  return new URLSearchParams({ from: isoDate(start), to: isoDate(today) });
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-IE", {
    style: "currency",
    currency: "EUR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(value);
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(new Date(`${value}T00:00:00`));
}

function Panel({
  title,
  description,
  icon,
  children,
  className = "",
}: {
  title: string;
  description: string;
  icon: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`overflow-hidden rounded-2xl border border-white/10 bg-[#242424] shadow-xl ${className}`}
    >
      <div className="flex items-start gap-3 border-b border-white/10 px-5 py-4 sm:px-6">
        <div className="mt-0.5 rounded-lg bg-tertiary/15 p-2 text-tertiary">
          {icon}
        </div>
        <div>
          <h2 className="font-semibold text-white">{title}</h2>
          <p className="mt-1 text-xs text-white/45">{description}</p>
        </div>
      </div>
      {children}
    </section>
  );
}

function RankedBars({
  rows,
}: {
  rows: { label: string; value: number; detail: string; key?: number | string; rank?: number }[];
}) {
  const maximum = Math.max(...rows.map((row) => row.value), 1);

  if (rows.length === 0) {
    return <p className="py-8 text-center text-sm text-white/40">No data available.</p>;
  }

  return (
    <div className="space-y-5 p-5 sm:p-6">
      {rows.map((row, index) => (
        <div key={row.key ?? row.label} className="space-y-2">
          <div className="flex items-center justify-between gap-4 text-sm">
            <span className="min-w-0 truncate text-white/80">
              <span className="mr-2 text-xs text-white/35">{row.rank ?? index + 1}.</span>
              {row.label}
            </span>
            <span className="shrink-0 font-semibold text-white">{row.detail}</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full bg-tertiary transition-[width]"
              style={{ width: `${Math.max((row.value / maximum) * 100, row.value > 0 ? 2 : 0)}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function RevenueChart({ rows }: { rows: DailyRevenue[] }) {
  if (rows.length === 0) {
    return <p className="py-12 text-center text-sm text-white/40">No revenue data for this period.</p>;
  }

  const width = 720;
  const height = 250;
  const left = 16;
  const right = width - 12;
  const top = 14;
  const bottom = height - 24;
  const total = rows[rows.length - 1].cumulativeRevenue;
  const points = rows.map((row, index) => {
    const x = rows.length === 1 ? (left + right) / 2 : left + (index / (rows.length - 1)) * (right - left);
    const y = bottom - (row.cumulativeRevenue / (total || 1)) * (bottom - top);
    return { x, y, row };
  });
  const line = points.map(({ x, y }) => `${x},${y}`).join(" ");
  const area = `${left},${bottom} ${line} ${right},${bottom}`;

  return (
    <div className="px-4 pb-4 pt-5 sm:px-6">
      <div className="mb-3 flex justify-between text-xs text-white/40">
        <span>{formatCurrency(0)}</span>
        <span>{formatCurrency(total)}</span>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label="Cumulative ticket revenue chart"
        className="h-56 w-full overflow-visible"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="revenue-fill" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#e85d4a" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#e85d4a" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[top, (top + bottom) / 2, bottom].map((y) => (
          <line
            key={y}
            x1={left}
            x2={right}
            y1={y}
            y2={y}
            stroke="rgba(255,255,255,0.1)"
            strokeDasharray="4 6"
          />
        ))}
        <polygon points={area} fill="url(#revenue-fill)" />
        <polyline
          points={line}
          fill="none"
          stroke="#ed705d"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {points.map(({ x, y, row }) => (
          <circle key={row.date} cx={x} cy={y} r="3" fill="#ed705d">
            <title>{`${formatDate(row.date)}: ${formatCurrency(row.dailyRevenue)} daily · ${formatCurrency(row.cumulativeRevenue)} cumulative`}</title>
          </circle>
        ))}
      </svg>
      <div className="mt-1 flex justify-between text-xs text-white/40">
        <span>{formatDate(rows[0].date)}</span>
        <span>{formatDate(rows[rows.length - 1].date)}</span>
      </div>
    </div>
  );
}

function EmptyTableRow({ columns, message }: { columns: number; message: string }) {
  return (
    <tr>
      <td colSpan={columns} className="px-5 py-8 text-center text-sm text-white/40">
        {message}
      </td>
    </tr>
  );
}

export default function FunFacts() {
  const [refreshKey, setRefreshKey] = useState(0);
  const [data, setData] = useState<Overview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showAllLanguages, setShowAllLanguages] = useState(false);
  const [showAllDurations, setShowAllDurations] = useState(false);

  useEffect(() => {
    let active = true;
    const period = dailyReportParams();
    Promise.all([
      apiGet<MovieRevenue[]>("/analytics/movies/revenue"),
      apiGet<AuditoriumOccupancy[]>("/analytics/auditoriums/occupancy"),
      apiGet<WeekdayAttendance[]>("/analytics/screenings/weekdays"),
      apiGet<ActiveCustomer[]>("/analytics/customers/active"),
      apiGet<MoviePopularity[]>("/analytics/movies/popularity"),
      apiGet<TicketTypeSales[]>("/analytics/tickets/types"),
      apiGet<DailyRevenue[]>(`/analytics/revenue/daily?${period}`),
      apiGet<DailyTicketSales[]>(`/analytics/tickets/daily?${period}`),
      apiGet<LanguageDiversity[]>("/analytics/movies/languages"),
      apiGet<MovieDuration[]>("/analytics/movies/duration"),
      apiGet<GenreAudience[]>("/analytics/genres/audience"),
    ])
      .then(([
        movies, auditoriums, weekdays, customers, popularity, ticketTypes,
        revenue, ticketSales, languages, durations, genres,
      ]) => {
        if (!active) return;
        setData({
          movies, auditoriums, weekdays, customers, popularity, ticketTypes,
          revenue, ticketSales, languages, durations, genres,
        });
      })
      .catch((cause: unknown) => {
        if (active) setError(cause instanceof Error ? cause.message : "Could not load analytics.");
      });
    return () => { active = false; };
  }, [refreshKey]);

  const summary = useMemo(() => {
    if (!data) return null;

    const totalRevenue = data.revenue.at(-1)?.cumulativeRevenue ?? 0;
    const ticketsSold = data.ticketSales.reduce((sum, day) => sum + day.ticketsSold, 0);
    const averageOccupancy =
      data.auditoriums.length === 0
        ? 0
        : data.auditoriums.reduce((sum, room) => sum + room.averageOccupancyPercent, 0) /
          data.auditoriums.length;

    return { totalRevenue, ticketsSold, averageOccupancy };
  }, [data]);

  const loading = error === null && !data;
  const refresh = () => {
    setError(null);
    setData(null);
    setRefreshKey((current) => current + 1);
  };

  const latestTicketSales = data?.ticketSales.slice(-7).reverse() ?? [];
  const topMovies = (data?.movies ?? []).slice(0, 10).map((movie) => ({
    ...movie,
    uniqueCustomerCount:
      data?.popularity.find((popular) => popular.movieId === movie.movieId)?.uniqueCustomerCount ?? 0,
  }));

  return (
    <main className="app-container my-10 min-h-screen space-y-8 text-foreground">
      <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#242424] p-6 shadow-2xl sm:p-9">
        <div className="pointer-events-none absolute -right-10 -top-20 size-72 rounded-full bg-tertiary/10 blur-3xl" />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-tertiary">
              <BarChart3 className="size-4" />
              Cinema Oracle · Insights
            </p>
            <h1 className="text-3xl font-black tracking-tight text-white sm:text-4xl">
              Cinema analytics
            </h1>
          </div>

          <button
            type="button"
            onClick={refresh}
            disabled={loading}
            className="inline-flex h-10 w-fit items-center gap-2 rounded-lg bg-tertiary px-4 text-sm font-bold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw className={`size-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>
      </section>

      {error && (
        <div role="alert" className="rounded-xl border border-red-500/30 bg-red-500/10 px-5 py-4 text-sm text-red-300">
          Analytics could not be loaded: {error}
        </div>
      )}

      {loading ? (
        <div className="flex min-h-56 items-center justify-center rounded-2xl border border-white/10 bg-[#242424] text-sm text-white/50">
          Loading cinema analytics…
        </div>
      ) : data && summary ? (
        <>
          <section className="grid gap-4 md:grid-cols-3">
            {[
              {
                label: "Revenue · last 30 days",
                value: formatCurrency(summary.totalRevenue),
                icon: <TrendingUp className="size-5" />,
                accent: "text-tertiary",
              },
              {
                label: "Tickets sold · last 30 days",
                value: summary.ticketsSold.toLocaleString("en-GB"),
                icon: <Ticket className="size-5" />,
                accent: "text-amber-300",
              },
              {
                label: "Mean occupancy across screens",
                value: `${summary.averageOccupancy.toFixed(1)}%`,
                icon: <Armchair className="size-5" />,
                accent: "text-emerald-300",
              },
            ].map((metric) => (
              <article
                key={metric.label}
                className="rounded-2xl border border-white/10 bg-[#242424] p-5 shadow-lg"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-white/45">{metric.label}</span>
                  <span className={metric.accent}>{metric.icon}</span>
                </div>
                <p className="mt-4 text-2xl font-black text-white">{metric.value}</p>
              </article>
            ))}
          </section>

          <section className="grid gap-5 xl:grid-cols-[1.6fr_1fr]">
            <Panel
              title="Cumulative ticket revenue"
              description="Running total by sale date over the last 30 days"
              icon={<TrendingUp className="size-4" />}
            >
              <RevenueChart rows={data.revenue} />
            </Panel>

            <Panel
              title="Ticket types"
              description="Top six ticket types by share of all tickets sold"
              icon={<Ticket className="size-4" />}
            >
              <RankedBars
                rows={data.ticketTypes.slice(0, 6).map((type) => ({
                  label: type.ticketType,
                  rank: type.salesRank,
                  value: type.ticketsSold,
                  detail: `${type.salesSharePercent.toFixed(1)}%`,
                }))}
              />
            </Panel>
          </section>

          <section className="grid gap-5 xl:grid-cols-2">
            <Panel
              title="Top-grossing movies"
              description="Top 10 by ticket revenue. Buyer counts exclude cancelled reservations."
              icon={<Film className="size-4" />}
            >
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-white/[0.03] text-[11px] uppercase tracking-wider text-white/40">
                    <tr>
                      <th className="px-5 py-3 font-medium">Rank · Movie</th>
                      <th className="px-5 py-3 text-right font-medium">Customers</th>
                      <th className="px-5 py-3 text-right font-medium">Revenue</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {topMovies.length === 0 ? (
                      <EmptyTableRow columns={3} message="No movie revenue data." />
                    ) : (
                      topMovies.map((movie) => (
                        <tr key={movie.movieId} className="transition hover:bg-white/[0.03]">
                          <td className="max-w-64 px-5 py-3.5">
                            <span className="mr-2 text-xs text-tertiary">#{movie.revenueRank}</span>
                            <span className="font-medium text-white/85">{movie.movieTitle}</span>
                          </td>
                          <td className="px-5 py-3.5 text-right text-white/60">
                            {movie.uniqueCustomerCount.toLocaleString("en-GB")}
                          </td>
                          <td className="whitespace-nowrap px-5 py-3.5 text-right font-semibold text-white">
                            {formatCurrency(movie.totalRevenue)}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </Panel>

            <Panel
              title="Screen occupancy"
              description="Average percentage of seats sold per screening, including screenings with no sales"
              icon={<Armchair className="size-4" />}
            >
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-white/[0.03] text-[11px] uppercase tracking-wider text-white/40">
                    <tr>
                      <th className="px-5 py-3 font-medium">Rank · Auditorium</th>
                      <th className="px-5 py-3 text-right font-medium">Average occupancy</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {data.auditoriums.length === 0 ? (
                      <EmptyTableRow columns={2} message="No auditorium occupancy data." />
                    ) : (
                      data.auditoriums.map((room) => (
                        <tr key={room.auditoriumId} className="hover:bg-white/[0.03]">
                          <td className="px-5 py-3.5 font-medium text-white/85">
                            <span className="mr-2 text-xs text-tertiary">#{room.occupancyRank}</span>
                            {room.auditoriumName}
                          </td>
                          <td className="px-5 py-3.5 text-right">
                            <span className="font-semibold text-white">
                              {room.averageOccupancyPercent.toFixed(1)}%
                            </span>
                            <div className="ml-auto mt-2 h-1.5 max-w-36 overflow-hidden rounded-full bg-white/10">
                              <div
                                className="h-full rounded-full bg-emerald-400"
                                style={{ width: `${Math.min(room.averageOccupancyPercent, 100)}%` }}
                              />
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </Panel>
          </section>

          <section className="grid gap-5 xl:grid-cols-2">
            <Panel
              title="Busiest screening days"
              description="Ranked by average tickets per screening day. Days without screenings are excluded."
              icon={<CalendarDays className="size-4" />}
            >
              <RankedBars
                rows={[...data.weekdays].sort((a, b) => a.attendanceRank - b.attendanceRank).map((day) => ({
                  rank: day.attendanceRank,
                  label: day.dayOfWeek,
                  value: day.averageDailyTickets,
                  detail: `${day.averageDailyTickets.toFixed(1)} tickets / day`,
                }))}
              />
            </Panel>

            <Panel
              title="Most active customers"
              description="Top 8 customers by number of non-cancelled reservations"
              icon={<Users className="size-4" />}
            >
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-white/[0.03] text-[11px] uppercase tracking-wider text-white/40">
                    <tr>
                      <th className="px-5 py-3 font-medium">Rank · Customer</th>
                      <th className="px-5 py-3 text-right font-medium">Reservations</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {data.customers.length === 0 ? (
                      <EmptyTableRow columns={2} message="No reservation data." />
                    ) : (
                      data.customers.slice(0, 8).map((customer) => (
                        <tr key={customer.customerId} className="hover:bg-white/[0.03]">
                          <td className="px-5 py-3.5 font-medium text-white/85">
                            <span className="mr-2 text-xs text-tertiary">#{customer.customerRank}</span>
                            {customer.firstName} {customer.lastName}
                          </td>
                          <td className="px-5 py-3.5 text-right font-semibold text-white">
                            {customer.reservationCount.toLocaleString("en-GB")}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </Panel>
          </section>

          <section className="grid gap-5 xl:grid-cols-2">
            <Panel
              title="Most popular movies"
              description="Each buyer counts once per film. Cancelled reservations are excluded."
              icon={<Film className="size-4" />}
            >
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-white/[0.03] text-[11px] uppercase tracking-wider text-white/40">
                    <tr>
                      <th className="px-5 py-3 font-medium">Rank · Movie</th>
                      <th className="px-5 py-3 text-right font-medium">Customers</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {data.popularity.length === 0 ? (
                      <EmptyTableRow columns={2} message="No popularity data." />
                    ) : (
                      data.popularity.slice(0, 8).map((movie) => (
                        <tr key={movie.movieId} className="hover:bg-white/[0.03]">
                          <td className="px-5 py-3.5 font-medium text-white/85">
                            <span className="mr-2 text-xs text-tertiary">#{movie.popularityRank}</span>
                            {movie.movieTitle}
                          </td>
                          <td className="px-5 py-3.5 text-right font-semibold text-white">
                            {movie.uniqueCustomerCount.toLocaleString("en-GB")}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </Panel>

            <Panel
              title="Daily ticket sales"
              description="Last seven days compared with the previous day. No percentage is shown after zero sales."
              icon={<BarChart3 className="size-4" />}
            >
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-white/[0.03] text-[11px] uppercase tracking-wider text-white/40">
                    <tr>
                      <th className="px-5 py-3 font-medium">Sale date</th>
                      <th className="px-5 py-3 text-right font-medium">Tickets sold</th>
                      <th className="px-5 py-3 text-right font-medium">Previous day</th>
                      <th className="px-5 py-3 text-right font-medium">Change</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {latestTicketSales.length === 0 ? (
                      <EmptyTableRow columns={4} message="No ticket sales for this period." />
                    ) : (
                      latestTicketSales.map((day) => (
                        <tr key={day.saleDate} className="hover:bg-white/[0.03]">
                          <td className="px-5 py-3.5 text-white/80">{formatDate(day.saleDate)}</td>
                          <td className="px-5 py-3.5 text-right font-semibold text-white">
                            {day.ticketsSold.toLocaleString("en-GB")}
                          </td>
                          <td className="px-5 py-3.5 text-right text-white/55">
                            {day.previousDayTickets?.toLocaleString("en-GB") ?? "—"}
                          </td>
                          <td
                            className={`px-5 py-3.5 text-right font-medium ${
                              day.changeFromPreviousDay == null
                                ? "text-white/40"
                                : day.changeFromPreviousDay > 0
                                  ? "text-emerald-300"
                                  : day.changeFromPreviousDay < 0
                                    ? "text-red-300"
                                    : "text-white/60"
                            }`}
                          >
                            {day.changeFromPreviousDay == null
                              ? "—"
                              : `${day.changeFromPreviousDay > 0 ? "+" : ""}${day.changeFromPreviousDay}`}
                            {day.changePercent != null && ` (${day.changePercent.toFixed(1)}%)`}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </Panel>
          </section>

          <section className="space-y-5">

            <div className="grid gap-5 xl:grid-cols-2">
              <Panel title="A world of cinema" description={`${data.languages.length} catalogue languages · each film counts once per language`} icon={<Languages className="size-4" />}>
                <RankedBars rows={data.languages.slice(0, showAllLanguages ? undefined : 8).map((language) => ({
                  label: language.languageName,
                  value: language.movieCount,
                  detail: `${language.movieCount.toLocaleString("en-GB")} films · ${language.averageHours.toFixed(2)} h avg`,
                }))} />
                {data.languages.length > 8 && (
                  <button type="button" aria-expanded={showAllLanguages} onClick={() => setShowAllLanguages((value) => !value)} className="w-full border-t border-white/10 px-5 py-3 text-sm font-medium text-tertiary hover:bg-white/5">
                    {showAllLanguages ? "Show top 8" : `Show all ${data.languages.length} languages`}
                  </button>
                )}
              </Panel>
              <Panel title="Cinema marathons" description="Up to 15 of the longest films, ranked by running time" icon={<Clock className="size-4" />}>
                <RankedBars rows={data.durations.slice(0, showAllDurations ? undefined : 8).map((movie) => ({
                  label: movie.movieTitle,
                  key: movie.movieId,
                  value: movie.durationHours,
                  detail: movie.durationText,
                }))} />
                {data.durations.length > 8 && (
                  <button type="button" aria-expanded={showAllDurations} onClick={() => setShowAllDurations((value) => !value)} className="w-full border-t border-white/10 px-5 py-3 text-sm font-medium text-tertiary hover:bg-white/5">
                    {showAllDurations ? "Show top 8" : `Show all ${data.durations.length} films`}
                  </button>
                )}
              </Panel>
            </div>
            <Panel title="What audiences love" description="Favourite genres versus actual ticket sales · ranked by tickets sold" icon={<Tags className="size-4" />}>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-white/[0.03] text-[11px] uppercase tracking-wider text-white/40">
                    <tr>
                      <th className="px-5 py-3 font-medium">Genre</th>
                      <th className="px-5 py-3 text-right font-medium">Films</th>
                      <th className="px-5 py-3 text-right font-medium">Fans</th>
                      <th className="px-5 py-3 text-right font-medium">Tickets sold</th>
                      <th className="px-5 py-3 text-right font-medium">Revenue</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5">
                    {data.genres.length === 0 ? (
                      <EmptyTableRow columns={5} message="No genre data." />
                    ) : data.genres.map((genre) => (
                      <tr key={genre.genreId} className="hover:bg-white/[0.03]">
                        <td className="px-5 py-3.5 font-medium text-white/85">{genre.genreName}</td>
                        <td className="px-5 py-3.5 text-right text-white/60">{genre.movieCount.toLocaleString("en-GB")}</td>
                        <td className="px-5 py-3.5 text-right text-white/80">{genre.interestedUsers.toLocaleString("en-GB")}</td>
                        <td className="px-5 py-3.5 text-right font-semibold text-white">{genre.ticketsSold.toLocaleString("en-GB")}</td>
                        <td className="px-5 py-3.5 text-right font-medium text-emerald-300">{formatCurrency(genre.totalRevenue)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Panel>
          </section>
        </>
      ) : null}
    </main>
  );
}


import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { apiGet } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { MovieScreening } from "@/types/movie";
import { auditoriumTypes } from "@/types/movie";

function CinemaTable() {
  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();

    return [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, "0"),
      String(today.getDate()).padStart(2, "0"),
    ].join("-");
  });

  const [selectedAuditorium, setSelectedAuditorium] = useState("All screens");
  const [screenings, setScreenings] = useState<MovieScreening[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  const days = useMemo(() => {
    const today = new Date();

    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(today);
      date.setDate(today.getDate() + index);

      return {
        date,
        value: [
          date.getFullYear(),
          String(date.getMonth() + 1).padStart(2, "0"),
          String(date.getDate()).padStart(2, "0"),
        ].join("-"),
      };
    });
  }, []);

  useEffect(() => {
    let active = true;

    setLoading(true);
    setError(null);

    apiGet<MovieScreening[]>(`/screenings?date=${selectedDate}`)
      .then((data) => {
        if (active) {
          setScreenings(
            [...data].sort(
              (a, b) =>
                new Date(a.startTime).getTime() -
                new Date(b.startTime).getTime()
            )
          );
        }
      })
      .catch((err: unknown) => {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Could not load screenings."
          );
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [selectedDate, reloadKey]);

  const filteredScreenings = screenings.filter(
    (screening) =>
      selectedAuditorium === "All screens" ||
      screening.auditoriumName === selectedAuditorium
  );

  const formatTime = (value: string) =>
    new Date(value).toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
    });

  const formatPrice = (price: number) =>
    new Intl.NumberFormat("en-IE", {
      style: "currency",
      currency: "EUR",
    }).format(price);

  const formatDay = (date: Date) =>
    date.toLocaleDateString("en-GB", {
      weekday: "short",
    });

  const formatMonth = (date: Date) =>
    date.toLocaleDateString("en-GB", {
      month: "short",
    });

  return (
    <section className="w-full space-y-10 py-8 text-foreground">
      {/* Page heading */}
      <div className="space-y-3">
        <p className="text-sm font-semibold uppercase tracking-[0.25em] text-tertiary">
          Now showing
        </p>

        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl">
              Program
            </h1>
          </div>
        </div>
      </div>

      {/* Date selector */}
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-semibold">Choose a day</h2>

          <span className="text-sm text-white/50">
            {new Date(`${selectedDate}T12:00:00`).toLocaleDateString(
              "en-GB",
              {
                month: "long",
                year: "numeric",
              }
            )}
          </span>
        </div>

        <div className="grid grid-cols-4 gap-2 sm:grid-cols-7 sm:gap-3">
          {days.map(({ date, value }, index) => {
            const selected = selectedDate === value;

            return (
              <button
                key={value}
                type="button"
                onClick={() => setSelectedDate(value)}
                aria-pressed={selected}
                className={`flex flex-col items-center gap-1 rounded-xl border px-2 py-4 transition-all duration-200 ${
                  selected
                    ? "border-tertiary bg-tertiary text-white shadow-lg shadow-tertiary/15"
                    : "border-white/10 bg-[#242424] text-white/60 hover:border-tertiary/60 hover:bg-[#303030] hover:text-white"
                }`}
              >
                <span className="text-xs font-medium uppercase">
                  {index === 0 ? "Today" : formatDay(date)}
                </span>

                <span className="text-2xl font-bold">
                  {date.getDate()}
                </span>

                <span className="text-xs">
                  {formatMonth(date)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Auditorium filter */}
      <div className="space-y-4">
        <h2 className="text-lg font-semibold">Choose a screen</h2>

        <div className="flex gap-2 overflow-x-auto pb-2">
          {["All screens", ...auditoriumTypes].map((auditorium) => {
            const selected = selectedAuditorium === auditorium;

            return (
              <button
                key={auditorium}
                type="button"
                onClick={() => setSelectedAuditorium(auditorium)}
                aria-pressed={selected}
                className={`shrink-0 rounded-lg border px-4 py-2.5 text-sm font-medium transition-all ${
                  selected
                    ? "border-tertiary bg-tertiary text-white"
                    : "border-white/10 bg-[#242424] text-white/60 hover:border-tertiary/60 hover:bg-[#303030] hover:text-white"
                }`}
              >
                {auditorium}
              </button>
            );
          })}
        </div>
      </div>

      {/* Screenings */}
      <div className="space-y-5">
        <div className="flex items-center justify-between border-b border-white/15 pb-4">
          <h2 className="text-2xl font-bold">
            Available screenings
          </h2>

          {!loading && !error && (
            <span className="text-sm text-white/50">
              {filteredScreenings.length}{" "}
              {filteredScreenings.length === 1
                ? "screening"
                : "screenings"}
            </span>
          )}
        </div>

        {loading && (
          <div className="flex min-h-48 items-center justify-center">
            <p className="text-white/50">Loading screenings...</p>
          </div>
        )}

        {error && (
          <Card className="border-red-500/30 bg-[#242424] text-white">
            <CardContent className="flex flex-col items-start gap-4 py-6">
              <p role="alert" className="text-sm text-red-400">
                {error}
              </p>

              <Button
                variant="outline"
                onClick={() => setReloadKey((key) => key + 1)}
              >
                Try again
              </Button>
            </CardContent>
          </Card>
        )}

        {!loading && !error && filteredScreenings.length === 0 && (
          <Card className="border-white/10 bg-[#242424] text-white">
            <CardContent className="flex flex-col items-center gap-3 py-16 text-center">
              <span className="text-4xl">🎬</span>

              <h3 className="text-xl font-semibold">
                No screenings available
              </h3>

              <p className="max-w-md text-sm text-white/50">
                {selectedAuditorium === "All screens"
                  ? "There are no screenings scheduled for this day. Try choosing another date."
                  : `There are no screenings in ${selectedAuditorium} on this day.`}
              </p>

              {selectedAuditorium !== "All screens" && (
                <Button
                  variant="outline"
                  onClick={() => setSelectedAuditorium("All screens")}
                >
                  Show all screens
                </Button>
              )}
            </CardContent>
          </Card>
        )}

        {!loading && !error && filteredScreenings.length > 0 && (
          <div className="grid gap-4">
            {filteredScreenings.map((screening) => (
              <Card
                key={screening.screeningId}
                className="border-white/10 bg-[#242424] text-white transition-all duration-200 hover:border-tertiary/50 hover:bg-[#292929]"
              >
                <CardContent className="flex flex-col gap-5 p-5 md:flex-row md:items-center md:justify-between md:p-6">
                  {/* Movie information */}
                  <div className="min-w-0 space-y-2">
                    <Link
                      to={`/movies/${screening.movieId}`}
                      className="inline-block text-lg font-bold tracking-tight transition-colors hover:text-tertiary md:text-xl"
                    >
                      {screening.movieTitle}
                    </Link>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-white/50">
                      <span className="flex items-center gap-2">
                        <span className="text-tertiary">▣</span>
                        {screening.auditoriumName}
                      </span>

                      <span>
                        Ends at {formatTime(screening.endTime)}
                      </span>
                    </div>
                  </div>

                  {/* Screening details and action */}
                  <div className="flex flex-wrap items-center justify-between gap-5 border-t border-white/10 pt-4 sm:justify-start md:border-l md:border-t-0 md:pl-6 md:pt-0">
                    <div>
                      <p className="text-xs uppercase tracking-wider text-white/40">
                        Start time
                      </p>

                      <p className="text-2xl font-bold tabular-nums">
                        {formatTime(screening.startTime)}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs uppercase tracking-wider text-white/40">
                        Ticket price
                      </p>

                      <p className="text-xl font-bold text-tertiary">
                        {formatPrice(screening.price)}
                      </p>
                    </div>

                    <Link
                      to={`/cinema/${screening.screeningId}`}
                      className="inline-flex h-9 items-center justify-center rounded-md bg-tertiary px-4 py-2 text-sm font-semibold text-white transition hover:bg-tertiary/90 shadow-sm"
                    >
                      Select seats
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default CinemaTable;

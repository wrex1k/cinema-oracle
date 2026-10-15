
import { useEffect, useState } from "react";
import CinemaCard from "@/components/CinemaCard";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Spinner } from "@/components/ui/spinner";
import { getNewestMovies } from "@/services/movieService";
import type { Movie } from "@/types/movie";

export default function NewestMovies() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getNewestMovies()
      .then(setMovies)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="mt-12">
      <h2 className="mb-12 text-xl font-bold text-foreground md:text-3xl">
        Newest Movies
      </h2>

      {loading ? (
        <div className="flex justify-center py-12">
          <Spinner className="size-8" />
        </div>
      ) : (
        <ScrollArea
          className="w-full rounded-md border-none"
          onWheel={(e) => {
            e.currentTarget.scrollLeft += e.deltaY;
          }}
        >
          <div className="mb-5 flex w-max flex-row gap-6 pb-4">
            {movies.map((movie) => (
              <CinemaCard key={movie.movieId} movie={movie} />
            ))}
          </div>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>
      )}
    </section>
  );
}

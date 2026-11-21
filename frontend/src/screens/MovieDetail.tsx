import { useParams, Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { apiGet, apiPost } from "@/lib/api";
import type { Movie, MovieReview, MovieScreening } from "@/types/movie";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";


function MovieDetail() {
  const { id } = useParams<{ id: string }>();

  const [movie, setMovie] = useState<Movie | null>(null);
  const [movieLoading, setMovieLoading] = useState(true);
  const [movieError, setMovieError] = useState<string | null>(null);

  const [reviews, setReviews] = useState<MovieReview[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [reviewsError, setReviewsError] = useState<string | null>(null);

  const [screenings, setScreenings] = useState<MovieScreening[]>([]);
  const [screeningsLoading, setScreeningsLoading] = useState(false);

  const [userRating, setUserRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [reviewText, setReviewText] = useState("");
  
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const isAuthenticated = Boolean(token && user);

  useEffect(() => {
    window.scrollTo(0, 0);

    if (!id) {
      setMovieError("Movie ID is missing.");
      setMovieLoading(false);
      return;
    }

    let active = true;

    setMovieLoading(true);
    setMovieError(null);
    setMovie(null);

    apiGet<Movie>(`/movies/${id}`)
      .then((data) => {
        if (active) {
          setMovie(data);
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setMovieError(
            error instanceof Error ? error.message : "Could not load movie."
          );
        }
      })
      .finally(() => {
        if (active) {
          setMovieLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    if (!id) {
      setReviewsLoading(false);
      return;
    }

    let active = true;

    setReviewsLoading(true);
    setReviewsError(null);
    setReviews([]);

    apiGet<MovieReview[]>(`/movies/${id}/reviews?page=0&size=100`)
      .then((data) => {
        if (active) {
          setReviews(data);
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setReviewsError(
            error instanceof Error ? error.message : "Could not load reviews."
          );
        }
      })
      .finally(() => {
        if (active) {
          setReviewsLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [id]);

  useEffect(() => {
    if (!id) return;
    let active = true;
    setScreeningsLoading(true);

    const today = new Date().toISOString().slice(0, 10);
    apiGet<MovieScreening[]>(`/screenings?date=${today}`)
      .then((data) => {
        if (!active) return;
        setScreenings(data.filter((s) => s.movieId === Number(id)));
      })
      .catch(() => {})
      .finally(() => {
        if (active) setScreeningsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id]);

  const handleReviewSubmit = async () => {
    if (!id || userRating === 0 || !reviewText.trim()) return;

    setSubmitting(true);
    setSubmitError(null);

    try {
      const createdReview = await apiPost<MovieReview>(
        `/movies/${id}/reviews`,
        {
          rating: userRating,
          text: reviewText.trim(),
        }
      );

      setReviews((previous) => [createdReview, ...previous]);

      setUserRating(0);
      setReviewText("");

      try {
        const updatedMovie = await apiGet<Movie>(`/movies/${id}`);
        setMovie(updatedMovie);
      } catch {
        // Review was saved
      }
    } catch (error: unknown) {
      setSubmitError(
        error instanceof Error ? error.message : "Could not submit review."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (movieLoading) {
    return (
      <main className="app-container py-10">
        <p className="text-muted-foreground">Loading movie...</p>
      </main>
    );
  }

  if (movieError || !movie) {
    return (
      <main className="app-container py-10">
        <p role="alert" className="text-destructive">
          {movieError ?? "Movie not found."}
        </p>

        <Link
          to="/"
          className="mt-4 inline-flex text-sm text-muted-foreground hover:text-foreground"
        >
          ← Back to movies
        </Link>
      </main>
    );
  }

  const posterSrc = movie.poster
    ? `data:image/jpeg;base64,${movie.poster}`
    : "/movies/jurassicpark.png";

  const releaseYear = movie.releaseDate
    ? new Date(movie.releaseDate).getFullYear()
    : "Unknown";

  const averageRating =
    movie.averageRating ??
    (reviews.length
      ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
      : null);

  const formatPrice = (val: number) =>
    new Intl.NumberFormat("en-IE", {
      style: "currency",
      currency: "EUR",
    }).format(val);

  return (
    <main className="app-container space-y-12 py-10 text-foreground">
      <Link
        to="/"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground transition hover:bg-tertiary hover:text-foreground"
      >
        ← Back to movies
      </Link>

      <section className="grid gap-8 md:grid-cols-[280px_1fr] lg:gap-12">
        <div className="overflow-hidden rounded-xl border border-chart-5 bg-card shadow-2xl">
          <img
            src={posterSrc}
            alt={`${movie.title} poster`}
            className="h-full max-h-107.5 w-full object-cover"
          />
        </div>

        <div className="flex flex-col justify-center gap-5">
          <div className="space-y-3">
            <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl">
              {movie.title}
            </h1>

            <p className="text-sm text-muted-foreground">
              {releaseYear} <span className="mx-2">•</span> {movie.durationMinutes} min
            </p>
          </div>

          {/* Rating and review button */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 rounded-lg border border-chart-4 bg-chart-5 px-4 py-3">
              <div>
                <p className="text-sm font-bold">
                  {averageRating !== null
                    ? Number(averageRating).toFixed(1)
                    : "—"}
                  <span className="text-sm font-normal text-muted-foreground">
                    /5
                  </span>
                </p>

                <p className="text-xs text-muted-foreground">
                  {reviews.length} reviews
                </p>
              </div>
            </div>
          </div>

          <div className="max-w-2xl space-y-2">
            <h2 className="text-lg font-semibold">Description</h2>

            <p className="leading-7 text-muted-foreground">
              {movie.description || "No description available."}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 border-t border-chart-5 pt-5 sm:grid-cols-3">
            <div>
              <p className="text-sm text-muted-foreground">Release year</p>
              <p className="mt-1 font-semibold">{releaseYear}</p>
            </div>

            <div>
              <p className="text-sm text-muted-foreground">Duration</p>
              <p className="mt-1 font-semibold">{movie.durationMinutes} minutes</p>
            </div>

            <div>
              <p className="text-sm text-muted-foreground">Movie ID</p>
              <p className="mt-1 font-semibold">{movie.movieId}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Showtimes & Screenings Section */}
      <section className="space-y-4 rounded-2xl border border-white/10 bg-[#242424] p-6 text-white shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-tertiary">
              Cinema Screenings
            </span>
            <h2 className="text-2xl font-bold">Today's Showtimes & Tickets</h2>
          </div>

          <Link
            to="/program"
            className="inline-flex h-9 items-center justify-center rounded-md border border-white/10 px-4 py-2 text-sm font-medium text-white hover:bg-white/10"
          >
            View Full Program
          </Link>
        </div>

        {screeningsLoading && (
          <p className="text-sm text-white/50">Loading showtimes...</p>
        )}

        {!screeningsLoading && screenings.length === 0 && (
          <p className="text-sm text-white/50">
            No screenings scheduled for today. Check the <Link to="/program" className="text-tertiary underline">Program</Link> for upcoming dates!
          </p>
        )}

        {!screeningsLoading && screenings.length > 0 && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {screenings.map((screening) => (
              <div
                key={screening.screeningId}
                className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#1c1c1c] p-5 transition hover:border-tertiary/50"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-lg font-bold text-white">
                      {new Date(screening.startTime).toLocaleTimeString("en-GB", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                    <Badge variant="outline" className="border-tertiary/40 text-tertiary">
                      {screening.auditoriumName}
                    </Badge>
                  </div>
                  <p className="text-xs text-white/50">
                    Ends at {new Date(screening.endTime).toLocaleTimeString("en-GB", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                  <p className="text-base font-bold text-tertiary">
                    {formatPrice(screening.price)}
                  </p>
                </div>

                <Link
                  to={`/cinema/${screening.screeningId}`}
                  className="mt-4 inline-flex h-9 w-full items-center justify-center rounded-md bg-tertiary px-4 py-2 text-sm font-bold text-white hover:bg-tertiary/90"
                >
                  Select Seats
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Reviews */}
      <section className="space-y-6" id="reviews">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-tertiary">
              Community
            </p>

            <h2 className="mt-2 text-3xl font-bold">Reviews</h2>

            <p className="mt-2 text-muted-foreground">
              See what other movie lovers think.
            </p>
          </div>

          <Badge variant="secondary">{reviews.length} reviews</Badge>
        </div>

        {isAuthenticated ? (
          <Card id="write-review" className="border-chart-5 bg-background">
            <CardHeader>
              <CardTitle className="text-foreground text-xl md:text-4xl font-bold">Write your review</CardTitle>
            </CardHeader>

            <CardContent className="space-y-5">
              <div className="space-y-2">
                <p className="text-sm md:text-xl font-medium text-muted-foreground">Your rating</p>

                <div className="flex gap-1" aria-label="Choose your rating">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      aria-label={`${star} out of 5 stars`}
                      aria-pressed={userRating === star}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(0)}
                      onClick={() => setUserRating(star)}
                      className={`text-3xl transition hover:scale-110 ${
                        star <= (hoverRating || userRating)
                          ? "text-yellow-400"
                          : "text-muted-foreground"
                      }`}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Textarea
                  id="review-text"
                  placeholder="What did you think about this movie?"
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  className="min-h-28 border-chart-5 bg-background resize-none text-foreground"
                />
              </div>

              {submitError && (
                <p role="alert" className="text-sm text-destructive">
                  {submitError}
                </p>
              )}

              <Button
                onClick={handleReviewSubmit}
                disabled={submitting || userRating === 0 || !reviewText.trim()}
                className="w-full bg-tertiary text-white hover:bg-tertiary/90 sm:w-auto"
              >
                {submitting ? "Submitting..." : "Submit review"}
              </Button>
            </CardContent>
          </Card>
        ) : (
          <Card className="border-chart-5 bg-background">
            <CardContent className="flex flex-wrap items-center justify-between gap-4 py-6">
              <div>
                <h3 className="font-semibold text-foreground">
                  Want to write a review?
                </h3>

                <p className="mt-1 text-sm text-muted-foreground">
                  Sign in to rate this movie and share your opinion.
                </p>
              </div>

              <Link
                to="/login"
                className="inline-flex items-center justify-center rounded-md bg-tertiary px-4 py-2 text-sm font-medium text-white transition hover:bg-tertiary/90"
              >
                Sign in
              </Link>
            </CardContent>
          </Card>
        )}

        <div className="grid gap-4">
          {reviewsLoading && (
            <p className="text-muted-foreground">Loading reviews...</p>
          )}
          {reviewsError && (
            <p role="alert" className="text-destructive">{reviewsError}</p>
          )}
          {!reviewsLoading && !reviewsError && reviews.length === 0 && (
            <p className="text-muted-foreground">No reviews yet.</p>
          )}
          {!reviewsLoading && reviews.map((review) => (
            <Card key={review.reviewId} className="border-chart-5 bg-background">
              <CardContent className="space-y-3 pt-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex size-11 items-center justify-center rounded-full bg-tertiary/15 font-bold text-tertiary">
                      {review.reviewerName?.charAt(0).toUpperCase() ?? "?"}
                    </div>

                    <div>
                      <p className="font-semibold text-foreground">{review.reviewerName}</p>

                      <p className="text-xs text-muted-foreground">
                        {review.reviewDate
                          ? new Date(review.reviewDate).toLocaleDateString()
                          : ""}
                      </p>
                    </div>
                  </div>

                  <div
                    className="font-semibold text-yellow-400"
                    aria-label={`Rating: ${review.rating} out of 5`}
                  >
                    {"★".repeat(review.rating)}

                    <span className="text-muted-foreground">
                      {"★".repeat(5 - review.rating)}
                    </span>

                    <span className="ml-2 text-sm text-foreground">
                      {review.rating}/5
                    </span>
                  </div>
                </div>

                <p className="leading-7 text-muted-foreground">
                  {review.text}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </main>
  );
}

export default MovieDetail;

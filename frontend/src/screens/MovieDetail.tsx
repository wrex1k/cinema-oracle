import { useParams, Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { apiGet } from "@/lib/api";
import type { MovieReview } from "@/types/movie";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";

type ReviewsResult =
  | { movieId: string; status: "success"; reviews: MovieReview[] }
  | { movieId: string; status: "error"; message: string };

function MovieDetail() {
  const { id } = useParams();
  const [reviewsResult, setReviewsResult] = useState<ReviewsResult | null>(null);
  const [userRating, setUserRating] = useState(0);
  const [reviewText, setReviewText] = useState("");

  const currentReviewsResult =
    id && reviewsResult?.movieId === id ? reviewsResult : null;
  const reviews =
    currentReviewsResult?.status === "success"
      ? currentReviewsResult.reviews
      : [];
  const reviewsLoading = Boolean(id) && currentReviewsResult === null;
  const reviewsError =
    !id
      ? "Movie ID is missing."
      : currentReviewsResult?.status === "error"
        ? currentReviewsResult.message
        : null;
  const averageRating = reviews.length
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
    : 0;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  useEffect(() => {
    if (!id) return;

    let active = true;

    apiGet<MovieReview[]>(`/movies/${id}/reviews?page=0&size=100`)
      .then((data) => {
        if (active) {
          setReviewsResult({ movieId: id, status: "success", reviews: data });
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setReviewsResult({
            movieId: id,
            status: "error",
            message:
              error instanceof Error ? error.message : "Could not load reviews.",
          });
        }
      });

    return () => {
      active = false;
    };
  }, [id]);

  const handleReviewSubmit = () => {
    if (userRating === 0 || !reviewText.trim()) return;

    console.log({
      movieId: id,
      rating: userRating,
      comment: reviewText,
    });

    setUserRating(0);
    setReviewText("");
  };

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
            src="/movies/jurassicpark.png"
            alt="Jurassic Park poster"
            className="h-full max-h-107.5 w-full object-cover"
          />
        </div>

        <div className="flex flex-col justify-center gap-5">
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary">Adventure</Badge>
            <Badge variant="secondary">Sci-Fi</Badge>
          </div>

          <div className="space-y-3">
            <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl">
              Jurassic Park
            </h1>

            <p className="text-sm text-muted-foreground">
              1993 <span className="mx-2">•</span> 127 min
            </p>
          </div>

          {/* Rating and review button */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 rounded-lg border border-chart-4 bg-chart-5 px-4 py-3">

              <div>
                <p className="text-sm font-bold">
                  {averageRating.toFixed(1)}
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
              An ambitious theme park brings prehistoric creatures back to
              life. When the security systems fail, the visitors must fight
              to survive in a world where humans are no longer at the top
              of the food chain.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 border-t border-chart-5 pt-5 sm:grid-cols-3">
            <div>
              <p className="text-sm text-muted-foreground">Release year</p>
              <p className="mt-1 font-semibold">1993</p>
            </div>

            <div>
              <p className="text-sm text-muted-foreground">Duration</p>
              <p className="mt-1 font-semibold">127 minutes</p>
            </div>

            <div>
              <p className="text-sm text-muted-foreground">Movie ID</p>
              <p className="mt-1 font-semibold">{id}</p>
            </div>
          </div>
        </div>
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
                    onClick={() => setUserRating(star)}
                    className={`text-3xl transition hover:scale-110 ${
                      star <= userRating
                        ? "text-chart-5"
                        : "text-muted-foreground hover:text-chart-5"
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
                className="min-h-28 border-chart-5 bg-background resize-none"
              />
            </div>

            <Button
              onClick={handleReviewSubmit}
              disabled={userRating === 0 || !reviewText.trim()}
              className="w-full bg-tertiary text-white hover:bg-tertiary/90 sm:w-auto"
            >
              Submit review
            </Button>
          </CardContent>
        </Card>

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
          {reviews.map((review) => (
            <Card key={review.reviewId} className="border-chart-5 bg-background">
              <CardContent className="space-y-3 pt-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex size-11 items-center justify-center rounded-full bg-tertiary/15 font-bold text-tertiary">
                      {review.reviewerName.charAt(0)}
                    </div>

                    <div>
                      <p className="font-semibold text-foreground">{review.reviewerName}</p>

                      <p className="text-xs text-muted-foreground">
                        {new Date(review.reviewDate).toLocaleDateString()}
                      </p>
                    </div>
                  </div>

                  <div
                    className="font-semibold text-chart-5"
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

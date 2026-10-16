import { useParams, Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";

const reviews = [
  {
    id: 1,
    name: "Martin K.",
    rating: 5,
    date: "12. 10. 2026",
    text: "Amazing cinematography and a fantastic story. Definitely worth watching in the cinema!",
  },
  {
    id: 2,
    name: "Lucia M.",
    rating: 4,
    date: "10. 10. 2026",
    text: "Great atmosphere and performances. Some scenes felt a little too long, but overall a great movie.",
  },
  {
    id: 3,
    name: "Peter R.",
    rating: 5,
    date: "08. 10. 2026",
    text: "One of the best movies I've seen recently. The visuals and soundtrack are incredible.",
  },
];

function MovieDetail() {
  const { id } = useParams();
  const [userRating, setUserRating] = useState(0);
  const [reviewText, setReviewText] = useState("");

  const averageRating =
    reviews.reduce((sum, review) => sum + review.rating, 0) /
    reviews.length;

  useEffect(() => {
    window.scrollTo(0, 0);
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
          {reviews.map((review) => (
            <Card key={review.id} className="border-chart-5 bg-background">
              <CardContent className="space-y-3 pt-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex size-11 items-center justify-center rounded-full bg-tertiary/15 font-bold text-tertiary">
                      {review.name.charAt(0)}
                    </div>

                    <div>
                      <p className="font-semibold text-foreground">{review.name}</p>

                      <p className="text-xs text-muted-foreground">
                        {review.date}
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

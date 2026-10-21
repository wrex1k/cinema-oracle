import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  CardReview,
} from "@/components/ui/card"
import type { Movie } from "@/types/movie"
import { useNavigate } from "react-router-dom";

interface CinemaCardProps {
  movie: Movie
}

const CinemaCard = ({ movie }: CinemaCardProps) => {
  const navigate = useNavigate();
  const posterSrc = movie.poster
    ? `data:image/jpeg;base64,${movie.poster}`
    : "/movies/jurassicpark.png";

  const imageUrl = movie.poster
    ? `data:image/jpeg;base64,${movie.poster}`
    : "/movies/jurassicpark.png";

  return (
    <Card className="relative mx-auto flex w-full max-w-sm min-w-72 min-h-100 flex-col bg-black pt-0">
      <div className="absolute inset-0 z-30 aspect-video" />

      <img
<<<<<<< Updated upstream
        src={imageUrl}
=======
        src={posterSrc}
>>>>>>> Stashed changes
        alt={movie.title}
        className="relative z-20 aspect-video w-full object-cover"
      />

      <CardHeader>
        <CardAction>
          <Badge variant="secondary">
            {new Date(movie.releaseDate).getFullYear()}
          </Badge>
        </CardAction>

        <CardTitle className="text-foreground font-bold">
          {movie.title}
        </CardTitle>

        <CardDescription>Duration: {movie.durationMinutes} min</CardDescription>
      </CardHeader>

      <CardReview>⭐ {movie.averageRating.toFixed(1)}</CardReview>

      <CardFooter className="mt-auto pb-4">
        <Button
          className="w-full"
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/movies/${movie.movieId}`);
          }}
        >
          Explore More
        </Button>
      </CardFooter>
    </Card>
  );
};

export default CinemaCard;
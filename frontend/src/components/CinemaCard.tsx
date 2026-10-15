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

interface CinemaCardProps {
  movie: Movie
}

const CinemaCard = ({ movie }: CinemaCardProps) => {
  return (
    <Card className="relative mx-auto w-full max-w-sm pt-0 bg-black h-110 min-w-72">
      <div className="absolute inset-0 z-30 aspect-video" />

      <img
        src="/movies/jurassicpark.png"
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

        <CardDescription>
          {movie.durationMinutes} min
        </CardDescription>
      </CardHeader>

      <CardReview>⭐ {movie.averageRating.toFixed(1)}</CardReview>

      <CardFooter>
        <Button className="w-full">Explore More</Button>
      </CardFooter>
    </Card>
  )
}

export default CinemaCard

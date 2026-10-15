export interface Movie {
  movieId: number;
  title: string;
  releaseDate: string;
  durationMinutes: number;
  poster: string | null;
  averageRating: number;
}

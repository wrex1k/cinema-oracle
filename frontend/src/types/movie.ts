export interface Movie {
  movieId: number;
  title: string;
  description: string;
  releaseDate: string;
  durationMinutes: number;
  poster: Blob;
  averageRating: number;
}

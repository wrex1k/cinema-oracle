export interface Movie {
  movieId: number;
  title: string;
  description: string;
  releaseDate: string;
  durationMinutes: number;
  poster: string | null;
  averageRating: number;
}

export interface MovieReview {
  reviewId: number;
  movieId: number;
  customerId: number;
  reviewerName: string;
  rating: number;
  text: string;
  reviewDate: string;
}

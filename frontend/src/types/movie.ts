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

export interface MovieScreening {
  screeningId: number;
  movieId: number;
  movieTitle: string;
  startTime: string;
  endTime: string;
  auditoriumName: string;
  price: number;
}

export const auditoriumTypes = [
  "Screen A1",
  "Screen A2",
  "Screen A3",
  "Screen A4",
  "Screen B1",
  "Screen B2",
  "Screen B3",
  "Screen B4",
  "Screen IMAX",
  "Screen VIP",
];
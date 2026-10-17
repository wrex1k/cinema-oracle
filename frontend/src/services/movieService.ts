import { apiGet } from "@/lib/api";
import type { Movie } from "@/types/movie";

export const getAllMovies = (page = 0, size = 100) =>
  apiGet<Movie[]>(`/movies?page=${page}&size=${size}`);

export const getNewestMovies = (page = 0, size = 10) =>
  apiGet<Movie[]>(`/movies/newest?page=${page}&size=${size}`);

export const getTopRatedMovies = (page = 0, size = 10) =>
  apiGet<Movie[]>(`/movies/toprated?page=${page}&size=${size}`);

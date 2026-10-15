import Banner from "@/components/Banner"
import LazySection from "@/components/home/LazySection"
import NewestMovies from "@/components/home/NewestMovies"
import TopRatedMovies from "@/components/home/TopRatedMovies"
import AllMovies from "@/components/home/AllMovies"

function Home() {
  return (
    <main className="app-container my-12">
      <Banner bannerImageName="banner" />

      <LazySection>
        <NewestMovies />
      </LazySection>

      <LazySection>
        <TopRatedMovies />
      </LazySection>

      <LazySection>
        <AllMovies />
      </LazySection>
    </main>
  )
}

export default Home

import CinemaCard from "@/components/CinemaCard"
import Banner from "@/components/Banner"
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area"

function Home() {
  return (
    <main className="app-container my-12">

      <Banner bannerImageName="banner" />

      <div className="mt-12 flex flex-col">
        <h2 className="text-xl md:text-3xl text-foreground font-bold mb-12">Newest Movies</h2>
        <ScrollArea
          className="w-full rounded-md border-none"
          onWheel={(e) => {
            e.currentTarget.scrollLeft += e.deltaY;
          }}
        >
          <div className="flex w-max flex-row gap-6 pb-4 mb-5">
            {Array.from({ length: 10 }).map((_, index) => (
              <CinemaCard key={index} />
            ))}
          </div>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>
      </div>

      <div className="mt-12 flex flex-col">
        <h2 className="text-xl md:text-3xl text-foreground font-bold mb-12">Top Rated</h2>
        <ScrollArea
          className="w-full rounded-md border-none"
          onWheel={(e) => {
            e.currentTarget.scrollLeft += e.deltaY;
          }}
        >
          <div className="flex w-max flex-row gap-6 pb-4 mb-5">
            {Array.from({ length: 10 }).map((_, index) => (
              <CinemaCard key={index} />
            ))}
          </div>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>
      </div>

      <div className="mt-12 flex flex-col">
        <h2 className="text-xl md:text-3xl text-foreground font-bold mb-12">All Movies</h2>
        <ScrollArea
          className="w-full rounded-md border-none"
          onWheel={(e) => {
            e.currentTarget.scrollLeft += e.deltaY;
          }}
        >
          <div className="flex w-max flex-row gap-6 pb-4 mb-5">
            {Array.from({ length: 10 }).map((_, index) => (
              <CinemaCard key={index} />
            ))}
          </div>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>
      </div>

    </main>
  )
}

export default Home

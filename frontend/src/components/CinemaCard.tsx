import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardAction,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

const CardImage = () => {
  return (
    <Card className="relative mx-auto w-full max-w-sm pt-0 bg-black h-100 min-w-72">
      <div className="absolute inset-0 z-30 aspect-video" />
      <img
        src="/movies/jurassicpark.png"
        alt="Event cover"
        className="relative z-20 aspect-video w-full object-cover"
      />
      <CardHeader>
        <CardAction>
          <Badge variant="secondary">Romantic</Badge>
        </CardAction>
        <CardTitle className="text-foreground font-bold">Design systems meetup</CardTitle>
        <CardDescription>
          A practical talk on component APIs, accessibility, and shipping
          faster.
        </CardDescription>
      </CardHeader>
      <CardFooter>
        <Button className="w-full">Explore More</Button>
      </CardFooter>
    </Card>
  )
}

export default CardImage;

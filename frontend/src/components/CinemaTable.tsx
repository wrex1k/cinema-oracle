import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

const CinemaTable = () => {
  return (
    <Table>
      <TableCaption>A list of your recent invoices.</TableCaption>
      <TableHeader>
        <TableRow>
          <TableHead className="w-25">Movie ID</TableHead>
          <TableHead>Movie Name</TableHead>
          <TableHead>Time Of Movie</TableHead>
          <TableHead className="text-right">Room</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell className="font-medium">1</TableCell>
          <TableCell>Jurrasic Park Evolution</TableCell>
          <TableCell>16:30</TableCell>
          <TableCell className="text-right">1</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  )
}

export default CinemaTable;

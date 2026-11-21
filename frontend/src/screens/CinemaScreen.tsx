import { useState, useEffect, useMemo } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { apiGet, apiPost } from "@/lib/api";
import type { MovieScreening, Seat, PaymentResponse, ReserveSeatRequest } from "@/types/movie";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Film,
  Calendar,
  Clock,
  MapPin,
  Check,
  CreditCard,
  Sparkles,
  ArrowLeft,
  Printer,
  FileText,
  UserCheck,
  Code,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

interface SelectedSeat {
  row: number;
  seat: number;
}

interface AuditoriumDimensions {
  rows: number;
  seatsPerRow: number;
}

function getAuditoriumDimensions(auditoriumName: string, availableSeats: Seat[]): AuditoriumDimensions {
  const norm = (auditoriumName || "").toLowerCase();
  if (norm.includes("vip")) {
    return { rows: 4, seatsPerRow: 8 };
  }
  if (norm.includes("imax")) {
    return { rows: 14, seatsPerRow: 18 };
  }
  if (norm.includes("screen b")) {
    return { rows: 10, seatsPerRow: 14 };
  }
  if (norm.includes("screen a")) {
    return { rows: 8, seatsPerRow: 12 };
  }

  // Fallback to highest row & seat in data
  let maxRow = 8;
  let maxSeat = 12;
  availableSeats.forEach((s) => {
    if (s.rowNumber > maxRow) maxRow = s.rowNumber;
    if (s.seatNumber > maxSeat) maxSeat = s.seatNumber;
  });
  return { rows: maxRow, seatsPerRow: maxSeat };
}

export default function CinemaScreen() {
  const { screeningId } = useParams<{ screeningId: string }>();
  const navigate = useNavigate();

  const [screening, setScreening] = useState<MovieScreening | null>(null);
  const [availableSeats, setAvailableSeats] = useState<Seat[]>([]);
  const [selectedSeats, setSelectedSeats] = useState<SelectedSeat[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Payment modal state
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"card" | "apple" | "counter">("card");
  const [cardNumber, setCardNumber] = useState("");
  const [cardHolder, setCardHolder] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [paying, setPaying] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  // Invoice modal state
  const [invoicePayment, setInvoicePayment] = useState<PaymentResponse | null>(null);
  const [invoiceXml, setInvoiceXml] = useState<string | null>(null);
  const [showXmlView, setShowXmlView] = useState(false);

  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "null");

  // Load screening details and available seats
  useEffect(() => {
    if (!screeningId) {
      setError("Screening ID is missing.");
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);
    setError(null);

    Promise.all([
      apiGet<MovieScreening>(`/screenings/${screeningId}`).catch(async () => {
        // Fallback: search in screenings by today / past / future
        const today = new Date().toISOString().slice(0, 10);
        const screenings = await apiGet<MovieScreening[]>(`/screenings?date=${today}`);
        const found = screenings.find((s) => s.screeningId === Number(screeningId));
        if (found) return found;
        throw new Error("Screening not found.");
      }),
      apiGet<Seat[]>(`/screenings/${screeningId}/seat`),
    ])
      .then(([screeningData, seatsData]) => {
        if (!active) return;
        setScreening(screeningData);
        setAvailableSeats(seatsData);
      })
      .catch((err: unknown) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Failed to load cinema screen.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [screeningId]);

  // Set of available seat keys: "row-seat"
  const availableSet = useMemo(() => {
    const set = new Set<string>();
    availableSeats.forEach((s) => set.add(`${s.rowNumber}-${s.seatNumber}`));
    return set;
  }, [availableSeats]);

  const dimensions = useMemo(() => {
    return getAuditoriumDimensions(screening?.auditoriumName || "", availableSeats);
  }, [screening?.auditoriumName, availableSeats]);

  const toggleSeat = (row: number, seat: number) => {
    const isAvail = availableSet.has(`${row}-${seat}`);
    if (!isAvail) return; // occupied

    const isSelected = selectedSeats.some((s) => s.row === row && s.seat === seat);
    if (isSelected) {
      setSelectedSeats((prev) => prev.filter((s) => !(s.row === row && s.seat === seat)));
    } else {
      setSelectedSeats((prev) => [...prev, { row, seat }]);
    }
  };

  const clearSelection = () => {
    setSelectedSeats([]);
  };

  const totalPrice = useMemo(() => {
    if (!screening) return 0;
    return selectedSeats.length * Number(screening.price);
  }, [screening, selectedSeats]);

  const formatPrice = (val: number) =>
    new Intl.NumberFormat("en-IE", {
      style: "currency",
      currency: "EUR",
    }).format(val);

  // Auto-fill random card details
  const autoFillRandomCard = () => {
    const randomCardNums = [
      "4242 •••• •••• 4242",
      "5500 •••• •••• 9812",
      "3782 •••• •••• 0005",
      "4012 •••• •••• 8829",
    ];
    const pickedCard = randomCardNums[Math.floor(Math.random() * randomCardNums.length)];
    setCardNumber(pickedCard);
    setCardHolder(user ? `${user.firstName} ${user.lastName}` : "John Doe");
    setCardExpiry("12/28");
    setCardCvv("789");
  };

  const handleProceedToPayment = () => {
    if (!token) {
      navigate("/login", { state: { returnUrl: `/cinema/${screeningId}` } });
      return;
    }
    if (selectedSeats.length === 0) return;
    autoFillRandomCard();
    setShowPaymentModal(true);
    setPaymentError(null);
  };

  const handleConfirmPayment = async () => {
    if (!screeningId || selectedSeats.length === 0) return;

    setPaying(true);
    setPaymentError(null);

    try {
      const requests: ReserveSeatRequest[] = selectedSeats.map((s) => ({
        rowNumber: s.row,
        seatNumber: s.seat,
      }));

      const paymentResp = await apiPost<PaymentResponse>(
        `/screenings/${screeningId}/seat`,
        requests
      );

      setInvoicePayment(paymentResp);
      setShowPaymentModal(false);

      // Fetch the created invoice XML if available
      if (paymentResp.invoiceId) {
        try {
          const invoiceData = await apiGet<{ invoiceXml?: string }>(
            `/users/me/invoices/${paymentResp.invoiceId}`
          );
          if (invoiceData?.invoiceXml) {
            setInvoiceXml(invoiceData.invoiceXml);
          }
        } catch {
          // Non-critical if XML fetch fails
        }
      }

      // Refresh available seats in background
      apiGet<Seat[]>(`/screenings/${screeningId}/seat`)
        .then((seats) => setAvailableSeats(seats))
        .catch(() => {});
    } catch (err: unknown) {
      setPaymentError(err instanceof Error ? err.message : "Payment and reservation failed.");
    } finally {
      setPaying(false);
    }
  };

  if (loading) {
    return (
      <main className="app-container my-12 min-h-screen text-center">
        <div className="flex flex-col items-center justify-center gap-4 py-24">
          <div className="size-10 animate-spin rounded-full border-4 border-tertiary border-t-transparent" />
          <p className="text-white/60">Loading auditorium layout and showtime...</p>
        </div>
      </main>
    );
  }

  if (error || !screening) {
    return (
      <main className="app-container my-12 min-h-screen">
        <Card className="border-red-500/30 bg-[#242424] text-white">
          <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
            <AlertCircle className="size-12 text-red-400" />
            <h2 className="text-xl font-bold">Screening Not Found</h2>
            <p className="max-w-md text-sm text-white/60">
              {error ?? "We could not find the requested screening."}
            </p>
            <Link
              to="/program"
              className="inline-flex h-9 items-center justify-center rounded-md border border-white/20 bg-background px-4 py-2 text-sm font-medium text-white hover:bg-white/10"
            >
              Return to Program
            </Link>
          </CardContent>
        </Card>
      </main>
    );
  }

  const startDate = new Date(screening.startTime);
  const formattedDate = startDate.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const formattedStartTime = startDate.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  });
  const formattedEndTime = new Date(screening.endTime).toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <main className="app-container my-8 min-h-screen space-y-8 text-foreground">
      {/* Top Navigation & Screening Info Bar */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <Link
            to="/program"
            className="inline-flex h-9 items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-white/70 transition hover:bg-white/10 hover:text-white"
          >
            <ArrowLeft className="size-4" />
            <span>Back to Program</span>
          </Link>

          <Badge variant="outline" className="border-tertiary/40 text-tertiary font-semibold">
            {screening.auditoriumName}
          </Badge>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#242424] p-6 shadow-xl">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="space-y-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-tertiary">
                Choose your seats
              </span>
              <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl text-white">
                {screening.movieTitle}
              </h1>

              <div className="flex flex-wrap items-center gap-4 text-sm text-white/60 pt-1">
                <span className="flex items-center gap-1.5">
                  <Calendar className="size-4 text-tertiary" />
                  {formattedDate}
                </span>
                <span className="flex items-center gap-1.5">
                  <Clock className="size-4 text-tertiary" />
                  {formattedStartTime} - {formattedEndTime}
                </span>
                <span className="flex items-center gap-1.5">
                  <MapPin className="size-4 text-tertiary" />
                  {screening.auditoriumName}
                </span>
                <span className="flex items-center gap-1.5 font-medium text-white">
                  <Film className="size-4 text-tertiary" />
                  {formatPrice(screening.price)} / ticket
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Link
                to={`/movies/${screening.movieId}`}
                className="text-xs text-white/50 underline underline-offset-4 hover:text-tertiary"
              >
                View movie details
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Main Seat Selection Canvas */}
      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        {/* Left Column: Curved Screen & Seating Grid */}
        <div className="flex flex-col items-center rounded-2xl border border-white/10 bg-[#1c1c1c] p-6 md:p-10 shadow-2xl overflow-x-auto">
          {/* Cinema Screen Visual Graphic */}
          <div className="mb-12 flex w-full max-w-2xl flex-col items-center">
            <div className="relative h-12 w-full overflow-hidden">
              <div
                className="absolute left-1/2 -top-16 h-28 w-[110%] -translate-x-1/2 rounded-[50%] border-t-4 border-tertiary/80 bg-gradient-to-b from-tertiary/20 to-transparent shadow-[0_-15px_30px_rgba(255,75,38,0.25)]"
              />
            </div>
            <p className="mt-1 text-xs font-semibold uppercase tracking-[0.35em] text-white/40">
              Cinema Screen
            </p>
          </div>

          {/* Seat Grid */}
          <div className="flex flex-col gap-3">
            {Array.from({ length: dimensions.rows }, (_, rIndex) => {
              const rowNum = rIndex + 1;
              return (
                <div key={`row-${rowNum}`} className="flex items-center justify-center gap-2">
                  {/* Left Row Label */}
                  <span className="w-6 text-center text-xs font-bold text-white/40 select-none">
                    {rowNum}
                  </span>

                  {/* Seats in this Row */}
                  <div className="flex items-center gap-1.5 sm:gap-2">
                    {Array.from({ length: dimensions.seatsPerRow }, (_, sIndex) => {
                      const seatNum = sIndex + 1;
                      const seatKey = `${rowNum}-${seatNum}`;
                      const isAvailable = availableSet.has(seatKey);
                      const isSelected = selectedSeats.some(
                        (s) => s.row === rowNum && s.seat === seatNum
                      );

                      // Hall aisle separation for natural cinema look
                      const isAisle =
                        dimensions.seatsPerRow >= 12 &&
                        (seatNum === Math.floor(dimensions.seatsPerRow / 4) ||
                          seatNum === Math.floor((3 * dimensions.seatsPerRow) / 4));

                      return (
                        <div
                          key={`seat-${seatKey}`}
                          className={`flex items-center ${isAisle ? "mr-2 sm:mr-3" : ""}`}
                        >
                          <button
                            type="button"
                            disabled={!isAvailable}
                            onClick={() => toggleSeat(rowNum, seatNum)}
                            title={
                              isAvailable
                                ? `Row ${rowNum}, Seat ${seatNum} (${formatPrice(screening.price)})`
                                : `Row ${rowNum}, Seat ${seatNum} (Reserved)`
                            }
                            aria-label={`Row ${rowNum}, Seat ${seatNum}`}
                            className={`group relative flex size-7 sm:size-8 items-center justify-center rounded-t-lg rounded-b-md text-[10px] font-bold transition-all duration-150 ${
                              isSelected
                                ? "bg-tertiary text-white shadow-lg shadow-tertiary/50 scale-105 ring-2 ring-white"
                                : isAvailable
                                ? "bg-[#333333] text-white/70 hover:bg-tertiary/70 hover:text-white hover:scale-110 active:scale-95"
                                : "bg-[#222222]/50 text-white/10 cursor-not-allowed border border-white/5"
                            }`}
                          >
                            {isSelected ? (
                              <Check className="size-3.5 stroke-[3]" />
                            ) : (
                              <span>{seatNum}</span>
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>

                  {/* Right Row Label */}
                  <span className="w-6 text-center text-xs font-bold text-white/40 select-none">
                    {rowNum}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Seating Legend */}
          <div className="mt-12 flex flex-wrap items-center justify-center gap-6 border-t border-white/10 pt-6 text-xs text-white/60">
            <div className="flex items-center gap-2">
              <div className="size-5 rounded-t-md rounded-b bg-[#333333] border border-white/10" />
              <span>Available</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="size-5 rounded-t-md rounded-b bg-tertiary flex items-center justify-center text-white">
                <Check className="size-3" />
              </div>
              <span>Selected</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="size-5 rounded-t-md rounded-b bg-[#222222]/50 border border-white/5" />
              <span>Occupied</span>
            </div>
          </div>
        </div>

        {/* Right Column: Reservation & Order Summary */}
        <div className="space-y-6">
          <Card className="sticky top-24 border-white/10 bg-[#242424] text-white shadow-2xl">
            <CardHeader className="border-b border-white/10 pb-4">
              <CardTitle className="text-lg font-bold text-white flex items-center justify-between">
                <span>Booking Summary</span>
                <span className="text-xs font-normal text-white/50">
                  {selectedSeats.length} {selectedSeats.length === 1 ? "seat" : "seats"}
                </span>
              </CardTitle>
            </CardHeader>

            <CardContent className="space-y-5 pt-5">
              {/* Selected Seats Chips */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs text-white/50">
                  <span>Selected Seats:</span>
                  {selectedSeats.length > 0 && (
                    <button
                      type="button"
                      onClick={clearSelection}
                      className="text-tertiary hover:underline"
                    >
                      Clear all
                    </button>
                  )}
                </div>

                {selectedSeats.length === 0 ? (
                  <p className="rounded-lg border border-dashed border-white/10 py-6 text-center text-xs text-white/40">
                    Click on the cinema seats to select your place.
                  </p>
                ) : (
                  <div className="flex flex-wrap gap-2 max-h-36 overflow-y-auto pr-1">
                    {selectedSeats.map(({ row, seat }) => (
                      <span
                        key={`chip-${row}-${seat}`}
                        className="inline-flex items-center gap-1.5 rounded-md bg-tertiary/20 px-2.5 py-1 text-xs font-semibold text-tertiary border border-tertiary/30"
                      >
                        Row {row}, Seat {seat}
                        <button
                          type="button"
                          onClick={() => toggleSeat(row, seat)}
                          className="hover:text-white"
                          title="Remove seat"
                        >
                          ×
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Price Calculation breakdown */}
              <div className="space-y-2 border-t border-white/10 pt-4 text-sm">
                <div className="flex justify-between text-white/60">
                  <span>Ticket Price</span>
                  <span>{formatPrice(screening.price)}</span>
                </div>
                <div className="flex justify-between text-white/60">
                  <span>Quantity</span>
                  <span>× {selectedSeats.length}</span>
                </div>
                <div className="flex justify-between text-white/60">
                  <span>Auditorium</span>
                  <span>{screening.auditoriumName}</span>
                </div>
                <div className="flex items-center justify-between border-t border-white/10 pt-3 text-lg font-bold text-white">
                  <span>Total Amount</span>
                  <span className="text-tertiary">{formatPrice(totalPrice)}</span>
                </div>
              </div>

              {/* Action Button */}
              {token ? (
                <Button
                  onClick={handleProceedToPayment}
                  disabled={selectedSeats.length === 0}
                  className="w-full bg-tertiary py-6 text-base font-bold text-white hover:bg-tertiary/90 shadow-lg shadow-tertiary/20"
                >
                  <CreditCard className="mr-2 size-5" />
                  Proceed to Payment
                </Button>
              ) : (
                <div className="space-y-2">
                  <Button
                    onClick={handleProceedToPayment}
                    disabled={selectedSeats.length === 0}
                    className="w-full bg-tertiary py-6 text-base font-bold text-white hover:bg-tertiary/90 shadow-lg shadow-tertiary/20"
                  >
                    <UserCheck className="mr-2 size-5" />
                    Sign in to Book Seats
                  </Button>
                  <p className="text-center text-[11px] text-white/40">
                    You need to be signed in to purchase tickets and receive your invoice.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* PAYMENT MODAL ("Pay random stuff") */}
      {showPaymentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-lg rounded-2xl border border-white/10 bg-[#222222] p-6 shadow-2xl text-white">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <h3 className="text-xl font-bold">Complete Payment</h3>
                <p className="text-xs text-white/50">
                  Secure Checkout — Total:{" "}
                  <span className="font-bold text-tertiary">{formatPrice(totalPrice)}</span>
                </p>
              </div>

              <button
                type="button"
                onClick={() => setShowPaymentModal(false)}
                className="rounded-lg p-1 text-white/40 hover:bg-white/10 hover:text-white"
              >
                ✕
              </button>
            </div>

            {paymentError && (
              <div className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-xs text-red-400">
                {paymentError}
              </div>
            )}

            {/* Payment Method Selector */}
            <div className="mt-4 grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setPaymentMethod("card")}
                className={`flex flex-col items-center gap-1 rounded-xl border p-3 text-xs font-medium transition ${
                  paymentMethod === "card"
                    ? "border-tertiary bg-tertiary/15 text-white"
                    : "border-white/10 bg-[#2b2b2b] text-white/60 hover:bg-[#353535]"
                }`}
              >
                <CreditCard className="size-4 text-tertiary" />
                <span>Credit Card</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod("apple")}
                className={`flex flex-col items-center gap-1 rounded-xl border p-3 text-xs font-medium transition ${
                  paymentMethod === "apple"
                    ? "border-tertiary bg-tertiary/15 text-white"
                    : "border-white/10 bg-[#2b2b2b] text-white/60 hover:bg-[#353535]"
                }`}
              >
                <Sparkles className="size-4 text-tertiary" />
                <span>Digital Wallet</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod("counter")}
                className={`flex flex-col items-center gap-1 rounded-xl border p-3 text-xs font-medium transition ${
                  paymentMethod === "counter"
                    ? "border-tertiary bg-tertiary/15 text-white"
                    : "border-white/10 bg-[#2b2b2b] text-white/60 hover:bg-[#353535]"
                }`}
              >
                <Film className="size-4 text-tertiary" />
                <span>Box Office</span>
              </button>
            </div>

            {/* Payment Form */}
            <div className="mt-5 space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-white/70">Card Details</label>
                <button
                  type="button"
                  onClick={autoFillRandomCard}
                  className="flex items-center gap-1 text-[11px] text-tertiary hover:underline"
                >
                  <Sparkles className="size-3" />
                  Auto-fill Test Card
                </button>
              </div>

              <div className="space-y-3">
                <input
                  type="text"
                  placeholder="Cardholder Name"
                  value={cardHolder}
                  onChange={(e) => setCardHolder(e.target.value)}
                  className="w-full rounded-lg border border-white/10 bg-[#191919] px-3.5 py-2.5 text-sm text-white placeholder-white/30 focus:border-tertiary focus:outline-none"
                />

                <input
                  type="text"
                  placeholder="Card Number (e.g. 4242 4242 4242 4242)"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  className="w-full rounded-lg border border-white/10 bg-[#191919] px-3.5 py-2.5 text-sm text-white placeholder-white/30 focus:border-tertiary focus:outline-none"
                />

                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="MM / YY"
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                    className="w-full rounded-lg border border-white/10 bg-[#191919] px-3.5 py-2.5 text-sm text-white placeholder-white/30 focus:border-tertiary focus:outline-none"
                  />

                  <input
                    type="password"
                    maxLength={4}
                    placeholder="CVV"
                    value={cardCvv}
                    onChange={(e) => setCardCvv(e.target.value)}
                    className="w-full rounded-lg border border-white/10 bg-[#191919] px-3.5 py-2.5 text-sm text-white placeholder-white/30 focus:border-tertiary focus:outline-none"
                  />
                </div>
              </div>

              {/* Order quick recap */}
              <div className="rounded-xl bg-[#191919] p-3 text-xs text-white/60 space-y-1">
                <div className="flex justify-between">
                  <span>Movie</span>
                  <span className="font-medium text-white">{screening.movieTitle}</span>
                </div>
                <div className="flex justify-between">
                  <span>Seats</span>
                  <span className="font-medium text-white">
                    {selectedSeats.map((s) => `R${s.row} S${s.seat}`).join(", ")}
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-3 border-t border-white/10 pt-4">
              <Button
                variant="outline"
                onClick={() => setShowPaymentModal(false)}
                disabled={paying}
                className="border-white/10 text-white hover:bg-white/10"
              >
                Cancel
              </Button>

              <Button
                onClick={handleConfirmPayment}
                disabled={paying}
                className="bg-tertiary text-white hover:bg-tertiary/90 px-6 font-bold shadow-lg shadow-tertiary/25"
              >
                {paying ? (
                  <span className="flex items-center gap-2">
                    <span className="size-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    Processing Payment...
                  </span>
                ) : (
                  `Pay ${formatPrice(totalPrice)}`
                )}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* INVOICE & CONFIRMATION MODAL */}
      {invoicePayment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md overflow-y-auto">
          <div className="relative my-8 w-full max-w-xl rounded-2xl border border-white/15 bg-[#222222] p-6 sm:p-8 shadow-2xl text-white">
            {/* Header / Success Indicator */}
            <div className="text-center space-y-2 border-b border-white/10 pb-6">
              <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-green-500/15 text-green-400">
                <CheckCircle2 className="size-8" />
              </div>
              <h2 className="text-2xl font-black text-white">Booking Confirmed!</h2>
              <p className="text-sm text-white/60">
                Your payment was processed successfully. Here is your official invoice and ticket.
              </p>
            </div>

            {/* Official Invoice Card */}
            <div className="mt-6 space-y-4 rounded-xl border border-white/10 bg-[#1a1a1a] p-5 text-sm">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div>
                  <span className="text-[11px] uppercase tracking-wider text-white/40">
                    Invoice Number
                  </span>
                  <p className="font-mono text-base font-bold text-tertiary">
                    {invoicePayment.invoiceId
                      ? `INV-${String(invoicePayment.paymentId).padStart(10, "0")}`
                      : "INV-GENERATED"}
                  </p>
                </div>

                <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
                  {invoicePayment.status || "PAID"}
                </Badge>
              </div>

              {/* Customer & Issue info */}
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-white/40">Billed To</span>
                  <p className="mt-0.5 font-semibold text-white">
                    {user ? `${user.firstName} ${user.lastName}` : "Cinema Customer"}
                  </p>
                  <p className="text-white/60">{user?.email}</p>
                </div>

                <div>
                  <span className="text-white/40">Date of Issue</span>
                  <p className="mt-0.5 font-semibold text-white">
                    {new Date(invoicePayment.paymentDate || Date.now()).toLocaleString("en-GB")}
                  </p>
                  <p className="text-white/60">Payment ID: #{invoicePayment.paymentId}</p>
                </div>
              </div>

              {/* Movie and Seating details */}
              <div className="border-t border-white/10 pt-3 text-xs space-y-2">
                <div className="flex justify-between">
                  <span className="text-white/40">Movie</span>
                  <span className="font-bold text-white">{screening.movieTitle}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/40">Auditorium</span>
                  <span className="text-white">{screening.auditoriumName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/40">Showtime</span>
                  <span className="text-white">
                    {formattedDate} at {formattedStartTime}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/40">Seats Booked</span>
                  <span className="font-semibold text-tertiary">
                    {selectedSeats.map((s) => `Row ${s.row}, Seat ${s.seat}`).join(" • ")}
                  </span>
                </div>
                <div className="flex justify-between border-t border-white/10 pt-2 text-sm font-bold">
                  <span>Total Amount Paid</span>
                  <span className="text-base text-tertiary">
                    {formatPrice(invoicePayment.amount)} {invoicePayment.currency}
                  </span>
                </div>
              </div>

              {/* Collapsible Oracle XML View */}
              {invoiceXml && (
                <div className="border-t border-white/10 pt-3">
                  <button
                    type="button"
                    onClick={() => setShowXmlView(!showXmlView)}
                    className="flex items-center gap-1.5 text-xs text-tertiary hover:underline"
                  >
                    <Code className="size-3.5" />
                    <span>{showXmlView ? "Hide Oracle XML Data" : "View Oracle XML Data"}</span>
                  </button>

                  {showXmlView && (
                    <pre className="mt-2 max-h-40 overflow-x-auto rounded-lg bg-black/60 p-3 font-mono text-[11px] text-white/70">
                      {invoiceXml}
                    </pre>
                  )}
                </div>
              )}
            </div>

            {/* Modal Actions */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
              <Button
                variant="outline"
                onClick={() => window.print()}
                className="border-white/15 text-white hover:bg-white/10"
              >
                <Printer className="mr-2 size-4" />
                Print Ticket
              </Button>

              <div className="flex items-center gap-2">
                <Link
                  to="/dashboard"
                  className="inline-flex h-9 items-center justify-center rounded-md border border-white/15 bg-transparent px-4 py-2 text-sm font-medium text-white hover:bg-white/10"
                >
                  <FileText className="mr-2 size-4" />
                  My Invoices
                </Link>

                <Link
                  to="/program"
                  className="inline-flex h-9 items-center justify-center rounded-md bg-tertiary px-4 py-2 text-sm font-bold text-white hover:bg-tertiary/90"
                >
                  Back to Program
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

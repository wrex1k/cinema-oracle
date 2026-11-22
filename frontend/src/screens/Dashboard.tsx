import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiGet, apiPatch } from "@/lib/api";
import type { Invoice, PaymentResponse } from "@/types/movie";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  User,
  FileText,
  CreditCard,
  Printer,
  Calendar,
  Film,
  Code,
} from "lucide-react";

export default function Dashboard() {
  const navigate = useNavigate();

  const token = localStorage.getItem("token");
  const storedUser = JSON.parse(localStorage.getItem("user") || "null");

  const [activeTab, setActiveTab] = useState<"invoices" | "payments" | "profile">("invoices");

  // Invoices & Payments state
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [invoicesLoading, setInvoicesLoading] = useState(true);
  const [invoicesError, setInvoicesError] = useState<string | null>(null);

  const [payments, setPayments] = useState<PaymentResponse[]>([]);
  const [paymentsLoading, setPaymentsLoading] = useState(true);
  const [paymentsError, setPaymentsError] = useState<string | null>(null);

  // Selected invoice for detail modal
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [showXmlView, setShowXmlView] = useState(false);

  // Profile edit state
  const [firstName, setFirstName] = useState(storedUser?.firstName || "");
  const [lastName, setLastName] = useState(storedUser?.lastName || "");
  const [profileMessage, setProfileMessage] = useState<string | null>(null);
  const [profileSaving, setProfileSaving] = useState(false);

  // Password edit state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [passwordMessage, setPasswordMessage] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSaving, setPasswordSaving] = useState(false);

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }

    let active = true;

    // Load Invoices
    setInvoicesLoading(true);
    apiGet<Invoice[]>("/users/me/invoices")
      .then((data) => {
        if (active) setInvoices(data || []);
      })
      .catch((err: unknown) => {
        if (active) setInvoicesError(err instanceof Error ? err.message : "Failed to load invoices.");
      })
      .finally(() => {
        if (active) setInvoicesLoading(false);
      });

    // Load Payments
    setPaymentsLoading(true);
    apiGet<PaymentResponse[]>("/users/me/payments")
      .then((data) => {
        if (active) setPayments(data || []);
      })
      .catch((err: unknown) => {
        if (active) setPaymentsError(err instanceof Error ? err.message : "Failed to load payments.");
      })
      .finally(() => {
        if (active) setPaymentsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [token, navigate]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSaving(true);
    setProfileMessage(null);

    try {
      const updated = await apiPatch<{ firstName: string; lastName: string }>(
        "/users/me",
        { firstName, lastName }
      );
      const newUser = { ...storedUser, firstName: updated.firstName, lastName: updated.lastName };
      localStorage.setItem("user", JSON.stringify(newUser));
      setProfileMessage("Profile updated successfully!");
    } catch (err: unknown) {
      setProfileMessage(err instanceof Error ? err.message : "Could not update profile.");
    } finally {
      setProfileSaving(false);
    }
  };

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) return;

    setPasswordSaving(true);
    setPasswordMessage(null);
    setPasswordError(null);

    try {
      await apiPatch("/users/me/change-password", {
        currentPassword,
        newPassword,
        confirmNewPassword,
        passwordMatching: newPassword === confirmNewPassword,
        passwordDifferent: currentPassword !== newPassword,
      });
      setPasswordMessage("Password changed successfully!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
    } catch (err: unknown) {
      setPasswordError(err instanceof Error ? err.message : "Could not change password.");
    } finally {
      setPasswordSaving(false);
    }
  };

  const formatPrice = (val: number) =>
    new Intl.NumberFormat("en-IE", {
      style: "currency",
      currency: "EUR",
    }).format(val);

  return (
    <main className="app-container my-10 min-h-screen space-y-8 text-foreground">
      {/* Header Profile summary */}
      <div className="rounded-2xl border border-white/10 bg-[#242424] p-6 shadow-xl">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex size-14 items-center justify-center rounded-2xl bg-tertiary text-2xl font-black text-white shadow-lg shadow-tertiary/20">
              {storedUser?.firstName?.charAt(0) || "U"}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">
                {storedUser ? `${storedUser.firstName} ${storedUser.lastName}` : "My Account"}
              </h1>
              <p className="text-sm text-white/50">{storedUser?.email}</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/program"
              className="inline-flex h-9 items-center justify-center rounded-md bg-tertiary px-4 py-2 text-sm font-semibold text-white hover:bg-tertiary/90"
            >
              <Film className="mr-2 size-4" />
              Browse Program
            </Link>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-white/10 text-sm font-semibold text-white/60">
        <button
          type="button"
          onClick={() => setActiveTab("invoices")}
          className={`flex items-center gap-2 border-b-2 px-5 py-3 transition ${
            activeTab === "invoices"
              ? "border-tertiary text-tertiary font-bold"
              : "border-transparent hover:text-white"
          }`}
        >
          <FileText className="size-4" />
          <span>My Invoices & Tickets</span>
          {invoices.length > 0 && (
            <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs text-white">
              {invoices.length}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("payments")}
          className={`flex items-center gap-2 border-b-2 px-5 py-3 transition ${
            activeTab === "payments"
              ? "border-tertiary text-tertiary font-bold"
              : "border-transparent hover:text-white"
          }`}
        >
          <CreditCard className="size-4" />
          <span>Payment History</span>
          {payments.length > 0 && (
            <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs text-white">
              {payments.length}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("profile")}
          className={`flex items-center gap-2 border-b-2 px-5 py-3 transition ${
            activeTab === "profile"
              ? "border-tertiary text-tertiary font-bold"
              : "border-transparent hover:text-white"
          }`}
        >
          <User className="size-4" />
          <span>Profile Settings</span>
        </button>
      </div>

      {/* Tab: INVOICES & TICKETS */}
      {activeTab === "invoices" && (
        <section className="space-y-4">
          {invoicesLoading && (
            <div className="flex min-h-48 items-center justify-center">
              <p className="text-white/50">Loading your invoices...</p>
            </div>
          )}

          {invoicesError && (
            <Card className="border-red-500/30 bg-[#242424] text-white">
              <CardContent className="py-6 text-sm text-red-400">{invoicesError}</CardContent>
            </Card>
          )}

          {!invoicesLoading && !invoicesError && invoices.length === 0 && (
            <Card className="border-white/10 bg-[#242424] text-white">
              <CardContent className="flex flex-col items-center gap-3 py-16 text-center">
                <FileText className="size-12 text-white/30" />
                <h3 className="text-lg font-bold">No Invoices Found</h3>
                <p className="max-w-md text-xs text-white/50">
                  When you reserve seats and complete payment for a movie screening, your official invoices will appear here.
                </p>
                <Link
                  to="/program"
                  className="mt-2 inline-flex h-9 items-center justify-center rounded-md bg-tertiary px-4 py-2 text-sm font-semibold text-white hover:bg-tertiary/90"
                >
                  Explore Showtimes
                </Link>
              </CardContent>
            </Card>
          )}

          {!invoicesLoading && invoices.length > 0 && (
            <div className="grid gap-4 md:grid-cols-2">
              {invoices.map((inv) => (
                <Card
                  key={inv.invoiceId}
                  className="border-white/10 bg-[#242424] text-white transition hover:border-tertiary/50"
                >
                  <CardHeader className="flex flex-row items-center justify-between pb-3">
                    <div className="space-y-1">
                      <span className="text-[10px] uppercase tracking-wider text-white/40">
                        Invoice
                      </span>
                      <CardTitle className="font-mono text-base font-bold text-white">
                        {inv.invoiceNumber}
                      </CardTitle>
                    </div>

                    <Badge
                      className={
                        inv.status === "ISSUED"
                          ? "bg-green-500/20 text-green-400 border-green-500/30"
                          : "bg-red-500/20 text-red-400 border-red-500/30"
                      }
                    >
                      {inv.status}
                    </Badge>
                  </CardHeader>

                  <CardContent className="space-y-4 pt-1 text-xs text-white/60">
                    <div className="flex items-center gap-2">
                      <Calendar className="size-3.5 text-tertiary" />
                      <span>
                        Issued on {new Date(inv.issueDate).toLocaleString("en-GB")}
                      </span>
                    </div>

                    <div className="flex items-center justify-between border-t border-white/10 pt-3">
                      <span className="text-white/40">Payment ID: #{inv.paymentId}</span>

                      <Button
                        size="sm"
                        onClick={() => setSelectedInvoice(inv)}
                        className="bg-tertiary/20 text-tertiary hover:bg-tertiary hover:text-white"
                      >
                        <FileText className="mr-1.5 size-3.5" />
                        View Invoice
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Tab: PAYMENT HISTORY */}
      {activeTab === "payments" && (
        <section className="space-y-4">
          {paymentsLoading && (
            <div className="flex min-h-48 items-center justify-center">
              <p className="text-white/50">Loading payment history...</p>
            </div>
          )}

          {paymentsError && (
            <Card className="border-red-500/30 bg-[#242424] text-white">
              <CardContent className="py-6 text-sm text-red-400">{paymentsError}</CardContent>
            </Card>
          )}

          {!paymentsLoading && !paymentsError && payments.length === 0 && (
            <Card className="border-white/10 bg-[#242424] text-white">
              <CardContent className="flex flex-col items-center gap-3 py-16 text-center">
                <CreditCard className="size-12 text-white/30" />
                <h3 className="text-lg font-bold">No Payments Yet</h3>
                <p className="text-xs text-white/50">You have not completed any payments yet.</p>
              </CardContent>
            </Card>
          )}

          {!paymentsLoading && payments.length > 0 && (
            <div className="overflow-hidden rounded-xl border border-white/10 bg-[#242424]">
              <table className="w-full text-left text-sm text-white">
                <thead className="border-b border-white/10 bg-[#1e1e1e] text-xs uppercase tracking-wider text-white/40">
                  <tr>
                    <th className="px-6 py-3.5">Payment ID</th>
                    <th className="px-6 py-3.5">Reservation</th>
                    <th className="px-6 py-3.5">Date & Time</th>
                    <th className="px-6 py-3.5">Amount</th>
                    <th className="px-6 py-3.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-xs">
                  {payments.map((p) => (
                    <tr key={p.paymentId} className="hover:bg-white/5">
                      <td className="px-6 py-4 font-mono font-medium">#{p.paymentId}</td>
                      <td className="px-6 py-4 text-white/60">Res #{p.reservationId}</td>
                      <td className="px-6 py-4 text-white/60">
                        {new Date(p.paymentDate).toLocaleString("en-GB")}
                      </td>
                      <td className="px-6 py-4 font-bold text-tertiary">
                        {formatPrice(p.amount)} {p.currency}
                      </td>
                      <td className="px-6 py-4">
                        <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
                          {p.status}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* Tab: PROFILE SETTINGS */}
      {activeTab === "profile" && (
        <section className="grid gap-6 md:grid-cols-2">
          {/* Edit Profile Info */}
          <Card className="border-white/10 bg-[#242424] text-white">
            <CardHeader>
              <CardTitle className="text-lg font-bold text-white">Personal Information</CardTitle>
              <CardDescription className="text-xs text-white/50">
                Update your name as it appears on your cinema tickets and invoices.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleUpdateProfile} className="space-y-4">
                {profileMessage && (
                  <p className="text-xs text-green-400 font-medium">{profileMessage}</p>
                )}

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-white/70">First Name</label>
                  <input
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    required
                    className="w-full rounded-lg border border-white/10 bg-[#1c1c1c] px-3 py-2 text-sm text-white focus:border-tertiary focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-white/70">Last Name</label>
                  <input
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    required
                    className="w-full rounded-lg border border-white/10 bg-[#1c1c1c] px-3 py-2 text-sm text-white focus:border-tertiary focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-white/70">Email (Read only)</label>
                  <input
                    type="email"
                    value={storedUser?.email || ""}
                    disabled
                    className="w-full rounded-lg border border-white/10 bg-[#151515] px-3 py-2 text-sm text-white/40 cursor-not-allowed"
                  />
                </div>

                <Button
                  type="submit"
                  disabled={profileSaving}
                  className="bg-tertiary text-white hover:bg-tertiary/90 font-bold"
                >
                  {profileSaving ? "Saving..." : "Save Profile"}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Change Password */}
          <Card className="border-white/10 bg-[#242424] text-white">
            <CardHeader>
              <CardTitle className="text-lg font-bold text-white">Security & Password</CardTitle>
              <CardDescription className="text-xs text-white/50">
                Change your account password.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleUpdatePassword} className="space-y-4">
                {passwordMessage && (
                  <p className="text-xs text-green-400 font-medium">{passwordMessage}</p>
                )}
                {passwordError && (
                  <p className="text-xs text-red-400 font-medium">{passwordError}</p>
                )}

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-white/70">Current Password</label>
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    required
                    className="w-full rounded-lg border border-white/10 bg-[#1c1c1c] px-3 py-2 text-sm text-white focus:border-tertiary focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-white/70">New Password</label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                    className="w-full rounded-lg border border-white/10 bg-[#1c1c1c] px-3 py-2 text-sm text-white focus:border-tertiary focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-white/70">Confirm New Password</label>
                  <input
                    type="password"
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    required
                    className="w-full rounded-lg border border-white/10 bg-[#1c1c1c] px-3 py-2 text-sm text-white focus:border-tertiary focus:outline-none"
                  />
                </div>

                <Button
                  type="submit"
                  disabled={passwordSaving || !currentPassword || !newPassword || !confirmNewPassword}
                  className="bg-tertiary text-white hover:bg-tertiary/90 font-bold"
                >
                  {passwordSaving ? "Updating..." : "Change Password"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </section>
      )}

      {/* INVOICE DETAIL MODAL */}
      {selectedInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm overflow-y-auto">
          <div className="relative my-8 w-full max-w-lg rounded-2xl border border-white/15 bg-[#222222] p-6 sm:p-8 shadow-2xl text-white">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div>
                <span className="text-[11px] uppercase tracking-wider text-white/40">Invoice</span>
                <h3 className="font-mono text-xl font-bold text-tertiary">
                  {selectedInvoice.invoiceNumber}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSelectedInvoice(null);
                  setShowXmlView(false);
                }}
                className="rounded-lg p-1 text-white/40 hover:bg-white/10 hover:text-white"
              >
                ✕
              </button>
            </div>

            <div className="mt-6 space-y-4 rounded-xl border border-white/10 bg-[#1a1a1a] p-5 text-sm">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <span className="text-xs text-white/50">Status</span>
                <Badge
                  className={
                    selectedInvoice.status === "ISSUED"
                      ? "bg-green-500/20 text-green-400 border-green-500/30"
                      : "bg-red-500/20 text-red-400 border-red-500/30"
                  }
                >
                  {selectedInvoice.status}
                </Badge>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-white/50">Issue Date</span>
                <span className="font-semibold text-white">
                  {new Date(selectedInvoice.issueDate).toLocaleString("en-GB")}
                </span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-white/50">Customer</span>
                <span className="font-semibold text-white">
                  {storedUser ? `${storedUser.firstName} ${storedUser.lastName}` : "Customer"}
                </span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-white/50">Payment Reference</span>
                <span className="font-mono text-white/70">Payment #{selectedInvoice.paymentId}</span>
              </div>

              {selectedInvoice.invoiceXml && (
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
                    <pre className="mt-2 max-h-48 overflow-x-auto rounded-lg bg-black/60 p-3 font-mono text-[11px] text-white/70">
                      {selectedInvoice.invoiceXml}
                    </pre>
                  )}
                </div>
              )}
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4">
              <Button
                variant="outline"
                onClick={() => window.print()}
                className="border-white/15 text-white hover:bg-white/10"
              >
                <Printer className="mr-2 size-4" />
                Print Invoice
              </Button>

              <Button
                onClick={() => {
                  setSelectedInvoice(null);
                  setShowXmlView(false);
                }}
                className="bg-tertiary text-white hover:bg-tertiary/90 font-bold"
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

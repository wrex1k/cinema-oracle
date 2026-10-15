
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginUser } from "@/services/authService";

const Login = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const user = await loginUser({
        email: email.trim(),
        password,
      });

      localStorage.setItem("token", user.token);
      localStorage.setItem(
        "user",
        JSON.stringify({
          userId: user.userId,
          email: user.email,
          firstName: user.firstName,
          lastName: user.lastName,
        })
      );

      navigate("/dashboard", { replace: true });
    } catch (err) {
      console.error("Login error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="app-container my-12 flex min-h-[75vh] items-center justify-center">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-2xl border border-chart-5 bg-background md:min-h-130 md:grid-cols-2">

        <div className="flex flex-col justify-center p-8 sm:p-12">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.25em] text-tertiary">
            Cinema Oracle
          </p>

          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Welcome back
          </h1>

          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            Sign in to continue your cinema experience.
          </p>

          <form onSubmit={handleLogin} className="mt-8 flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <label htmlFor="email" className="text-sm font-medium text-foreground">
                Email address
              </label>

              <input
                id="email"
                name="email"
                type="email"
                placeholder="john@example.com"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                className="w-full rounded-lg border border-input bg-background px-4 py-3 text-sm text-foreground outline-none transition focus:border-tertiary focus:ring-2 focus:ring-tertiary/20"
              />
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="password" className="text-sm font-medium text-foreground">
                Password
              </label>

              <input
                id="password"
                name="password"
                type="password"
                placeholder="Enter your password"
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                className="w-full rounded-lg border border-input bg-background px-4 py-3 text-sm text-foreground outline-none transition focus:border-tertiary focus:ring-2 focus:ring-tertiary/20"
              />
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-2 rounded-lg bg-tertiary px-5 py-3 font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>

          <p className="mt-6 text-sm text-muted-foreground">
            Don't have an account?{" "}
            <Link
              to="/register"
              className="font-semibold text-tertiary hover:underline"
            >
              Register
            </Link>
          </p>
        </div>

        <div className="relative hidden flex-col justify-end overflow-hidden p-12 md:flex">
          <img
            src="https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1200&q=85"
            alt="Cinema auditorium"
            className="absolute inset-0 h-full w-full object-cover"
          />

          <div className="absolute inset-0 bg-linear-to-t from-background via-background/65 to-background/10" />

          <div className="relative z-10">
            <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-tertiary">
              The magic of cinema
            </p>

            <h2 className="text-4xl font-bold leading-tight tracking-tight text-foreground">
              Great stories.
              <br />
              Unforgettable
              <br />
              experiences.
            </h2>

            <p className="mt-4 max-w-sm text-sm leading-6 text-foreground/75">
              Discover movies, explore showtimes and get ready for your next
              cinema experience.
            </p>
          </div>
        </div>

      </div>
    </main>
  );
};

export default Login;

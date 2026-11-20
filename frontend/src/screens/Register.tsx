
import { useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { registerUser } from "@/services/authService"

const Register = () => {
  const navigate = useNavigate()

  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [birthDate, setBirthDate] = useState("")

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleRegister = async (
    event: React.SubmitEvent<HTMLFormElement>
  ) => {
    event.preventDefault()
    setError("")
    setLoading(true)

    try {
      const user = await registerUser({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        password,
        birthDate
      })

      localStorage.setItem("token", user.token)
      localStorage.setItem("user", JSON.stringify(user.userResponse))

      navigate("/dashboard", { replace: true })
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="app-container my-12 flex min-h-[75vh] items-center justify-center">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-2xl border border-chart-5 bg-background md:min-h-150 md:grid-cols-2">

        <div className="flex flex-col justify-center p-8 sm:p-12">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.25em] text-tertiary">
            Cinema Oracle
          </p>

          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Create an account
          </h1>

          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            Join us and discover your next favourite movie.
          </p>

          <form onSubmit={handleRegister} className="mt-8 flex flex-col gap-5">
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <label htmlFor="firstName" className="text-sm font-medium text-foreground">
                  First name
                </label>
                <input
                  id="firstName"
                  name="firstName"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  type="text"
                  autoComplete="given-name"
                  placeholder="John"
                  required
                  className="w-full rounded-lg border border-input bg-background px-4 py-3 text-sm text-foreground outline-none transition focus:border-tertiary focus:ring-2 focus:ring-tertiary/20"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="lastName" className="text-sm font-medium text-foreground">
                  Last name
                </label>
                <input
                  id="lastName"
                  name="lastName"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  type="text"
                  autoComplete="family-name"
                  placeholder="Doe"
                  required
                  className="w-full rounded-lg border border-input bg-background px-4 py-3 text-sm text-foreground outline-none transition focus:border-tertiary focus:ring-2 focus:ring-tertiary/20"
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label htmlFor="email" className="text-sm font-medium text-foreground">
                Email address
              </label>
              <input
                id="email"
                name="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                type="email"
                autoComplete="email"
                placeholder="john@example.com"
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
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                type="password"
                autoComplete="new-password"
                placeholder="At least 8 characters"
                minLength={8}
                required
                className="w-full rounded-lg border border-input bg-background px-4 py-3 text-sm text-foreground outline-none transition focus:border-tertiary focus:ring-2 focus:ring-tertiary/20"
              />
              <p className="text-xs text-muted-foreground">
                Password must contain at least 8 characters.
              </p>

            <label htmlFor="birthDate" className="text-sm font-medium text-foreground">
                  Birthday
                </label>
                <input
                  id="birthDate"
                  name="birthDate"
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  type="date"
                  autoComplete="given-name"
                  placeholder="Date"
                  required
                  className="w-full rounded-lg border border-input bg-background px-4 py-3 text-sm text-foreground outline-none transition focus:border-tertiary focus:ring-2 focus:ring-tertiary/20"
                />
              </div>

            {error && (
              <p
                role="alert"
                className="rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive"
              >
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-2 rounded-lg bg-tertiary px-5 py-3 font-semibold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Creating account..." : "Create account"}
            </button>
          </form>

          <p className="mt-6 text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link to="/login" className="font-semibold text-tertiary hover:underline">
              Login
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
              Welcome to Cinema Oracle
            </p>

            <h2 className="text-4xl font-bold leading-tight tracking-tight text-foreground">
              Your next
              <br />
              favourite film
              <br />
              awaits.
            </h2>

            <p className="mt-4 max-w-sm text-sm leading-6 text-foreground/75">
              Explore movies, discover cinema schedules and make every movie
              night memorable.
            </p>
          </div>
        </div>

      </div>
    </main>
  )
}

export default Register

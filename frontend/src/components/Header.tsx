
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const Header = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "null");

  const headerList = [
    { name: "Home", url: "/" },
    { name: "Program", url: "/program" },
    { name: "Fun Facts", url: "/fun_facts" },
  ];

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setProfileOpen(false);
    setMenuOpen(false);
    navigate("/login");
  };

  return (
    <header className="sticky top-0 z-50 border-b-2 border-muted-foreground bg-background app-container">
      <nav className="flex items-center justify-between py-6">
        <Link
          to="/"
          className="text-2xl font-bold text-foreground md:text-4xl"
        >
          Cinema Oracle
        </Link>

        <button
          className="text-3xl text-foreground md:hidden"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
        >
          ☰
        </button>

        <div
          className={`${
            menuOpen ? "flex" : "hidden"
          } absolute left-0 top-full w-full flex-col items-end gap-4 bg-background p-6 text-foreground md:static md:flex md:w-auto md:flex-row md:items-center md:gap-6 md:p-0`}
        >
          {headerList.map((item) => (
            <Link
              key={item.name}
              to={item.url}
              onClick={() => setMenuOpen(false)}
              className="text-lg font-semibold text-foreground transition-colors hover:bg-tertiary md:text-xl"
            >
              {item.name}
            </Link>
          ))}

          {token && user ? (
            <div className="relative">
              <button
                onClick={() => setProfileOpen(!profileOpen)}
                className="flex items-center gap-2 bg-chart-5 py-2 px-4  rounded-full font-semibold text-foreground"
              >
                <span className="max-w-48 truncate">{user.email}</span>
                <span className="text-xs">▼</span>
              </button>

              {profileOpen && (
                <div className="absolute right-0 top-full z-50 mt-2 w-52 rounded-lg border border-chart-5 bg-background p-2 shadow-xl">
                  <div className="border-b border-border px-3 py-2">
                    <p className="text-xs text-muted-foreground">
                      Signed in as
                    </p>
                    <p className="truncate text-sm font-medium text-foreground">
                      {user.email}
                    </p>
                  </div>

                  <Link
                    to="/dashboard"
                    onClick={() => {
                      setProfileOpen(false);
                      setMenuOpen(false);
                    }}
                    className="block rounded-md px-3 py-2 text-sm text-foreground hover:text-chart-3"
                  >
                    My profile
                  </Link>

                  <button
                    onClick={handleLogout}
                    className="w-full rounded-md px-3 py-2 text-left text-sm font-semibold text-tertiary hover:text-chart-3"
                  >
                    Log out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <Link
                to="/login"
                onClick={() => setMenuOpen(false)}
                className="font-semibold text-foreground bg-chart-5 px-4 py-2 rounded-lg hover:opacity-50"
              >
                Login
              </Link>

              <Link
                to="/register"
                onClick={() => setMenuOpen(false)}
                className="rounded-lg bg-tertiary px-4 py-2 font-semibold text-white transition-opacity hover:opacity-50"
              >
                Register
              </Link>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
};

export default Header;

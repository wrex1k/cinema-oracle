import { useState } from "react";

const Header = () => {
  const [menuOpen, setMenuOpen] = useState(false);

  const headerList = [
    "Movies",
    "Tickets",
  ];

  return (
    <header className="app-container bg-background border-b-2 border-muted-foreground">
      <nav className="flex items-center justify-between p-6">
        <a href="/" className="text-foreground text-2xl md:text-4xl font-bold">
          Cinema Oracle
        </a>

        <button
          className="md:hidden text-foreground text-3xl"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
        >
          ☰
        </button>

        <div className={`${menuOpen ? "flex" : "hidden"} bg-background text-foreground md:flex flex-col items-end md:flex-row gap-4 md:gap-6 absolute md:static top-20 left-0 w-full md:w-auto p-6 md:p-0`}>
          {headerList.map((item) => (
            <a
              key={item}
              href=""
              className="text-foreground font-semibold text-lg md:text-2xl hover:bg-tertiary duration-200"
            >
              {item}
            </a>
          ))}
        </div>
      </nav>
    </header>
  );
};

export default Header;

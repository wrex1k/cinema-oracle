import { Routes, Route } from "react-router-dom";

import Home from "./Home";
import Program from "./Program";
import Error from "./Error";
import Register from "./Register";
import Login from "./Login";
import Dashboard from "./Dashboard";
import MovieDetail from "./MovieDetail";
import CinemaScreen from "./CinemaScreen";
import FunFacts from "./FunFacts";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/program" element={<Program />} />
      <Route path="/register" element={<Register />} />
      <Route path="/login" element={<Login />} />
      <Route path="/dashboard" element={<Dashboard />} />
      <Route path="/fun_facts" element={<FunFacts />} />
      <Route path="/movies/:id" element={<MovieDetail />} />
      <Route path="/cinema/:screeningId" element={<CinemaScreen />} />
      <Route path="*" element={<Error />} />
    </Routes>
  );
}

export default App;

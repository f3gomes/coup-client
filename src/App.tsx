import Home from "./components/Home";
import JoinGame from "./components/JoinGame";
import CreateGame from "./components/CreateGame";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import "./App.css";

function App() {
  return (
    <div className="App">
      <Router>
        <div className="mainContainer">
          <Routes>
            <Route path="/create/*" element={<CreateGame />} />
            <Route path="/join/*" element={<JoinGame />} />
            <Route path="*" element={<Home />} />
          </Routes>
        </div>
      </Router>
    </div>
  );
}

export default App;

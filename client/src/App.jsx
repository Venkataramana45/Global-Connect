import {BrowserRouter as Router, Routes, Route} from 'react-router-dom';
import { Home } from "./components/views/Home";
import { PublicChat } from "./components/views/PublicChat";
import { RandomChat } from "./components/views/RandomChat";


function App() {

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/public-chat" element={<PublicChat />} />
        <Route path="/random-chat" element={<RandomChat />} />
      </Routes>
    </Router>
  );
}

export default App;

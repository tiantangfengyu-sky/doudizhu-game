
import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Lobby } from './pages/Lobby';
import { GameRoom } from './pages/GameRoom';

const App: React.FC = () => {
  return (
    <Router>
      <div className="min-h-screen bg-gray-100 font-sans text-gray-900">
        <Routes>
          <Route path="/" element={<Lobby />} />
          <Route path="/room/:id" element={<GameRoom />} />
        </Routes>
      </div>
    </Router>
  );
};

export default App;

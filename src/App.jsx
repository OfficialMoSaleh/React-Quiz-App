import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import './App.css';
import QuizState from './context/QuizState';
import Navbar from './components/Navbar/Navbar';
import Home from './pages/Home/Home';
import ReviewAnswer from './pages/Review/ReviewAnswer';
import Leaderboard from './pages/Leaderboard/Leaderboard';

function App() {
  return (
    <QuizState>
      <div className="app-wrapper">
        <Navbar />
        <main className="app-main">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/review" element={<ReviewAnswer />} />
            <Route path="/leaderboard" element={<Leaderboard />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </QuizState>
  );
}

export default App;

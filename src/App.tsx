import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './index.css';
import HomePage from './components/pages/HomePage';
import SimpleLessonsPage from './components/pages/SimpleLessonsPage';
import SimpleGamesPage from './components/pages/SimpleGamesPage';
import Navigation from './components/layout/Navigation';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gradient-to-br from-blue-400 via-purple-500 to-pink-400">
        <main className="pb-20 pt-8 px-4">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/lessons" element={<SimpleLessonsPage />} />
            <Route path="/games" element={<SimpleGamesPage />} />
          </Routes>
        </main>
        <Navigation />
      </div>
    </Router>
  );
}

export default App;

import React, { useState, useEffect } from 'react';
import { Users, Eye, Check } from 'lucide-react';

export default function ImposterGame() {
  const [gameState, setGameState] = useState('setup');
  const [numPlayers, setNumPlayers] = useState('');
  const [savedNumPlayers, setSavedNumPlayers] = useState(null);
  const [players, setPlayers] = useState([]);
  const [imposterIndex, setImposterIndex] = useState(null);
  const [viewingPlayer, setViewingPlayer] = useState(null);
  const [tempAnswer, setTempAnswer] = useState('');
  const [showImposter, setShowImposter] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [currentQuestionPair, setCurrentQuestionPair] = useState(null);

  // Load questions from JSON file
  useEffect(() => {
    fetch('./questions.json')
      .then(response => response.json())
      .then(data => setQuestions(data.questions))
      .catch(error => console.error('Error loading questions:', error));
  }, []);

  const startGame = () => {
    const num = savedNumPlayers || parseInt(numPlayers);
    if (num < 3 || num > 10) {
      alert('Please enter between 3 and 10 players');
      return;
    }

    if (questions.length === 0) {
      alert('Questions are still loading, please wait...');
      return;
    }

    // Save the number of players for future games
    if (!savedNumPlayers) {
      setSavedNumPlayers(num);
    }

    // Pick a random question pair
    const randomQuestionPair = questions[Math.floor(Math.random() * questions.length)];
    setCurrentQuestionPair(randomQuestionPair);

    const newPlayers = Array.from({ length: num }, (_, i) => ({
      id: i,
      answer: '',
      hasAnswered: false
    }));

    // Pick a random imposter
    const randomImposter = Math.floor(Math.random() * num);
    
    setPlayers(newPlayers);
    setImposterIndex(randomImposter);
    setGameState('playing');
  };

  const viewQuestion = (playerId) => {
    setViewingPlayer(playerId);
    setTempAnswer(players[playerId].answer);
  };

  const submitAnswer = () => {
    if (!tempAnswer.trim()) {
      alert('Please enter an answer');
      return;
    }

    const updatedPlayers = [...players];
    updatedPlayers[viewingPlayer].answer = tempAnswer;
    updatedPlayers[viewingPlayer].hasAnswered = true;
    
    setPlayers(updatedPlayers);
    setViewingPlayer(null);
    setTempAnswer('');

    // Check if all players have answered
    if (updatedPlayers.every(p => p.hasAnswered)) {
      setGameState('reveal');
    }
  };

  const newGame = () => {
    setGameState('playing');
    setPlayers([]);
    setImposterIndex(null);
    setViewingPlayer(null);
    setTempAnswer('');
    setShowImposter(false);
    setCurrentQuestionPair(null);
    
    // Start a new game with the saved number of players
    startGame();
  };

  // Setup Screen
  if (gameState === 'setup') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full">
          <div className="flex justify-center mb-6">
            <Users className="w-16 h-16 text-purple-600" />
          </div>
          <h1 className="text-3xl font-bold text-center mb-2 text-gray-800">
            Imposter Game
          </h1>
          <p className="text-center text-gray-600 mb-8">
            One player gets a different question. Can you find the imposter?
          </p>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Number of Players (3-10)
              </label>
              <input
                type="number"
                min="3"
                max="10"
                value={numPlayers}
                onChange={(e) => setNumPlayers(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-purple-600 focus:outline-none text-lg"
                placeholder="Enter number"
              />
            </div>
            
            <button
              onClick={startGame}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 rounded-lg transition-colors"
            >
              Start Game
            </button>
          </div>
        </div>
      </div>
    );
  }
  if (gameState === 'playing' && viewingPlayer === null) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-600 to-blue-600 p-8">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-white text-center mb-8">
            Click your player box to see your question
          </h2>
          
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {players.map((player) => (
              <button
                key={player.id}
                onClick={() => viewQuestion(player.id)}
                className={`relative aspect-square rounded-2xl shadow-lg transition-all transform hover:scale-105 ${
                  player.hasAnswered
                    ? 'bg-green-500 hover:bg-green-600'
                    : 'bg-white hover:bg-gray-100'
                }`}
              >
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <Eye className={`w-12 h-12 mb-2 ${player.hasAnswered ? 'text-white' : 'text-purple-600'}`} />
                  <span className={`text-xl font-bold ${player.hasAnswered ? 'text-white' : 'text-gray-800'}`}>
                    Player {player.id + 1}
                  </span>
                  {player.hasAnswered && (
                    <Check className="w-8 h-8 text-white mt-2" />
                  )}
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Viewing Question Screen
  if (gameState === 'playing' && viewingPlayer !== null) {
    const isImposter = viewingPlayer === imposterIndex;
    const question = isImposter ? currentQuestionPair.imposter : currentQuestionPair.normal;

    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-8 max-w-md w-full">
          <h2 className="text-2xl font-bold text-center mb-2 text-gray-800">
            Player {viewingPlayer + 1}
          </h2>
          <p className="text-center text-gray-600 mb-6">
            Answer this question:
          </p>
          
          <div className="bg-purple-100 border-2 border-purple-300 rounded-lg p-6 mb-6">
            <p className="text-xl text-center font-medium text-gray-800">
              {question}
            </p>
          </div>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Your Answer
              </label>
              <textarea
                value={tempAnswer}
                onChange={(e) => setTempAnswer(e.target.value)}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-purple-600 focus:outline-none resize-none"
                rows="3"
                placeholder="Type your answer..."
              />
            </div>
            
            <button
              onClick={submitAnswer}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 rounded-lg transition-colors"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Reveal Screen
  if (gameState === 'reveal') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-600 to-blue-600 p-8">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-4xl font-bold text-white text-center mb-8">
            Results
          </h2>
          
          <div className="bg-white rounded-2xl shadow-lg p-6 mb-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4">The Question</h3>
            <p className="text-lg text-gray-700 mb-6">{currentQuestionPair.normal}</p>
            
            <h4 className="text-lg font-semibold text-gray-800 mb-3">All Answers:</h4>
            <div className="space-y-3">
              {players.map((player) => (
                <div 
                  key={player.id} 
                  className={`rounded-lg p-3 ${
                    showImposter && player.id === imposterIndex
                      ? 'bg-red-100 border-2 border-red-500'
                      : 'bg-gray-100'
                  }`}
                >
                  <span className={`font-semibold ${
                    showImposter && player.id === imposterIndex
                      ? 'text-red-700'
                      : 'text-gray-700'
                  }`}>
                    Player {player.id + 1}
                    {showImposter && player.id === imposterIndex && ' (IMPOSTER)'}:
                  </span>
                  <span className="ml-2 text-gray-800">{player.answer}</span>
                </div>
              ))}
            </div>
          </div>

          {showImposter && (
            <div className="bg-red-50 border-4 border-red-500 rounded-2xl shadow-lg p-6 mb-6">
              <h3 className="text-xl font-bold text-red-700 mb-4">Imposter's Question</h3>
              <p className="text-lg text-gray-700">{currentQuestionPair.imposter}</p>
            </div>
          )}

          <div className="space-y-3">
            {!showImposter && (
              <button
                onClick={() => setShowImposter(true)}
                className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-4 rounded-lg transition-colors text-xl"
              >
                Find the Imposter
              </button>
            )}
            
            <button
              onClick={newGame}
              className="w-full bg-white hover:bg-gray-100 text-purple-600 font-bold py-4 rounded-lg transition-colors text-xl"
            >
              New Game
            </button>
          </div>
        </div>
      </div>
    );
  }
}
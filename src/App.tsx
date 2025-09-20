import { useState, useEffect } from 'react';
import { Users, RotateCcw, Trophy, Ticket as Cricket, Download } from 'lucide-react';

interface PlayerAssignment {
  position: number;
  playerNumber: number;
  playerName: string;
  timestamp: number;
}

function App() {
  const [totalPlayers, setTotalPlayers] = useState<number>(15);
  const [playerNames, setPlayerNames] = useState<string[]>([]);
  const [currentNameInput, setCurrentNameInput] = useState<string>('');
  const [isAddingNames, setIsAddingNames] = useState<boolean>(false);
  const [availablePositions, setAvailablePositions] = useState<number[]>([]);
  const [assignments, setAssignments] = useState<PlayerAssignment[]>([]);
  const [currentPlayerNumber, setCurrentPlayerNumber] = useState<number>(1);
  const [isGameStarted, setIsGameStarted] = useState<boolean>(false);
  const [lastAssignedPosition, setLastAssignedPosition] = useState<number | null>(null);
  const [lastAssignedPlayerName, setLastAssignedPlayerName] = useState<string>('');
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstallButton, setShowInstallButton] = useState<boolean>(false);

  // PWA Install functionality
  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowInstallButton(true);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js').catch(() => {});
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setDeferredPrompt(null);
        setShowInstallButton(false);
      }
    }
  };

  // Reset state when total players changes
  useEffect(() => {
    if (!isGameStarted) {
      setAvailablePositions(Array.from({ length: totalPlayers }, (_, i) => i + 1));
      setAssignments([]);
      setCurrentPlayerNumber(1);
      setPlayerNames([]);
      setIsAddingNames(false);
    }
  }, [totalPlayers, isGameStarted]);

  const addPlayerName = () => {
    if (currentNameInput.trim() && playerNames.length < totalPlayers) {
      setPlayerNames(prev => [...prev, currentNameInput.trim()]);
      setCurrentNameInput('');
    }
  };

  const removePlayerName = (index: number) => {
    setPlayerNames(prev => prev.filter((_, i) => i !== index));
  };

  const startGame = () => {
    setIsAddingNames(true);
    setPlayerNames([]);
  };

  const beginAssignments = () => {
    setIsGameStarted(true);
    setIsAddingNames(false);
    setAvailablePositions(Array.from({ length: totalPlayers }, (_, i) => i + 1));
    setAssignments([]);
    setCurrentPlayerNumber(1);
  };

  const getRandomPosition = () => {
    if (availablePositions.length === 0) return;

    const randomIndex = Math.floor(Math.random() * availablePositions.length);
    const selectedPosition = availablePositions[randomIndex];
    const currentPlayerName = playerNames[currentPlayerNumber - 1] || `Player ${currentPlayerNumber}`;

    const newAssignment: PlayerAssignment = {
      position: selectedPosition,
      playerNumber: currentPlayerNumber,
      playerName: currentPlayerName,
      timestamp: Date.now(),
    };

    setAssignments(prev => [...prev, newAssignment]);
    setAvailablePositions(prev => prev.filter((_, index) => index !== randomIndex));
    setCurrentPlayerNumber(prev => prev + 1);
    setLastAssignedPosition(selectedPosition);
    setLastAssignedPlayerName(currentPlayerName);
  };

  const resetGame = () => {
    setIsGameStarted(false);
    setIsAddingNames(false);
    setAvailablePositions([]);
    setAssignments([]);
    setCurrentPlayerNumber(1);
    setLastAssignedPosition(null);
    setLastAssignedPlayerName('');
    setPlayerNames([]);
  };

  const sortedAssignments = [...assignments].sort((a, b) => a.position - b.position);
  const isGameComplete = availablePositions.length === 0 && assignments.length === totalPlayers;

  if (!isGameStarted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center p-4 safe-area-inset">
        <div className="bg-white rounded-2xl shadow-xl p-6 sm:p-8 max-w-md w-full mx-4">
          <div className="text-center mb-8">
            <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Cricket className="w-8 h-8 text-green-600" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-2">Cosco Cricket </h1>
            <p className="text-gray-600">Batting Order Generator</p>
          </div>

          {showInstallButton && (
            <div className="mb-6">
              <button
                onClick={handleInstallClick}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-xl transition-colors duration-200 flex items-center justify-center space-x-2"
              >
                <Download className="w-5 h-5" />
                <span>Install App</span>
              </button>
            </div>
          )}

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Number of Players
            </label>
            <div className="flex items-center space-x-4">
              <input
                type="range"
                min="5"
                max="30"
                value={totalPlayers}
                onChange={(e) => setTotalPlayers(parseInt(e.target.value))}
                className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
              />
              <div className="bg-green-100 text-green-800 px-3 py-1 rounded-lg font-semibold min-w-[3rem] text-center">
                {totalPlayers}
              </div>
            </div>
          </div>

          <button
            onClick={startGame}
            className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-xl transition-colors duration-200 flex items-center justify-center space-x-2"
          >
            <Users className="w-5 h-5" />
            <span>Add Player Names</span>
          </button>

          {isAddingNames && (
            <div className="mt-6 p-4 bg-gray-50 rounded-xl">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">
                Add Player Names ({playerNames.length}/{totalPlayers})
              </h3>

              <div className="flex space-x-2 mb-4">
                  <input
                  type="text"
                  value={currentNameInput}
                  onChange={(e) => setCurrentNameInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && addPlayerName()}
                  placeholder="Enter player name"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                />
                <button
                  onClick={addPlayerName}
                  disabled={!currentNameInput.trim() || playerNames.length >= totalPlayers}
                  className="bg-green-600 hover:bg-green-700 disabled:bg-gray-300 text-white px-4 py-2 rounded-lg transition-colors duration-200"
                >
                  Add
                </button>
              </div>

              {playerNames.length > 0 && (
                <div className="mb-4">
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Added Players:</h4>
                  <div className="space-y-1 max-h-32 overflow-y-auto">
                    {playerNames.map((name, index) => (
                      <div key={index} className="flex items-center justify-between bg-white px-3 py-2 rounded-lg">
                        <span className="text-sm">{index + 1}. {name}</span>
                        <button
                          onClick={() => removePlayerName(index)}
                          className="text-red-500 hover:text-red-700 text-sm"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {playerNames.length === totalPlayers && (
                <button
                  onClick={beginAssignments}
                  className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 px-6 rounded-xl transition-colors duration-200 flex items-center justify-center space-x-2"
                >
                  <Trophy className="w-5 h-5" />
                  <span>Start Game</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="fixed bottom-2 right-2 text-xs sm:text-sm text-gray-500">
          Designed by <span className="font-semibold text-gray-700">Salman Allai</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 p-3 sm:p-4 safe-area-inset">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-lg p-4 sm:p-6 mb-4 sm:mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-green-100 w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center">
                <Cricket className="w-5 h-5 sm:w-6 sm:h-6 text-green-600" />
              </div>
              <div>
                <h1 className="text-xl sm:text-2xl font-bold text-gray-800">Batting Order</h1>
                <p className="text-sm sm:text-base text-gray-600">{totalPlayers} Players</p>
              </div>
            </div>
            <button
              onClick={resetGame}
              className="bg-gray-100 hover:bg-gray-200 text-gray-700 p-2 sm:p-3 rounded-xl transition-colors duration-200"
            >
              <RotateCcw className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>
          </div>
        </div>

        <div className="grid lg:grid-cols-2 gap-4 sm:gap-6">
          {lastAssignedPosition && (
            <div className="lg:col-span-2 bg-gradient-to-r from-green-500 to-emerald-600 rounded-2xl shadow-lg p-6 sm:p-8 text-white animate-fade-in">
              <div className="text-center">
                <div className="bg-white/20 w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl sm:text-3xl font-bold">{lastAssignedPosition}</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold mb-2">
                  {lastAssignedPlayerName} Got Position {lastAssignedPosition}!
                </h2>
                <p className="text-green-100 text-base sm:text-lg">
                  {lastAssignedPlayerName} will bat at position {lastAssignedPosition}
                </p>
                <button
                  onClick={() => setLastAssignedPosition(null)}
                  className="mt-4 bg-white/20 hover:bg-white/30 text-white px-4 sm:px-6 py-2 rounded-lg transition-colors duration-200 text-sm sm:text-base"
                >
                  Continue
                </button>
              </div>
            </div>
          )}

          {/* Get Position Section */}
          <div className="bg-white rounded-2xl shadow-lg p-4 sm:p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Get Your Position</h2>

            {isGameComplete ? (
              <div className="text-center py-8">
                <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                  <Trophy className="w-8 h-8 text-green-600" />
                </div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">Batting Order Complete!</h3>
                <p className="text-sm sm:text-base text-gray-600 mb-4">All positions have been assigned</p>
                <button
                  onClick={resetGame}
                  className="bg-green-600 hover:bg-green-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors duration-200"
                >
                  New Game
                </button>
              </div>
            ) : (
              <div className="text-center">
                <div className="mb-6">
                  <div className="text-2xl sm:text-3xl font-bold text-green-600 mb-2">
                    {playerNames[currentPlayerNumber - 1] || `Player ${currentPlayerNumber}`}
                  </div>
                  <p className="text-sm sm:text-base text-gray-600">
                    {lastAssignedPosition ? 'Next player can get their position' : 'Tap to get your batting position'}
                  </p>
                </div>

                <button
                  onClick={getRandomPosition}
                  disabled={!!lastAssignedPosition}
                  className={`w-full font-semibold py-4 px-6 rounded-xl transition-all duration-200 transform ${
                    lastAssignedPosition
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-green-600 hover:bg-green-700 text-white hover:scale-105 active:scale-95'
                  }`}
                >
                  {lastAssignedPosition ? 'Position Assigned' : 'Get My Batting Position'}
                </button>

                <div className="mt-4 text-sm text-gray-500">
                  {availablePositions.length} positions remaining
                </div>
              </div>
            )}
          </div>

          {/* Current Batting Order */}
          <div className="bg-white rounded-2xl shadow-lg p-4 sm:p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Current Batting Order</h2>

            {assignments.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <p>No positions assigned yet</p>
              </div>
            ) : (
              <div className="space-y-2 sm:space-y-3 max-h-80 sm:max-h-96 overflow-y-auto">
                {sortedAssignments.map((assignment, index) => (
                  <div
                    key={assignment.timestamp}
                    className="flex items-center justify-between bg-gray-50 rounded-lg p-3 animate-fade-in"
                    style={{ animationDelay: `${index * 100}ms` }}
                  >
                    <div className="flex items-center space-x-3">
                      <div className="bg-green-600 text-white w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center font-semibold text-xs sm:text-sm">
                        {assignment.position}
                      </div>
                      <span className="font-medium text-gray-800 text-sm sm:text-base">
                        {assignment.playerName}
                      </span>
                    </div>
                    <div className="text-xs sm:text-sm text-gray-500">
                      Batting Position: <span className="font-bold">{assignment.position}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Progress Bar */}
        <div className="bg-white rounded-2xl shadow-lg p-4 sm:p-6 mt-4 sm:mt-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">Progress</span>
            <span className="text-sm text-gray-500">
              {assignments.length} / {totalPlayers}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div
              className="bg-green-600 h-3 rounded-full transition-all duration-300 ease-out"
              style={{ width: `${(assignments.length / totalPlayers) * 100}%` }}
            ></div>
          </div>
        </div>
      </div>

    


    </div>
  );
}

export default App;

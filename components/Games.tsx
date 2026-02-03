
import React, { useState } from 'react';
import { MOCK_GAMES } from '../constants';
import { Game } from '../types';

export const Games: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState('All');
  const [playingGame, setPlayingGame] = useState<Game | null>(null);

  const categories = ['All', 'Action', 'Puzzle', 'Sports', 'Strategy', 'Casual'];

  const filteredGames = activeCategory === 'All' 
    ? MOCK_GAMES 
    : MOCK_GAMES.filter(g => g.category === activeCategory);

  const featuredGame = MOCK_GAMES.find(g => g.isTrending) || MOCK_GAMES[0];

  return (
    <div className="flex-1 bg-gray-50 flex flex-col h-full overflow-hidden">
      {/* Games Header */}
      <div className="bg-white border-b px-6 py-4 flex flex-col gap-4 shrink-0">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            <i className="fas fa-gamepad text-blue-500"></i>
            Imo Games
          </h2>
          <div className="flex gap-2">
            <button className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200">
              <i className="fas fa-search"></i>
            </button>
            <button className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-100 text-gray-600 hover:bg-gray-200">
              <i className="fas fa-trophy text-yellow-500"></i>
            </button>
          </div>
        </div>

        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-5 py-1.5 rounded-full text-xs font-bold transition-all whitespace-nowrap ${
                activeCategory === cat 
                ? 'bg-blue-500 text-white shadow-md' 
                : 'bg-white border border-gray-200 text-gray-500 hover:bg-gray-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
        <div className="max-w-6xl mx-auto space-y-8 pb-10">
          
          {/* Featured Hero Section */}
          <section className="relative h-64 rounded-3xl overflow-hidden shadow-xl group cursor-pointer" onClick={() => setPlayingGame(featuredGame)}>
            <img 
              src={featuredGame.thumbnailUrl} 
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" 
              alt={featuredGame.name} 
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-8 text-white">
              <div className="flex items-center gap-2 mb-2">
                <span className="bg-yellow-500 text-black text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-wider">Trending #1</span>
                <span className="text-xs font-medium text-white/80">{featuredGame.playersCount} playing now</span>
              </div>
              <h3 className="text-3xl font-black mb-1">{featuredGame.name}</h3>
              <p className="text-gray-300 text-sm mb-4 max-w-md line-clamp-1">{featuredGame.description}</p>
              <button className="bg-blue-500 text-white px-8 py-2.5 rounded-xl font-bold w-fit hover:bg-blue-600 shadow-lg shadow-blue-500/30 transition-all active:scale-95">
                Play Now
              </button>
            </div>
          </section>

          {/* Games Grid */}
          <section>
            <div className="flex justify-between items-end mb-6">
              <h3 className="text-xl font-black text-gray-800">Popular Games</h3>
              <button className="text-blue-500 text-sm font-bold">View All</button>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {filteredGames.map(game => (
                <div 
                  key={game.id} 
                  className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 group hover:shadow-xl transition-all duration-300 cursor-pointer"
                  onClick={() => setPlayingGame(game)}
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
                    <img src={game.thumbnailUrl} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" alt={game.name} />
                    <div className="absolute top-2 right-2 flex flex-col gap-1 items-end">
                       <span className="bg-black/60 backdrop-blur-sm text-white text-[10px] font-bold px-2 py-0.5 rounded-lg flex items-center gap-1">
                         <i className="fas fa-star text-yellow-400"></i>
                         {game.rating}
                       </span>
                    </div>
                  </div>
                  
                  <div className="p-4">
                    <p className="text-[10px] font-bold text-blue-500 uppercase tracking-widest mb-1">{game.category}</p>
                    <h4 className="font-bold text-gray-900 text-sm line-clamp-1 mb-1 group-hover:text-blue-600 transition-colors">{game.name}</h4>
                    <p className="text-[10px] text-gray-400 mb-4">{game.playersCount} Players</p>
                    
                    <button className="w-full py-2 bg-gray-100 text-gray-700 rounded-xl text-xs font-bold group-hover:bg-blue-500 group-hover:text-white transition-all">
                      Play Now
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Friends Section */}
          <section className="bg-blue-600 rounded-3xl p-6 text-white shadow-xl shadow-blue-200">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-xl font-black">Friends Playing</h3>
                <p className="text-blue-100 text-xs">Join your friends in these instant games</p>
              </div>
              <button className="bg-white/20 hover:bg-white/30 px-4 py-1.5 rounded-full text-xs font-bold transition-colors">
                Invite Friends
              </button>
            </div>
            <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2">
              {[1, 2, 3, 4, 5].map(i => (
                <div key={i} className="flex flex-col items-center gap-2 shrink-0">
                  <div className="relative">
                    <img 
                      src={`https://picsum.photos/seed/friend${i}/200`} 
                      className="w-14 h-14 rounded-full border-2 border-white/50 object-cover" 
                      alt="" 
                    />
                    <div className="absolute bottom-0 right-0 w-4 h-4 bg-green-500 border-2 border-blue-600 rounded-full"></div>
                  </div>
                  <span className="text-[10px] font-bold">User {i}</span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* Game Player Modal (Mock) */}
      {playingGame && (
        <div className="fixed inset-0 z-[200] bg-black flex flex-col animate-fade-in">
          <div className="flex justify-between items-center p-4 bg-gray-900 text-white">
            <div className="flex items-center gap-3">
              <img src={playingGame.thumbnailUrl} className="w-8 h-8 rounded-lg object-cover" alt="" />
              <div>
                <h4 className="text-sm font-bold">{playingGame.name}</h4>
                <p className="text-[10px] text-gray-400">Loading Instant Game...</p>
              </div>
            </div>
            <button 
              onClick={() => setPlayingGame(null)}
              className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/10"
            >
              <i className="fas fa-times"></i>
            </button>
          </div>
          <div className="flex-1 flex flex-col items-center justify-center bg-gradient-to-b from-gray-900 to-blue-900 relative">
            <div className="w-32 h-32 rounded-3xl overflow-hidden shadow-2xl mb-8 animate-bounce">
              <img src={playingGame.thumbnailUrl} className="w-full h-full object-cover" alt="" />
            </div>
            <div className="flex flex-col items-center gap-4">
               <div className="w-48 h-1.5 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500 animate-[loading_2s_ease-in-out_infinite]" style={{width: '60%'}}></div>
               </div>
               <p className="text-blue-200 text-xs font-medium uppercase tracking-[0.2em]">Synchronizing...</p>
            </div>

            {/* Mock Player Interaction */}
            <div className="absolute bottom-12 flex flex-col items-center gap-6">
               <div className="flex gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-white/40"><i className="fas fa-keyboard"></i></div>
                  <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-white/40"><i className="fas fa-gamepad"></i></div>
               </div>
               <p className="text-white/30 text-[10px] text-center max-w-xs leading-relaxed">
                 You are playing an official Imo Instant Game. Your progress will be saved to your Imo account automatically.
               </p>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes loading {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(200%); }
        }
      `}</style>
    </div>
  );
};

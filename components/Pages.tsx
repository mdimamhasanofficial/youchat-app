
import React, { useState } from 'react';
import { MOCK_PAGES } from '../constants';
import { Page } from '../types';

export const Pages: React.FC = () => {
  const [pages, setPages] = useState<Page[]>(MOCK_PAGES);
  const [activeCategory, setActiveCategory] = useState('All');

  const categories = ['All', 'Technology', 'Lifestyle', 'News', 'Health', 'Entertainment'];

  const toggleFollow = (id: string) => {
    setPages(prev => prev.map(p => 
      p.id === id ? { ...p, isFollowing: !p.isFollowing } : p
    ));
  };

  const filteredPages = activeCategory === 'All' 
    ? pages 
    : pages.filter(p => p.category === activeCategory);

  return (
    <div className="flex-1 bg-gray-50 flex flex-col h-full overflow-hidden">
      {/* Category Filter */}
      <div className="bg-white border-b px-4 py-3 overflow-x-auto no-scrollbar flex gap-2 shrink-0">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors whitespace-nowrap ${
              activeCategory === cat 
              ? 'bg-blue-500 text-white shadow-md' 
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Pages Content */}
      <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
        <div className="max-w-4xl mx-auto space-y-6">
          
          {/* Featured Section */}
          <section>
            <h2 className="text-lg font-bold text-gray-800 mb-4 px-2">Recommended for You</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredPages.map(page => (
                <div key={page.id} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 group">
                  {/* Cover */}
                  <div className="h-28 relative">
                    <img src={page.coverUrl} className="w-full h-full object-cover" alt="" />
                    <div className="absolute inset-0 bg-black/10 group-hover:bg-black/0 transition-colors"></div>
                  </div>
                  
                  {/* Content */}
                  <div className="p-4 relative">
                    {/* Avatar positioned over cover */}
                    <div className="absolute -top-10 left-4">
                      <img 
                        src={page.avatar} 
                        className="w-16 h-16 rounded-2xl object-cover border-4 border-white shadow-md bg-white" 
                        alt="" 
                      />
                    </div>
                    
                    <div className="mt-6 flex justify-between items-start">
                      <div>
                        <h3 className="font-bold text-gray-900 text-lg flex items-center gap-1">
                          {page.name}
                          <i className="fas fa-check-circle text-blue-500 text-xs"></i>
                        </h3>
                        <p className="text-xs text-gray-500 font-medium">
                          {page.category} • {page.subscribers} Subscribers
                        </p>
                      </div>
                      <button 
                        onClick={() => toggleFollow(page.id)}
                        className={`px-5 py-1.5 rounded-full text-sm font-bold transition-all ${
                          page.isFollowing 
                          ? 'bg-gray-100 text-gray-600 hover:bg-gray-200' 
                          : 'bg-blue-500 text-white hover:bg-blue-600 shadow-sm'
                        }`}
                      >
                        {page.isFollowing ? 'Following' : 'Follow'}
                      </button>
                    </div>
                    
                    <p className="mt-3 text-sm text-gray-600 line-clamp-2 leading-relaxed">
                      {page.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Activity Section */}
          <section className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100">
             <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-gray-800">Popular Post</h2>
                <button className="text-blue-500 text-sm font-semibold">View All</button>
             </div>
             <div className="space-y-4">
                <div className="flex gap-4 p-3 hover:bg-gray-50 rounded-xl transition-colors cursor-pointer">
                   <div className="w-20 h-20 bg-gray-200 rounded-lg overflow-hidden shrink-0">
                      <img src="https://picsum.photos/seed/post1/200" className="w-full h-full object-cover" alt="" />
                   </div>
                   <div className="flex-1 flex flex-col justify-center">
                      <h4 className="font-bold text-gray-900 line-clamp-1">10 AI Tools that will change your workflow in 2025</h4>
                      <p className="text-xs text-gray-500 mt-1">Tech Insider • 2 hours ago</p>
                      <div className="flex items-center gap-3 mt-2 text-gray-400 text-xs">
                         <span><i className="fas fa-eye mr-1"></i> 12.4K</span>
                         <span><i className="fas fa-heart mr-1"></i> 2.1K</span>
                      </div>
                   </div>
                </div>
             </div>
          </section>
        </div>
      </div>
    </div>
  );
};


import React, { useState } from 'react';
import { MOCK_PRODUCTS } from '../constants';
import { Product } from '../types';

export const Shop: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [cartCount, setCartCount] = useState(0);

  const categories = ['All', 'Electronics', 'Fashion', 'Beauty', 'Home', 'Lifestyle'];

  const filteredProducts = MOCK_PRODUCTS.filter(p => {
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = activeCategory === 'All' || p.category === activeCategory;
    return matchesSearch && matchesCategory;
  });

  const featuredProducts = MOCK_PRODUCTS.filter(p => p.isFeatured);

  const addToCart = () => {
    setCartCount(prev => prev + 1);
  };

  return (
    <div className="flex-1 bg-gray-50 flex flex-col h-full overflow-hidden">
      {/* Shop Header */}
      <div className="bg-white border-b px-6 py-4 flex flex-col gap-4 shrink-0">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-800">Imo Shop</h2>
          <div className="relative">
            <button className="w-10 h-10 flex items-center justify-center rounded-full bg-gray-100 text-gray-700 hover:bg-gray-200 transition-colors">
              <i className="fas fa-shopping-cart"></i>
            </button>
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full border-2 border-white">
                {cartCount}
              </span>
            )}
          </div>
        </div>

        <div className="relative">
          <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
            <i className="fas fa-search"></i>
          </span>
          <input
            type="text"
            placeholder="What are you looking for?"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-gray-100 border-none rounded-2xl focus:ring-2 focus:ring-blue-500 outline-none text-sm transition-all"
          />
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

      {/* Shop Content */}
      <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
        <div className="max-w-6xl mx-auto space-y-8">
          
          {/* Flash Sale Banner */}
          <section className="relative h-48 rounded-3xl overflow-hidden shadow-lg group">
            <img src="https://picsum.photos/seed/sale/1200/400" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" alt="Flash Sale" />
            <div className="absolute inset-0 bg-gradient-to-r from-blue-900/80 to-transparent flex flex-col justify-center px-8 text-white">
              <span className="bg-red-500 text-[10px] font-bold px-2 py-1 rounded-md mb-2 w-fit uppercase tracking-wider">Flash Sale</span>
              <h3 className="text-3xl font-black mb-1">UP TO 50% OFF</h3>
              <p className="text-blue-100 text-sm mb-4">Summer collection is now live!</p>
              <button className="bg-white text-blue-900 px-6 py-2 rounded-xl text-sm font-bold w-fit hover:bg-blue-50 transition-colors">
                Shop Now
              </button>
            </div>
          </section>

          {/* Featured Grid */}
          <section>
            <div className="flex justify-between items-end mb-6">
              <h3 className="text-xl font-black text-gray-800">Recommended for You</h3>
              <button className="text-blue-500 text-sm font-bold">See All</button>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {filteredProducts.map(product => (
                <div key={product.id} className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 group hover:shadow-xl transition-all duration-300">
                  <div className="relative aspect-square overflow-hidden bg-gray-100">
                    <img src={product.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" alt={product.name} />
                    {product.originalPrice && (
                      <div className="absolute top-3 left-3 bg-red-500 text-white text-[10px] font-black px-2 py-1 rounded-lg shadow-sm">
                        -{Math.round((1 - product.price / product.originalPrice) * 100)}%
                      </div>
                    )}
                    <button className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/80 backdrop-blur-sm text-gray-400 hover:text-red-500 transition-colors shadow-sm flex items-center justify-center">
                      <i className="far fa-heart"></i>
                    </button>
                  </div>
                  
                  <div className="p-4">
                    <p className="text-[10px] font-bold text-blue-500 uppercase tracking-widest mb-1">{product.category}</p>
                    <h4 className="font-bold text-gray-900 text-sm line-clamp-1 mb-2 group-hover:text-blue-600 transition-colors">{product.name}</h4>
                    
                    <div className="flex items-center gap-2 mb-4">
                      <div className="flex items-center text-yellow-400 text-[10px]">
                        <i className="fas fa-star"></i>
                        <span className="ml-1 text-gray-600 font-bold">{product.rating}</span>
                      </div>
                      <span className="text-[10px] text-gray-400">({product.reviews})</span>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex flex-col">
                        <span className="text-lg font-black text-gray-900">${product.price.toFixed(2)}</span>
                        {product.originalPrice && (
                          <span className="text-xs text-gray-400 line-through">${product.originalPrice.toFixed(2)}</span>
                        )}
                      </div>
                      <button 
                        onClick={addToCart}
                        className="w-10 h-10 rounded-xl bg-blue-500 text-white flex items-center justify-center hover:bg-blue-600 shadow-md shadow-blue-200 transition-all active:scale-95"
                      >
                        <i className="fas fa-plus"></i>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Benefits Info */}
          <section className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
            <div className="bg-blue-50 p-4 rounded-2xl flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-blue-500 text-white flex items-center justify-center shrink-0">
                <i className="fas fa-truck-fast text-xl"></i>
              </div>
              <div>
                <h5 className="font-bold text-blue-900 text-sm">Free Delivery</h5>
                <p className="text-blue-700 text-xs">On orders over $50</p>
              </div>
            </div>
            <div className="bg-green-50 p-4 rounded-2xl flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-green-500 text-white flex items-center justify-center shrink-0">
                <i className="fas fa-shield-halved text-xl"></i>
              </div>
              <div>
                <h5 className="font-bold text-green-900 text-sm">Secure Payment</h5>
                <p className="text-green-700 text-xs">100% Secure Checkout</p>
              </div>
            </div>
            <div className="bg-orange-50 p-4 rounded-2xl flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-orange-500 text-white flex items-center justify-center shrink-0">
                <i className="fas fa-rotate-left text-xl"></i>
              </div>
              <div>
                <h5 className="font-bold text-orange-900 text-sm">Easy Returns</h5>
                <p className="text-orange-700 text-xs">30 Days Return Policy</p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

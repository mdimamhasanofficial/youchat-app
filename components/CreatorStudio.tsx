
import React from 'react';
import { MOCK_CREATOR_STATS } from '../constants';
import { Avatar } from './Avatar';
import { CURRENT_USER } from '../constants';

export const CreatorStudio: React.FC = () => {
  return (
    <div className="flex-1 bg-slate-50 flex flex-col h-full overflow-hidden">
      {/* Studio Header */}
      <div className="bg-white border-b px-8 py-6 flex justify-between items-center shrink-0">
        <div>
          <h2 className="text-2xl font-black text-slate-800">Creator Studio</h2>
          <p className="text-slate-400 text-sm">Welcome back, {CURRENT_USER.name}. Here's what's happening.</p>
        </div>
        <div className="flex gap-4">
          <button className="px-6 py-2.5 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 flex items-center gap-2">
            <i className="fas fa-plus"></i>
            Create Post
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        <div className="max-w-6xl mx-auto space-y-8">
          
          {/* Analytics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
              <div className="flex justify-between items-start mb-4">
                <div className="w-12 h-12 bg-blue-50 text-blue-500 rounded-2xl flex items-center justify-center">
                  <i className="fas fa-users text-xl"></i>
                </div>
                <span className="bg-emerald-100 text-emerald-600 text-[10px] font-black px-2 py-1 rounded-full flex items-center gap-1">
                  <i className="fas fa-arrow-up"></i>
                  {MOCK_CREATOR_STATS.followerGrowth}%
                </span>
              </div>
              <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider">Total Followers</h3>
              <p className="text-3xl font-black text-slate-800 mt-1">{MOCK_CREATOR_STATS.totalFollowers.toLocaleString()}</p>
            </div>

            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
              <div className="flex justify-between items-start mb-4">
                <div className="w-12 h-12 bg-purple-50 text-purple-500 rounded-2xl flex items-center justify-center">
                  <i className="fas fa-eye text-xl"></i>
                </div>
                <span className="bg-emerald-100 text-emerald-600 text-[10px] font-black px-2 py-1 rounded-full flex items-center gap-1">
                  <i className="fas fa-arrow-up"></i>
                  {MOCK_CREATOR_STATS.viewGrowth}%
                </span>
              </div>
              <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider">Total Views</h3>
              <p className="text-3xl font-black text-slate-800 mt-1">{MOCK_CREATOR_STATS.totalViews}</p>
            </div>

            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
              <div className="flex justify-between items-start mb-4">
                <div className="w-12 h-12 bg-amber-50 text-amber-500 rounded-2xl flex items-center justify-center">
                  <i className="fas fa-dollar-sign text-xl"></i>
                </div>
                <button className="text-blue-500 text-[10px] font-black hover:underline">View Wallet</button>
              </div>
              <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider">Estimated Earnings</h3>
              <p className="text-3xl font-black text-slate-800 mt-1">${MOCK_CREATOR_STATS.estimatedEarnings.toFixed(2)}</p>
            </div>
          </div>

          {/* Monetization Status */}
          <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="p-6 border-b border-slate-50 flex justify-between items-center">
              <h3 className="text-lg font-black text-slate-800">Monetization Tools</h3>
              <i className="fas fa-shield-alt text-slate-300"></i>
            </div>
            <div className="divide-y divide-slate-50">
              {[
                { name: 'Ad Revenue', status: 'Active', icon: 'fa-clapperboard', color: 'text-blue-500' },
                { name: 'Star Tipping', status: 'Active', icon: 'fa-star', color: 'text-amber-500' },
                { name: 'Fan Subscriptions', status: 'Ineligible', icon: 'fa-gem', color: 'text-purple-500', detail: 'Needs 5k more followers' }
              ].map(tool => (
                <div key={tool.name} className="p-6 flex items-center justify-between hover:bg-slate-50 transition-colors group">
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 ${tool.color} flex items-center justify-center text-lg`}>
                      <i className={`fas ${tool.icon}`}></i>
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-800">{tool.name}</h4>
                      {tool.detail && <p className="text-xs text-slate-400">{tool.detail}</p>}
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className={`text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest ${tool.status === 'Active' ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-400'}`}>
                      {tool.status}
                    </span>
                    <i className="fas fa-chevron-right text-slate-300 group-hover:text-slate-400 transition-colors"></i>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Content Table */}
          <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="p-6 border-b border-slate-50">
              <h3 className="text-lg font-black text-slate-800">Top Performing Content</h3>
            </div>
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Video</th>
                  <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Reach</th>
                  <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Engagement</th>
                  <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Earnings</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {[1, 2, 3].map(i => (
                  <tr key={i} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-16 h-10 bg-slate-200 rounded-lg overflow-hidden shrink-0">
                          <img src={`https://picsum.photos/seed/thumb${i}/100/60`} className="w-full h-full object-cover" alt="" />
                        </div>
                        <span className="text-sm font-bold text-slate-800 line-clamp-1">My Amazing Summer Vlog #{i}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-slate-600">{(12000 * (4-i)).toLocaleString()} views</td>
                    <td className="px-6 py-4 text-sm font-medium text-slate-600">{(54 * i)}%</td>
                    <td className="px-6 py-4 text-sm font-black text-emerald-600">${(84.50 / i).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

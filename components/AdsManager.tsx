
import React, { useState } from 'react';
import { MOCK_AD_CAMPAIGNS } from '../constants';
import { AdCampaign } from '../types';

export const AdsManager: React.FC = () => {
  const [campaigns, setCampaigns] = useState<AdCampaign[]>(MOCK_AD_CAMPAIGNS);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newCampaign, setNewCampaign] = useState({ name: '', budget: 0, type: 'video' });

  const totalSpent = campaigns.reduce((acc, curr) => acc + curr.spent, 0);
  const totalImpressions = campaigns.reduce((acc, curr) => acc + curr.impressions, 0);
  const totalClicks = campaigns.reduce((acc, curr) => acc + curr.clicks, 0);
  const avgCTR = totalImpressions > 0 ? (totalClicks / totalImpressions) * 100 : 0;

  const toggleStatus = (id: string) => {
    setCampaigns(prev => prev.map(c => {
      if (c.id === id) {
        return { ...c, status: c.status === 'active' ? 'paused' : 'active' };
      }
      return c;
    }));
  };

  const createCampaign = (e: React.FormEvent) => {
    e.preventDefault();
    const campaign: AdCampaign = {
      id: `ad-${Date.now()}`,
      name: newCampaign.name,
      status: 'pending',
      type: newCampaign.type as any,
      budget: newCampaign.budget,
      spent: 0,
      impressions: 0,
      clicks: 0,
      startDate: new Date().toISOString().split('T')[0]
    };
    setCampaigns(prev => [campaign, ...prev]);
    setIsModalOpen(false);
    setNewCampaign({ name: '', budget: 0, type: 'video' });
  };

  return (
    <div className="flex-1 bg-slate-50 flex flex-col h-full overflow-hidden">
      {/* Header */}
      <div className="bg-white border-b px-8 py-6 flex justify-between items-center shrink-0">
        <div>
          <h2 className="text-2xl font-black text-slate-800">Ads Manager</h2>
          <p className="text-slate-400 text-sm">Grow your brand and track your campaign performance.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="px-6 py-2.5 bg-blue-600 text-white rounded-xl font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 flex items-center gap-2 active:scale-95"
        >
          <i className="fas fa-plus"></i>
          Create Campaign
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        <div className="max-w-6xl mx-auto space-y-8">
          
          {/* Summary Stats */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              { label: 'Total Spend', value: `$${totalSpent.toLocaleString()}`, icon: 'fa-money-bill-wave', color: 'text-blue-500', bg: 'bg-blue-50' },
              { label: 'Impressions', value: totalImpressions.toLocaleString(), icon: 'fa-eye', color: 'text-purple-500', bg: 'bg-purple-50' },
              { label: 'Total Clicks', value: totalClicks.toLocaleString(), icon: 'fa-mouse-pointer', color: 'text-emerald-500', bg: 'bg-emerald-50' },
              { label: 'Avg. CTR', value: `${avgCTR.toFixed(2)}%`, icon: 'fa-chart-line', color: 'text-amber-500', bg: 'bg-amber-50' }
            ].map((stat, i) => (
              <div key={i} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 transition-transform hover:-translate-y-1">
                <div className="flex justify-between items-start mb-4">
                  <div className={`w-10 h-10 ${stat.bg} ${stat.color} rounded-xl flex items-center justify-center`}>
                    <i className={`fas ${stat.icon}`}></i>
                  </div>
                </div>
                <h3 className="text-slate-400 text-[10px] font-black uppercase tracking-widest">{stat.label}</h3>
                <p className="text-2xl font-black text-slate-800 mt-1">{stat.value}</p>
              </div>
            ))}
          </div>

          {/* Campaigns Table */}
          <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="p-6 border-b border-slate-50 flex justify-between items-center">
              <h3 className="text-lg font-black text-slate-800">Campaigns</h3>
              <div className="flex gap-2">
                <button className="px-3 py-1.5 bg-slate-100 text-slate-500 rounded-lg text-xs font-bold hover:bg-slate-200">Export CSV</button>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Campaign Name</th>
                    <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Status</th>
                    <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Type</th>
                    <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Budget</th>
                    <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Impressions</th>
                    <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Clicks</th>
                    <th className="px-6 py-4 text-left text-[10px] font-black text-slate-400 uppercase tracking-widest">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {campaigns.map(ad => (
                    <tr key={ad.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${ad.type === 'video' ? 'bg-blue-100 text-blue-600' : ad.type === 'image' ? 'bg-purple-100 text-purple-600' : 'bg-amber-100 text-amber-600'}`}>
                            <i className={`fas ${ad.type === 'video' ? 'fa-play' : ad.type === 'image' ? 'fa-image' : 'fa-bolt'}`}></i>
                          </div>
                          <div>
                            <p className="text-sm font-bold text-slate-800">{ad.name}</p>
                            <p className="text-[10px] text-slate-400 font-medium">Started: {ad.startDate}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest ${
                          ad.status === 'active' ? 'bg-emerald-100 text-emerald-600' : 
                          ad.status === 'paused' ? 'bg-amber-100 text-amber-600' : 
                          ad.status === 'pending' ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-400'
                        }`}>
                          {ad.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-600 font-bold uppercase tracking-tight">{ad.type}</td>
                      <td className="px-6 py-4 text-sm font-bold text-slate-800">${ad.budget.toLocaleString()}</td>
                      <td className="px-6 py-4 text-sm text-slate-600">{ad.impressions.toLocaleString()}</td>
                      <td className="px-6 py-4 text-sm text-slate-600">{ad.clicks.toLocaleString()}</td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <button 
                            onClick={() => toggleStatus(ad.id)}
                            className={`w-8 h-8 flex items-center justify-center rounded-lg transition-colors ${ad.status === 'active' ? 'bg-amber-50 text-amber-600 hover:bg-amber-100' : 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100'}`}
                            title={ad.status === 'active' ? 'Pause' : 'Activate'}
                          >
                            <i className={`fas ${ad.status === 'active' ? 'fa-pause' : 'fa-play'} text-xs`}></i>
                          </button>
                          <button className="w-8 h-8 flex items-center justify-center rounded-lg bg-slate-50 text-slate-400 hover:bg-slate-100">
                            <i className="fas fa-chart-area text-xs"></i>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      {/* Create Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsModalOpen(false)}></div>
          <div className="relative bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden animate-bounce-in">
            <div className="p-6 bg-blue-600 text-white">
              <h3 className="text-xl font-bold">Launch New Campaign</h3>
              <p className="text-blue-100 text-xs">Enter campaign details to reach your audience.</p>
            </div>
            <form onSubmit={createCampaign} className="p-6 space-y-4">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Campaign Name</label>
                <input 
                  type="text" 
                  required
                  value={newCampaign.name}
                  onChange={e => setNewCampaign({...newCampaign, name: e.target.value})}
                  placeholder="e.g. Black Friday Special"
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Daily Budget ($)</label>
                  <input 
                    type="number" 
                    required
                    value={newCampaign.budget}
                    onChange={e => setNewCampaign({...newCampaign, budget: Number(e.target.value)})}
                    placeholder="100"
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Ad Type</label>
                  <select 
                    value={newCampaign.type}
                    onChange={e => setNewCampaign({...newCampaign, type: e.target.value})}
                    className="w-full px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none transition-all text-sm appearance-none"
                  >
                    <option value="video">Video Ad</option>
                    <option value="image">Image Ad</option>
                    <option value="story">Story Ad</option>
                  </select>
                </div>
              </div>
              <button 
                type="submit"
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold shadow-lg shadow-blue-100 transition-all active:scale-95 mt-4"
              >
                Launch Campaign
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

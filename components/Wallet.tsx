
import React, { useState } from 'react';
import { MOCK_TRANSACTIONS, MOCK_CREATOR_STATS } from '../constants';
import { Transaction } from '../types';

export const Wallet: React.FC = () => {
  const [transactions] = useState<Transaction[]>(MOCK_TRANSACTIONS);

  return (
    <div className="flex-1 bg-slate-50 flex flex-col h-full overflow-hidden">
      <div className="bg-blue-600 text-white p-8 pb-16 shrink-0">
        <div className="max-w-4xl mx-auto flex justify-between items-start">
          <div>
            <h2 className="text-sm font-bold opacity-80 uppercase tracking-widest mb-2">Available Balance</h2>
            <div className="text-5xl font-black">${MOCK_CREATOR_STATS.estimatedEarnings.toFixed(2)}</div>
            <p className="mt-4 text-xs font-medium bg-white/10 px-3 py-1 rounded-full w-fit flex items-center gap-2">
              <i className="fas fa-coins text-amber-400"></i>
              {MOCK_CREATOR_STATS.starsBalance.toLocaleString()} Stars Earned
            </p>
          </div>
          <button className="bg-white text-blue-600 px-8 py-3 rounded-2xl font-black hover:bg-slate-50 transition-all shadow-xl active:scale-95">
            Cash Out
          </button>
        </div>
      </div>

      <div className="flex-1 -mt-8 overflow-y-auto px-6 pb-10 custom-scrollbar">
        <div className="max-w-4xl mx-auto space-y-6">
          
          {/* Quick Actions */}
          <div className="grid grid-cols-2 gap-4">
             <button className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col items-center gap-3 group hover:border-blue-200 transition-all">
                <div className="w-12 h-12 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center group-hover:bg-blue-500 group-hover:text-white transition-all">
                  <i className="fas fa-plus"></i>
                </div>
                <span className="text-xs font-black text-slate-800">Add Funds</span>
             </button>
             <button className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 flex flex-col items-center gap-3 group hover:border-emerald-200 transition-all">
                <div className="w-12 h-12 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center group-hover:bg-emerald-500 group-hover:text-white transition-all">
                  <i className="fas fa-hand-holding-usd"></i>
                </div>
                <span className="text-xs font-black text-slate-800">Redeem Stars</span>
             </button>
          </div>

          {/* Transaction History */}
          <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
            <div className="p-6 border-b border-slate-50 flex justify-between items-center">
              <h3 className="text-lg font-black text-slate-800">Transaction History</h3>
              <button className="text-xs font-bold text-blue-500 hover:underline">Filter</button>
            </div>
            <div className="divide-y divide-slate-50">
              {transactions.map(tx => (
                <div key={tx.id} className="p-6 flex items-center justify-between hover:bg-slate-50 transition-colors">
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                      tx.type === 'payout' ? 'bg-slate-100 text-slate-400' : 'bg-emerald-50 text-emerald-500'
                    }`}>
                      <i className={`fas ${tx.type === 'payout' ? 'fa-arrow-up' : 'fa-arrow-down'}`}></i>
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-800">{tx.source}</h4>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{tx.date}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-black ${tx.amount > 0 ? 'text-emerald-600' : 'text-slate-800'}`}>
                      {tx.amount > 0 ? '+' : ''}{tx.amount.toFixed(2)}
                    </p>
                    <span className={`text-[10px] font-black uppercase tracking-widest ${
                      tx.status === 'completed' ? 'text-emerald-500' : 'text-amber-500'
                    }`}>
                      {tx.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

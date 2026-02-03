
import React, { useState } from 'react';
import { MOCK_USERS, MOCK_CALL_HISTORY } from '../constants';
import { Avatar } from './Avatar';
import { User, FriendRequest, CallRecord } from '../types';
import { AddFriendModal } from './AddFriendModal';
import { CreateContactModal } from './CreateContactModal';

interface ContactsProps {
  friends: User[];
  friendRequests: FriendRequest[];
  onStartChat: (userId: string) => void;
  onStartCall: (userId: string) => void;
  onAcceptRequest: (requestId: string) => void;
  onDeclineRequest: (requestId: string) => void;
  onSendRequest: (userId: string) => void;
  onAddManualContact: (name: string, phone: string) => void;
}

export const Contacts: React.FC<ContactsProps> = ({ 
  friends, 
  friendRequests,
  onStartChat, 
  onStartCall,
  onAcceptRequest,
  onDeclineRequest,
  onSendRequest,
  onAddManualContact
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'online' | 'history'>('all');
  const [isAddFriendModalOpen, setIsAddFriendModalOpen] = useState(false);
  const [isCreateContactModalOpen, setIsCreateContactModalOpen] = useState(false);

  // Friends filtering
  const filteredFriends = friends.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filter !== 'history' && (filter === 'all' || user.status === 'online');
    return matchesSearch && matchesFilter;
  });

  // Global discovery filtering (Exclude self and existing friends)
  const discoveryUsers = MOCK_USERS.filter(user => {
    const isSelf = user.id === 'me';
    const isFriend = friends.some(f => f.id === user.id);
    const matchesSearch = user.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = filter !== 'history' && (filter === 'all' || user.status === 'online');
    return !isSelf && !isFriend && matchesSearch && matchesFilter;
  });

  const formatCallDuration = (seconds?: number) => {
    if (!seconds) return '0s';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return mins > 0 ? `${mins}m ${secs}s` : `${secs}s`;
  };

  return (
    <div className="flex-1 bg-[#f8fafc] flex flex-col h-full overflow-hidden">
      {/* Header Section */}
      <div className="p-6 bg-white border-b shadow-sm shrink-0">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-3xl font-black text-slate-800 tracking-tight">Contacts</h2>
            <p className="text-slate-400 text-sm font-medium">Manage your network and discover new people</p>
          </div>
          <div className="flex gap-3">
            <button 
              onClick={() => setIsCreateContactModalOpen(true)}
              className="w-11 h-11 flex items-center justify-center rounded-2xl bg-slate-100 text-slate-600 hover:bg-slate-200 transition-all active:scale-95 group"
              title="Add Phone Contact"
            >
              <i className="fas fa-plus group-hover:rotate-90 transition-transform"></i>
            </button>
            <button 
              onClick={() => setIsAddFriendModalOpen(true)}
              className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 text-white rounded-2xl text-sm font-bold hover:bg-blue-700 transition-all shadow-lg shadow-blue-100 active:scale-95"
            >
              <i className="fas fa-user-plus"></i>
              Find People
            </button>
          </div>
        </div>
        
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative flex-1">
            <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-slate-400">
              <i className="fas fa-search"></i>
            </span>
            <input
              type="text"
              placeholder="Search by name, ID or phone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-100 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:bg-white outline-none text-sm transition-all"
            />
          </div>

          <div className="flex gap-2 bg-slate-100 p-1 rounded-2xl w-fit">
            <button
              onClick={() => setFilter('all')}
              className={`px-5 py-2 rounded-xl text-xs font-black transition-all ${
                filter === 'all' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              ALL
            </button>
            <button
              onClick={() => setFilter('online')}
              className={`px-5 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 ${
                filter === 'online' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
              ONLINE
            </button>
            <button
              onClick={() => setFilter('history')}
              className={`px-5 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-2 ${
                filter === 'history' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'
              }`}
            >
              <i className="fas fa-history text-[10px]"></i>
              HISTORY
            </button>
          </div>
        </div>
      </div>

      {/* Directory Scrollable Area */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-8">
        
        {/* Call History Section */}
        {filter === 'history' && (
          <section className="animate-fade-in">
             <div className="flex items-center justify-between mb-4 px-2">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Recent Calls</h3>
              <div className="h-[1px] bg-slate-100 flex-1 ml-4"></div>
            </div>
            <div className="space-y-3">
              {MOCK_CALL_HISTORY.map((call) => {
                const user = MOCK_USERS.find(u => u.id === call.userId) || friends.find(u => u.id === call.userId);
                if (!user) return null;
                return (
                  <div key={call.id} className="bg-white p-4 rounded-3xl border border-slate-100 flex items-center justify-between hover:border-indigo-100 transition-all shadow-sm">
                    <div className="flex items-center gap-4">
                      <div className="relative">
                        <Avatar user={user} size="md" showStatus={false} />
                        <div className={`absolute -bottom-1 -right-1 w-6 h-6 rounded-full border-2 border-white flex items-center justify-center text-[8px] text-white ${
                          call.type === 'video' ? 'bg-indigo-500' : 'bg-emerald-500'
                        }`}>
                          <i className={`fas ${call.type === 'video' ? 'fa-video' : 'fa-phone-alt'}`}></i>
                        </div>
                      </div>
                      <div>
                        <h4 className="font-bold text-slate-800">{user.name}</h4>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className={`text-[10px] font-black uppercase tracking-wider ${
                            call.status === 'missed' ? 'text-red-500' : 'text-emerald-500'
                          }`}>
                            {call.status}
                          </span>
                          <span className="text-[10px] text-slate-400">•</span>
                          <span className="text-[10px] text-slate-400 font-medium">
                            {new Date(call.timestamp).toLocaleDateString()} {new Date(call.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      {call.status === 'completed' && (
                        <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-1 rounded-full">
                          {formatCallDuration(call.duration)}
                        </span>
                      )}
                      <button 
                        onClick={() => onStartCall(user.id)}
                        className="w-10 h-10 flex items-center justify-center rounded-2xl bg-slate-50 text-slate-400 hover:bg-blue-600 hover:text-white transition-all active:scale-90"
                      >
                        <i className={`fas ${call.type === 'video' ? 'fa-video' : 'fa-phone-alt'}`}></i>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Pending Requests Banner */}
        {filter !== 'history' && friendRequests.length > 0 && searchQuery === '' && (
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-3xl border border-blue-100 shadow-sm animate-fade-in">
            <h3 className="text-xs font-black text-blue-800 uppercase tracking-widest mb-4 flex items-center gap-2">
              <i className="fas fa-bell text-blue-500"></i>
              Friend Requests
              <span className="bg-blue-600 text-white text-[10px] px-2 py-0.5 rounded-full">{friendRequests.length}</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {friendRequests.map(req => (
                <div key={req.id} className="flex items-center justify-between bg-white p-4 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-3">
                    <Avatar user={req.from} size="md" />
                    <div>
                      <h4 className="text-sm font-bold text-slate-800">{req.from.name}</h4>
                      <p className="text-[10px] text-slate-400 font-bold uppercase">Wants to connect</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => onAcceptRequest(req.id)}
                      className="w-9 h-9 flex items-center justify-center rounded-xl bg-emerald-500 text-white hover:bg-emerald-600 transition-colors shadow-sm active:scale-90"
                      title="Accept"
                    >
                      <i className="fas fa-check"></i>
                    </button>
                    <button 
                      onClick={() => onDeclineRequest(req.id)}
                      className="w-9 h-9 flex items-center justify-center rounded-xl bg-slate-100 text-slate-400 hover:bg-slate-200 transition-colors active:scale-90"
                      title="Decline"
                    >
                      <i className="fas fa-times"></i>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* My Friends Section */}
        {filter !== 'history' && filteredFriends.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-4 px-2">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">My Contacts ({filteredFriends.length})</h3>
              <div className="h-[1px] bg-slate-100 flex-1 ml-4"></div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredFriends.map((user) => (
                <div 
                  key={user.id} 
                  className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm hover:shadow-lg hover:border-blue-100 transition-all group flex items-center justify-between"
                >
                  <div className="flex items-center gap-4">
                    <Avatar user={user} size="lg" />
                    <div className="overflow-hidden">
                      <h3 className="font-black text-slate-800 group-hover:text-blue-600 transition-colors truncate">
                        {user.name}
                      </h3>
                      <p className={`text-[10px] font-bold uppercase tracking-wider ${
                        user.status === 'online' ? 'text-emerald-500' : 'text-slate-400'
                      }`}>
                        {user.status === 'online' ? (
                          <span className="flex items-center gap-1">
                            <span className="w-1 h-1 bg-emerald-500 rounded-full animate-pulse"></span>
                            Online
                          </span>
                        ) : user.lastSeen || 'Recently Active'}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={() => onStartChat(user.id)}
                      className="w-10 h-10 flex items-center justify-center rounded-2xl bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white transition-all active:scale-90 shadow-sm"
                      title="Send Message"
                    >
                      <i className="fas fa-comment-dots"></i>
                    </button>
                    <button 
                      onClick={() => onStartCall(user.id)}
                      className="w-10 h-10 flex items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white transition-all active:scale-90 shadow-sm"
                      title="Start Call"
                    >
                      <i className="fas fa-video"></i>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Discovery / All Other Users Section */}
        {filter !== 'history' && discoveryUsers.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-4 px-2">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest">Global Discovery ({discoveryUsers.length})</h3>
              <div className="h-[1px] bg-slate-100 flex-1 ml-4"></div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {discoveryUsers.map((user) => (
                <div 
                  key={user.id} 
                  className="bg-white p-4 rounded-3xl border border-dashed border-slate-200 shadow-sm hover:border-blue-200 transition-all group flex items-center justify-between"
                >
                  <div className="flex items-center gap-4">
                    <div className="opacity-75 group-hover:opacity-100 transition-opacity">
                      <Avatar user={user} size="lg" />
                    </div>
                    <div className="overflow-hidden">
                      <h3 className="font-black text-slate-700 group-hover:text-blue-600 transition-colors truncate">
                        {user.name}
                      </h3>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">New to you</p>
                    </div>
                  </div>

                  <button 
                    onClick={() => onSendRequest(user.id)}
                    className="w-10 h-10 flex items-center justify-center rounded-2xl bg-slate-100 text-slate-400 hover:bg-blue-500 hover:text-white transition-all active:scale-90 group-hover:bg-blue-50"
                    title="Add to Contacts"
                  >
                    <i className="fas fa-user-plus"></i>
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Empty States */}
        {filter !== 'history' && filteredFriends.length === 0 && discoveryUsers.length === 0 && (
          <div className="flex flex-col items-center justify-center h-64 text-center p-8 bg-white rounded-3xl border border-dashed border-slate-200">
            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-6 text-slate-200">
              <i className="fas fa-user-group text-4xl"></i>
            </div>
            <h3 className="text-lg font-bold text-slate-800 mb-2">No matching contacts found</h3>
            <p className="text-slate-400 text-sm max-w-xs">We couldn't find anyone matching "{searchQuery}". Try a different search term or invite friends.</p>
            <button 
              onClick={() => setSearchQuery('')}
              className="mt-6 text-blue-600 font-black text-xs uppercase tracking-widest hover:underline"
            >
              Clear Search
            </button>
          </div>
        )}
      </div>

      {/* Footer Actions */}
      <div className="p-6 bg-white border-t shrink-0">
        <div className="max-w-4xl mx-auto flex flex-col md:flex-row gap-4 items-center justify-between">
           <div className="flex items-center gap-3 text-slate-500">
              <i className="fas fa-info-circle text-blue-500"></i>
              <p className="text-xs font-medium">Your contact list is automatically synced across all your Imo devices.</p>
           </div>
           <button className="px-6 py-2.5 bg-slate-100 border border-slate-200 rounded-2xl text-xs font-black text-slate-700 hover:bg-slate-200 transition-all flex items-center gap-3">
            <i className="fas fa-sync-alt text-blue-500"></i>
            SYNC DEVICE CONTACTS
          </button>
        </div>
      </div>

      <AddFriendModal 
        isOpen={isAddFriendModalOpen} 
        onClose={() => setIsAddFriendModalOpen(false)}
        onSendRequest={(id) => {
          onSendRequest(id);
          setIsAddFriendModalOpen(false);
        }}
        currentFriendIds={friends.map(f => f.id)}
        pendingRequestIds={[]}
      />

      <CreateContactModal
        isOpen={isCreateContactModalOpen}
        onClose={() => setIsCreateContactModalOpen(false)}
        onAddContact={onAddManualContact}
      />
    </div>
  );
};

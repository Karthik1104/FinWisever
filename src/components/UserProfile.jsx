import React from 'react';
import { ArrowLeft, Star, Target, Trophy, ChartLine, BadgeCheck, WalletCards, Brain, Sparkles } from 'lucide-react';

const mockXpBreakdown = [
  { label: 'Trades Simulated', value: 5200, icon: <ChartLine className="w-4 h-4 text-blue-400"/> },
  { label: 'Challenges Won', value: 4300, icon: <Trophy className="w-4 h-4 text-yellow-400"/> },
  { label: 'Daily Streaks', value: 2000, icon: <Star className="w-4 h-4 text-purple-400"/> },
  { label: 'Goals Achieved', value: 800, icon: <Target className="w-4 h-4 text-green-400"/> },
];

const labelMap = {
  primary_goal: 'Primary goal',
  monthly_budget: 'Monthly budget',
  motivation_anchor: 'Motivation anchor',
  proud_win: 'Recent proud win',
  emotional_trigger: 'Emotional trigger',
  financial_pain_point: 'Financial pain point',
  identity_check: 'Identity',
  reward_style: 'Reward style',
  savings_check: 'Savings check',
  spending_leak_category: 'Spending leak category',
  next_month_focus: 'Next-month focus',
};

export default function UserProfile({ profile, currentUser, onBack }) {
  const isOwnProfile = Boolean(profile?.owner_key || profile?.owner_email || currentUser?.email);
  const name = profile?.name || profile?.full_name || currentUser?.displayName || currentUser?.email?.split('@')[0] || 'User';
  const totalXp = mockXpBreakdown.reduce((s, i) => s + i.value, 0);
  const personalizationEntries = profile
    ? Object.entries(labelMap)
        .map(([key, label]) => {
          const value = profile[key];
          if (value == null || value === '') return null;
          if (Array.isArray(profile[key]) && profile[key].length === 0) return null;
          return {
            key,
            label,
            value: Array.isArray(value) ? value.join(', ') : key === 'monthly_budget' ? `Rs ${Number(value).toLocaleString()}` : String(value),
          };
        })
        .filter(Boolean)
    : [];

  return (
    <div className="min-h-screen bg-gray-950 text-gray-200">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <button onClick={onBack} className="inline-flex items-center gap-2 text-blue-400 hover:text-blue-300 mb-6">
          <ArrowLeft className="w-4 h-4"/> {isOwnProfile ? 'Back to Dashboard' : 'Back to Squads'}
        </button>
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-6">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-14 h-14 rounded-full bg-purple-600 flex items-center justify-center text-white text-xl font-bold">
              {name.charAt(0).toUpperCase()}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white">{name}</h1>
              <p className="text-gray-400">{isOwnProfile ? 'Your personalization and XP overview' : 'XP Overview'}</p>
            </div>
          </div>

          {isOwnProfile && (
            <div className="mb-6 grid md:grid-cols-2 gap-4">
              <div className="bg-gray-800/60 rounded-xl p-4 border border-gray-800">
                <div className="flex items-center gap-2 text-blue-300 mb-2">
                  <BadgeCheck className="w-4 h-4" />
                  Personalization Status
                </div>
                <div className="text-white font-medium">Optimized for {name}</div>
                <div className="text-sm text-gray-400 mt-1">FinWise is using your onboarding answers to shape rewards and guidance.</div>
              </div>
              <div className="bg-gray-800/60 rounded-xl p-4 border border-gray-800">
                <div className="flex items-center gap-2 text-emerald-300 mb-2">
                  <WalletCards className="w-4 h-4" />
                  Profile Summary
                </div>
                <div className="text-white font-medium">{personalizationEntries.length} saved preferences</div>
                <div className="text-sm text-gray-400 mt-1">These are account-specific and stay attached to your login.</div>
              </div>
            </div>
          )}

          {isOwnProfile && (
            <div className="mb-6">
              <div className="flex items-center gap-2 mb-4">
                <Brain className="w-4 h-4 text-pink-400" />
                <h2 className="text-lg font-semibold text-white">Saved Personalization</h2>
              </div>
              {personalizationEntries.length === 0 ? (
                <div className="bg-gray-800/60 rounded-xl p-4 border border-gray-800 text-gray-400">
                  No personalization answers saved yet for this account.
                </div>
              ) : (
                <div className="grid sm:grid-cols-2 gap-4">
                  {personalizationEntries.map((item) => (
                    <div key={item.key} className="bg-gray-800/60 rounded-xl p-4 border border-gray-800">
                      <div className="flex items-center gap-2 text-sm text-gray-400 mb-2">
                        <Sparkles className="w-4 h-4 text-yellow-400" />
                        {item.label}
                      </div>
                      <div className="text-white font-medium">{item.value}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="grid sm:grid-cols-2 gap-4 mb-6">
            {mockXpBreakdown.map((item) => (
              <div key={item.label} className="bg-gray-800/60 rounded-xl p-4 border border-gray-800 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {item.icon}
                  <span className="text-gray-300">{item.label}</span>
                </div>
                <span className="text-white font-semibold">{item.value.toLocaleString()} XP</span>
              </div>
            ))}
          </div>

          <div className="bg-gray-800/60 rounded-xl p-4 border border-gray-800 flex items-center justify-between">
            <span className="text-gray-300">Total</span>
            <span className="text-blue-300 font-semibold">{totalXp.toLocaleString()} XP</span>
          </div>
        </div>
      </div>
    </div>
  );
}




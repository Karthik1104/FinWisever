import React from 'react';
import { ArrowLeft, BadgePercent, Gift, Sparkles, Ticket } from 'lucide-react';

const demoCoupons = [
  {
    id: 'coupon-1',
    brand: 'Swiggy',
    title: 'Flat 20% Off',
    code: 'WISE20',
    expiry: 'Valid till 30 Apr',
    accent: 'from-orange-500 to-pink-500',
  },
  {
    id: 'coupon-2',
    brand: 'Amazon',
    title: 'Rs 250 Cashback',
    code: 'SAVE250',
    expiry: 'Valid till 05 May',
    accent: 'from-blue-500 to-cyan-500',
  },
  {
    id: 'coupon-3',
    brand: 'BookMyShow',
    title: 'Buy 1 Get 1',
    code: 'MOVIENIGHT',
    expiry: 'Valid till 12 May',
    accent: 'from-fuchsia-500 to-violet-500',
  },
];

const fallbackRewards = [
  {
    id: 'starter-1',
    title: 'Budget Beginner',
    points: 120,
    reason: 'Completed your first savings setup and unlocked starter points.',
  },
  {
    id: 'starter-2',
    title: 'Consistency Bonus',
    points: 180,
    reason: 'Kept your financial profile updated and stayed active this week.',
  },
  {
    id: 'starter-3',
    title: 'Smart Spending Streak',
    points: 250,
    reason: 'Made progress toward reducing one of your high-spend categories.',
  },
];

export default function Rewards({ onBack, rewards = [] }) {
  const rewardItems = rewards.length > 0 ? rewards : fallbackRewards;
  const totalPoints = rewardItems.reduce((sum, reward) => sum + (reward.points || 0), 0);

  return (
    <div className="min-h-screen bg-gray-950 text-gray-200">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-2 text-blue-400 hover:text-blue-300 mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <section className="bg-gray-900 border border-gray-800 rounded-3xl p-6">
            <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-3 py-1 text-sm text-blue-300">
                  <Sparkles className="w-4 h-4" />
                  Rewards Hub
                </div>
                <h1 className="text-3xl font-bold text-white mt-4">Coupons and reward points</h1>
                <p className="text-gray-400 mt-2 max-w-2xl">
                  Track earned points, unlock offers, and keep your motivation high with small wins.
                </p>
              </div>

              <div className="rounded-2xl bg-gradient-to-br from-blue-500 to-violet-600 p-[1px]">
                <div className="rounded-2xl bg-gray-950 px-6 py-5 min-w-[220px]">
                  <p className="text-sm text-gray-400">Available points</p>
                  <p className="text-3xl font-bold text-white mt-1">{totalPoints}</p>
                  <p className="text-sm text-emerald-300 mt-2">3 active reward unlocks</p>
                </div>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-3 mt-6">
              <div className="rounded-2xl border border-gray-800 bg-gray-950/70 p-4">
                <div className="flex items-center gap-2 text-pink-300">
                  <Gift className="w-4 h-4" />
                  Earned rewards
                </div>
                <div className="text-2xl font-bold text-white mt-3">{rewardItems.length}</div>
              </div>
              <div className="rounded-2xl border border-gray-800 bg-gray-950/70 p-4">
                <div className="flex items-center gap-2 text-cyan-300">
                  <Ticket className="w-4 h-4" />
                  Active coupons
                </div>
                <div className="text-2xl font-bold text-white mt-3">{demoCoupons.length}</div>
              </div>
              <div className="rounded-2xl border border-gray-800 bg-gray-950/70 p-4">
                <div className="flex items-center gap-2 text-amber-300">
                  <BadgePercent className="w-4 h-4" />
                  Best offer
                </div>
                <div className="text-2xl font-bold text-white mt-3">20% off</div>
              </div>
            </div>

            <div className="mt-8">
              <h2 className="text-xl font-semibold text-white mb-4">Reward history</h2>
              <div className="space-y-3">
                {rewardItems.map((reward) => (
                  <div
                    key={reward.id}
                    className="flex flex-col gap-3 rounded-2xl border border-gray-800 bg-gray-800/50 p-4 md:flex-row md:items-center md:justify-between"
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-1 rounded-xl bg-pink-500/10 p-2">
                        <Gift className="w-4 h-4 text-pink-400" />
                      </div>
                      <div>
                        <div className="text-white font-medium">{reward.title}</div>
                        <div className="text-sm text-gray-400 mt-1">{reward.reason}</div>
                      </div>
                    </div>
                    <div className="text-left md:text-right">
                      <div className="text-blue-300 font-semibold">+{reward.points} pts</div>
                      <div className="text-xs text-gray-500 mt-1">Added to wallet</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <aside className="space-y-6">
            <section className="bg-gray-900 border border-gray-800 rounded-3xl p-6">
              <h2 className="text-xl font-semibold text-white">Featured coupons</h2>
              <p className="text-sm text-gray-400 mt-2">
                Sample offers you can later replace with real coupon data from Supabase.
              </p>

              <div className="space-y-4 mt-5">
                {demoCoupons.map((coupon) => (
                  <div key={coupon.id} className="rounded-2xl overflow-hidden border border-gray-800">
                    <div className={`bg-gradient-to-r ${coupon.accent} p-4`}>
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <div className="text-sm text-white/80">{coupon.brand}</div>
                          <div className="text-lg font-semibold text-white">{coupon.title}</div>
                        </div>
                        <Ticket className="w-5 h-5 text-white" />
                      </div>
                    </div>
                    <div className="bg-gray-950/90 p-4">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <div className="text-xs uppercase tracking-[0.2em] text-gray-500">Coupon code</div>
                          <div className="text-white font-mono text-sm mt-1">{coupon.code}</div>
                        </div>
                        <button
                          type="button"
                          className="rounded-xl bg-white text-gray-950 px-4 py-2 text-sm font-medium hover:bg-gray-200 transition-colors"
                        >
                          Claim
                        </button>
                      </div>
                      <div className="text-xs text-gray-500 mt-3">{coupon.expiry}</div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <section className="bg-gray-900 border border-gray-800 rounded-3xl p-6">
              <h2 className="text-lg font-semibold text-white">How to earn more</h2>
              <div className="space-y-3 mt-4 text-sm text-gray-400">
                <div className="rounded-2xl bg-gray-800/60 border border-gray-800 p-4">
                  Complete personalisation to unlock bonus point packs.
                </div>
                <div className="rounded-2xl bg-gray-800/60 border border-gray-800 p-4">
                  Maintain a savings streak for 7 days to get surprise coupons.
                </div>
                <div className="rounded-2xl bg-gray-800/60 border border-gray-800 p-4">
                  Reduce spending in one category to earn milestone rewards.
                </div>
              </div>
            </section>
          </aside>
        </div>
      </div>
    </div>
  );
}




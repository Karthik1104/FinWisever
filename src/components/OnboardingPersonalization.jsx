import React, { useMemo, useState } from 'react';
import { supabase } from '../supabase';

const sampleExpenses = [
  { date: '2024-03-01', category: 'Food', amount: 42 },
  { date: '2024-03-08', category: 'Entertainment', amount: 80 },
  { date: '2024-03-15', category: 'Transportation', amount: 25 },
  { date: '2024-03-22', category: 'Food', amount: 55 },
];

export default function OnboardingPersonalization({ onBack, onComplete, user }) {
  const [form, setForm] = useState({
    primaryGoal: '',
    monthlyBudget: '',
    motivationAnchor: '',
    proudWin: '',
    emotionalTrigger: '',
    financialPainPoint: '',
    identityCheck: '',
    rewardStyle: '',
    savingsCheck: '',
    spendingLeakCategory: '',
    nextMonthFocus: '',
    categoriesToReduce: [],
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const GEMINI_API_KEY = 'AIzaSyCXEL1dWMAIshF9Aq1AUhA5kFaZikFhvyk';
  const categories = useMemo(
    () => ['Food', 'Entertainment', 'Transportation', 'Shopping', 'Utilities', 'Healthcare', 'Housing', 'Subscriptions'],
    []
  );
  const getOptionId = (prefix, value) => `${prefix}-${value.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`;

  const handleCheckbox = (category) => {
    setForm((prev) => {
      const next = new Set(prev.categoriesToReduce);
      if (next.has(category)) next.delete(category);
      else next.add(category);
      return { ...prev, categoriesToReduce: Array.from(next) };
    });
  };

  const saveProfile = async (profileOverrides = {}) => {
    const ownerKey = user?.uid || user?.email;
    if (!ownerKey) {
      throw new Error('Missing user identity for personalization.');
    }

    const payload = {
      owner_key: ownerKey,
      owner_email: user?.email || null,
      full_name: user?.displayName || null,
      primary_goal: form.primaryGoal || null,
      monthly_budget: Number(form.monthlyBudget) || null,
      motivation_anchor: form.motivationAnchor || null,
      proud_win: form.proudWin || null,
      emotional_trigger: form.emotionalTrigger || null,
      financial_pain_point: form.financialPainPoint || null,
      identity_check: form.identityCheck || null,
      reward_style: form.rewardStyle || null,
      savings_check: form.savingsCheck || null,
      spending_leak_category: form.spendingLeakCategory || null,
      next_month_focus: form.nextMonthFocus || null,
      categories_to_reduce: form.categoriesToReduce,
      ...profileOverrides,
    };

    const { data, error: profileError } = await supabase
      .from('user_profiles')
      .upsert(payload, { onConflict: 'owner_key' })
      .select('*')
      .single();

    if (profileError) {
      throw new Error(profileError.message);
    }

    return data;
  };

  const handleSkip = async () => {
    try {
      await saveProfile();
    } catch (err) {
      setError(err.message);
    }

    onComplete?.([{ id: 'quick', title: 'Quick Start', points: 100, reason: 'Started personalisation.' }], null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    const payload = {
      answers: form,
      expenseHistory: sampleExpenses,
      comparisonWindow: { prevMonths: 1, recentWeeks: 4 },
      request: 'Analyze accomplishments and assign a short onboarding reward.',
    };

    const systemPrompt = `You are a finance coach and rewards engine. Return strict JSON with rewards as an array of objects with id, title, points, and reason.`;

    try {
      const savedProfile = await saveProfile();

      try {
        const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${GEMINI_API_KEY}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: `${systemPrompt}\nINPUT:\n${JSON.stringify(payload)}` }] }],
          }),
        });

        if (!res.ok) throw new Error('Gemini request failed');
        const data = await res.json();
        const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
        let parsed = null;

        try {
          parsed = JSON.parse(raw);
        } catch {
          parsed = null;
        }

        const rewards = parsed?.rewards && Array.isArray(parsed.rewards)
          ? parsed.rewards
          : [{ id: 'fallback-1', title: 'Great Start!', points: 200, reason: 'Completed personalization to unlock tailored goals.' }];

        onComplete?.(rewards, savedProfile);
      } catch {
        setError('Profile saved. Gemini rewards could not be generated right now, so we used a starter reward instead.');
        onComplete?.(
          [{ id: 'fallback-1', title: 'Great Start!', points: 200, reason: 'Completed personalization to unlock tailored goals.' }],
          savedProfile
        );
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-950 text-gray-200">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <button id="personalization-back-button" onClick={onBack} className="text-blue-400 hover:text-blue-300 mb-6">Back</button>
        <h1 className="text-3xl font-bold text-white mb-4">Personalize Your FinWise</h1>
        <p className="text-gray-400 mb-6">We ask this once for each new account so the dashboard feels tailored from day one.</p>
        <form onSubmit={handleSubmit} className="space-y-8 bg-gray-900 border border-gray-800 rounded-xl p-6">
          <div className="grid sm:grid-cols-2 gap-6">
            <div>
              <label htmlFor="primaryGoal" className="block text-sm text-gray-300 mb-2">Primary goal</label>
              <input id="primaryGoal" value={form.primaryGoal} onChange={(e) => setForm({ ...form, primaryGoal: e.target.value })} className="w-full bg-gray-800 text-white rounded-lg border border-gray-700 px-3 py-2" placeholder="Build an emergency fund" required />
            </div>
            <div>
              <label htmlFor="monthlyBudget" className="block text-sm text-gray-300 mb-2">Monthly budget (Rs)</label>
              <input id="monthlyBudget" type="number" value={form.monthlyBudget} onChange={(e) => setForm({ ...form, monthlyBudget: e.target.value })} className="w-full bg-gray-800 text-white rounded-lg border border-gray-700 px-3 py-2" placeholder="25000" required min="0" />
            </div>
            <div>
              <label htmlFor="emotionalTrigger" className="block text-sm text-gray-300 mb-2">Emotional trigger</label>
              <select id="emotionalTrigger" value={form.emotionalTrigger} onChange={(e) => setForm({ ...form, emotionalTrigger: e.target.value })} className="w-full bg-gray-800 text-white rounded-lg border border-gray-700 px-3 py-2">
                <option value="">Select...</option>
                {['weekends', 'stress', 'sales', 'boredom'].map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="financialPainPoint" className="block text-sm text-gray-300 mb-2">Financial pain point</label>
              <select id="financialPainPoint" value={form.financialPainPoint} onChange={(e) => setForm({ ...form, financialPainPoint: e.target.value })} className="w-full bg-gray-800 text-white rounded-lg border border-gray-700 px-3 py-2">
                <option value="">Select...</option>
                {['tracking', 'impulse control', 'saving', 'investing'].map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm text-gray-300 mb-2">Identity</label>
              <div className="grid grid-cols-3 gap-2 text-gray-300">
                {['spender', 'saver', 'investor'].map((item) => (
                  <label key={item} htmlFor={getOptionId('identityCheck', item)} className="flex items-center gap-2">
                    <input id={getOptionId('identityCheck', item)} type="radio" name="identity" checked={form.identityCheck === item} onChange={() => setForm({ ...form, identityCheck: item })} />
                    <span className="capitalize">{item}</span>
                  </label>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-sm text-gray-300 mb-2">Reward style</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-gray-300">
                {['xp/levels', 'badges', 'unlocking features', 'squad ranking'].map((item) => (
                  <label key={item} htmlFor={getOptionId('rewardStyle', item)} className="flex items-center gap-2">
                    <input id={getOptionId('rewardStyle', item)} type="radio" name="rewardstyle" checked={form.rewardStyle === item} onChange={() => setForm({ ...form, rewardStyle: item })} />
                    <span className="capitalize">{item}</span>
                  </label>
                ))}
              </div>
            </div>
            <div>
              <label htmlFor="spendingLeakCategory" className="block text-sm text-gray-300 mb-2">Spending leak category</label>
              <select id="spendingLeakCategory" value={form.spendingLeakCategory} onChange={(e) => setForm({ ...form, spendingLeakCategory: e.target.value })} className="w-full bg-gray-800 text-white rounded-lg border border-gray-700 px-3 py-2">
                <option value="">Select...</option>
                {categories.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm text-gray-300 mb-2">Savings check</label>
              <div className="grid grid-cols-3 gap-2 text-gray-300">
                {['yes', 'no', 'partially'].map((item) => (
                  <label key={item} htmlFor={getOptionId('savingsCheck', item)} className="flex items-center gap-2">
                    <input id={getOptionId('savingsCheck', item)} type="radio" name="savingscheck" checked={form.savingsCheck === item} onChange={() => setForm({ ...form, savingsCheck: item })} />
                    <span className="capitalize">{item}</span>
                  </label>
                ))}
              </div>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm text-gray-300 mb-2">Categories to reduce</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {categories.map((item) => (
                  <label key={item} htmlFor={getOptionId('categoriesToReduce', item)} className="flex items-center gap-2 text-gray-300">
                    <input id={getOptionId('categoriesToReduce', item)} type="checkbox" checked={form.categoriesToReduce.includes(item)} onChange={() => handleCheckbox(item)} />
                    <span>{item}</span>
                  </label>
                ))}
              </div>
            </div>
            <div>
              <label htmlFor="motivationAnchor" className="block text-sm text-gray-300 mb-2">Motivation anchor</label>
              <input id="motivationAnchor" value={form.motivationAnchor} onChange={(e) => setForm({ ...form, motivationAnchor: e.target.value })} className="w-full bg-gray-800 text-white rounded-lg border border-gray-700 px-3 py-2" placeholder="Trip, laptop, investments..." />
            </div>
            <div>
              <label htmlFor="proudWin" className="block text-sm text-gray-300 mb-2">Recent proud win</label>
              <input id="proudWin" value={form.proudWin} onChange={(e) => setForm({ ...form, proudWin: e.target.value })} className="w-full bg-gray-800 text-white rounded-lg border border-gray-700 px-3 py-2" placeholder="Cooked at home all week" />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="nextMonthFocus" className="block text-sm text-gray-300 mb-2">Next-month focus</label>
              <input id="nextMonthFocus" value={form.nextMonthFocus} onChange={(e) => setForm({ ...form, nextMonthFocus: e.target.value })} className="w-full bg-gray-800 text-white rounded-lg border border-gray-700 px-3 py-2" placeholder="Save before spending" />
            </div>
          </div>

          {error && <div className="text-red-400 text-sm">{error}</div>}
          <div className="flex items-center gap-3">
            <button id="personalization-submit-button" type="submit" disabled={submitting} className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white">
              {submitting ? 'Saving...' : 'Save and Continue'}
            </button>
            <button id="personalization-skip-button" type="button" onClick={handleSkip} className="px-4 py-2 rounded-lg border border-gray-700 hover:bg-gray-800">
              Skip for Now
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

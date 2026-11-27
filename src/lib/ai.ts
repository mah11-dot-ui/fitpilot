import type { UserProfile, WorkoutPlan } from '@/types';
import { goalLabels, levelLabels } from './utils';

export const SUGGESTED_QUESTIONS = [
  'How can I build muscle?',
  'What workout should I do today?',
  'How do I improve my stamina?',
  'What should I eat after my workout?',
  'How can I stay consistent?',
  'How do I improve my workout technique?',
];

function personal(profile: UserProfile | null) {
  if (!profile) return '';
  return ` You're currently training as a **${levelLabels[profile.fitnessLevel]}** with a goal to **${goalLabels[profile.primaryGoal].toLowerCase()}**, ${profile.workoutDays} days a week.`;
}

interface Rule { test: RegExp; answer: (p: UserProfile | null, plan: WorkoutPlan | null) => string }

const rules: Rule[] = [
  {
    test: /build muscle|gain muscle|muscle growth|hypertrophy/i,
    answer: (p) => `Here's a practical blueprint for building muscle:${personal(p)}\n\n- **Train each muscle 2× per week.** Split sessions by muscle group so you get enough volume and recovery.\n- **Use the 6–12 rep range** for most compound lifts, with 90–120 seconds of rest.\n- **Progressive overload is everything.** Add a rep or a small amount of weight each week.\n- **Eat a slight calorie surplus** (~200–300 kcal above maintenance) with **1.6–2.2 g of protein per kg** of body weight.\n- **Sleep 7–9 hours.** Muscle is built during recovery, not during the workout.\n\n> Aim for 10–20 hard sets per muscle group per week, then adjust based on how you recover.`,
  },
  {
    test: /today|what workout|which workout|session today/i,
    answer: (_p, plan) => {
      if (!plan) return `You don't have a generated plan yet. Head to **My Workout Plan** and generate one from your onboarding data — then I can tell you exactly what to do today.`;
      const jsDay = new Date().getDay();
      const index = jsDay === 0 ? 6 : jsDay - 1;
      const day = plan.days[index];
      if (!day) return 'No session found for today.';
      if (day.isRest) return `Today is a **rest day** in your plan. 🛌\n\nRecovery is part of the program. Go for a light 15–20 minute walk, stretch, hydrate well and aim for 7–9 hours of sleep. Your next session is tomorrow.`;
      return `Today's session is **${day.title}** — about **${day.duration} minutes** of ${day.focus.toLowerCase()} work. 💪\n\n${day.exercises.map((ex, i) => `${i + 1}. **${ex.name}** — ${ex.plannedSets} sets × ${ex.plannedReps}, ${ex.plannedRest}s rest`).join('\n')}\n\nOpen **Workout Mode** when you're ready and I'll guide you through it.`;
    },
  },
  {
    test: /stamina|endurance|cardio|breath|lung capacity/i,
    answer: (p) => `To improve stamina:${personal(p)}\n\n1. **Build an aerobic base.** 2–3 easy sessions per week where you can hold a conversation (Zone 2, roughly 60–70% of max heart rate).\n2. **Add one interval session weekly.** Try 30 seconds hard / 60 seconds easy, repeated 8–10 times.\n3. **Progress gradually.** Increase total weekly time by no more than ~10%.\n4. **Strengthen your core and legs** — a stronger engine uses oxygen more efficiently.\n5. **Breathe rhythmically** and stay hydrated.\n\nMost people notice meaningful gains in **4–6 weeks** of consistency.`,
  },
  {
    test: /eat after|post.?workout|recovery meal|after my workout/i,
    answer: (p) => `After training, aim for a meal with **protein plus carbohydrates** within 1–2 hours:${personal(p)}\n\n- **Protein:** 20–40 g (eggs, Greek yogurt, chicken, tofu, or a protein shake) to repair muscle.\n- **Carbs:** 40–70 g (rice, oats, banana, potatoes) to refill glycogen.\n- **Fluids:** 400–600 ml of water, more if you sweated heavily.\n\nA great example: *grilled chicken with rice and vegetables*, or *a protein smoothie with a banana*. Don't worry about a perfect "anabolic window" — your total daily intake matters most.`,
  },
  {
    test: /consistent|consistency|motivat|stay on track|discipline|habit/i,
    answer: (p) => `Consistency beats intensity every time.${personal(p)}\n\n- **Shrink the barrier.** A 15-minute session you actually do beats a 90-minute session you skip.\n- **Schedule workouts like meetings.** Put them in your calendar and protect that time.\n- **Use the 2-day rule:** never miss two days in a row.\n- **Track the streak, not the scale.** Your dashboard shows your weekly completion — aim to keep the chain alive.\n- **Prepare for friction.** Lay out clothes the night before and have a backup home workout for busy days.\n\nRemember: missing one day is a detour, not a dead end.`,
  },
  {
    test: /technique|form|proper|wrong|injur|safe/i,
    answer: () => `Great question — good technique keeps you progressing and injury-free.\n\n- **Master the movement pattern before adding load.** Start with bodyweight or light weight.\n- **Control the eccentric.** Lower each rep slowly (2–3 seconds) — this is where most of the benefit happens.\n- **Brace your core** and keep a neutral spine on compound lifts.\n- **Use a full, pain-free range of motion.** If something hurts sharply, stop.\n- **Film yourself** from the side and compare against a trusted demonstration.\n- **Ask for a spotter** on heavy presses and squats.\n\nEvery exercise in the **Exercise Library** includes step-by-step instructions, tips and common mistakes to avoid.`,
  },
  {
    test: /lose weight|fat loss|burn fat|weight loss|cut/i,
    answer: (p) => `For sustainable fat loss:${personal(p)}\n\n- **Create a modest calorie deficit** — roughly 300–500 kcal below maintenance. Extreme restriction backfires.\n- **Prioritize protein** (1.6–2 g per kg) to preserve muscle while you lose fat.\n- **Lift weights 3× per week** so the weight you lose is mostly fat.\n- **Hit 8,000–10,000 steps daily** — simple movement adds up.\n- **Sleep 7+ hours**, since poor sleep raises hunger hormones.\n\nAim to lose **0.5–1% of body weight per week**. Your nutrition page calculates safe targets for you.`,
  },
  {
    test: /water|hydrat|drink/i,
    answer: (p) => `A good hydration target is roughly **35 ml per kg of body weight** per day${p?.currentWeight ? ` — about **${Math.round(p.currentWeight * 35)} ml** for you` : ''}.\n\nSip steadily throughout the day rather than chugging at once. Add a little more on training days, and watch for pale-yellow urine as a simple signal. Use the **Water Tracker** on your dashboard to log each glass.`,
  },
  {
    test: /protein/i,
    answer: (p) => `Protein is the building block of muscle.${personal(p)}\n\n- **General target:** 1.6 g per kg per day (up to 2.2 g when building muscle).\n- **Spread it out:** 25–40 g per meal works better than one huge dose.\n- **Great sources:** chicken, fish, eggs, Greek yogurt, lentils, tofu, whey.\n\nYour nutrition page shows a daily protein target calculated from your profile.`,
  },
  {
    test: /sleep|rest|recover/i,
    answer: () => `Recovery is when your body actually adapts to training.\n\n- Aim for **7–9 hours** of quality sleep.\n- Keep a consistent bedtime, even on weekends.\n- Take **1–2 rest days** per week, or do gentle movement like walking or yoga.\n- If you feel unusually sore or unmotivated, that's a signal to dial back for a day.\n\nYour plan already includes scheduled rest days — use them! 😴`,
  },
  {
    test: /hello|hi\b|hey|good morning|thanks|thank you/i,
    answer: (p) => `Hey there! 👋 I'm your FitPilot AI coach.${personal(p)}\n\nAsk me about training, nutrition, recovery or staying consistent — or tap a suggested question below to get started.`,
  },
];

const GENERIC = [
  `Great question. Here's how I'd think about it:${personal(null)}\n\n- **Start with the basics:** consistent training, enough protein, and 7–9 hours of sleep.\n- **Track what you do** so you can spot patterns — your progress charts make this easy.\n- **Adjust one thing at a time** every 1–2 weeks, and give changes time to work.\n\nTry asking me something more specific, like *"How can I build muscle?"* or *"What should I eat after my workout?"*`,
  `I can help with that.${personal(null)}\n\nThe biggest results come from the fundamentals repeated consistently: progressive training, balanced nutrition, hydration and recovery. Check your **Workout Plan** and **Nutrition** pages for a personalized starting point, then tell me what you'd like to refine.`,
];

export function getMockAIResponse(message: string, profile: UserProfile | null, plan: WorkoutPlan | null): string {
  const rule = rules.find((r) => r.test.test(message));
  if (rule) return rule.answer(profile, plan);
  const hash = Array.from(message).reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return GENERIC[hash % GENERIC.length];
}

export interface AIModel { id: string; name: string; description?: string }

export const FALLBACK_MODELS: AIModel[] = [
  { id: 'local', name: 'Built-in coach (offline)', description: 'Rule-based answers, no API required' },
  { id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash', description: 'Fast, balanced everyday coach' },
  { id: 'gemini-2.5-pro', name: 'Gemini 2.5 Pro', description: 'Deeper reasoning for complex questions' },
  { id: 'gemini-2.0-flash', name: 'Gemini 2.0 Flash', description: 'Lightweight and quick' },
];

const apiBase = () => (import.meta.env.VITE_AI_API_URL || import.meta.env.VITE_PAYMENT_API_URL || '').replace(/\/$/, '');

/** Checks whether a Gemini key is configured on the backend. */
export async function fetchAIStatus(): Promise<{ gemini: boolean; defaultModel: string }> {
  const base = apiBase();
  if (!base) return { gemini: false, defaultModel: 'gemini-2.5-flash' };
  try {
    const res = await fetch(`${base}/api/config`);
    if (!res.ok) return { gemini: false, defaultModel: 'gemini-2.5-flash' };
    const data = (await res.json()) as { gemini?: boolean; defaultModel?: string };
    return { gemini: Boolean(data.gemini), defaultModel: data.defaultModel || 'gemini-2.5-flash' };
  } catch {
    return { gemini: false, defaultModel: 'gemini-2.5-flash' };
  }
}

/** Fetches available Gemini models from the backend (key stays server-side). */
export async function fetchAIModels(): Promise<{ models: AIModel[]; defaultModel: string; live: boolean }> {
  const base = apiBase();
  if (base) {
    try {
      const res = await fetch(`${base}/api/ai/models`);
      if (res.ok) {
        const data = (await res.json()) as { models?: AIModel[]; defaultModel?: string };
        if (data.models?.length) {
          return {
            models: [...FALLBACK_MODELS.filter((m) => m.id === 'local'), ...data.models],
            defaultModel: data.defaultModel ?? data.models[0].id,
            live: true,
          };
        }
      }
    } catch {
      // Fall back to the static list below.
    }
  }
  return { models: FALLBACK_MODELS, defaultModel: 'gemini-2.5-flash', live: false };
}

/**
 * Sends a chat message to the backend Gemini proxy. No API keys belong in the
 * frontend — when the backend is unavailable the built-in rule-based coach is used.
 */
export async function sendChatMessage(
  message: string,
  profile: UserProfile | null,
  plan: WorkoutPlan | null,
  history: Array<{ role: string; content: string }>,
  model?: string,
): Promise<{ content: string; source: 'ai' | 'local' | 'gemini'; model?: string }> {
  const base = apiBase();
  if (base && model !== 'local') {
    try {
      const res = await fetch(`${base}/api/ai/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, history, profile, plan, model }),
      });
      if (res.ok) {
        const data = (await res.json()) as { content?: string; model?: string; source?: string };
        if (data.content) return { content: data.content, source: 'gemini', model: data.model };
      }
    } catch {
      // Fall through to the local coach when the backend is unavailable.
    }
    // Legacy backend proxy format.
    try {
      const res = await fetch(base, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, history, profile, plan }),
      });
      if (res.ok) {
        const data = (await res.json()) as { reply?: string };
        if (data.reply) return { content: data.reply, source: 'ai' };
      }
    } catch {
      // Fall through to the local coach.
    }
  }
  await new Promise((resolve) => setTimeout(resolve, 700 + Math.random() * 500));
  return { content: getMockAIResponse(message, profile, plan), source: 'local' };
}

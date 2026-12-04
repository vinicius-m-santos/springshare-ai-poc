import { useState } from 'react';
import Header from './components/Header';
import TabPatron from './components/TabPatron';
import TabInternal from './components/TabInternal';
import { Lock, ShieldCheck } from 'lucide-react';

export type AppTab = 'patron' | 'internal';

export default function App() {
  const [tab, setTab] = useState<AppTab>('patron');

  return (
    <div className="flex min-h-screen flex-col bg-canvas">
      <Header tab={tab} onTabChange={setTab} />
      <main className="mx-auto w-full max-w-[1480px] flex-1 px-4 pb-16 pt-6 sm:px-6 lg:px-8">
        {tab === 'patron' ? <TabPatron /> : <TabInternal />}
      </main>
      <footer className="border-t border-slate-200 bg-white/70">
        <div className="mx-auto flex w-full max-w-[1480px] flex-col gap-3 px-4 py-5 text-xs text-slate-500 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            <span>Deterministic retrieval, extractive answers, and guardrail-first routing.</span>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="inline-flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5" />
              Pre-LLM deterministic grounding layer
            </span>
            <span className="hidden h-1 w-1 rounded-full bg-slate-300 sm:inline-block" />
            <span>LibGuides · LibAnswers · LibCal</span>
            <span className="hidden h-1 w-1 rounded-full bg-slate-300 sm:inline-block" />
            <span>SpringAI Lab PoC v1.0</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

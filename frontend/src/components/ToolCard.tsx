import type { Recommendation } from '../types';

interface ToolCardProps {
  tool: Recommendation;
}

export function ToolCard({ tool }: ToolCardProps) {
  return (
    <article className="group relative overflow-hidden rounded-[1.75rem] border border-white/10 bg-slate-900/75 p-5 shadow-glow backdrop-blur transition duration-300 hover:-translate-y-1 hover:border-cyan-300/30">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(34,211,238,0.14),_transparent_34%),radial-gradient(circle_at_bottom_right,_rgba(99,102,241,0.14),_transparent_30%)] opacity-0 transition duration-300 group-hover:opacity-100" />
      <div className="relative space-y-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-cyan-300/70">Рекомендуемый инструмент</p>
            <h3 className="mt-2 text-xl font-semibold text-white">{tool.name}</h3>
          </div>
          <span className="rounded-full border border-cyan-300/20 bg-cyan-400/10 px-3 py-1 text-xs font-medium uppercase tracking-[0.18em] text-cyan-200">
            {tool.category}
          </span>
        </div>

        <p className="text-sm leading-7 text-slate-300">{tool.reason}</p>
      </div>
    </article>
  );
}

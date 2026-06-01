import axios from 'axios';
import { useState } from 'react';
import { RecommendationForm } from './components/RecommendationForm';
import { SkeletonLoader } from './components/SkeletonLoader';
import { ToolCard } from './components/ToolCard';
import { isSupabaseConfigured } from './lib/supabase';
import type { Recommendation, RecommendationFormData } from './types';

function App() {
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [hasSubmitted, setHasSubmitted] = useState(false);

  const handleSubmit = async (payload: RecommendationFormData) => {
    const apiUrl = import.meta.env.VITE_API_URL?.trim();

    if (!apiUrl) {
      setHasSubmitted(true);
      setRecommendations([]);
      setError('Не задан VITE_API_URL. Укажи адрес backend перед отправкой запроса.');
      return;
    }

    setIsLoading(true);
    setError('');
    setHasSubmitted(true);

    try {
      const response = await axios.post<Recommendation[]>(
        `${apiUrl}/api/recommendations`,
        payload,
        {
          headers: {
            'Content-Type': 'application/json',
          },
        },
      );

      setRecommendations(Array.isArray(response.data) ? response.data : []);
    } catch (requestError) {
      const fallbackMessage =
        'Не удалось получить рекомендации. Проверь доступность API и попробуй ещё раз.';

      if (axios.isAxiosError(requestError)) {
        setError(requestError.response?.data?.message ?? requestError.message ?? fallbackMessage);
      } else {
        setError(fallbackMessage);
      }

      setRecommendations([]);
    } finally {
      setIsLoading(false);
    }
  };

  const showEmptyState = !isLoading && !error && recommendations.length === 0;

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="fixed inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,_rgba(34,211,238,0.16),_transparent_26%),radial-gradient(circle_at_top_right,_rgba(99,102,241,0.12),_transparent_24%),linear-gradient(180deg,_#020617_0%,_#020617_35%,_#0f172a_100%)]" />
      <div className="fixed inset-0 -z-10 bg-grid-pattern bg-[size:72px_72px] opacity-20" />

      <main className="mx-auto flex min-h-screen max-w-7xl flex-col px-5 py-10 sm:px-6 lg:px-8 lg:py-14">
        <section className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-white/5 px-6 py-8 shadow-glow backdrop-blur xl:px-10 xl:py-10">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.16),_transparent_30%),radial-gradient(circle_at_bottom_right,_rgba(168,85,247,0.12),_transparent_22%)]" />
          <div className="relative flex flex-col gap-10 xl:flex-row xl:items-end xl:justify-between">
            <div className="max-w-3xl">
              <p className="text-sm uppercase tracking-[0.34em] text-cyan-300/80">AI TOOL RADAR</p>
              <h1 className="mt-4 text-4xl font-semibold tracking-tight text-white sm:text-5xl">
                Подберите IT-инструменты под задачу, стек и формат работы
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-8 text-slate-300 sm:text-lg">
                Опиши задачу, выбери нужные направления и получи подборку инструментов с
                коротким объяснением, почему они подходят именно для твоего сценария.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-4">
                <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Вход</p>
                <p className="mt-2 text-lg font-semibold text-white">Теги + контекст</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-4">
                <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Результат</p>
                <p className="mt-2 text-lg font-semibold text-white">Точные рекомендации</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-slate-950/60 px-4 py-4">
                <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Supabase</p>
                <p className="mt-2 text-lg font-semibold text-white">
                  {isSupabaseConfigured ? 'Подключен во frontend' : 'Нужно заполнить .env'}
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-8">
          <RecommendationForm isLoading={isLoading} onSubmit={handleSubmit} />
        </section>

        <section className="mt-8 space-y-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Результаты</p>
              <h2 className="mt-2 text-2xl font-semibold text-white">Подборка инструментов</h2>
            </div>
            {hasSubmitted && !isLoading ? (
              <span className="rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs uppercase tracking-[0.22em] text-slate-400">
                {recommendations.length > 0
                  ? `${recommendations.length} рекомендаций`
                  : error
                    ? 'ошибка запроса'
                    : 'пустой ответ'}
              </span>
            ) : null}
          </div>

          {error ? (
            <div className="rounded-[1.5rem] border border-rose-400/25 bg-rose-500/10 px-5 py-4 text-sm leading-6 text-rose-100">
              {error}
            </div>
          ) : null}

          {isLoading ? <SkeletonLoader /> : null}

          {!isLoading && recommendations.length > 0 ? (
            <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
              {recommendations.map((tool, index) => (
                <ToolCard key={`${tool.name}-${index}`} tool={tool} />
              ))}
            </div>
          ) : null}

          {showEmptyState ? (
            <div className="rounded-[1.75rem] border border-dashed border-white/10 bg-white/[0.03] px-6 py-12 text-center backdrop-blur">
              <p className="text-sm uppercase tracking-[0.32em] text-slate-500">
                {hasSubmitted ? 'Совпадений пока нет' : 'Ожидается ввод'}
              </p>
              <h3 className="mt-3 text-2xl font-semibold text-white">
                {hasSubmitted
                  ? 'API вернул пустой список рекомендаций'
                  : 'Рекомендации появятся после первого запроса'}
              </h3>
              <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-slate-400">
                {hasSubmitted
                  ? 'Попробуй расширить описание задачи, добавить больше технического контекста или выбрать другие теги.'
                  : 'После отправки формы здесь появятся карточки инструментов и объяснение от AI.'}
              </p>
            </div>
          ) : null}
        </section>
      </main>
    </div>
  );
}

export default App;

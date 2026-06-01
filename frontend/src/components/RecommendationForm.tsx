import { FormEvent, useState } from 'react';
import type { RecommendationFormData, ToolCategory } from '../types';

interface RecommendationFormProps {
  isLoading: boolean;
  onSubmit: (data: RecommendationFormData) => Promise<void> | void;
}

const toolCategories: Array<{ value: ToolCategory; label: string; accent: string }> = [
  { value: 'frontend', label: 'Фронтенд', accent: 'from-cyan-400/80 to-blue-500/80' },
  { value: 'backend', label: 'Бэкенд', accent: 'from-emerald-400/80 to-teal-500/80' },
  { value: 'qa', label: 'QA', accent: 'from-amber-300/80 to-orange-500/80' },
  { value: 'ml', label: 'ML', accent: 'from-fuchsia-400/80 to-pink-500/80' },
  { value: 'devops', label: 'DevOps', accent: 'from-violet-400/80 to-indigo-500/80' },
];

export function RecommendationForm({ isLoading, onSubmit }: RecommendationFormProps) {
  const [tags, setTags] = useState<ToolCategory[]>([]);
  const [taskDescription, setTaskDescription] = useState('');
  const [email, setEmail] = useState('');
  const [formError, setFormError] = useState('');

  const toggleTag = (tag: ToolCategory) => {
    setTags((currentTags) =>
      currentTags.includes(tag)
        ? currentTags.filter((currentTag) => currentTag !== tag)
        : [...currentTags, tag],
    );
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const normalizedDescription = taskDescription.trim();
    const normalizedEmail = email.trim();

    if (tags.length === 0) {
      setFormError('Выбери хотя бы одно направление, чтобы рекомендации были точнее.');
      return;
    }

    if (!normalizedDescription) {
      setFormError('Опиши задачу: стек, ограничения, команду или желаемый результат.');
      return;
    }

    setFormError('');
    await onSubmit({
      tags,
      taskDescription: normalizedDescription,
      email: normalizedEmail || undefined,
    });
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-slate-900/70 p-6 shadow-glow backdrop-blur xl:p-8"
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(59,130,246,0.18),_transparent_30%),radial-gradient(circle_at_bottom_left,_rgba(16,185,129,0.14),_transparent_32%)]" />
      <div className="relative space-y-6">
        <div className="space-y-2">
          <p className="text-sm uppercase tracking-[0.28em] text-cyan-300/80">Входные данные</p>
          <div>
            <h2 className="text-2xl font-semibold text-white">Опиши задачу и контекст команды</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">
              Выбери важные технические направления и добавь рабочий контекст. Чем точнее
              описание, тем полезнее будет подборка инструментов.
            </p>
          </div>
        </div>

        <div className="space-y-3">
          <label className="text-sm font-medium text-slate-200">Технологические теги</label>
          <div className="flex flex-wrap gap-3">
            {toolCategories.map((category) => {
              const isActive = tags.includes(category.value);

              return (
                <button
                  key={category.value}
                  type="button"
                  onClick={() => toggleTag(category.value)}
                  className={`group relative overflow-hidden rounded-full border px-4 py-2.5 text-sm font-medium transition duration-200 ${
                    isActive
                      ? 'border-transparent bg-slate-100 text-slate-950 shadow-lg shadow-cyan-500/10'
                      : 'border-white/10 bg-white/5 text-slate-200 hover:border-cyan-300/50 hover:bg-white/10'
                  }`}
                >
                  <span
                    className={`absolute inset-0 bg-gradient-to-r ${category.accent} transition-opacity duration-200 ${
                      isActive ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'
                    }`}
                  />
                  <span className={`relative ${isActive ? 'text-slate-950' : 'text-inherit'}`}>
                    {category.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-3">
          <label htmlFor="email" className="text-sm font-medium text-slate-200">
            Email для сохранения истории
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="Например: you@example.com"
            className="w-full rounded-[1.25rem] border border-white/10 bg-slate-950/80 px-4 py-3 text-sm leading-6 text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-cyan-300/60 focus:ring-2 focus:ring-cyan-400/20"
            disabled={isLoading}
          />
          <p className="text-xs leading-5 text-slate-400">
            Поле необязательное. Если указать email, запрос и рекомендации будут сохранены в базе.
          </p>
        </div>

        <div className="space-y-3">
          <label htmlFor="taskDescription" className="text-sm font-medium text-slate-200">
            Описание задачи
          </label>
          <textarea
            id="taskDescription"
            value={taskDescription}
            onChange={(event) => setTaskDescription(event.target.value)}
            placeholder="Например: Подбираю стек для команды из 5 человек. Нужны CI/CD, e2e-тесты и удобная совместная работа между фронтендом и бэкендом..."
            className="min-h-40 w-full rounded-[1.5rem] border border-white/10 bg-slate-950/80 px-4 py-4 text-sm leading-6 text-slate-100 outline-none transition placeholder:text-slate-500 focus:border-cyan-300/60 focus:ring-2 focus:ring-cyan-400/20"
            disabled={isLoading}
          />
        </div>

        {formError ? (
          <div className="rounded-2xl border border-rose-400/25 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
            {formError}
          </div>
        ) : null}

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs uppercase tracking-[0.24em] text-slate-500">
            {tags.length > 0 ? `Выбрано тегов: ${tags.length}` : 'Выбери хотя бы один тег'}
          </p>
          <button
            type="submit"
            disabled={isLoading}
            className="inline-flex items-center justify-center rounded-full bg-gradient-to-r from-cyan-400 via-blue-500 to-indigo-500 px-6 py-3 text-sm font-semibold text-slate-950 transition hover:scale-[1.01] hover:shadow-lg hover:shadow-cyan-500/30 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:scale-100"
          >
            {isLoading ? 'Анализируем запрос...' : 'Получить рекомендации'}
          </button>
        </div>
      </div>
    </form>
  );
}

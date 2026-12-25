
const cardStyles = {
  blue: {
    icon: '📄',
    background: 'bg-blue-50',
    iconBackground: 'bg-blue-100',
    text: 'text-blue-600',
    border: 'border-blue-100',
  },
  yellow: {
    icon: '🎯',
    background: 'bg-amber-50',
    iconBackground: 'bg-amber-100',
    text: 'text-amber-600',
    border: 'border-amber-100',
  },
  green: {
    icon: '🏆',
    background: 'bg-emerald-50',
    iconBackground: 'bg-emerald-100',
    text: 'text-emerald-600',
    border: 'border-emerald-100',
  },
  red: {
    icon: '📉',
    background: 'bg-red-50',
    iconBackground: 'bg-red-100',
    text: 'text-red-600',
    border: 'border-red-100',
  },
  gray: {
    icon: '📊',
    background: 'bg-indigo-50',
    iconBackground: 'bg-indigo-100',
    text: 'text-indigo-600',
    border: 'border-indigo-100',
  },
};

export default function StatsCard({ label, value, color = 'gray' }) {
  const style = cardStyles[color] || cardStyles.gray;

  return (
    <div
      className={`rounded-2xl border ${style.border} bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md`}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-medium text-gray-500">
          {label}
        </p>

        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${style.iconBackground}`}
        >
          <span className="text-lg" role="img" aria-hidden="true">
            {style.icon}
          </span>
        </div>
      </div>

      <div className="mt-4">
        <p className="text-3xl font-bold tracking-tight text-gray-900">
          {value ?? 0}
        </p>

        <p className={`mt-1 text-xs font-semibold ${style.text}`}>
          {label === 'Total Applications'
            ? 'All tracked applications'
            : `${label} applications`}
        </p>
      </div>
    </div>
  );
}

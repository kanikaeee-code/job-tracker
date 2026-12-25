
const statusStyles = {
  Applied: 'bg-blue-50 text-blue-700 ring-1 ring-inset ring-blue-200',
  Interview: 'bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-200',
  Offer: 'bg-emerald-50 text-emerald-700 ring-1 ring-inset ring-emerald-200',
  Rejected: 'bg-red-50 text-red-700 ring-1 ring-inset ring-red-200',
};

export default function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full px-3 py-1 text-xs font-semibold ${
        statusStyles[status] ||
        'bg-gray-100 text-gray-600 ring-1 ring-inset ring-gray-200'
      }`}
    >
      <span className="mr-1.5 h-1.5 w-1.5 rounded-full bg-current" />
      {status || 'Unknown'}
    </span>
  );
}

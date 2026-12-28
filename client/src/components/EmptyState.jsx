/** Says what is missing and what to do next. `action` is usually a Button. */
export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-gray-300 bg-white px-4 py-10 text-center">
      {Icon && <Icon className="size-8 text-gray-500" aria-hidden="true" />}
      <div className="max-w-sm">
        <p className="text-lg font-semibold">{title}</p>
        {description && <p className="mt-1 text-gray-600">{description}</p>}
      </div>
      {action}
    </div>
  );
}

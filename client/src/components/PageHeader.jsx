/** The one h1 on a page. Also sets the browser tab's title. */
export function PageHeader({ title, description, action }) {
  return (
    <header className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
      <title>{`${title} | PascoBooks`}</title>
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
        {description && <p className="mt-1 max-w-prose text-gray-600">{description}</p>}
      </div>
      {action}
    </header>
  );
}

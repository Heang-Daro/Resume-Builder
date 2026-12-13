const templateModules = import.meta.glob('./*/index.{js,jsx,ts,tsx}', { eager: true });

const templates = Object.entries(templateModules)
  .map(([path, module]) => {
    const entry = module.default || module;
    if (!entry) return null;

    const match = path.match(/\.\/([^/]+)\/index\./);
    const folderName = match?.[1] || entry.id || 'template';

    return {
      ...entry,
      id: entry.id || folderName,
      folder: folderName,
    };
  })
  .filter(Boolean)
  .sort((a, b) => a.name.localeCompare(b.name));

export const RESUME_TEMPLATES = templates;

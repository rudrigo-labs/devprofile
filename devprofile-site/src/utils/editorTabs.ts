export type EditorTab = {
  name: string;
  path: string;
};

export const fixedTabs: EditorTab[] = [
  { name: 'inicio', path: '/' },
  { name: 'projetos', path: '/projetos' },
  { name: 'competencias', path: '/competencias' },
  { name: 'documentos', path: '/documentos' },
  { name: 'contato', path: '/contato' },
];

export const resolveTabFromPath = (path: string): EditorTab | null => {
  const fixedTab = fixedTabs.find((tab) => tab.path === path);
  if (fixedTab) {
    return fixedTab;
  }

  if (path.startsWith('/documentos/')) {
    const slug = path.split('/')[2];
    if (slug) {
      return { name: slug, path };
    }

    return { name: 'documento', path };
  }

  if (path.startsWith('/projetos/')) {
    const slug = path.split('/')[2];
    if (slug) {
      return { name: slug, path };
    }

    return { name: 'projeto', path };
  }

  return null;
};
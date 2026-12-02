(() => {
  const format = 'la-foire-du-tool-backup';
  const exportButton = document.getElementById('dataExport');
  const importButton = document.getElementById('dataImport');
  const fileInput = document.getElementById('dataImportFile');
  const status = document.getElementById('dataBackupStatus');
  if (!exportButton?.addEventListener || !importButton?.addEventListener || !fileInput?.addEventListener || !status) return;

  const showStatus = (message, isError = false) => {
    status.textContent = message;
    status.dataset.error = isError ? 'true' : 'false';
  };

  const readStorage = () => {
    const data = Object.create(null);
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key !== null) data[key] = localStorage.getItem(key);
    }
    return data;
  };

  exportButton.addEventListener('click', () => {
    try {
      const backup = {
        format,
        version: 1,
        exportedAt: new Date().toISOString(),
        data: readStorage()
      };
      const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `la-foire-du-tool-${backup.exportedAt.slice(0, 10)}.json`;
      link.hidden = true;
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      showStatus('Fichier de sauvegarde téléchargé.');
    } catch {
      showStatus('Impossible de créer le fichier de sauvegarde.', true);
    }
  });

  importButton.addEventListener('click', () => fileInput.click());

  fileInput.addEventListener('change', async () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    try {
      const backup = JSON.parse(await file.text());
      if (!backup || backup.format !== format || backup.version !== 1 || !backup.data || typeof backup.data !== 'object' || Array.isArray(backup.data)) {
        throw new Error('Ce fichier ne correspond pas à une sauvegarde de La Foire du Tool.');
      }
      const entries = Object.entries(backup.data);
      if (entries.some(([key, value]) => typeof key !== 'string' || typeof value !== 'string')) {
        throw new Error('Le contenu de la sauvegarde est invalide.');
      }
      if (!window.confirm(`Importer cette sauvegarde (${entries.length} éléments) ? Les données actuellement enregistrées pour ce site seront remplacées.`)) {
        showStatus('Import annulé.');
        return;
      }

      const previous = readStorage();
      try {
        localStorage.clear();
        for (const [key, value] of entries) localStorage.setItem(key, value);
      } catch (error) {
        try {
          localStorage.clear();
          for (const [key, value] of Object.entries(previous)) localStorage.setItem(key, value);
        } catch {}
        throw error;
      }
      showStatus('Données importées. Rechargement…');
      window.setTimeout(() => window.location.reload(), 500);
    } catch (error) {
      showStatus(error instanceof SyntaxError ? 'Le fichier JSON est illisible.' : error.message || 'Impossible d’importer cette sauvegarde.', true);
    } finally {
      fileInput.value = '';
    }
  });
})();

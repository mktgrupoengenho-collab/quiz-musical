const storageKey = 'confraColleagueSheet';

export function parseSheetLink(value) {
  const url = new URL(value);
  const sheet = url.pathname.match(/^\/spreadsheets\/d\/([A-Za-z0-9_-]+)(?:\/|$)/);
  if (url.origin !== 'https://docs.google.com' || !sheet) {
    throw Error('Informe o link de uma planilha do Google.');
  }
  const gid = url.searchParams.get('gid') ?? new URLSearchParams(url.hash.slice(1)).get('gid');
  return {id: sheet[1], gid: /^\d+$/.test(gid ?? '') ? gid : ''};
}

export function saveSheetSource(source) {
  try {
    localStorage.setItem(storageKey, source);
  } catch {
    // The current tab can still read its source from the link.
  }
}

export function getSheetSource() {
  const parameters = new URLSearchParams(location.hash.slice(1));
  const id = parameters.get('planilha');
  const gid = parameters.get('aba');
  if (id && /^[A-Za-z0-9_-]{12,}$/.test(id)) {
    const source = new URL('https://docs.google.com/spreadsheets/d/' + id + '/edit');
    if (gid && /^\d+$/.test(gid)) source.searchParams.set('gid', gid);
    saveSheetSource(source.href);
    return source.href;
  }

  try {
    const source = localStorage.getItem(storageKey);
    if (source) {
      parseSheetLink(source);
      return source;
    }
  } catch {
    // Ignore a stored value that no longer identifies a Google Sheet.
  }
  return '';
}

function presentationLink(target, source) {
  const url = new URL(target, location.href);
  if (source) {
    const {id, gid} = parseSheetLink(source);
    const parameters = new URLSearchParams({planilha: id});
    if (gid) parameters.set('aba', gid);
    url.hash = parameters.toString();
  }
  return url.href;
}

const share = document.getElementById('share-presentation');
if (share) {
  const colleague = document.getElementById('colleague-game');
  const refreshColleagueLink = () => {
    colleague.href = presentationLink('./colega.html', getSheetSource());
  };
  refreshColleagueLink();
  window.addEventListener('pageshow', refreshColleagueLink);

  share.onclick = async () => {
    const source = getSheetSource();
    const shareURL = presentationLink('./', source);
    const feedback = document.getElementById('share-feedback');
    const field = document.getElementById('share-link');
    feedback.hidden = false;
    try {
      await navigator.clipboard.writeText(shareURL);
      field.hidden = true;
      feedback.textContent = source
        ? 'Link da apresentação copiado.'
        : 'Link do hub copiado. Configure a planilha no quiz dos colegas para incluí-la no link.';
    } catch {
      field.value = shareURL;
      field.hidden = false;
      field.select();
      feedback.textContent = 'Copie o link selecionado.';
    }
  };
}

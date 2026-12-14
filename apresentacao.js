const share = document.getElementById('share-presentation');
const feedback = document.getElementById('share-feedback');
const field = document.getElementById('share-link');

share.onclick = async () => {
  const shareURL = new URL('./', location.href).href;
  feedback.hidden = false;

  try {
    await navigator.clipboard.writeText(shareURL);
    field.hidden = true;
    feedback.textContent = 'Link da apresentação copiado.';
  } catch {
    field.value = shareURL;
    field.hidden = false;
    field.select();
    feedback.textContent = 'Copie o link selecionado.';
  }
};

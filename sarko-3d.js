const copyButton = document.getElementById('copy-feed');
const feedLink = document.getElementById('feed-link');
const copyStatus = document.getElementById('copy-status');
copyButton.hidden = false;

copyButton.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(feedLink.href);
    copyStatus.textContent = 'Feed link copied.';
  } catch {
    feedLink.focus();
    copyStatus.textContent = 'Press and hold or right-click “Open updates feed,” then choose the option to copy the link.';
  }
});

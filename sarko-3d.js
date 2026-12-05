const copyButton = document.getElementById('copy-feed');
const feedAddress = document.getElementById('feed-address');
const copyStatus = document.getElementById('copy-status');
copyButton.hidden = false;

copyButton.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(feedAddress.value);
    copyStatus.textContent = 'Feed link copied.';
  } catch {
    document.getElementById('manual-copy').hidden = false;
    feedAddress.focus();
    feedAddress.select();
    copyStatus.textContent = 'Copy the selected feed address, then paste it into your feed reader.';
  }
});


// Update Battery Color

function updateBatteryColor() {
  document.querySelectorAll('.service-block').forEach((block) => {
    const text = block.textContent.toUpperCase();
    if (!text.includes('BATTERY')) return;

    const match = text.match(/(\d+)/);
    if (!match) return;

    const percent = parseInt(match[1], 10);

    block.classList.remove('battery-high', 'battery-mid', 'battery-low');

    if (percent > 60) {
      block.classList.add('battery-high');
    } else if (percent >= 20) {
      block.classList.add('battery-mid');
    } else {
      block.classList.add('battery-low');
    }
  });
}

updateBatteryColor();
const observer = new MutationObserver(updateBatteryColor);
observer.observe(document.body, { childList: true, subtree: true, characterData: true });


/*                           */


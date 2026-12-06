// Keyboard and mouse. Clicks are reported in logical 1280x800 space;
// keys are reported as actions the world understands.
export const ACTION_CONFIRM = 'confirm';
export const ACTION_PAUSE = 'pause';
export const ACTION_MUTE = 'mute';
export const ACTION_RESTART = 'restart';

export function createInput(canvas, hooks) {
  let mouse = { x: -1, y: -1 };
  const queue = [];

  function toLogical(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * 1280,
      y: ((event.clientY - rect.top) / rect.height) * 800,
    };
  }

  canvas.addEventListener('mousemove', (event) => {
    mouse = toLogical(event);
  });
  canvas.addEventListener('click', (event) => {
    const p = toLogical(event);
    mouse = p;
    queue.push({ type: 'click', x: p.x, y: p.y });
  });
  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    if (event.code === 'Enter' || event.code === 'Space') queue.push({ type: 'key', action: ACTION_CONFIRM });
    else if (event.code === 'KeyP' || event.code === 'Escape') queue.push({ type: 'key', action: ACTION_PAUSE });
    else if (event.code === 'KeyM') queue.push({ type: 'key', action: ACTION_MUTE });
    else if (event.code === 'KeyR') queue.push({ type: 'key', action: ACTION_RESTART });
    else if (event.code === 'Digit1') queue.push({ type: 'key', action: 'tin0' });
    else if (event.code === 'Digit2') queue.push({ type: 'key', action: 'tin1' });
    else if (event.code === 'Digit3') queue.push({ type: 'key', action: 'tin2' });
  });

  return {
    mouse() {
      return mouse;
    },
    drain() {
      return queue.splice(0, queue.length);
    },
  };
}

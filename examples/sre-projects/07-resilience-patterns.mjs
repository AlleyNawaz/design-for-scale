export function nextBreaker(state, fails, ev, threshold = 3) {
  if (ev === 'cooldown' && state === 'OPEN') return { state: 'HALF_OPEN', fails };
  if (ev === 'ok') return { state: 'CLOSED', fails: 0 };
  const nf = fails + 1;
  return { state: state === 'HALF_OPEN' || nf >= threshold ? 'OPEN' : 'CLOSED', fails: nf };
}

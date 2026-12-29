import { useCallback, useEffect, useState } from 'react';
import { get } from '../services/api';
import type { History, Range } from './model';
import { sampleHistory } from './sample';

export type Source = 'live' | 'sample' | 'lost';

export function useHistory(range: Range) {
  const [state, setState] = useState<{ history: History; source: Source } | null>(null);
  const [wantsSample, setWantsSample] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      if (wantsSample) return setState({ history: sampleHistory(range), source: 'sample' });
      try {
        const history = await get<History>(`/analytics?range=${range}`);
        if (!Array.isArray(history.units)) throw new Error('Unexpected response');
        if (!cancelled) setState({ history, source: 'live' });
      } catch {
        if (cancelled) return;
        // Never swap real readings for sample ones: keep the last real set and say the link is down.
        setState(prev =>
          prev && prev.source !== 'sample' && prev.history.range === range
            ? { ...prev, source: 'lost' }
            : { history: sampleHistory(range), source: 'sample' });
      }
    };
    void load();
    const id = window.setInterval(load, 60_000);
    return () => { cancelled = true; clearInterval(id); };
  }, [range, wantsSample]);

  const showSample = useCallback(() => setWantsSample(true), []);
  return { ...state, showSample };
}

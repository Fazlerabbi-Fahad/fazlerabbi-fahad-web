import { useEffect, useState } from 'react';
import { person } from '../content';

const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: person.timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });

/** Live local time in Dhaka (Asia/Dhaka), updated every 15 seconds. */
export function DhakaTime() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 15_000);
    return () => window.clearInterval(id);
  }, []);
  return (
    <span>
      {person.city}, <time dateTime={now.toISOString()}>{fmt.format(now)}</time>
    </span>
  );
}

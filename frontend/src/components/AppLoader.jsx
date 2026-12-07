import { useEffect, useState } from 'react';
import spribeDots from '../images/spribe_dots_logo.png';
import spribeWordmark from '../images/spribe_wordmark.png';
import '../styles/appLoader.css';

const MIN_SHOW_MS = 2200;
const FADE_MS = 400;

/** Full-app web loader: Spribe logo, "Powered by Spribe", three red dots. */
export function AppLoader({ children }) {
  const [phase, setPhase] = useState('show'); // show | fade | done

  useEffect(() => {
    const t1 = setTimeout(() => setPhase('fade'), MIN_SHOW_MS);
    const t2 = setTimeout(() => setPhase('done'), MIN_SHOW_MS + FADE_MS);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  return (
    <>
      {children}
      {phase !== 'done' && (
        <div className={`app-loader${phase === 'fade' ? ' fade-out' : ''}`}>
          <div className="app-loader-powered">Powered by</div>
          <div className="app-loader-row">
            <img src={spribeDots} alt="" className="app-loader-icon" />
            <img src={spribeWordmark} alt="Spribe" className="app-loader-wordmark" />
          </div>
          <div className="app-loader-dots" aria-label="Loading">
            <span />
            <span />
            <span />
          </div>
        </div>
      )}
    </>
  );
}

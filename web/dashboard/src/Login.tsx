// Copyright 2026 Zyvor AI Labs · https://zyvor.dev
// SPDX-License-Identifier: LicenseRef-Zyvor-Production-2.0

import React from 'react';
import { ArrowRight, Eye, EyeOff, KeyRound, Moon, ShieldCheck, Sun, Terminal } from 'lucide-react';
import { BoardArt, Mark } from './art';
import type { Theme } from './theme';

type Props = {
  initialToken: string;
  /** Resolves true when the agent accepted the token. */
  onSubmit: (token: string) => Promise<boolean>;
  onDemo: () => void;
  theme: Theme;
  onToggleTheme: () => void;
};

/** Full-page sign-in for an agent that requires a bearer token. */
export default function Login({ initialToken, onSubmit, onDemo, theme, onToggleTheme }: Props) {
  const [token, setToken] = React.useState(initialToken);
  const [show, setShow] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState(initialToken ? 'That token was not accepted. Check it and try again.' : '');
  const input = React.useRef<HTMLInputElement>(null);

  React.useEffect(() => { input.current?.focus(); }, []);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    const value = token.trim();
    if (!value) { setError('Paste the bearer token issued when this agent was deployed.'); input.current?.focus(); return; }
    setBusy(true); setError('');
    const ok = await onSubmit(value);
    setBusy(false);
    if (!ok) { setError('That token was not accepted. Check it and try again.'); input.current?.select(); }
  }

  return (
    <div className="login">
      <section className="login-art" aria-hidden="true">
        <div className="login-brand"><Mark size={34} /><b>Device Agent</b></div>
        <div className="login-copy">
          <h1>Discover the box.<br /><em>Report what is real.</em></h1>
          <p>A small, read-only agent for the hardware at the edge. Identity, interfaces, sensors and health, signed and ready for Fleet and Nodra.</p>
        </div>
        <div className="login-board"><BoardArt ports={{ eth: true, can: true, usb: true, uart: true, wifi: false }} /></div>
        <ul className="login-chips"><li><i className="d on" />Read-only by design</li><li><i className="d" />Bearer, mTLS or Unix socket</li><li><i className="d" />arm64 first-class</li></ul>
      </section>

      <section className="login-panel">
        <button className="icon-btn login-theme" type="button" onClick={onToggleTheme} aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}>
          {theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}
        </button>
        <form className="login-card" onSubmit={submit} noValidate>
          <Mark size={52} />
          <h2>Connect to this device</h2>
          <p className="login-lede">This agent is protected with a bearer token. Enter it to open the dashboard.</p>
          <div className="login-host"><ShieldCheck size={15} /><span>{window.location.host || 'this device'}</span><b>auth required</b></div>

          <label htmlFor="agent-token">Bearer token</label>
          <div className={`field${error ? ' field-bad' : ''}`}>
            <KeyRound size={17} className="field-icon" />
            <input
              id="agent-token" ref={input} type={show ? 'text' : 'password'} value={token} autoComplete="off" spellCheck={false}
              placeholder="Paste your token" onChange={(e) => { setToken(e.target.value); if (error) setError(''); }}
              aria-invalid={Boolean(error)} aria-describedby={error ? 'agent-token-err' : undefined}
            />
            <button type="button" className="field-eye" onClick={() => setShow((v) => !v)} aria-label={show ? 'Hide token' : 'Show token'}>{show ? <EyeOff size={17} /> : <Eye size={17} />}</button>
          </div>
          {error && <p id="agent-token-err" className="login-error" role="alert">{error}</p>}

          <button className="btn-primary" type="submit" disabled={busy}>{busy ? 'Checking…' : <>Connect <ArrowRight size={17} /></>}</button>

          <details className="login-help">
            <summary><Terminal size={15} />Where do I find the token?</summary>
            <p><code>deploy-remote.sh</code> prints it once, when it generates the token. The device keeps only a hash of it (<code>/etc/zyvor/device-agent/auth/bearer.sha256</code>), so a lost token cannot be read back.</p>
            <p>To issue a new one, redeploy with:</p>
            <pre>FORCE_BEARER_TOKEN_RESET=1 ./scripts/deploy-remote.sh user@host --auth-mode bearer</pre>
          </details>

          <button type="button" className="link-button login-demo" onClick={onDemo}>Explore with demo data</button>
        </form>
        <p className="login-foot">Zyvor Device Agent · Zyvor Production Licence v2.0</p>
      </section>
    </div>
  );
}

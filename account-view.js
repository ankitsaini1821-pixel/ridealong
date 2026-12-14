export function signInView({loading, message, icon, esc}) {
  if (loading) {
    return '<div class="auth-loading" role="status"><span class="brand-mark" aria-hidden="true">R<span>·</span></span><p>Opening RideAlong…</p></div>';
  }

  return `<div class="signin-layout">
    <section class="signin-intro">
      <div class="signin-brand"><span class="brand-mark" aria-hidden="true">R<span>·</span></span> RideAlong</div>
      <h1>Going the<br>same way?</h1>
      <p>Share the ride and split the travel cost.</p>
      <div class="signin-route" aria-hidden="true">
        <div class="signin-route-icon">${icon('pin')}</div><div class="signin-route-line"></div>
        <div class="signin-route-icon">${icon('car')}</div><div class="signin-route-line"></div>
        <div class="signin-route-icon">${icon('pin')}</div>
      </div>
    </section>
    <section class="signin-card" aria-labelledby="signin-title">
      <button type="button" class="button light small signin-language" data-action="lang-toggle" data-no-tr aria-label="Switch language">EN / हिं</button>
      <h2 id="signin-title">Sign in to RideAlong</h2>
      <p>Choose how you want to sign in.</p>
      <div class="auth-options">
        <button class="auth-button signin-google" data-action="auth-google"><span class="provider google" aria-hidden="true">G</span> <span>Continue with Google</span></button>
        <button class="auth-button" data-action="auth-email"><span class="provider" aria-hidden="true">✉</span> <span>Continue with email</span></button>
      </div>
      <p id="signin-error" class="form-error" role="alert">${esc(message)}</p>
      <p class="signin-legal">By continuing you agree to our <a href="terms.html" target="_blank">Terms</a> and <a href="privacy.html" target="_blank">Privacy Policy</a>.</p>
    </section>
  </div>`;
}

export function accountView({user, profile, remote, icon, esc}) {
  const name = user?.name || profile.name;
  const initials = name.trim().split(/\s+/).slice(0, 2)
    .map(part => Array.from(part)[0]).join('').toLocaleUpperCase() || 'R';
  const email = user?.email;
  const gender = {female:'Woman',male:'Man',other:'Other'}[profile.gender];
  const signedIn = user?.provider === 'google' ? 'Signed in with Google' : 'Signed in';
  const quality = (key, label, action) => `<button class="account-shortcut" ${action}>
    <span class="account-tile-icon">${icon(key)}</span><strong>${label}</strong>
  </button>`;
  const row = (label, detail, action, key) => `<button class="account-row" ${action}>
    <span class="account-row-icon">${icon(key)}</span>
    <span><strong>${label}</strong><small>${detail}</small></span>
    <span class="account-chevron" aria-hidden="true">›</span>
  </button>`;
  return `<div class="shell account-shell">
    <h1>Account</h1>
    <section class="account-identity" aria-label="Your profile">
      <div class="account-avatar" aria-hidden="true" data-no-tr>${esc(initials)}</div>
      <div class="account-who">
        <h2 data-no-tr>${esc(name)}</h2>
        ${email ? `<p data-no-tr>${esc(email)}</p>` : ''}
        <span class="account-status">${remote ? signedIn : 'Local profile'}</span>
      </div>
    </section>
    <div class="account-shortcuts" aria-label="Quick actions">
      ${quality('car','My trips','data-view="trips"')}
      ${quality('bell','Ride alerts','data-action="manage-alerts"')}
      ${quality('shield','Safety','data-action="safety"')}
    </div>
    <section class="account-settings" aria-labelledby="account-settings-title">
      <h2 id="account-settings-title">Settings</h2>
      ${row('Personal details', gender ? 'Name and seating preference' : 'Name and contact information', 'data-action="edit-profile"', 'people')}
      ${remote ? row('Emergency contacts', 'Who gets your SOS and live location', 'data-action="emergency-contacts"', 'shield') : ''}
      ${remote ? row('Help & Support', 'Raise a concern, attach evidence, chat with support', 'data-action="help-support"', 'bell') : ''}
      ${row('Language', 'English or Hindi', 'data-action="account-language"', 'speaker')}
      ${row('Invite friends', 'Share RideAlong on WhatsApp', 'data-action="invite-options"', 'share')}
      ${remote ? row('Driver verification', 'View your verification status', 'data-action="verification"', 'shield') : row('Rewards wallet', 'View your ride credits', 'data-view="wallet"', 'check')}
    </section>
    ${user && remote ? '<button class="subtle-link delete-account-link" data-action="delete-account">Delete my account</button>' : ''}
    ${user ? '<button class="button light account-signout" data-action="signout">Sign out</button>' : '<button class="subtle-link" data-action="reset-confirm">Reset local preview data</button>'}
  </div>`;
}

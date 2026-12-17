import { passwordRules } from '../lib/password'

export default function PasswordStrength({ password }) {
  const passed = passwordRules.filter((r) => r.test(password)).length
  return (
    <div className="strength">
      <div className="meter"><div style={{ width: `${(passed / passwordRules.length) * 100}%` }} data-level={passed} /></div>
      <ul>
        {passwordRules.map((r) => (
          <li key={r.label} className={r.test(password) ? 'ok' : ''}>{r.label}</li>
        ))}
      </ul>
    </div>
  )
}

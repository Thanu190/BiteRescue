import { Link } from 'react-router-dom';
import { Button } from '../../components/common/Button';

export function NotFoundPage() {
  return (
    <div
      style={{
        minHeight: '60vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: '48px 24px',
      }}
    >
      <span
        style={{
          fontSize: 'var(--text-xs)',
          color: 'var(--color-warm-gray)',
          textTransform: 'uppercase',
          letterSpacing: '0.08em',
        }}
      >
        404
      </span>
      <h1 style={{ fontSize: 'var(--text-2xl)', marginTop: 8 }}>Page not found</h1>
      <p
        style={{
          fontSize: 'var(--text-sm)',
          color: 'var(--color-charcoal-muted)',
          marginTop: 8,
          maxWidth: 380,
        }}
      >
        The page you requested could not be found or you may not have access to this workspace.
      </p>
      <div style={{ marginTop: 24 }}>
        <Link to="/">
          <Button variant="primary">Return home</Button>
        </Link>
      </div>
    </div>
  );
}

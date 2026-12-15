import { render } from '@testing-library/react';
import { TrustedHtml } from './TrustedHtml';

describe('TrustedHtml', () => {
  it('shows the markup the server rendered, in a div by default', () => {
    const { container } = render(<TrustedHtml html="<p>Une règle.</p>" className="regles" />);
    const host: Element | null = container.querySelector('div.regles');
    expect(host?.querySelector('p')?.textContent).toBe('Une règle.');
  });

  it('can host an inline icon in a span', () => {
    const { container } = render(<TrustedHtml as="span" html="<svg viewBox='0 0 24 24'></svg>" className="icone" />);
    expect(container.querySelector('span.icone > svg')).not.toBeNull();
  });

  it('is hidden from assistive technology when it is only decoration', () => {
    const { container } = render(<TrustedHtml as="span" html="<svg></svg>" decorative />);
    expect(container.querySelector('span')?.getAttribute('aria-hidden')).toBe('true');
  });

  it('does not hide readable content', () => {
    const { container } = render(<TrustedHtml html="<p>Lisible</p>" />);
    expect(container.querySelector('div')?.getAttribute('aria-hidden')).toBeNull();
  });
});

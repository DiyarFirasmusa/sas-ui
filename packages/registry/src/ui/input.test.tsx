import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Input, controlClasses, controlSizeClasses } from '@/components/ui/input';
import { expectNoA11yViolations } from '@/test/a11y';
import { renderWithLocale } from '@/test/render';

describe('Input', () => {
  it('reports typing', async () => {
    const onChange = vi.fn();
    render(<Input aria-label="Name" onChange={onChange} />);
    await userEvent.type(screen.getByLabelText('Name'), 'ab');
    expect(onChange).toHaveBeenCalledTimes(2);
  });

  it('keeps direction on the UI default for an empty controlled field', () => {
    render(<Input aria-label="Name" value="" onChange={() => {}} />);
    expect(screen.getByLabelText('Name')).not.toHaveAttribute('dir');
  });

  it('switches to auto when a controlled value is present', () => {
    render(<Input aria-label="Name" value="سلام" onChange={() => {}} />);
    expect(screen.getByLabelText('Name')).toHaveAttribute('dir', 'auto');
  });

  it('treats email, url and tel as latin content', () => {
    render(
      <>
        <Input aria-label="Mail" type="email" />
        <Input aria-label="Phone" type="tel" />
      </>,
    );
    expect(screen.getByLabelText('Mail')).toHaveAttribute('dir', 'ltr');
    expect(screen.getByLabelText('Phone')).toHaveAttribute('dir', 'ltr');
  });

  it('can be disabled', () => {
    render(<Input aria-label="Name" disabled />);
    expect(screen.getByLabelText('Name')).toBeDisabled();
  });

  it('takes the preset input height, with opt-in sm and lg sizes', () => {
    render(
      <>
        <Input aria-label="Plain" />
        <Input aria-label="Small" size="sm" />
        <Input aria-label="Large" size="lg" />
      </>,
    );
    expect(screen.getByLabelText('Plain')).toHaveClass('h-control-input');
    expect(screen.getByLabelText('Plain')).toHaveAttribute('data-size', 'default');
    expect(screen.getByLabelText('Small')).toHaveClass('h-[38px]');
    const large = screen.getByLabelText('Large');
    expect(large).toHaveClass('h-control-lg');
    expect(large).not.toHaveClass('h-control-input');
    expect(controlClasses).toContain('h-control-input');
    expect(controlSizeClasses.lg).toBe('h-control-lg');
  });

  it('draws the dashboards field: geometry tokens, 1px stroke, 3px glow, danger and disabled states', () => {
    render(<Input aria-label="Name" />);
    const input = screen.getByLabelText('Name');
    expect(input).toHaveClass(
      'rounded-md',
      'border',
      'border-(color:--field-border)',
      'hover:[--field-border:var(--field-hover-border,var(--stroke-strong))]',
      'px-inline',
      'bg-surface',
      'text-body',
      'placeholder:text-text-placeholder',
      'focus-within:border-primary-highlight',
      'focus-within:shadow-[var(--surface)_0_0_0_var(--field-focus-gap,2px),var(--primary-highlight)_0_0_0_calc(var(--field-focus-gap,2px)+2px)]',
      'aria-invalid:border-danger',
      'disabled:bg-disabled-container',
      'disabled:text-text-inactive',
    );
    // Colours and sizes come from tokens, never from hardcoded pixels.
    expect(controlClasses).not.toMatch(/\brounded-(?:\[|lg)|\btext-b\d/);
  });

  it('lets a caller replace the border', () => {
    render(<Input aria-label="Cell" className="border-transparent" />);
    const input = screen.getByLabelText('Cell');
    expect(input).toHaveClass('border-transparent');
    expect(input).not.toHaveClass('border-(color:--field-border)');
  });

  it('autoDirection={false} keeps the UI direction for typed and controlled text', async () => {
    render(
      <>
        <Input aria-label="Typed" autoDirection={false} />
        <Input aria-label="Controlled" autoDirection={false} value="سلام" onChange={() => {}} />
      </>,
    );
    await userEvent.type(screen.getByLabelText('Typed'), 'مرحبا');
    expect(screen.getByLabelText('Typed')).not.toHaveAttribute('dir');
    expect(screen.getByLabelText('Controlled')).not.toHaveAttribute('dir');
  });

  it('autoDirection={false} still forces latin content left-to-right', () => {
    render(<Input aria-label="Mail" type="email" autoDirection={false} />);
    expect(screen.getByLabelText('Mail')).toHaveAttribute('dir', 'ltr');
  });

  it('follows the typed Arabic under an RTL locale by default', async () => {
    renderWithLocale(<Input aria-label="الاسم" />, { locale: 'ar' });
    const input = screen.getByLabelText('الاسم');
    expect(input).not.toHaveAttribute('dir');
    await userEvent.type(input, 'سلام');
    expect(input).toHaveAttribute('dir', 'auto');
  });

  it('has no axe violations', async () => {
    const { container } = render(<Input aria-label="Name" />);
    await expectNoA11yViolations(container);
  });
});

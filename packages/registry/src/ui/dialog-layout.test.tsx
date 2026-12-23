import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { DialogLayout } from '@/components/ui/dialog-layout';
import { expectNoA11yViolations } from '@/test/a11y';
import { renderWithLocale } from '@/test/render';

describe('DialogLayout', () => {
  it('names and describes the dialog, also with block content in the description', async () => {
    render(
      <DialogLayout open title="Trip 42" description={<p>Baghdad to Basra</p>}>
        Stops
      </DialogLayout>,
    );
    const dialog = await screen.findByRole('dialog', { name: 'Trip 42' });
    expect(dialog).toHaveAccessibleDescription('Baghdad to Basra');
    expect(dialog).toHaveTextContent('Stops');
    expect(document.querySelector('p p')).not.toBeInTheDocument();
  });

  it('keeps the footer outside the scrolling body, and draws none without content', async () => {
    const { rerender } = render(
      <DialogLayout open title="Trip 42" footer={<button type="button">Print</button>}>
        Stops
      </DialogLayout>,
    );
    const print = await screen.findByRole('button', { name: 'Print' });
    expect(print.closest('[data-slot="dialog-footer"]')).toBeInTheDocument();
    expect(print.closest('[data-slot="dialog-body"]')).not.toBeInTheDocument();
    rerender(
      <DialogLayout open title="Trip 42">
        Stops
      </DialogLayout>,
    );
    expect(document.querySelector('[data-slot="dialog-footer"]')).not.toBeInTheDocument();
  });

  it('closes from the corner button, which can be hidden', async () => {
    const onOpenChange = vi.fn();
    const { rerender } = render(
      <DialogLayout open onOpenChange={onOpenChange} title="Trip 42">
        Stops
      </DialogLayout>,
    );
    await userEvent.click(await screen.findByRole('button', { name: 'Close' }));
    expect(onOpenChange).toHaveBeenCalledWith(false, expect.anything());
    rerender(
      <DialogLayout open showCloseButton={false} title="Trip 42">
        Stops
      </DialogLayout>,
    );
    expect(screen.queryByRole('button', { name: 'Close' })).not.toBeInTheDocument();
  });

  it('opens from its trigger on the first field, or on itself with openAtTop', async () => {
    const { unmount } = render(
      <DialogLayout trigger={<button type="button">Open</button>} title="Trip 42">
        <input aria-label="Note" />
      </DialogLayout>,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Open' }));
    await waitFor(() => {
      expect(screen.getByLabelText('Note')).toHaveFocus();
    });
    unmount();
    render(
      <DialogLayout open openAtTop title="Trip 42">
        <input aria-label="Note" />
      </DialogLayout>,
    );
    await waitFor(() => {
      expect(screen.getByRole('dialog')).toHaveFocus();
    });
  });

  it('takes the heading glyph and the dialog sizes', async () => {
    render(
      <DialogLayout open size="lg" icon={<svg />} iconTone="info" title="Trip 42">
        Stops
      </DialogLayout>,
    );
    expect(await screen.findByRole('dialog')).toHaveClass('max-w-[45rem]');
    expect(document.querySelector('[data-slot="dialog-icon"]')).toHaveAttribute(
      'data-tone',
      'info',
    );
  });

  it('has an Arabic close button and no axe violations', async () => {
    renderWithLocale(
      <DialogLayout open title="رحلة ٤٢" description="بغداد إلى البصرة">
        المحطات
      </DialogLayout>,
      { locale: 'ar' },
    );
    expect(await screen.findByRole('button', { name: 'إغلاق' })).toBeInTheDocument();
    await expectNoA11yViolations();
  });
});

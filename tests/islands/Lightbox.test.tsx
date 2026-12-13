// @vitest-environment jsdom
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeAll, expect, test } from 'vitest';
import Lightbox from '../../src/components/islands/Lightbox';

// jsdom does not implement <dialog> modality; emulate open/close.
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function (this: HTMLDialogElement) {
    this.setAttribute('open', '');
  };
  HTMLDialogElement.prototype.close = function (this: HTMLDialogElement) {
    this.removeAttribute('open');
    this.dispatchEvent(new Event('close'));
  };
});

const images = [1, 2, 3].map((n) => ({ thumb: `/t${n}.png`, full: `/f${n}.png`, alt: `Screen ${n}`, caption: `Caption ${n}` }));

test('opens at the clicked image, arrows move without wrapping, Esc restores focus', async () => {
  const user = userEvent.setup();
  render(<Lightbox images={images} />);
  const thumb2 = screen.getByRole('button', { name: /Screen 2/ });
  await user.click(thumb2);

  const dialog = screen.getByRole('dialog', { hidden: true });
  expect(dialog).toHaveAttribute('open');
  expect(dialog).toHaveAccessibleName('Screen 2');

  await user.keyboard('{ArrowRight}');
  expect(dialog).toHaveAccessibleName('Screen 3');
  await user.keyboard('{ArrowRight}');
  expect(dialog).toHaveAccessibleName('Screen 3');

  await user.keyboard('{ArrowLeft}{ArrowLeft}{ArrowLeft}');
  expect(dialog).toHaveAccessibleName('Screen 1');

  await user.keyboard('{Escape}');
  expect(dialog).not.toHaveAttribute('open');
  expect(thumb2).toHaveFocus();
});

test('Next image at the last image keeps focus inside the dialog', async () => {
  const user = userEvent.setup();
  render(<Lightbox images={images} />);
  await user.click(screen.getByRole('button', { name: /Screen 2/ }));
  const next = screen.getByRole('button', { name: 'Next image', hidden: true });
  await user.click(next);
  expect(next).toHaveAttribute('aria-disabled', 'true');
  expect(next).not.toBeDisabled();
  expect(next).toHaveFocus();
  await user.click(next);
  expect(screen.getByRole('dialog', { hidden: true })).toHaveAccessibleName('Screen 3');
});

test('Tab stays within the open dialog', async () => {
  const user = userEvent.setup();
  render(<Lightbox images={images} />);
  await user.click(screen.getByRole('button', { name: /Screen 1/ }));
  const dialog = screen.getByRole('dialog', { hidden: true });
  for (let i = 0; i < 5; i++) {
    await user.tab();
    expect(dialog).toContainElement(document.activeElement as HTMLElement);
  }
});

test('wheel zooms the preview up to 4x; switching image resets zoom', async () => {
  const user = userEvent.setup();
  render(<Lightbox images={images} />);
  await user.click(screen.getByRole('button', { name: /Screen 1/ }));
  const frame = screen.getByRole('dialog', { hidden: true }).querySelector('img')!.parentElement!;
  expect(screen.getByText('Scroll to zoom')).toBeTruthy();

  fireEvent.wheel(frame, { deltaY: -200 });
  expect(screen.getByText(/^\d+% · drag to move/)).toBeTruthy();
  for (let i = 0; i < 20; i++) fireEvent.wheel(frame, { deltaY: -500 });
  expect(screen.getByText(/^400% /)).toBeTruthy();

  await user.click(screen.getByRole('button', { name: 'Next image', hidden: true }));
  expect(screen.getByText('Scroll to zoom')).toBeTruthy();
});

test('thumbnails sit on cream mats with handwritten captions only when captioned', () => {
  const { container } = render(<Lightbox images={[images[0], { ...images[1], caption: undefined }]} />);
  const buttons = container.querySelectorAll('ul button');
  expect(buttons[0].className).toMatch(/bg-postcard/);
  expect(buttons[0].querySelector('.font-hand')?.textContent).toBe('Caption 1');
  expect(buttons[1].querySelector('.font-hand')).toBeNull();
});

test('two-finger pinch zooms the preview; pinching back in returns to fit', async () => {
  const user = userEvent.setup();
  render(<Lightbox images={images} />);
  await user.click(screen.getByRole('button', { name: /Screen 1/ }));
  const frame = screen.getByRole('dialog', { hidden: true }).querySelector('img')!.parentElement!;
  frame.setPointerCapture = () => {};
  frame.getBoundingClientRect = () => ({ left: 0, top: 0, width: 400, height: 250 }) as DOMRect;
  const touch = (type: 'pointerDown' | 'pointerMove' | 'pointerUp', pointerId: number, clientX: number) =>
    fireEvent[type](frame, { pointerId, clientX, clientY: 125 });

  touch('pointerDown', 1, 150);
  touch('pointerDown', 2, 250);
  touch('pointerMove', 2, 350); // fingers 100px → 200px apart
  expect(screen.getByText(/^200% · drag to move/)).toBeTruthy();

  touch('pointerMove', 2, 160); // squeezed past fit, clamped to 100%
  touch('pointerUp', 2, 160);
  touch('pointerUp', 1, 150);
  expect(screen.getByText('Scroll to zoom')).toBeTruthy();
});

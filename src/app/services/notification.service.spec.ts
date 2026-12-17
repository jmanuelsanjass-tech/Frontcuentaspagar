import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NotificationService } from './notification.service';

describe('NotificationService', () => {
  let service: NotificationService;

  beforeEach(() => {
    vi.useFakeTimers();
    service = new NotificationService();
  });

  afterEach(() => vi.useRealTimers());

  it('removes a notification after its duration expires', () => {
    service.warning('Stock bajo', 'Aviso', 1_000);

    expect(service.notifications()).toHaveLength(1);
    vi.advanceTimersByTime(1_000);
    expect(service.notifications()).toHaveLength(0);
  });

  it('cancels the timer when a notification is dismissed', () => {
    service.error('Stock agotado', 'Alerta', 1_000);
    const notification = service.notifications()[0];

    service.dismiss(notification.id);
    vi.advanceTimersByTime(1_000);

    expect(service.notifications()).toHaveLength(0);
  });
});

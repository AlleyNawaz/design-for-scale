import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { EmbeddedEngineeringView } from '@/components/embedded-engineering/embedded-engineering-view';

function renderView() {
  render(
    <EmbeddedEngineeringView
      onOpenLesson={() => undefined}
      onOpenCase={() => undefined}
      onOpenStudio={() => undefined}
      onOpenHardware={() => undefined}
      onOpenOs={() => undefined}
      onOpenNetwork={() => undefined}
      onOpenSecurity={() => undefined}
      onOpenNotes={() => undefined}
      onOpenCurriculum={() => undefined}
      onOpenInterviews={() => undefined}
    />,
  );
}

function expectStatus(pattern: RegExp) {
  expect(screen.getAllByRole('status').some((node) => pattern.test(node.textContent ?? ''))).toBe(true);
}

describe('embedded engineering journeys', () => {
  it('opens the learning journey and labels laboratories as educational', async () => {
    const user = userEvent.setup();
    renderView();
    expect(screen.getByRole('heading', { name: /Embedded Systems Engineering/ })).toBeInTheDocument();
    expect(screen.getAllByText(/does not flash firmware/i).length).toBeGreaterThan(0);
    expect(screen.getByRole('heading', { name: 'Learning journey' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Microcontroller architecture' }));
    expect(screen.getByRole('heading', { name: 'Microcontroller architecture' })).toBeInTheDocument();
    expect(screen.getByText(/A microcontroller puts the CPU, memory, and peripherals on one chip/i)).toBeInTheDocument();
  });

  it('runs PWM, UART, RMS, battery, MQTT, and failure laboratories', async () => {
    const user = userEvent.setup();
    renderView();

    await user.click(screen.getByRole('tab', { name: 'Analog' }));
    await user.click(screen.getByRole('button', { name: '25 percent of 20 ms' }));
    expectStatus(/high 5 ms, low 15 ms/);
    await user.click(screen.getByRole('button', { name: 'Reset PWM Signal Visualizer' }));

    await user.click(screen.getByRole('tab', { name: 'Buses' }));
    await user.click(screen.getByRole('button', { name: '9600 8N1' }));
    expectStatus(/10 bits\/frame, 960 frames\/s/);

    await user.click(screen.getByRole('tab', { name: 'Realtime' }));
    await user.click(screen.getByRole('button', { name: 'Bound for 3 tasks' }));
    expectStatus(/0\.7797/);

    await user.click(screen.getByRole('tab', { name: 'Power' }));
    await user.click(screen.getByRole('button', { name: '2000 mAh at 10 mA' }));
    expectStatus(/200 h/);

    await user.click(screen.getByRole('tab', { name: 'IoT' }));
    await user.click(screen.getByRole('button', { name: 'QoS 1 retained' }));
    expectStatus(/at least once/);

    await user.click(screen.getByRole('tab', { name: 'Reliability' }));
    await user.click(screen.getByRole('button', { name: 'Hang past watchdog' }));
    expectStatus(/watchdog reset/);
    await user.click(screen.getByRole('button', { name: 'Reject queue overflow' }));
    expectStatus(/Queue overflow/);
  });

  it('lets a learner change PWM inputs and runs the remaining laboratory sections', async () => {
    const user = userEvent.setup();
    renderView();

    await user.click(screen.getByRole('tab', { name: 'Analog' }));
    const duty = screen.getByLabelText('PWM duty percent');
    await user.clear(duty);
    await user.type(duty, '50');
    await user.click(screen.getByRole('button', { name: 'Compute PWM from inputs' }));
    expectStatus(/high 10 ms, low 10 ms/);

    await user.click(screen.getByRole('tab', { name: 'MCU' }));
    await user.click(screen.getByRole('button', { name: 'Explore MCU budget' }));
    expectStatus(/flash 256 KB/);

    await user.click(screen.getByRole('tab', { name: 'Time' }));
    await user.click(screen.getByRole('button', { name: 'Compute timer period' }));
    expectStatus(/period 1000 us/);

    await user.click(screen.getByRole('tab', { name: 'RTOS' }));
    await user.click(screen.getByRole('button', { name: 'Dispatch ready task' }));
    expectStatus(/ready -> running/);

    await user.click(screen.getByRole('tab', { name: 'Memory' }));
    await user.click(screen.getByRole('button', { name: 'Check a fitting budget' }));
    expectStatus(/flash 120000\/262144/);

    await user.click(screen.getByRole('tab', { name: 'Security' }));
    await user.click(screen.getByRole('button', { name: 'Verify teaching image' }));
    expectStatus(/boot chain accepted/);

    await user.click(screen.getByRole('tab', { name: 'Buses' }));
    const canB = screen.getByLabelText('CAN identifier B');
    await user.clear(canB);
    await user.type(canB, '0x040');
    await user.click(screen.getByRole('button', { name: 'Arbitrate CAN inputs' }));
    expectStatus(/ID 0x40 wins arbitration/);
  });
});

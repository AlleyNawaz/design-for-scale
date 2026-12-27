import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { RoboticsEngineeringView } from '@/components/robotics-engineering/robotics-engineering-view';

function renderView() {
  render(
    <RoboticsEngineeringView
      onOpenLesson={() => undefined}
      onOpenCase={() => undefined}
      onOpenStudio={() => undefined}
      onOpenHardware={() => undefined}
      onOpenOs={() => undefined}
      onOpenNetwork={() => undefined}
      onOpenAlgorithms={() => undefined}
      onOpenEmbedded={() => undefined}
      onOpenMath={() => undefined}
      onOpenAi={() => undefined}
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

describe('robotics engineering journeys', () => {
  it('opens the learning journey and labels laboratories as educational', async () => {
    const user = userEvent.setup();
    renderView();
    expect(screen.getByRole('heading', { name: /Robotics Engineering/ })).toBeInTheDocument();
    expect(screen.getAllByText(/does not run ROS 2/i).length).toBeGreaterThan(0);
    expect(screen.getByRole('heading', { name: 'Learning journey' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Robot kinematics' }));
    expect(screen.getByRole('heading', { name: 'Robot kinematics' })).toBeInTheDocument();
    expect(screen.getByText(/Kinematics relates joint values to tool pose and ignores mass/i)).toBeInTheDocument();
  });

  it('runs math, kinematics, control, sensing, ROS, planning, and robot laboratories', async () => {
    const user = userEvent.setup();
    renderView();

    await user.click(screen.getByRole('tab', { name: 'Math' }));
    await user.click(screen.getByRole('button', { name: 'Transform worked example' }));
    expectStatus(/\(3, 6\)/);
    await user.click(screen.getByRole('button', { name: 'Reset 2D Coordinate Transformation Workbench' }));

    await user.click(screen.getByRole('tab', { name: 'Kin' }));
    await user.click(screen.getByRole('button', { name: 'Pose at 0 and 90' }));
    expectStatus(/tool \(1, 1\) m/);
    await user.click(screen.getByRole('button', { name: 'Solve worked IK' }));
    expectStatus(/t1 0 deg, t2 90 deg/);
    await user.click(screen.getByRole('button', { name: 'Compute 4.905 N.m' }));
    expectStatus(/4\.905 N\.m/);

    await user.click(screen.getByRole('tab', { name: 'Ctrl' }));
    await user.click(screen.getByRole('button', { name: 'Run worked PID' }));
    expectStatus(/output 1\.83/);

    await user.click(screen.getByRole('tab', { name: 'Sense' }));
    await user.click(screen.getByRole('button', { name: 'Run worked Kalman' }));
    expectStatus(/estimate 0\.5/);
    await user.click(screen.getByRole('button', { name: 'Integrate equal wheels' }));
    expectStatus(/x 1 m/);

    await user.click(screen.getByRole('tab', { name: 'ROS' }));
    await user.click(screen.getByRole('button', { name: 'Check compatible QoS' }));
    expectStatus(/compatible/);
    await user.click(screen.getByRole('button', { name: 'Compose 10 and 3' }));
    expectStatus(/world X 13/);

    await user.click(screen.getByRole('tab', { name: 'Plan' }));
    await user.click(screen.getByRole('button', { name: 'Path to 0,3' }));
    expectStatus(/cost 3/);
    await user.click(screen.getByRole('button', { name: 'Drive straight' }));
    expectStatus(/v 0\.5 m\/s/);

    await user.click(screen.getByRole('tab', { name: 'Robot' }));
    await user.click(screen.getByRole('button', { name: 'Compute 3 h runtime' }));
    expectStatus(/3 h/);
    await user.click(screen.getByRole('button', { name: 'Reject occupied moving zone' }));
    expectStatus(/safety zone/);
  });
});

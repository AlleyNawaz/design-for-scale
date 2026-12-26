import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { EdaEcommerceFlowLab } from '@/components/labs/eda-ecommerce-flow-lab';
import { EventSourcingCqrsLab } from '@/components/labs/event-sourcing-cqrs-lab';
import { KafkaPartitionsGroupsLab } from '@/components/labs/kafka-partitions-groups-lab';
import { KafkaProducerReplicationLab } from '@/components/labs/kafka-producer-replication-lab';
import { MqPubSubDlqLab } from '@/components/labs/mq-pubsub-dlq-lab';
import { StreamWindowsOutboxLab } from '@/components/labs/stream-windows-outbox-lab';

describe('Step 11 messaging and Kafka interactive labs', () => {
  it('routes RabbitMQ topic exchange and quarantines poison message to DLQ', () => {
    render(<MqPubSubDlqLab />);
    expect(screen.getByText('audit-q')).toBeInTheDocument();
    expect(screen.getByText('eu-tax-q')).toBeInTheDocument();
    const failBtn = screen.getByRole('button', { name: /Simulate failing message/i });
    fireEvent.click(failBtn);
    fireEvent.click(failBtn);
    fireEvent.click(failBtn);
    expect(screen.getByText(/routed poison message to DLQ/i)).toBeInTheDocument();
  });

  it('flags idle Kafka consumers when scaling past partition count', () => {
    render(<KafkaPartitionsGroupsLab />);
    const inc = screen.getByRole('button', { name: /Consumers:/i });
    fireEvent.click(inc);
    fireEvent.click(inc);
    expect(screen.getByText(/1 idle consumer\(s\)/i)).toBeInTheDocument();
  });

  it('rejects acks=all writes when ISR falls below min.insync.replicas', () => {
    render(<KafkaProducerReplicationLab />);
    const dec = screen.getByRole('button', { name: /Alive ISR:/i });
    fireEvent.click(dec);
    fireEvent.click(dec);
    expect(screen.getByText('NotEnoughReplicas')).toBeInTheDocument();
  });

  it('compensates inventory on payment failure in event-driven checkout', () => {
    render(<EdaEcommerceFlowLab />);
    fireEvent.click(screen.getByRole('button', { name: 'payment' }));
    fireEvent.click(screen.getByRole('button', { name: /Place Order/i }));
    expect(screen.getByText('released')).toBeInTheDocument();
  });

  it('shows CQRS lag and recovers cleanly via projection sync', () => {
    render(<EventSourcingCqrsLab />);
    fireEvent.click(screen.getByRole('button', { name: /\+ Deposit \$50/i }));
    expect(screen.getByText(/Eventual lag: 1 event\(s\)/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Project to Read Model/i }));
    expect(screen.getByText('Caught up')).toBeInTheDocument();
  });

  it('updates tumbling windows with watermark and steps outbox recovery', () => {
    render(<StreamWindowsOutboxLab />);
    fireEvent.click(screen.getByRole('button', { name: /Watermark:/i }));
    expect(screen.getByText(/Late dropped: 3/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /4: Dup Re-send/i }));
    expect(screen.getByText(/consumer idempotency key prevents duplicate/i)).toBeInTheDocument();
  });
});

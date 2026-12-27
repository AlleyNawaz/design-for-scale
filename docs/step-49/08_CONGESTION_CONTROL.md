# Congestion Control and Network Performance

The TCP section includes a congestion control simulator.

## Model

The simulator is a Reno-like teaching queue:

- Slow start doubles the congestion window while it is below the threshold
- Congestion avoidance grows the window by one
- If the queue exceeds the limit, excess packets drop and the model enters loss recovery

Known example: 8 ticks, queue limit 6, and link rate 4 produce drops.

Inputs are bounded: 1 to 24 ticks, queue limit 1 to 40, link rate 1 to 20.

## Limits

The model is not CUBIC, BBR, RED, or CoDel. Those names are explained in Question Bank item `net-0029`. No real network measurements are published.

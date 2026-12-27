# Step 58 Technical Accuracy Review

## Conventions used

- ADC teaching convention is Vref / 2^n. A 12-bit converter with a 3.3 V reference has LSB 0.0008056640625 V. Code 2048 maps to 1.65 V. Code 4095 stays one LSB below the reference under that convention.
- PWM high time is duty divided by 100, times the period. 25 percent of 20 ms is 5 ms. 50 percent of 20 ms is 10 ms.
- UART 9600 8N1 uses 10 bits per frame. Ideal rate is 960 frames per second. Bit time is about 104.166667 us.
- Ideal battery life is capacity divided by average current. 2000 mAh at 10 mA is 200 hours before derating.
- RMS bound is n(2^(1/n) - 1). For 3 tasks the bound is 0.7797631496846196. The bound is sufficient, not necessary.
- Default teaching tasks T1 (1,4), T2 (1,5), and T3 (2,10) have utilization 0.65.
- Timer teaching model: 16 MHz divided by 16 is 1 MHz. Reload 1000 gives a 1000 us period.
- CAN teaching arbitration: the lower standard identifier wins. 0x080 is 128 and 0x040 is 64.
- Simple availability: 900 / (900 + 100) = 0.9.
- LoRa teaching symbol time for SF7 and 125 kHz is 2^7 / 125 = 1.024 ms.

Independent recalculation matched these values. Engine tests check the same laboratory outputs.

## Hardware claims

The route does not invent flash, SRAM, or clock values for a named part. Module text says exact sizes come from the chosen datasheet.

Teaching addresses in code sketches are labeled as teaching addresses.

Controller and peripheral wording is preferred. Older master and slave terms are described as still present in some datasheets.

## Honesty limits

Laboratories do not flash firmware, read a physical sensor, communicate with a real device, run a real RTOS, or perform a hardware benchmark.

The LoRa planner is a simplified teaching model, not a measured link budget.

Safety and industrial content is educational. It is not certification or regulatory approval.

Security teaching stays defensive.

No local cross-compile, board flash, probe session, or broker connection was performed.

## Remaining accuracy limits

Route modules are shorter than textbook chapters. Some protocol details, such as full LoRaWAN airtime, I2C clock stretching, and vendor interrupt priority numbering, are named as real behaviors and then left outside the bounded laboratory model.

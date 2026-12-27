# Step 58 Remaining Gaps and Limitations

## Documented limitations

- Route modules are teaching notes. They are not LessonV2 search records.
- Most modules have 4 technical paragraphs. The OTA and performance modules have 3. The modules are still shorter than textbook chapters.
- The Question Bank stayed at 19 subjects. There is no dedicated embedded subject.
- Sixty unique Question Bank items were added. This is a substantial set, not a complete interview catalog for every embedded specialty.
- Diagrams are numbered teaching sequences, not SVG circuit drawings.
- There is no dedicated diagram validator.
- Laboratories are bounded teaching models.
- The I2C laboratory checks address and ACK only.
- The LoRaWAN planner uses a simplified teaching airtime model.
- Scheduler laboratories use a default three-task set. The view lets the learner change the horizon, not an arbitrary task list.
- Secure boot uses teaching flags, not a real signature engine.
- Studio briefs share one template. Starters wait for learner implementations.
- Case studies are hypothetical.
- Question `cs-0061` links flash and SRAM to LES-010, which teaches cache hierarchy. LES-001 is the closer published memory lesson.
- Journey tests cover representative laboratories. Engine tests cover all 32 laboratories.
- Live browser QA was not run.
- Account sync is blocked.
- No firmware flash, physical sensor read, real device communication, real RTOS, MQTT broker, cloud contact, or hardware benchmark was performed.
- Educational content is not certification or regulatory approval.
- Security teaching stays defensive and does not authorize access to a real device or plant.

## Remaining work

- Optional later deepening of route modules into published LessonV2 records, if a later step chooses to write and review those records.
- Optional later expansion of scheduler laboratories to an editable task list.
- Optional later SVG diagrams if a later step adds and validates them.
- Live browser and assistive-technology QA when that tooling is available.
- Account sync remains blocked by the current local-first architecture.

No incomplete LessonV2 record was published to raise a completion count.

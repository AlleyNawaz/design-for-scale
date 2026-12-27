# Step 60 Remaining Gaps and Limitations

## Documented limitations

- Route modules are teaching notes. They are not LessonV2 search records.
- All 27 modules have 4 technical paragraphs. The modules are still shorter than textbook chapters.
- The Question Bank stayed at 19 subjects. There is no dedicated robotics engineering subject.
- Sixty-four unique Question Bank items were added. This is a substantial set. It is not a complete interview catalog for every robotics specialty.
- Diagrams are numbered teaching sequences. They are not SVG robot, ROS 2, or SLAM drawings.
- There is no dedicated diagram validator.
- Laboratories are bounded teaching models.
- The 3D workbench is yaw and translate.
- The TF2 explorer is one-dimensional.
- The Kalman laboratory is scalar.
- Occupancy mapping is a one-cell log-odds update.
- A* uses a fixed 5 by 5 teaching grid.
- RRT is a seeded teaching tree. RRT star is explained in the navigation module and is not a separate laboratory.
- SLAM is a teaching pose-error reduction. It does not run visual SLAM or LiDAR SLAM.
- The camera laboratory is an undistorted pinhole model.
- Dynamics covers a single-link gravity model.
- Studio briefs share one template. Starters wait for learner implementations.
- Case studies are hypothetical.
- Journey tests cover representative laboratories. Engine tests cover all 40 laboratories.
- Live browser QA was not run.
- Account sync is blocked.
- ROS 2, Gazebo, Webots, physical robot hardware, drone flight, and real sensor readings were not executed.
- Educational content is not certification and is not suitable for safety-critical deployment.
- Drone examples stay educational and do not authorize a flight.

## Remaining work

- Optional later deepening of route modules into published LessonV2 records, if a later step chooses to write and review those records.
- Optional later SVG diagrams if a later step adds and validates them.
- Optional later expansion of A*, TF2, Kalman, and occupancy beyond the bounded teaching models.
- Live browser and assistive-technology QA when that tooling is available.
- Account sync remains blocked by the current local-first architecture.
- A real ROS 2 or Gazebo integration would require an explicit later decision, a verified runtime, and honesty labels that match that runtime.

No incomplete LessonV2 record was published to raise a completion count.

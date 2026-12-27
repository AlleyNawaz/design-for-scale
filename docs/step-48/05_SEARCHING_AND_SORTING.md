# Searching and Sorting

`LES-028` already introduces binary search, sorting, and divide and conquer. This step adds actual traces.

## Sorting traces

Lab B runs insertion, merge, quicksort with a last-element pivot, heapsort, and counting sort. Each trace records the array, compared indexes, written indexes, comparison count, write count, stability, in-place claim, and complexity text.

Learners can:

- Type a bounded integer array
- Generate an array from a size and a documented seed
- Select an algorithm
- Step, play, pause, and reset
- Compare a second algorithm on the same input
- Inspect complexity, stability, and in-place behavior

Arrays are limited to 24 values. Counting sort accepts integers from 0 to 99.

## Searching

The domain engines implement linear search, binary search, lower bound, and upper bound. Binary search refuses an unsorted array. Lab B runs binary search on a sorted copy of the current array.

## Course coverage beyond the stepper

The search and sort module also explains bubble, selection, Shell, TimSort, IntroSort, radix, bucket, interpolation, jump, ternary, rotated-array search, matrix search, exponential search, external sorting, and topological ordering. Those algorithms are explained. They are not all given a separate stepper.

## Limits

The visualizer shows the array and step notes. It is not a canvas animation of bars. Comparison counts are trace counts, not measured runtimes.

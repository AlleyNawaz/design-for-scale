# Virtual Memory Simulator

## Controls

Learners can enter a virtual address, choose page size 1024, 2048, or 4096, read the translation steps, check a physical-address guess, look up TLB entries, choose FIFO, LRU, or optimal replacement, and read every frame transition.

## Verified defaults

Address 14975 with page size 4096 produces physical address 31359. Replacement faults are FIFO 7, LRU 7, and optimal 5. Copy-on-write and first-fit results are shown beside the translation.

## Label

The page states that real processors and kernels have more states than this model.

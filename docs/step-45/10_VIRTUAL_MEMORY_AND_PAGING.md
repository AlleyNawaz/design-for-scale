# Virtual Memory and Paging

## Verified translation

Virtual address 14975, page size 4096:

- VPN = 3
- offset = 2687
- frame 7
- physical address = 31359

A missing present bit is a page fault. A negative address and a non-power-of-two page size are rejected.

## TLB and replacement

The TLB starts empty. The first lookup of VPN 3 is a miss. The second lookup is a hit. Successful `createTlb` returns `ok: true`.

Reference string 1, 2, 3, 4, 1, 2, 5 with 3 frames:

- FIFO faults: 7
- LRU faults: 7
- Optimal faults: 5

The laboratory lists every replacement step. Learners can change the virtual address and page size. The teaching table maps the current VPN to frame 7.

## Copy-on-write

A shared read-only VPN copies to a new frame on write. The other process keeps the original frame.

## Boundary

This is a single-level teaching page table. It is not a real MMU walk or kernel fault handler.

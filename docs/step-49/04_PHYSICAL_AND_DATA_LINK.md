# Physical and Data Link Layers

The Learn section includes Ethernet, switching, and VLANs.

## Switching simulator

The Switch section uses a fixed teaching switch:

- `fa0/1` and `fa0/2` are VLAN 10 access ports
- `fa0/3` is a VLAN 20 access port
- `fa0/4` is a trunk for VLAN 10 and VLAN 20

The simulator learns source MAC addresses, floods unknown unicast and broadcast inside the VLAN, forwards known unicast, and keeps VLANs separate.

Known example: the first unknown unicast from VLAN 10 floods `fa0/2` and `fa0/4` and does not flood `fa0/3`.

## ARP and Neighbor Discovery

The switching module states that ARP maps IPv4 to MAC on one link and that IPv6 Neighbor Discovery is a different protocol.

## Limits

There is no CRC calculator, no Spanning Tree stepper, and no wireless interference simulator. Those topics are explained in modules and published lessons.

# DNS and Domain Name Infrastructure

The DNS section keeps the Step 44 teaching resolver. Step 49 adds a record and cache lab.

## Lab behavior

- Record types A, AAAA, CNAME, MX, TXT, NS, SOA, PTR, and SRV
- Cache hit when a remaining TTL is supplied
- Stale display after a local TTL expires
- SERVFAIL and NXDOMAIN as different failures

The lab states that each resolver keeps its own cache. A DNS change is not visible everywhere at once.

## Limits

The lab uses a teaching zone under `example.test`. No query left the browser. DNSSEC, DoH, and DoT are explained in the DNS module. They are not executed.

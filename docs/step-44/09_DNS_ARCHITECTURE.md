# DNS Architecture

`LES-069` remains the published DNS lesson. The DNS lab follows a teaching hostname through cache lookup or a modeled recursive path: stub, recursive resolver, root referral, TLD referral, authoritative answer, and cache.

Verified behavior:

- A cached `api.example.test` answer is returned without the recursive walk.
- A cold lookup walks the teaching referrals and returns `A 203.0.113.40`.
- An unknown teaching name returns `NXDOMAIN`.
- The lab states that no query left the browser.

TTL can be changed in the lab. The zone is local and synthetic. It is not the public DNS.

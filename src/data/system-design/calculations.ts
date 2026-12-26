import type { SdCalculation } from './types';

type RawCalc = [string, string, string, string, string, string, string, string];

const RAW: RawCalc[] = [
  ['Daily Active Users (DAU)', 'DAU = unique active users per 24h window', 'DAU count', 'Social app with 100M MAU and 40% stickiness => ~40M DAU.', 'Users/day (unitless count)', 'Confusing registered accounts with active daily users.', 'If MAU=25M and DAU/MAU=0.2, what is DAU?', '5M DAU.'],
  ['Monthly Active Users (MAU)', 'MAU = unique users active in rolling 30d', 'MAU count', 'B2B tool with 1M daily users and 0.5 stickiness => ~2M MAU.', 'Users/30d', 'Assuming MAU = 30 * DAU (ignores repeat users).', 'Why is MAU <= 30 * DAU?', 'Same users return on multiple days.'],
  ['Average RPS', 'avg_rps = (DAU * actions_per_user) / 86,400', '86,400 sec/day', '10M DAU * 20 req/day = 200M/86,400 ~ 2,315 avg RPS.', 'Requests/sec', 'Dividing by 3,600 instead of 86,400.', '86.4M requests/day equals how many avg RPS?', 'Exactly 1,000 RPS.'],
  ['Peak RPS', 'peak_rps = avg_rps * peak_multiplier', 'multiplier typically 2x-10x', '2,315 avg RPS * 3x daily skew ~ 6,945 peak RPS.', 'Requests/sec', 'Provisioning databases strictly for average RPS.', 'At 4x peak, what is peak RPS for 500 avg RPS?', '2,000 peak RPS.'],
  ['Read Throughput', 'read_rps = peak_rps * read_fraction', 'read_fraction in [0, 1]', '90% read ratio on 10,000 peak RPS = 9,000 read RPS.', 'Reads/sec', 'Forgetting cache hit reduction when sizing origin DB.', 'With 80% cache hit, how many reads hit origin?', '1,800 origin read RPS.'],
  ['Write Throughput', 'write_rps = peak_rps * (1 - read_fraction)', 'write_fraction = 1 - read_fraction', '10% write ratio on 10,000 peak RPS = 1,000 write RPS.', 'Writes/sec', 'Assuming caching absorbs write amplification.', 'If 1 post fans out to 500 followers, write ops?', '500x multiplier (async queue required).'],
  ['Storage per Record', 'record_bytes = sum(field_bytes) + index_overhead', 'fields + UUID/timestamps + B-tree overhead', 'URL row: 8B id + 8B short + 200B url + metadata ~ 500B.', 'Bytes/record (decimal KB = 1,000B)', 'Omitting indexes, JSON overhead, and row headers.', 'Why add ~30-50% overhead?', 'Secondary indexes, MVCC tuples, and page slack.'],
  ['Total Storage', 'total_gb = daily_writes * record_gb * 365 * years * replicas', 'years, replication_factor', '1M writes/day * 1KB * 365 * 5yr * 3 replicas = 5.475 TB.', 'GB/TB (label decimal vs binary)', 'Forgetting replication factor and retention horizon.', 'Doubling replicas from 2 to 4 changes raw storage?', 'Doubles total provisioned storage.'],
  ['Storage Growth Rate', 'annual_tb = daily_gb * 365 / 1,000', 'daily_gb', '20 GB/day raw -> 7.3 TB/yr raw (21.9 TB/yr at 3x).', 'TB/year', 'Planning disk capacity linearly while user count compounds.', 'At 100 GB/day, 3-year raw growth?', '~109.5 TB raw.'],
  ['Bandwidth (Mbps)', 'Mbps = (peak_rps * payload_kb * 8) / 1,000', '8 bits/byte', '5,000 RPS * 10 KB * 8 / 1,000 = 400 Mbps egress.', 'Megabits/sec (Mbps)', 'Forgetting the 8x byte-to-bit multiplier.', '100 MB/s equals how many Mbps?', '800 Mbps.'],
  ['Network Transfer (TB/mo)', 'monthly_tb = (avg_rps * payload_kb * 2.592e6) / 1e9', '2.592M sec/30d', '1,000 RPS * 5 KB ~ 12.96 TB/month egress.', 'TB/month', 'Ignoring cloud egress charges in cost estimates.', 'Which tier cuts egress bills fastest?', 'Edge CDN caching near viewers.'],
  ['Cache RAM Capacity', 'cache_gb = daily_read_gb * working_set_pct', 'Pareto 80/20 rule', '500 GB/day reads * 20% hot working set = 100 GB RAM.', 'GB RAM', 'Caching entire cold historical dataset in RAM.', 'Include Redis overhead factor?', 'Multiply by ~1.3x-1.5x for metadata/eviction headroom.'],
  ['Queue Throughput', 'msg_per_sec = producers * avg_emit_rate * burst', 'burst factor', '200 producers * 10 evt/s * 3x burst = 6,000 msg/s.', 'Messages/sec', 'Ignoring consumer retry loops inflating queue load.', 'How to absorb 3x bursts?', 'Provision broker partitions + elastic workers.'],
  ['Worker Capacity', 'workers = ceil((peak_jobs_s * job_sec) / target_util)', 'Little Law + 0.7 util cap', '100 jobs/s * 0.2s = 20 threads / 0.7 ~ 29 workers.', 'Workers/threads', 'Sizing for 100% CPU utilization with zero burst margin.', '50 jobs/s taking 0.5s each at 0.5 util?', '50 concurrent workers.'],
  ['Replication Overhead', 'effective_write_cost = base_write * replicas * sync_factor', 'replicas, quorum', '3 sync replicas add quorum RTT plus 3x disk/IOPS.', 'Write IOPS & latency', 'Multiplying disk size only without write IOPS.', 'Async replica lag risk?', 'Possible lost writes during sudden primary failure (RPO > 0).'],
  ['Database Capacity', 'shards = ceil(peak_write_rps / safe_rps_per_shard)', 'safe cap ~70% bench', '12,000 write RPS / 3,000 safe RPS = 4 shards minimum.', 'Shard count', 'Sharding before optimizing indexes and connection pools.', 'Headroom tip?', 'Target <= 60-70% saturation to survive failover.'],
  ['Concurrent Connections', 'conns = arrival_rate_rps * avg_hold_time_sec', 'Little Law (L = lambda * W)', '2,000 RPS * 0.05s = 100 concurrent active reqs.', 'Open sockets/conns', 'Confusing 1M WebSocket idle users with 1M active RPS.', '1M WS clients pinging every 30s?', '~33,333 pings/sec + 1M open sockets.'],
  ['Availability (Serial)', 'A_total = prod(A_i)', 'independent nodes', 'Five 99.9% hops: 0.999^5 = 99.501% (~3.6h/mo down).', 'Percent uptime', 'Assuming composite uptime equals the weakest single node.', 'Two 99.9% serial hops?', '99.8001% (~86 min/mo down).'],
  ['Availability (Parallel)', 'A_par = 1 - prod(1 - A_i)', 'independent paths', 'Two 99.9% parallel paths: 1 - 0.001^2 = 99.9999%.', 'Percent uptime', 'Ignoring correlated shared bugs, DNS, or same-region faults.', 'Why do real systems fail to hit 6 nines?', 'Correlated deploys and shared dependencies.'],
  ['Error Budget', 'budget_min = (1 - slo_frac) * window_min', '43,200 min/30d', '99.9% SLO over 30d = 43.2 min allowed bad/down time.', 'Minutes/month', 'Treating 100% uptime as a realistic engineering goal.', '99.95% SLO monthly budget?', '21.6 min/month.'],
  ['Cost per Million Requests', 'cost_per_1m = (monthly_usd / monthly_req) * 1e6', 'illustrative budget', '$3,000/mo serving 1B req = $3.00 per 1M requests.', 'USD / 1M req', 'Tracking total cloud bill without normalizing by traffic.', 'If bill rises 10% while traffic doubles?', 'Unit cost actually dropped 45%.'],
  ['Cost per Active User', 'cost_per_dau = monthly_infra_usd / dau', 'monthly_infra_usd', '$20,000/mo serving 500k DAU = $0.04/DAU/month.', 'USD / user / mo', 'Hiding egress, logs, and AI tokens outside unit economics.', 'Why pair with ARPU?', 'Reveals sustainable gross margin per tier.'],
];

export const SD_CALCULATIONS_22: SdCalculation[] = RAW.map(
  ([title, formula, variables, workedExample, unitsNote, commonMistake, question, answer], i) => ({
    id: `sd-calc-${String(i + 1).padStart(2, '0')}`,
    number: i + 1,
    title,
    formula,
    variables,
    workedExample,
    unitsNote,
    commonMistake,
    practice: { question, answer },
  }),
);

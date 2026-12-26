/**
 * Step 12 Cloud Reference Library:
 * - 35 Cloud Networking & Security Concept Deep Dives (with aliases/synonyms)
 * - 20 Hypothetical Cloud Architecture Case Studies
 * - 53 Cloud Glossary Entries linked to canonical LES-xxx lessons
 * - AWS / Azure / GCP Cross-Cloud Mapping
 * - Educational Certification Preparation Paths (NOT official certifications)
 */

import type { LabId } from '@/data/curriculum/types';

export interface CloudConceptRef {
  id: string;
  term: string;
  definition: string;
  lessonId: string;
  labId?: LabId;
  synonyms: string[];
}

export interface CloudCaseStudyRef {
  id: string;
  title: string;
  scenarioType: 'hypothetical';
  aws: string;
  azure: string;
  gcp: string;
  keyTradeoff: string;
  lessonId: string;
}

export interface CloudGlossaryEntry {
  term: string;
  definition: string;
  lessonId: string;
}

export interface MultiCloudMapEntry {
  category: string;
  aws: string;
  azure: string;
  gcp: string;
  differenceNote: string;
}

export interface CloudCertPath {
  provider: 'AWS' | 'Azure' | 'Google Cloud';
  title: string;
  level: 'Foundational' | 'Associate' | 'Professional';
  note: string;
  mappedLessons: string[];
}

export const CLOUD_CONCEPTS_35: CloudConceptRef[] = [
  { id: 'cc-region', term: 'Cloud Region', definition: 'Separate geographic metro area housing multiple isolated Availability Zones.', lessonId: 'LES-102', labId: 'cloud-az-autoscale', synonyms: ['region'] },
  { id: 'cc-az', term: 'Availability Zone', definition: 'Isolated data center group within one region with independent power, cooling, and network.', lessonId: 'LES-102', labId: 'cloud-az-autoscale', synonyms: ['az', 'zone'] },
  { id: 'cc-edge', term: 'Edge Location', definition: 'Global CDN/DNS PoP terminating user traffic close to end users.', lessonId: 'LES-102', synonyms: ['pop', 'cdn edge'] },
  { id: 'cc-vpc', term: 'Virtual Private Cloud', definition: 'Logically isolated cloud virtual network with customer-controlled CIDRs and routing.', lessonId: 'LES-103', labId: 'cloud-vpc-routing', synonyms: ['vpc', 'virtual network', 'vnet'] },
  { id: 'cc-subnet', term: 'Subnet', definition: 'IP sub-range carved from a VPC tied to one AZ (AWS) or regional (GCP).', lessonId: 'LES-103', labId: 'cloud-vpc-routing', synonyms: ['private subnet', 'public subnet'] },
  { id: 'cc-cidr', term: 'CIDR', definition: 'Classless Inter-Domain Routing prefix notation defining IP range size.', lessonId: 'LES-103', labId: 'cloud-vpc-routing', synonyms: ['cidr block'] },
  { id: 'cc-rt', term: 'Route Table', definition: 'Longest-prefix forwarding rules directing subnet traffic to local, IGW, NAT, or peering.', lessonId: 'LES-103', labId: 'cloud-vpc-routing', synonyms: ['routing table'] },
  { id: 'cc-igw', term: 'Internet Gateway', definition: 'Redundant horizontal VPC attachment allowing bidirectional public internet traffic.', lessonId: 'LES-103', labId: 'cloud-vpc-routing', synonyms: ['igw'] },
  { id: 'cc-nat', term: 'NAT Gateway', definition: 'Allows private-subnet instances outbound internet access while blocking unsolicited inbound traffic.', lessonId: 'LES-103', labId: 'cloud-vpc-routing', synonyms: ['cloud nat'] },
  { id: 'cc-sg', term: 'Security Group', definition: 'Stateful virtual firewall attached to network interfaces/instances.', lessonId: 'LES-103', labId: 'cloud-vpc-routing', synonyms: ['nsg', 'firewall rule'] },
  { id: 'cc-nacl', term: 'Network ACL', definition: 'Stateless ordered allow/deny packet filter operating at subnet boundary.', lessonId: 'LES-103', labId: 'cloud-vpc-routing', synonyms: ['nacl'] },
  { id: 'cc-peer', term: 'VPC Peering', definition: 'Direct non-transitive private link between two VPCs/VNets.', lessonId: 'LES-103', synonyms: ['vnet peering'] },
  { id: 'cc-tgw', term: 'Transit Gateway', definition: 'Central hub routing private traffic across dozens of VPCs and VPNs.', lessonId: 'LES-103', synonyms: ['hub spoke'] },
  { id: 'cc-vpn', term: 'VPN Gateway', definition: 'Encrypted IPsec tunnel linking on-premises networks to cloud VPCs.', lessonId: 'LES-103', synonyms: ['site to site vpn'] },
  { id: 'cc-dc', term: 'Dedicated Cloud Connectivity', definition: 'Private physical fiber connection bypassing the public internet.', lessonId: 'LES-103', synonyms: ['direct connect', 'expressroute', 'interconnect'] },
  { id: 'cc-pe', term: 'Private Endpoint', definition: 'Private IP interface accessing cloud PaaS APIs without traversing internet or NAT fees.', lessonId: 'LES-103', synonyms: ['privatelink', 'private service connect'] },
  { id: 'cc-lb', term: 'Cloud Load Balancer', definition: 'Managed L4/L7 traffic distributor checking backend health across AZs.', lessonId: 'LES-104', labId: 'load-balancing', synonyms: ['alb', 'nlb'] },
  { id: 'cc-dns', term: 'Cloud DNS', definition: 'Authoritative public and private VPC DNS resolution and health failover.', lessonId: 'LES-103', synonyms: ['route 53', 'azure dns'] },
  { id: 'cc-obj', term: 'Object Storage', definition: 'HTTP-addressed immutable/versioned blob store for media, logs, and backups.', lessonId: 'LES-103', labId: 'cloud-storage-db', synonyms: ['blob storage', 's3', 'gcs'] },
  { id: 'cc-blk', term: 'Block Storage', definition: 'Low-latency raw disk volumes mounted to VMs for databases and filesystems.', lessonId: 'LES-103', labId: 'cloud-storage-db', synonyms: ['ebs', 'managed disk', 'persistent disk'] },
  { id: 'cc-file', term: 'File Storage', definition: 'Managed shared POSIX NFS/SMB filesystem mounted concurrently across nodes.', lessonId: 'LES-103', labId: 'cloud-storage-db', synonyms: ['efs', 'azure files', 'filestore'] },
  { id: 'cc-asg', term: 'Autoscaling', definition: 'Automated scaling of instances/pods based on CPU, queue depth, or schedules.', lessonId: 'LES-104', labId: 'cloud-az-autoscale', synonyms: ['auto scaling', 'hpa'] },
  { id: 'cc-ha', term: 'Cloud High Availability', definition: 'Eliminating single points of failure across AZs with automated failover.', lessonId: 'LES-102', labId: 'cloud-az-autoscale', synonyms: ['multi-az'] },
  { id: 'cc-mr', term: 'Multi-Region Architecture', definition: 'Deploying workloads across distant geographic regions for latency or DR.', lessonId: 'LES-104', labId: 'cloud-dr-multicloud', synonyms: ['active-active'] },
  { id: 'cc-iam', term: 'IAM', definition: 'Identity and Access Management authenticating callers and evaluating policies.', lessonId: 'LES-103', labId: 'cloud-iam-security', synonyms: ['identity access management', 'entra id'] },
  { id: 'cc-lp', term: 'Least Privilege', definition: 'Granting only the minimum actions and resource scopes required to perform a job.', lessonId: 'LES-103', labId: 'cloud-iam-security', synonyms: ['scoped role'] },
  { id: 'cc-wi', term: 'Workload Identity', definition: 'Federating short-lived OIDC/pod tokens to cloud roles with zero static keys.', lessonId: 'LES-117', labId: 'cloud-iam-security', synonyms: ['irsa', 'managed identity'] },
  { id: 'cc-temp', term: 'Temporary Credentials', definition: 'Auto-expiring STS/token credentials replacing permanent access keys.', lessonId: 'LES-117', synonyms: ['sts token'] },
  { id: 'cc-kms', term: 'KMS', definition: 'Managed hardware-backed Key Management Service for encryption keys and rotation.', lessonId: 'LES-117', synonyms: ['key vault', 'cloud kms'] },
  { id: 'cc-sec', term: 'Secrets Manager', definition: 'Encrypted secrets vault providing auditing, IAM scoping, and automated rotation.', lessonId: 'LES-117', synonyms: ['secret manager'] },
  { id: 'cc-srm', term: 'Shared Responsibility Model', definition: 'Split security boundary: provider secures hardware/hypervisor; customer secures data/IAM/apps.', lessonId: 'LES-102', synonyms: ['shared responsibility'] },
  { id: 'cc-cspm', term: 'Cloud Security Posture', definition: 'Continuous automated auditing for public buckets, open ports, and weak IAM.', lessonId: 'LES-117', synonyms: ['cspm', 'security hub'] },
  { id: 'cc-iac', term: 'Infrastructure as Code', definition: 'Version-controlled declarative blueprints provisioning cloud resources repeatably.', lessonId: 'LES-108', labId: 'cloud-iac-finops', synonyms: ['iac', 'terraform', 'bicep'] },
  { id: 'cc-drift', term: 'Configuration Drift', definition: 'Mismatch between declared IaC blueprints and actual live cloud state.', lessonId: 'LES-108', labId: 'cloud-iac-finops', synonyms: ['state drift'] },
  { id: 'cc-dr', term: 'Cloud Disaster Recovery', definition: 'Tested regional recovery plans meeting defined RPO and RTO targets.', lessonId: 'LES-104', labId: 'cloud-dr-multicloud', synonyms: ['pilot light', 'warm standby'] },
];

export const CLOUD_CASE_STUDIES_20: CloudCaseStudyRef[] = [
  { id: 'ccs-01', title: 'Highly Available E-Commerce Platform (Hypothetical)', scenarioType: 'hypothetical', aws: 'ALB+ECS+RDS+S3', azure: 'AppGW+ContainerApps+SQL+Blob', gcp: 'CLB+CloudRun+CloudSQL+GCS', keyTradeoff: 'Multi-AZ ACID vs caching read scale', lessonId: 'LES-104' },
  { id: 'ccs-02', title: 'Global Video Streaming Platform (Hypothetical)', scenarioType: 'hypothetical', aws: 'S3+CloudFront+ECS', azure: 'Blob+FrontDoor+AKS', gcp: 'GCS+CloudCDN+GKE', keyTradeoff: 'CDN egress cost vs transcode latency', lessonId: 'LES-104' },
  { id: 'ccs-03', title: 'Cloud-Native Banking Application (Hypothetical)', scenarioType: 'hypothetical', aws: 'EKS+Aurora+KMS', azure: 'AKS+AzureSQL+KeyVault', gcp: 'GKE+Spanner+KMS', keyTradeoff: 'Strict CP consistency + audit trails', lessonId: 'LES-117' },
  { id: 'ccs-04', title: 'Serverless Image Processing Platform (Hypothetical)', scenarioType: 'hypothetical', aws: 'S3+SQS+Lambda', azure: 'Blob+Queue+Functions', gcp: 'GCS+PubSub+CloudRun', keyTradeoff: 'Cold-start bursts vs idle savings', lessonId: 'LES-102' },
  { id: 'ccs-05', title: 'Multi-Region API Platform (Hypothetical)', scenarioType: 'hypothetical', aws: 'Route53+GlobalAccel+DynamoDB', azure: 'FrontDoor+CosmosDB', gcp: 'GlobalLB+Spanner', keyTradeoff: 'Low RTT vs cross-region write sync', lessonId: 'LES-104' },
  { id: 'ccs-06', title: 'Cloud File Storage Service (Hypothetical)', scenarioType: 'hypothetical', aws: 'S3+Lifecycle+PresignedURL', azure: 'Blob+SAS+Tiers', gcp: 'GCS+SignedURL+Archive', keyTradeoff: 'Direct upload vs server bandwidth', lessonId: 'LES-103' },
  { id: 'ccs-07', title: 'Global Content Delivery Platform (Hypothetical)', scenarioType: 'hypothetical', aws: 'CloudFront+WAF+S3', azure: 'FrontDoor+WAF+Blob', gcp: 'CloudCDN+Armor+GCS', keyTradeoff: 'Cache hit ratio vs purge lag', lessonId: 'LES-102' },
  { id: 'ccs-08', title: 'Cloud Data Analytics Platform (Hypothetical)', scenarioType: 'hypothetical', aws: 'S3+Glue+Redshift', azure: 'ADLS+Synapse', gcp: 'GCS+Dataflow+BigQuery', keyTradeoff: 'Serverless scan cost vs reserved slots', lessonId: 'LES-103' },
  { id: 'ccs-09', title: 'Event-Driven Order Processing System (Hypothetical)', scenarioType: 'hypothetical', aws: 'EventBridge+SQS+ECS', azure: 'ServiceBus+ContainerApps', gcp: 'PubSub+CloudRun', keyTradeoff: 'At-least-once dedupe vs order', lessonId: 'LES-120' },
  { id: 'ccs-10', title: 'Managed Kubernetes Platform (Hypothetical)', scenarioType: 'hypothetical', aws: 'EKS+IRSA+ECR', azure: 'AKS+EntraID+ACR', gcp: 'GKE+WI+ArtifactReg', keyTradeoff: 'Control-plane ops vs flexibility', lessonId: 'LES-106' },
  { id: 'ccs-11', title: 'Multi-Tenant SaaS Application (Hypothetical)', scenarioType: 'hypothetical', aws: 'VPC+RDS+Organizations', azure: 'VNet+SQL+Subscriptions', gcp: 'VPC+CloudSQL+Projects', keyTradeoff: 'Pool cost vs silo blast radius', lessonId: 'LES-103' },
  { id: 'ccs-12', title: 'Secure Enterprise Landing Zone (Hypothetical)', scenarioType: 'hypothetical', aws: 'Organizations+ControlTower+TGW', azure: 'MgmtGroups+Policy+HubVNet', gcp: 'Org+Folders+SharedVPC', keyTradeoff: 'Central guardrails vs team speed', lessonId: 'LES-117' },
  { id: 'ccs-13', title: 'Disaster Recovery Architecture (Hypothetical)', scenarioType: 'hypothetical', aws: 'Backup+PilotLight+Route53', azure: 'SiteRecovery+GeoRedundant', gcp: 'BackupDR+GlobalLB', keyTradeoff: 'RPO/RTO tightness vs 2x standby cost', lessonId: 'LES-104' },
  { id: 'ccs-14', title: 'Cloud Machine Learning Platform (Hypothetical)', scenarioType: 'hypothetical', aws: 'S3+SageMaker+SpotGPU', azure: 'ADLS+AzureML+SpotGPU', gcp: 'GCS+VertexAI+SpotGPU', keyTradeoff: 'Preemptible savings vs checkpointing', lessonId: 'LES-102' },
  { id: 'ccs-15', title: 'GPU AI Inference Platform (Hypothetical)', scenarioType: 'hypothetical', aws: 'EKS+GPU+ASG', azure: 'AKS+GPU+ScaleSets', gcp: 'GKE+GPU/TPU+HPA', keyTradeoff: 'Warm VRAM cost vs cold model load', lessonId: 'LES-106' },
  { id: 'ccs-16', title: 'Cloud Real-Time Messaging Platform (Hypothetical)', scenarioType: 'hypothetical', aws: 'NLB+ECS+ElastiCache', azure: 'LB+ContainerApps+Redis', gcp: 'LB+GKE+Memorystore', keyTradeoff: 'Stateful socket draining on deploys', lessonId: 'LES-107' },
  { id: 'ccs-17', title: 'Global Database Architecture (Hypothetical)', scenarioType: 'hypothetical', aws: 'AuroraGlobal/DynamoGlobal', azure: 'CosmosDB Multi-Region', gcp: 'Spanner Multi-Region', keyTradeoff: 'Commit RTT vs strong global reads', lessonId: 'LES-104' },
  { id: 'ccs-18', title: 'Hybrid Cloud Enterprise System (Hypothetical)', scenarioType: 'hypothetical', aws: 'DirectConnect+TGW+VPN', azure: 'ExpressRoute+HubVNet', gcp: 'Interconnect+CloudVPN', keyTradeoff: 'Dedicated fiber SLA vs VPN cost', lessonId: 'LES-103' },
  { id: 'ccs-19', title: 'Multi-Cloud Resilient Application (Hypothetical)', scenarioType: 'hypothetical', aws: 'EKS+Terraform', azure: 'AKS+Terraform', gcp: 'GKE+Terraform', keyTradeoff: 'Portability vs dual-cloud ops tax', lessonId: 'LES-108' },
  { id: 'ccs-20', title: 'Cloud Cost-Optimised Application (Hypothetical)', scenarioType: 'hypothetical', aws: 'Spot+SavingsPlan+S3Endpoint', azure: 'Spot+Reserved+PrivateLink', gcp: 'Spot+CUD+PrivateAccess', keyTradeoff: 'Commitment savings vs flexibility', lessonId: 'LES-104' },
];

export const MULTI_CLOUD_MAPPINGS_26: MultiCloudMapEntry[] = [
  { category: 'Global Regions & AZs', aws: 'Regions & AZs', azure: 'Regions & Availability Zones', gcp: 'Regions & Zones', differenceNote: 'AZ counts and inter-AZ latency vary per region.' },
  { category: 'Virtual Machines', aws: 'EC2', azure: 'Virtual Machines', gcp: 'Compute Engine', differenceNote: 'GCP supports custom CPU/RAM shapes directly.' },
  { category: 'Serverless Containers', aws: 'ECS Fargate / App Runner', azure: 'Container Apps', gcp: 'Cloud Run', differenceNote: 'Cloud Run natively scales HTTP to zero quickly.' },
  { category: 'Managed Kubernetes', aws: 'EKS', azure: 'AKS', gcp: 'GKE', differenceNote: 'GKE Autopilot manages node sizing natively.' },
  { category: 'FaaS', aws: 'Lambda', azure: 'Azure Functions', gcp: 'Cloud Run functions', differenceNote: 'Execution timeouts, cold starts, and triggers differ.' },
  { category: 'Virtual Network', aws: 'VPC (AZ subnets)', azure: 'VNet', gcp: 'VPC (global, regional subnets)', differenceNote: 'GCP VPC spans globally; AWS VPC is regional.' },
  { category: 'Object Storage', aws: 'S3', azure: 'Blob Storage', gcp: 'Cloud Storage', differenceNote: 'Consistency, tier names, and egress pricing differ.' },
  { category: 'Block Storage', aws: 'EBS', azure: 'Managed Disks', gcp: 'Persistent Disk / Hyperdisk', differenceNote: 'IOPS decoupling and snapshot sharing vary.' },
  { category: 'Managed Relational', aws: 'RDS / Aurora', azure: 'Azure SQL / PostgreSQL', gcp: 'Cloud SQL / AlloyDB', differenceNote: 'Aurora/AlloyDB decouple distributed storage.' },
  { category: 'NoSQL / Key-Value', aws: 'DynamoDB', azure: 'Cosmos DB', gcp: 'Firestore / Bigtable', differenceNote: 'Cosmos supports multi-model APIs; Bigtable is wide-column.' },
  { category: 'Data Warehouse', aws: 'Redshift', azure: 'Synapse / Fabric', gcp: 'BigQuery', differenceNote: 'BigQuery is fully serverless slot-based OLAP.' },
  { category: 'Queue / Pub-Sub', aws: 'SQS / SNS', azure: 'Service Bus / Event Grid', gcp: 'Cloud Tasks / Pub/Sub', differenceNote: 'SQS is poll queue; Pub/Sub unifies push/pull.' },
  { category: 'Streaming', aws: 'Kinesis / MSK', azure: 'Event Hubs', gcp: 'Pub/Sub / Managed Kafka', differenceNote: 'MSK & Managed Kafka expose native Kafka wire API.' },
  { category: 'IAM', aws: 'AWS IAM', azure: 'Entra ID + Azure RBAC', gcp: 'Cloud IAM', differenceNote: 'GCP IAM inherits cleanly Org -> Folder -> Project.' },
  { category: 'KMS & Secrets', aws: 'KMS / Secrets Manager', azure: 'Key Vault', gcp: 'Cloud KMS / Secret Manager', differenceNote: 'Azure unifies keys, certs, and secrets in Key Vault.' },
  { category: 'IaC (Native)', aws: 'CloudFormation / CDK', azure: 'Bicep / ARM', gcp: 'Terraform / Config Connector', differenceNote: 'Terraform works across all three.' },
];

export const CLOUD_CERT_PATHS: CloudCertPath[] = [
  { provider: 'AWS', title: 'AWS Certified Cloud Practitioner (Prep Guide)', level: 'Foundational', note: 'Educational prep only; verify current exam code on AWS official site.', mappedLessons: ['LES-102', 'LES-103'] },
  { provider: 'AWS', title: 'AWS Certified Solutions Architect Associate (Prep Guide)', level: 'Associate', note: 'Educational prep only; not official certification or guarantee.', mappedLessons: ['LES-102', 'LES-103', 'LES-104'] },
  { provider: 'AWS', title: 'AWS Certified Developer / SysOps Associate (Prep Guide)', level: 'Associate', note: 'Educational prep only; verify official AWS blueprint.', mappedLessons: ['LES-105', 'LES-108', 'LES-109'] },
  { provider: 'AWS', title: 'AWS Certified Solutions Architect Professional (Prep Guide)', level: 'Professional', note: 'Educational prep only; verify official AWS blueprint.', mappedLessons: ['LES-104', 'LES-117', 'LES-118'] },
  { provider: 'Azure', title: 'Microsoft Azure Fundamentals (Prep Guide)', level: 'Foundational', note: 'Educational prep only; verify official Microsoft Learn code.', mappedLessons: ['LES-102', 'LES-103'] },
  { provider: 'Azure', title: 'Azure Administrator / Developer Associate (Prep Guide)', level: 'Associate', note: 'Educational prep only; verify official Microsoft Learn code.', mappedLessons: ['LES-106', 'LES-107', 'LES-108'] },
  { provider: 'Azure', title: 'Azure Solutions Architect Expert (Prep Guide)', level: 'Professional', note: 'Educational prep only; verify official Microsoft Learn code.', mappedLessons: ['LES-104', 'LES-117', 'LES-118'] },
  { provider: 'Google Cloud', title: 'Cloud Digital Leader (Prep Guide)', level: 'Foundational', note: 'Educational prep only; verify official Google Cloud guide.', mappedLessons: ['LES-102', 'LES-103'] },
  { provider: 'Google Cloud', title: 'Associate Cloud Engineer (Prep Guide)', level: 'Associate', note: 'Educational prep only; verify official Google Cloud guide.', mappedLessons: ['LES-105', 'LES-106', 'LES-107'] },
  { provider: 'Google Cloud', title: 'Professional Cloud Architect (Prep Guide)', level: 'Professional', note: 'Educational prep only; verify official Google Cloud guide.', mappedLessons: ['LES-104', 'LES-108', 'LES-117'] },
];

export const CLOUD_GLOSSARY_53: CloudGlossaryEntry[] = [
  { term: 'Cloud computing', definition: 'On-demand delivery of compute, storage, and managed services over a network.', lessonId: 'LES-102' },
  { term: 'Public cloud', definition: 'Shared multi-tenant infrastructure operated by providers like AWS, Azure, and GCP.', lessonId: 'LES-102' },
  { term: 'Private cloud', definition: 'Dedicated cloud infrastructure operated exclusively for one organization.', lessonId: 'LES-102' },
  { term: 'Hybrid cloud', definition: 'Connected mix of on-premises data centers and public cloud networks.', lessonId: 'LES-103' },
  { term: 'Multi-cloud', definition: 'Operating workloads intentionally across two or more public cloud providers.', lessonId: 'LES-104' },
  { term: 'IaaS', definition: 'Infrastructure as a Service: provider runs hardware; you manage OS and apps.', lessonId: 'LES-102' },
  { term: 'PaaS', definition: 'Platform as a Service: provider manages OS and runtime; you deploy app code.', lessonId: 'LES-102' },
  { term: 'SaaS', definition: 'Software as a Service: complete ready-to-use software delivered over the web.', lessonId: 'LES-102' },
  { term: 'FaaS', definition: 'Function as a Service: event-triggered short-lived functions scaling per request.', lessonId: 'LES-102' },
  { term: 'Region', definition: 'Independent geographic area containing multiple Availability Zones.', lessonId: 'LES-102' },
  { term: 'Availability zone', definition: 'Isolated data center fault domain inside one cloud region.', lessonId: 'LES-102' },
  { term: 'Edge location', definition: 'Global PoP caching content and routing DNS closer to users.', lessonId: 'LES-102' },
  { term: 'Virtual machine', definition: 'Software-emulated computer running its own guest OS via a hypervisor.', lessonId: 'LES-102' },
  { term: 'Hypervisor', definition: 'Layer partitioning physical CPU, RAM, and I/O across virtual machines.', lessonId: 'LES-102' },
  { term: 'Autoscaling', definition: 'Automatic horizontal adjustment of compute capacity from utilization signals.', lessonId: 'LES-104' },
  { term: 'Virtual private cloud', definition: 'Isolated virtual cloud network containing subnets, routes, and firewalls.', lessonId: 'LES-103' },
  { term: 'Virtual network', definition: 'Azure equivalent of an isolated private cloud network (VNet).', lessonId: 'LES-103' },
  { term: 'Subnet', definition: 'IP CIDR partition inside a VPC dividing public and private tiers.', lessonId: 'LES-103' },
  { term: 'CIDR', definition: 'Slash-prefix notation expressing IP network boundaries and host counts.', lessonId: 'LES-103' },
  { term: 'Route table', definition: 'Longest-prefix rules forwarding outbound packets from a subnet.', lessonId: 'LES-103' },
  { term: 'Internet gateway', definition: 'Public internet ingress/egress gateway attached to a VPC.', lessonId: 'LES-103' },
  { term: 'NAT gateway', definition: 'Outbound-only translation gateway for private subnets.', lessonId: 'LES-103' },
  { term: 'Security group', definition: 'Stateful virtual firewall governing instance/ENI ports and CIDRs.', lessonId: 'LES-103' },
  { term: 'Network ACL', definition: 'Stateless ordered allow/deny packet filter at subnet boundaries.', lessonId: 'LES-103' },
  { term: 'VPC peering', definition: 'Non-transitive private link routing between two virtual networks.', lessonId: 'LES-103' },
  { term: 'Transit gateway', definition: 'Hub-and-spoke router interconnecting many VPCs and on-prem links.', lessonId: 'LES-103' },
  { term: 'VPN', definition: 'Encrypted tunnel connecting private networks over the public internet.', lessonId: 'LES-103' },
  { term: 'Private endpoint', definition: 'Private VPC interface accessing cloud PaaS without public internet.', lessonId: 'LES-103' },
  { term: 'Object storage', definition: 'Flat HTTP-addressed blob store optimized for media and backups.', lessonId: 'LES-103' },
  { term: 'Block storage', definition: 'Low-latency raw disk volumes mounted to VMs and databases.', lessonId: 'LES-103' },
  { term: 'File storage', definition: 'Shared managed POSIX filesystem mounted by multiple compute nodes.', lessonId: 'LES-103' },
  { term: 'Storage lifecycle', definition: 'Automated policy transitioning or expiring aging objects to cheaper tiers.', lessonId: 'LES-103' },
  { term: 'Read replica', definition: 'Async copy of a database offloading read-heavy queries.', lessonId: 'LES-103' },
  { term: 'Managed database', definition: 'Provider-operated DB handling patching, backups, and standby failover.', lessonId: 'LES-103' },
  { term: 'Serverless', definition: 'Execution model abstracting server sizing and billing by usage.', lessonId: 'LES-102' },
  { term: 'Cold start', definition: 'Extra startup latency when initializing a scaled-from-zero container/function.', lessonId: 'LES-102' },
  { term: 'Container registry', definition: 'Managed store holding versioned, scanned container images.', lessonId: 'LES-105' },
  { term: 'Managed Kubernetes', definition: 'Provider-operated K8s control plane (EKS, AKS, GKE).', lessonId: 'LES-106' },
  { term: 'IAM', definition: 'Identity and Access Management authenticating users/services and enforcing policy.', lessonId: 'LES-103' },
  { term: 'RBAC', definition: 'Role-Based Access Control granting permissions via assigned roles.', lessonId: 'LES-117' },
  { term: 'Workload identity', definition: 'Short-lived federated pod/service credentials eliminating static keys.', lessonId: 'LES-117' },
  { term: 'Temporary credentials', definition: 'Auto-expiring tokens issued via STS or OIDC federation.', lessonId: 'LES-117' },
  { term: 'KMS', definition: 'Key Management Service encrypting data keys with audit and rotation.', lessonId: 'LES-117' },
  { term: 'Secrets manager', definition: 'Managed encrypted vault for API tokens and rotatable DB passwords.', lessonId: 'LES-117' },
  { term: 'Infrastructure as Code', definition: 'Declarative version-controlled blueprints provisioning cloud infra.', lessonId: 'LES-108' },
  { term: 'Configuration drift', definition: 'Divergence caused by manual edits outside declarative IaC.', lessonId: 'LES-108' },
  { term: 'Landing zone', definition: 'Baseline multi-account governance, identity, logging, and network template.', lessonId: 'LES-117' },
  { term: 'Well-Architected Framework', definition: 'Cloud review pillars covering reliability, security, cost, and performance.', lessonId: 'LES-102' },
  { term: 'FinOps', definition: 'Engineering practice aligning cloud architecture decisions with unit costs.', lessonId: 'LES-104' },
  { term: 'Rightsizing', definition: 'Matching instance/DB shapes to real observed CPU and memory demand.', lessonId: 'LES-104' },
  { term: 'RPO', definition: 'Recovery Point Objective: maximum tolerable data-loss time window.', lessonId: 'LES-104' },
  { term: 'RTO', definition: 'Recovery Time Objective: maximum tolerable downtime during recovery.', lessonId: 'LES-104' },
  { term: 'Disaster recovery', definition: 'Tested regional backup, failover, and restoration procedure.', lessonId: 'LES-104' },
];

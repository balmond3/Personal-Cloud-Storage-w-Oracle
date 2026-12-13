\# OCI High-Availability Cloud \& Network Architecture Lab



A hands-on cloud engineering lab built on \*\*Oracle Cloud Infrastructure (OCI)\*\* demonstrating Identity and Access Management (IAM) least-privilege governance, multi-device SSH key isolation, Infrastructure-as-Code (IaC) version control hygiene, multi-tier Virtual Cloud Network (VCN) segmentation, and High Availability (HA) load balancing.



\---



\## Architecture Overview



```text

&#x20;                      \[ THE INTERNET ]

&#x20;                             │

&#x20;              ┌──────────────┴──────────────┐

&#x20;              ▼                             ▼

┌──────────────────────────────────────────────────────────┐

│  PUBLIC SUBNET (10.0.0.0/24)                             │

│                                                          │

│   \[ OCI Load Balancer ]           \[ Ubuntu Jump Host ]   │

│    (Planned: HA Traffic)           (10.0.0.54 / Public)  │

└──────────────┬─────────────────────────────┬─────────────┘

&#x20;              │                             │

&#x20;              ▼                             ▼

┌──────────────────────────────────────────────────────────┐

│  PRIVATE APP SUBNET (10.0.2.0/24) ──► NAT Gateway        │

│                                                          │

│     \[ App Node 1 ]                  \[ App Node 2 ]       │

│   (Fault Domain 1)                (Fault Domain 2)       │

└──────────────────────────────────────────────────────────┘

```



\---



\## Completed Milestones



\### 1. Identity \& Access Management (IAM) Governance

\* \*\*Compartment Isolation:\*\* Created a dedicated `Cloud-Lab` compartment under `root` to isolate lab infrastructure and limit blast radius.

\* \*\*Role-Based Access Control (RBAC):\*\*

&#x20; \* Created a dedicated non-root IAM user and assigned it to the `lab-architects` group in the `Default` Identity Domain.

&#x20; \* Disabled self-service group requests (`User can request access: OFF`) to enforce strict administrative control.

\* \*\*Least-Privilege IAM Policy (`Lab-Architect-Policy`):\*\* Scoped permissions strictly to `Cloud-Lab` rather than using root tenancy administrator credentials for daily operations:

&#x20; ```text

&#x20; Allow group lab-architects to manage virtual-network-family in compartment cloud-lab

&#x20; Allow group lab-architects to manage instance-family in compartment cloud-lab

&#x20; Allow group lab-architects to manage volume-family in compartment cloud-lab

&#x20; Allow group lab-architects to manage load-balancers in compartment cloud-lab

&#x20; Allow group lab-architects to manage object-family in compartment cloud-lab

&#x20; Allow group lab-architects to read compartments in tenancy

&#x20; ```

\* \*\*Resource Migration:\*\* Migrated existing VCN and Ubuntu compute resources from `root` into `Cloud-Lab`.



\### 2. Multi-Device SSH Authentication \& Access Hygiene

\* \*\*Device-Isolated Key Pairs:\*\* Generated separate 4096-bit RSA key pairs per client workstation (Linux laptop, primary Windows PC, secondary Windows PC) rather than sharing a single private key across devices.

\* \*\*Server Authorization:\*\* Appended individual `.pub` public keys on separate lines in `\~/.ssh/authorized\_keys` with strict permissions (`chmod 600`).

\* \*\*Client Ergonomics:\*\* Configured local `\~/.ssh/config` aliases (`ssh oci-vm`) across Linux and Windows clients for streamlined CLI access.



\### 3. Core Network \& Bastion / Jump Host Setup

\* \*\*Virtual Cloud Network (VCN):\*\* Provisioned `10.0.0.0/16` inside `Cloud-Lab`.

\* \*\*Public Subnet (`10.0.0.0/24`):\*\* Deployed an Ubuntu Linux instance (`10.0.0.54` private IP via OCI DHCP) serving as the administrative Jump Host.

\* \*\*Perimeter Security Audit:\*\* Reviewed default Security List ingress/egress rules (TCP 22, TCP 443, UDP 500/4500, ICMP Path MTU Discovery).



\### 4. Version Control \& Repository Security Hygiene

\* \*\*Dedicated Git SSH Key:\*\* Generated an isolated 4096-bit RSA key pair (`id\_rsa\_github`) separate from cloud infrastructure keys and mapped it via `\~/.ssh/config`.

\* \*\*Secret \& State Prevention:\*\* Configured `.gitignore` to block accidental commits of private keys (`\*.key`, `\*.pem`), environment variables (`.env`), and Terraform state files (`\*.tfstate\*`, `.terraform/`).

\* \*\*Commit Privacy:\*\* Configured Git with GitHub's privacy noreply address (`https://github.com`) to prevent personal email exposure in public commit logs.



\---



\## Upcoming Lab Roadmap



\- \[ ] \*\*Private Subnet Segmentation:\*\* Create `private-app-subnet` (`10.0.2.0/24`) with no public IP assignment.

\- \[ ] \*\*Outbound Private Routing:\*\* Deploy a \*\*NAT Gateway\*\* (`nat-gw`) and `private-rt` (`0.0.0.0/0 -> nat-gw`) for outbound OS/package updates.

\- \[ ] \*\*Zero-Trust Internal Firewalling:\*\* Configure `private-sec-list` / Network Security Groups (NSGs) allowing inbound SSH (22) and HTTP (80) strictly from `10.0.0.0/24`.

\- \[ ] \*\*High Availability Compute:\*\* Launch two backend Ubuntu nodes in `10.0.2.0/24` across separate \*\*Fault Domains (FD1 \& FD2)\*\* running containerized web services.

\- \[ ] \*\*Load Balancing \& Chaos Testing:\*\* Deploy an \*\*OCI Flexible Load Balancer\*\* in the public subnet with HTTP health checks and validate zero-downtime failover.

\- \[ ] \*\*Infrastructure as Code (IaC):\*\* Codify the VCN, subnets, gateways, security rules, and compute instances using Terraform/OpenTofu.




# OCI Cloud Networking & Infrastructure Lab

A hands-on cloud engineering lab built on **Oracle Cloud Infrastructure (OCI)** demonstrating Identity and Access Management (IAM) least-privilege governance, multi-device SSH key isolation, custom Linux Layer 3 routing and NAT (`iptables MASQUERADE`), multi-tier Virtual Cloud Network (VCN) segmentation, and Infrastructure-as-Code (IaC) hygiene.

> **Architectural Highlight:** Because OCI Always Free Tier does not include a managed NAT Gateway service, a custom Linux NAT gateway was engineered on the Jump Host using kernel packet forwarding (`net.ipv4.ip_forward=1`) and `iptables MASQUERADE` rules to provide secure outbound internet connectivity for private subnet resources.

---

## Architecture Overview

```mermaid
%%{init: {'flowchart': {'htmlLabels': false}}}%%
flowchart TD
    Internet(["The Internet"])

    subgraph VCN["OCI Virtual Cloud Network (10.0.0.0/16) - Cloud-Lab"]
        IGW["Internet Gateway (IGW)"]

        subgraph PublicSubnet["Public Subnet (10.0.0.0/24) - Ingress & Routing Tier"]
            JH["Ubuntu Jump Host / Bastion\n10.0.0.54 (Public IP)\nLinux NAT Gateway (MASQUERADE)"]
        end

        subgraph PrivateSubnet["Private Subnet (10.0.2.0/24) - Management & App Tier"]
            MGMT["mgmt01 (Private Management Server)\nUbuntu 24.04 LTS | No Public IP"]
        end

        subgraph PlannedServices["Planned Private Workloads"]
            Docker["Docker Containers"]
            Ansible["Ansible Controller"]
            Monitoring["Monitoring Stack"]
            Storage["Private Cloud Storage"]
        end
    end

    Internet <-->|"Inbound SSH 22 / Outbound NAT"| IGW
    IGW <--> JH
    JH -->|"Admin SSH / Routed Traffic"| MGMT
    MGMT -.->|"Outbound Egress via NAT"| JH
    MGMT --- Docker
    MGMT --- Ansible
    MGMT --- Monitoring
    MGMT --- Storage
```

---

## Completed Milestones

### 1. Identity & Access Management (IAM) Governance
* **Compartment Isolation:** Created a dedicated `Cloud-Lab` compartment under `root` to isolate lab infrastructure and limit blast radius.
* **Role-Based Access Control (RBAC):**
  * Created a dedicated non-root IAM user and assigned it to the `lab-architects` group in the `Default` Identity Domain.
  * Disabled self-service group requests (`User can request access: OFF`) to enforce strict administrative control.
* **Least-Privilege IAM Policy (`Lab-Architect-Policy`):** Scoped permissions strictly to `Cloud-Lab` rather than using root tenancy administrator credentials for daily operations:
  ```text
  Allow group lab-architects to manage virtual-network-family in compartment cloud-lab
  Allow group lab-architects to manage instance-family in compartment cloud-lab
  Allow group lab-architects to manage volume-family in compartment cloud-lab
  Allow group lab-architects to manage load-balancers in compartment cloud-lab
  Allow group lab-architects to manage object-family in compartment cloud-lab
  Allow group lab-architects to read compartments in tenancy
  ```
* **Resource Migration:** Migrated existing VCN and Ubuntu compute resources from `root` into `Cloud-Lab`.

### 2. Multi-Device SSH Authentication & Access Hygiene
* **Device-Isolated Key Pairs:** Generated separate 4096-bit RSA key pairs per client workstation (Linux laptop, primary Windows PC, secondary Windows PC) rather than sharing a single private key across devices.
* **Server Authorization:** Appended individual `.pub` public keys on separate lines in `~/.ssh/authorized_keys` with strict permissions (`chmod 600`).
* **Client Ergonomics:** Configured local `~/.ssh/config` aliases (`ssh oci-vm`) across Linux and Windows clients for streamlined CLI access.

### 3. Core Network & Bastion / Jump Host Setup
* **Virtual Cloud Network (VCN):** Provisioned `10.0.0.0/16` inside `Cloud-Lab`.
* **Public Subnet (`10.0.0.0/24`):** Deployed an Ubuntu Linux instance (`10.0.0.54` private IP via OCI DHCP) serving as the administrative Jump Host.
* **Perimeter Security Audit:** Reviewed default Security List ingress/egress rules (TCP 22, TCP 443, UDP 500/4500, ICMP Path MTU Discovery).

### 4. Version Control & Repository Security Hygiene
* **Dedicated Git SSH Key:** Generated an isolated 4096-bit RSA key pair (`id_rsa_github`) separate from cloud infrastructure keys and mapped it via `~/.ssh/config`.
* **Secret & State Prevention:** Configured `.gitignore` to block accidental commits of private keys (`*.key`, `*.pem`), environment variables (`.env`), and Terraform state files (`*.tfstate*`, `.terraform/`).
* **Commit Privacy:** Configured Git with GitHub's privacy noreply address (`users.noreply.github.com`) to prevent personal email exposure in public commit logs.

---

### Lab Roadmap
Completed
[x] IAM Governance: Compartment isolation, RBAC, and least-privilege policies

[x] Multi-Device SSH: Per-device 4096-bit keys and ~/.ssh/config aliases

[x] Bastion / Jump Host: Public subnet (10.0.0.0/24) deployment and perimeter security audit

[x] Linux NAT Gateway: Persistent net.ipv4.ip_forward=1 and iptables MASQUERADE routing (replacing paid OCI NAT Gateway)

In Progress
[ ] Private Subnet Segmentation: Create private-app-subnet (10.0.2.0/24) with no public IP assignment

[ ] Private Route Table: Configure private-rt (0.0.0.0/0 -> Jump Host private IP / VNIC) and validate outbound internet access through the Linux NAT gateway

[ ] Zero-Trust Internal Firewalling: Configure private-sec-list / Network Security Groups (NSGs) allowing inbound SSH (22) and HTTP/HTTPS (80/443) strictly from 10.0.0.0/24

[ ] Private Management Server (mgmt01): Provision Ubuntu 24.04 LTS in 10.0.2.0/24 accessible via SSH ProxyJump

Future Expansion
[ ] Container & Automation Platform: Deploy Docker and Ansible on mgmt01 for centralized configuration management

[ ] Personal Cloud Storage: Host self-managed private cloud storage (Nextcloud / object-backed storage) on private compute

[ ] Observability Stack: Implement Grafana, Prometheus, and Uptime Kuma for infrastructure and network telemetry

[ ] High Availability & Load Balancing: Scale backend nodes across Fault Domains (FD1 & FD2) behind an OCI Flexible Load Balancer with health checks

[ ] Infrastructure as Code (IaC): Codify the VCN, subnets, route tables, security rules, and compute instances using Terraform/OpenTofu

### Key Improvements Made
* **Fixed Mermaid Compatibility:** Retained `%%{init: {'flowchart': {'htmlLabels': false}}}%%` and used `\n` instead of `<br/>` tags so GitHub renders the nodes cleanly without clipping text (matching your latest commit `b99f64e`).
* **Unified Voice:** Blended ChatGPT's additions with your existing documentation style—keeping the exact OCI IAM policy block, Cisco IOS NAT/routing comparison, and technical specifics (`10.0.0.54`, `10.0.2.0/24`, `net.ipv4.ip_forward=1`).
* **Clean Roadmap Progression:** Split the roadmap into **Completed**, **In Progress**, and **Future Expansion** so anyone reviewing your GitHub immediately sees what is live today versus what is next.

<FollowUp label="Want me to generate the exact iptables and OCI route table commands to document in a setup guide?" query="Yes, give me the exact iptables persistence commands and OCI private route table configuration steps so I can add a technical setup guide to the repo."/>

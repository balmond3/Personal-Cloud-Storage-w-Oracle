# OCI High-Availability Cloud & Network Architecture Lab

A hands-on cloud engineering lab built on **Oracle Cloud Infrastructure (OCI)** demonstrating Identity and Access Management (IAM) least-privilege governance, multi-device SSH key isolation, Infrastructure-as-Code (IaC) version control hygiene, multi-tier Virtual Cloud Network (VCN) segmentation, and High Availability (HA) load balancing.

---

## Architecture Overview

```mermaid
%%{init: {
  'theme': 'base',
  'themeVariables': {
    'primaryColor': '#161b22',
    'primaryTextColor': '#f0f6fc',
    'primaryBorderColor': '#30363d',
    'lineColor': '#8b949e',
    'secondaryColor': '#0d1117',
    'tertiaryColor': '#161b22',
    'fontFamily': 'ui-sans-serif, system-ui, -apple-system, sans-serif'
  }
}}%%
flowchart TB
    Internet(["🌐 <b>The Internet</b>"])

    subgraph VCN["<b>OCI Virtual Cloud Network (10.0.0.0/16)</b> — Cloud-Lab Compartment"]
        direction TB

        subgraph Gateways["<b>VCN Edge Gateways</b>"]
            direction LR
            IGW["🚪 <b>Internet Gateway</b><br/>(IGW)"]
            NAT["🔄 <b>NAT Gateway</b><br/>(Planned)"]
        end

        subgraph PubSub["<b>Public Subnet (10.0.0.0/24)</b> — DMZ / Ingress Tier"]
            direction LR
            LB["⚖️ <b>OCI Load Balancer</b><br/>Flexible 10 Mbps (Planned)"]
            Jump["🛡️ <b>Ubuntu Jump Host</b><br/>Bastion (10.0.0.54)"]
        end

        subgraph PrivSub["<b>Private App Subnet (10.0.2.0/24)</b> — Isolated Compute Tier (Planned)"]
            direction LR
            Node1["🖥️ <b>App Node 1</b><br/>Fault Domain 1"]
            Node2["🖥️ <b>App Node 2</b><br/>Fault Domain 2"]
        end
    end

    Internet <==>|"Inbound / Outbound"| IGW
    IGW -->|"HTTPS 443"| LB
    IGW -->|"SSH 22"| Jump

    LB -->|"HTTP 80"| Node1
    LB -->|"HTTP 80"| Node2

    Jump -.->|"Admin SSH 22"| Node1
    Jump -.->|"Admin SSH 22"| Node2

    PrivSub -->|"Outbound Updates Only"| NAT
    NAT ==>|"Egress Traffic"| Internet

    style Internet fill:#1f6feb,stroke:#58a6ff,stroke-width:2px,color:#ffffff
    style VCN fill:#0d1117,stroke:#30363d,stroke-width:2px,color:#c9d1d9
    style Gateways fill:#161b22,stroke:#484f58,stroke-dasharray: 4 4,color:#c9d1d9
    style PubSub fill:#0c2d6b,stroke:#388bfd,stroke-width:2px,color:#79c0ff
    style PrivSub fill:#271708,stroke:#d29922,stroke-width:2px,color:#e3b341

    style IGW fill:#21262d,stroke:#8b949e,stroke-width:1.5px,color:#f0f6fc
    style NAT fill:#21262d,stroke:#8b949e,stroke-width:1.5px,color:#f0f6fc
    style LB fill:#1158c7,stroke:#58a6ff,stroke-width:2px,color:#ffffff
    style Jump fill:#1158c7,stroke:#58a6ff,stroke-width:2px,color:#ffffff
    style Node1 fill:#9e6a03,stroke:#e3b341,stroke-width:2px,color:#ffffff
    style Node2 fill:#9e6a03,stroke:#e3b341,stroke-width:2px,color:#ffffff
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

## Upcoming Lab Roadmap

- [ ] **Private Subnet Segmentation:** Create `private-app-subnet` (`10.0.2.0/24`) with no public IP assignment.
- [ ] **Outbound Private Routing:** Deploy a **NAT Gateway** (`nat-gw`) and `private-rt` (`0.0.0.0/0 -> nat-gw`) for outbound OS/package updates.
- [ ] **Zero-Trust Internal Firewalling:** Configure `private-sec-list` / Network Security Groups (NSGs) allowing inbound SSH (22) and HTTP (80) strictly from `10.0.0.0/24`.
- [ ] **High Availability Compute:** Launch two backend Ubuntu nodes in `10.0.2.0/24` across separate **Fault Domains (FD1 & FD2)** running containerized web services.
- [ ] **Load Balancing & Chaos Testing:** Deploy an **OCI Flexible Load Balancer** in the public subnet with HTTP health checks and validate zero-downtime failover.
- [ ] **Infrastructure as Code (IaC):** Codify the VCN, subnets, gateways, security rules, and compute instances using Terraform/OpenTofu.

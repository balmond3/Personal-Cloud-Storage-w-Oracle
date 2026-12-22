<img width="1707" height="1145" alt="image" src="https://github.com/user-attachments/assets/d8c7049f-04f7-4a06-8f09-ee48586cac98" /># Personal Cloud Storage with Oracle Cloud Infrastructure

A hands-on hybrid cloud and networking lab focused on building private, self-hosted file storage while developing practical Linux administration, cloud networking, security, containerization, and disaster-recovery skills.

> **Project status:** Active learning lab. Nextcloud is running on a Linux Mint laptop, with private access tested through WireGuard and SSH port forwarding. Backup creation has been practiced; a full restore has not yet been verified. This is not presented as a production-ready deployment.

## Architecture

The project currently uses two connected environments:

**Oracle Cloud Infrastructure (OCI)**
- A public-subnet Ubuntu jump host provides SSH bastion access, IPv4 forwarding, and source NAT for a private subnet.
- A private Ubuntu VM runs Docker and an Nginx test container. It is accessed using SSH ProxyJump and has no directly assigned public IP.
- OCI route tables and Security Lists control traffic between subnets and to external destinations.
- The jump host is the WireGuard hub for private connectivity to home-hosted services.

**Home lab**
- A Linux Mint laptop hosts Nextcloud, MariaDB, and Redis using Docker Compose, with persistent application and data storage.
- A Windows development PC connects to Linux Mint over the home LAN and accesses Nextcloud through SSH local port forwarding.
- A mobile WireGuard peer has also accessed Nextcloud through the OCI hub.

### Logical network paths

<img width="1707" height="1145" alt="image" src="https://github.com/user-attachments/assets/24828ee0-f341-45f5-8ad7-2939f74a3924" />


```text
                        Internet
                           |
                 OCI public jump host
                 SSH bastion / NAT / WireGuard hub
                    /                  \
          OCI private subnet        WireGuard tunnel
                 |                        |
          Private Ubuntu VM          Linux Mint laptop (home)
          Docker + Nginx             Docker Compose
          host :8080 -> :80          Nextcloud + MariaDB + Redis
                                           |
                                SSH tunnel over home LAN
                                           |
                                  Windows development PC
```

The OCI Nginx lab and the Linux Mint Nextcloud deployment are **separate workloads**. The OCI private VM is not currently claimed as the Nextcloud host.

## Technology stack

- **Cloud:** Oracle Cloud Infrastructure, VCN, public/private subnets, route tables, Security Lists, Compute monitoring
- **Systems:** Ubuntu Linux, Linux Mint, Windows, OpenSSH
- **Networking:** IPv4 routing, NAT/MASQUERADE, iptables/nftables, WireGuard, SSH ProxyJump and local port forwarding
- **Containers:** Docker Engine, Docker Compose, Docker bridge networking, Nginx
- **Storage application:** Nextcloud, MariaDB, Redis
- **Diagnostics and backups:** tcpdump, curl, ping, iproute2, rsync, mariadb-dump, tar, SHA-256 checksums

## Verified milestones

### 1. OCI private networking and remote administration
- Configured SSH aliases and ProxyJump to administer the private Ubuntu VM without copying the client private key onto the jump host.
- Enabled Linux IPv4 forwarding and configured MASQUERADE and stateful forwarding rules on the jump host.
- Corrected the private subnet's OCI route-table association, restoring outbound connectivity through the NAT instance.
- Verified outbound HTTPS and NAT translation after a jump-host reboot.

### 2. Layered network troubleshooting
- Diagnosed an HTTP/TCP 80 timeout using `tcpdump`, route inspection, and OCI Network Path Analyzer.
- Identified a Security List ingress denial on the jump-host path, added a source-restricted rule, and confirmed an HTTP response afterward.
- Compared OCI routing/security decisions with Linux forwarding, firewall, and NAT processing.

### 3. Docker and Nginx on OCI
- Installed Docker Engine on the private Ubuntu VM and verified it with `hello-world`.
- Deployed an Nginx container with host TCP 8080 mapped to container TCP 80.
- Verified HTTP responses locally and from the jump host after adjusting a restricted OCI ingress rule.
- Inspected `docker0`, virtual Ethernet interfaces, container IP addressing, bridge forwarding entries, DNAT/MASQUERADE rules, and packet counters.
- Reviewed VM-level resource metrics through OCI monitoring.

### 4. WireGuard hybrid connectivity
- Established a WireGuard tunnel between the home Linux Mint laptop and OCI jump host.
- Verified tunnel handshakes, packet transfers, and ICMP connectivity.
- Extended the hub-and-spoke design to a mobile peer and troubleshot peer-to-peer forwarding and `AllowedIPs` return-path behavior.
- Chose a private-access approach rather than directly publishing Nextcloud to the public internet.

### 5. Nextcloud on Linux Mint
- Deployed a Docker Compose stack containing Nextcloud, MariaDB, and Redis with persistent storage.
- Troubleshot a failed bind to the WireGuard interface when the interface lacked its assigned tunnel address.
- Restored the interface, restarted the stack, and verified application HTTP responses over the tunnel.
- Successfully opened Nextcloud from Windows through an SSH local tunnel to the Linux Mint laptop, without installing WireGuard on Windows.
- Successfully accessed the Nextcloud interface from a mobile browser over WireGuard.

### 6. Backup practice
- Exported the MariaDB database with `mariadb-dump`.
- Used `rsync` to copy persistent application and data files.
- Created a compressed archive and SHA-256 checksum, then copied the backup to removable storage.
- **Not yet verified:** A complete restore into an isolated test environment.

## Troubleshooting highlights

| Symptom | Investigation and lesson |
| --- | --- |
| Private VM had no internet | The custom OCI route table existed but was not associated with the private subnet. |
| SSH returned `Permission denied (publickey)` | Corrected the client-side identity-file path; TCP reachability and SSH authentication are different checks. |
| HTTP timed out while HTTPS worked | Packet capture and OCI Network Path Analyzer exposed a security-rule issue; validated a restricted fix. |
| Nginx worked locally but not from the jump host | Added a source-restricted OCI ingress rule for the published host port. |
| Nextcloud failed to bind to its WireGuard address | Recovered the tunnel interface address before restarting Docker Compose. |
| Mobile peer reached the hub but not Nextcloud | Adjusted hub forwarding and laptop WireGuard `AllowedIPs` to support the return path. |
| Windows lacked a WireGuard route | Used SSH local port forwarding over the LAN to access the private Nextcloud listener. |

## Current limitations and roadmap

- [x] OCI jump host, private VM, SSH ProxyJump, and NAT
- [x] Docker/Nginx networking lab on the private VM
- [x] WireGuard connectivity between OCI and Linux Mint
- [x] Docker Compose Nextcloud stack on Linux Mint
- [x] Nextcloud browser access through Windows SSH tunneling
- [x] Initial database, file, archive, and checksum backup workflow
- [ ] Perform and document a full Nextcloud restore test
- [ ] Verify backup consistency, scheduled backups, and retention
- [ ] Test file uploads/downloads and access reliability across reboots
- [ ] Verify WireGuard, firewall, and Compose persistence after restarts
- [ ] Review public SSH exposure, firewall rules, secrets, and credential rotation
- [ ] Introduce Terraform for infrastructure provisioning
- [ ] Introduce Ansible for repeatable system configuration
- [ ] Evaluate future storage migration and OCI A1 Ampere capacity

## Security and documentation practices

This repository should contain **sanitized examples only**. Do not commit SSH or WireGuard private keys, `.env` secrets, database passwords, live public endpoints, personal paths, or raw configuration files containing credentials. Replace environment-specific identifiers with placeholders.

This README summarizes demonstrated milestones; the learning journals contain detailed command breakdowns, failures, troubleshooting evidence, and Cisco IOS comparisons. Planned work is deliberately separated from verified results.

## What this project demonstrates

A progression from basic Linux administration to troubleshooting real network paths across cloud routing, host firewalls, VPN tunnels, Docker networks, application access, and backup processes. The next priority is proving recovery and improving repeatability and security.

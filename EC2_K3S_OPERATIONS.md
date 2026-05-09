# EC2 k3s Operations

Use this guide to manage the D3 frontend dashboard workload on the AWS EC2 k3s server.

## Cluster Basics

From your laptop, SSH to the EC2 server as the `ubuntu` user. Replace `EC2_PUBLIC_IP` with the instance IP you were given.

```bash
ssh ubuntu@EC2_PUBLIC_IP
```

Or add an SSH config entry (recommended) and use the `ec2` host alias:

```sshconfig
Host ec2
	HostName EC2_PUBLIC_IP
	User ubuntu
	IdentityFile ~/.ssh/id_ed25519
	IdentitiesOnly yes
```

Shared values (replace placeholders):

```text
EC2 public IP: EC2_PUBLIC_IP
Kubernetes namespace: d2
Argo CD namespace: argocd
Argo CD app: d3-frontend-dashboard
Frontend deployment: d3-frontend
Frontend service: d3-frontend
Public URL: https://medipulse.life/
```

After you are logged into the EC2 server, run the rest of the server commands directly. Use `sudo kubectl` unless you have copied the kubeconfig for your user.

## Check Status

```bash
sudo kubectl get applications -n argocd
sudo kubectl get app d3-frontend-dashboard -n argocd
sudo kubectl get deploy,svc,pod -n d2 -l app=d3-frontend
sudo kubectl get ingress -n d2
```

## Logs

Follow frontend logs:

```bash
sudo kubectl logs -n d2 deploy/d3-frontend -f --tail=100
```

Show previous logs if the container restarted:

```bash
sudo kubectl logs -n d2 deploy/d3-frontend --previous --tail=100
```

Describe the frontend pod and recent events:

```bash
sudo kubectl describe pod -n d2 -l app=d3-frontend
sudo kubectl get events -n d2 --sort-by=.lastTimestamp | tail -80
```

## Restart Or Sync

Restart frontend:

```bash
sudo kubectl rollout restart deployment/d3-frontend -n d2
sudo kubectl rollout status deployment/d3-frontend -n d2 --timeout=300s
```

Ask Argo CD to refresh and reconcile frontend. The app has automated sync enabled.

```bash
sudo kubectl annotate app d3-frontend-dashboard -n argocd argocd.argoproj.io/refresh=hard --overwrite
sudo kubectl get app d3-frontend-dashboard -n argocd
```

## Open ArgoCD And Grafana UIs

ArgoCD and Grafana are kept private. Do not expose them with AWS security group rules. Use SSH port forwarding from your laptop and keep the tunnel terminal open while using the UI.

### ArgoCD

Run this from your laptop (replace `EC2_PUBLIC_IP`):

```bash
ssh -L 18443:127.0.0.1:18443 ubuntu@EC2_PUBLIC_IP "sudo kubectl -n argocd port-forward svc/argocd-server 18443:443 --address 127.0.0.1"
```

Open:

```text
https://localhost:18443
```

Login:

```text
Username: admin
Password: value from the command below
```

Read the ArgoCD admin password. Log in to the EC2 server and run:

```bash
sudo kubectl -n argocd get secret argocd-initial-admin-secret -o jsonpath='{.data.password}' | base64 -d; echo
```

If local port `18443` is already in use, use `18444` instead:

```bash
ssh -L 18444:127.0.0.1:18444 ubuntu@EC2_PUBLIC_IP "sudo kubectl -n argocd port-forward svc/argocd-server 18444:443 --address 127.0.0.1"
```

Then open:

```text
https://localhost:18444
```

### Grafana

Run this from your laptop (replace `EC2_PUBLIC_IP`):

```bash
ssh -L 13000:127.0.0.1:13000 ubuntu@EC2_PUBLIC_IP "sudo kubectl -n monitoring port-forward svc/monitoring-grafana 13000:80 --address 127.0.0.1"
```

Open:

```text
http://localhost:13000
```

Read Grafana credentials from the server. Log in to the EC2 server and run:

```bash
sudo kubectl -n monitoring get secret monitoring-grafana -o jsonpath='{.data.admin-user}' | base64 -d; echo
sudo kubectl -n monitoring get secret monitoring-grafana -o jsonpath='{.data.admin-password}' | base64 -d; echo
```

If local port `13000` is already in use, use `13001` instead:

```bash
ssh -L 13001:127.0.0.1:13001 ubuntu@EC2_PUBLIC_IP "sudo kubectl -n monitoring port-forward svc/monitoring-grafana 13001:80 --address 127.0.0.1"
```

Then open:

```text
http://localhost:13001
```

## Health Checks

Public frontend check:

```bash
curl -I https://medipulse.life/
```

Internal cluster check:

```bash
sudo kubectl run frontend-health-check --rm -i --restart=Never --image=curlimages/curl:8.17.0 -- curl -fsS -I http://d3-frontend.d2.svc.cluster.local:3000/
```

## Database Access For Local Tools

The databases are not exposed publicly. The EC2 server runs persistent localhost-only forwarding services:

```text
EC2 127.0.0.1:15432 -> Kubernetes svc/d2-postgres:5432
EC2 127.0.0.1:18086 -> Kubernetes svc/d2-influxdb:8086
```

Recommended developer tunnel from laptop:

```bash
ssh -N -L 15432:127.0.0.1:15432 -L 18086:127.0.0.1:18086 ubuntu@52.77.254.88
```

PostgreSQL settings for DBeaver/TablePlus/pgAdmin:

```text
Host: 127.0.0.1
Port: 15432
Database: d2_vitals
Username: value of DB_USER from d2-secrets
Password: value of DB_PASSWORD from d2-secrets
```

InfluxDB settings:

```text
URL: http://127.0.0.1:18086
Org: d2
Bucket: vitals
Username: value of INFLUX_ADMIN_USER from d2-secrets
Password: value of INFLUX_ADMIN_PASSWORD from d2-secrets
Token: value of INFLUX_TOKEN from d2-secrets
```

Read credentials from the EC2 server:

```bash
sudo kubectl -n d2 get secret d2-secrets -o jsonpath='{.data.DB_USER}' | base64 -d; echo
sudo kubectl -n d2 get secret d2-secrets -o jsonpath='{.data.DB_NAME}' | base64 -d; echo
sudo kubectl -n d2 get secret d2-secrets -o jsonpath='{.data.DB_PASSWORD}' | base64 -d; echo
sudo kubectl -n d2 get secret d2-secrets -o jsonpath='{.data.INFLUX_ADMIN_USER}' | base64 -d; echo
sudo kubectl -n d2 get secret d2-secrets -o jsonpath='{.data.INFLUX_ADMIN_PASSWORD}' | base64 -d; echo
sudo kubectl -n d2 get secret d2-secrets -o jsonpath='{.data.INFLUX_TOKEN}' | base64 -d; echo
```

## Useful Debug Commands

```bash
sudo kubectl top pods -n d2
sudo kubectl describe app d3-frontend-dashboard -n argocd
sudo kubectl get deploy/d3-frontend -n d2 -o yaml
```

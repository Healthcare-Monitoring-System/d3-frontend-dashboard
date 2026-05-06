# EC2 k3s Operations

Use this guide to manage the D3 frontend dashboard on the AWS EC2 k3s server.

## Cluster Basics

From your laptop, enter the EC2 server once:

```bash
ssh ec2
```

Shared values:

```text
EC2 public IP: 52.77.254.88
Kubernetes namespace: d2
Argo CD namespace: argocd
Argo CD app: d3-frontend-dashboard
Deployment: d3-frontend
Service: d3-frontend
NodePort: 30000
```

After you are inside the EC2 server, run the rest of the server commands directly. Use `sudo kubectl` unless you have copied the kubeconfig for your user.

## Add Developer SSH Access

Use the same Linux user for every developer:

```text
ubuntu
```

Do not send anyone your `.pem` private key, and do not ask for a teammate's private key. Each developer keeps their own private key on their laptop. Add only their public SSH key to the existing `ubuntu` user.

### Step 1: Ask for their public key only

Ask the developer to run this on their laptop:

```bash
cat ~/.ssh/id_ed25519.pub
```

They should send output like:

```text
ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIxxxxx tharaka
```

### Step 2: Add their key to the ubuntu user

Run this on the EC2 instance:

```bash
sudo mkdir -p /home/ubuntu/.ssh
sudo nano /home/ubuntu/.ssh/authorized_keys
```

Paste their public key on a new line, then save with `CTRL + O`, `Enter`, `CTRL + X`.

Fix permissions:

```bash
sudo chown -R ubuntu:ubuntu /home/ubuntu/.ssh
sudo chmod 700 /home/ubuntu/.ssh
sudo chmod 600 /home/ubuntu/.ssh/authorized_keys
```

### Step 3: They connect

They use:

```bash
ssh ubuntu@52.77.254.88
```

Or they can add this to their own `~/.ssh/config`:

```sshconfig
Host ec2
    HostName 52.77.254.88
    User ubuntu
    IdentityFile ~/.ssh/id_ed25519
    IdentitiesOnly yes
```

Then connect with:

```bash
ssh ec2
```

## Check Status

```bash
sudo kubectl get applications -n argocd
sudo kubectl get app d3-frontend-dashboard -n argocd
sudo kubectl get deploy,svc,pod -n d2 -l app=d3-frontend
sudo kubectl get pods -n d2 -o wide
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

Restart the frontend pod:

```bash
sudo kubectl rollout restart deployment/d3-frontend -n d2
sudo kubectl rollout status deployment/d3-frontend -n d2 --timeout=300s
```

Ask Argo CD to refresh and reconcile D3. The app has automated sync enabled.

```bash
sudo kubectl annotate app d3-frontend-dashboard -n argocd argocd.argoproj.io/refresh=hard --overwrite
sudo kubectl get app d3-frontend-dashboard -n argocd
```

## Open The Frontend

The EC2 security group may not expose NodePort `30000` publicly. Use an SSH tunnel:

```bash
ssh -L 3000:127.0.0.1:30000 ec2
```

Then open:

```text
http://127.0.0.1:3000
```

Press `Ctrl+C` to close the tunnel.

Check from inside the cluster:

```bash
sudo kubectl run d3-health-check --rm -i --restart=Never --image=curlimages/curl:8.17.0 -- curl -fsS -I http://d3-frontend.d2.svc.cluster.local:3000/
```

## Backend Connectivity

The deployed frontend is configured with the backend API service and with Socket.IO disabled:

```text
NEXT_PUBLIC_API_URL=http://backend-api:8000/api
NEXT_PUBLIC_SOCKET_URL=
NEXT_PUBLIC_SOCKETIO_URL=
```

Socket.IO is intentionally blank because the live `backend-api` and `d2-api` services do not currently serve `/socket.io/`. Setting `NEXT_PUBLIC_SOCKETIO_URL` to `backend-api` or `d2-api` makes the browser show a permanent reconnect banner.

Check backend and D2 API health from inside the cluster:

```bash
sudo kubectl run backend-health-check --rm -i --restart=Never --image=curlimages/curl:8.17.0 -- curl -fsS http://backend-api.d2.svc.cluster.local:8000/health
sudo kubectl run d2-api-health-check --rm -i --restart=Never --image=curlimages/curl:8.17.0 -- curl -fsS http://d2-api.d2.svc.cluster.local:8000/live
```

## Database Port Forwarding

Frontend developers usually do not need direct database access, but the same EC2 tunnels are useful when debugging full-stack behavior.

PostgreSQL:

```bash
ssh -L 15432:127.0.0.1:15432 ec2 "sudo kubectl -n d2 port-forward svc/d2-postgres 15432:5432 --address 127.0.0.1"
```

Connection settings:

```text
Host: 127.0.0.1
Port: 15432
Database: d2_vitals
Username: value of DB_USER from d2-secrets
Password: value of DB_PASSWORD from d2-secrets
```

InfluxDB:

```bash
ssh -L 18086:127.0.0.1:18086 ec2 "sudo kubectl -n d2 port-forward svc/d2-influxdb 18086:8086 --address 127.0.0.1"
```

Then open:

```text
http://127.0.0.1:18086
```

Read database and InfluxDB credentials:

```bash
sudo kubectl -n d2 get secret d2-secrets -o jsonpath='{.data.DB_USER}' | base64 -d; echo
sudo kubectl -n d2 get secret d2-secrets -o jsonpath='{.data.DB_PASSWORD}' | base64 -d; echo
sudo kubectl -n d2 get secret d2-secrets -o jsonpath='{.data.INFLUX_ADMIN_USER}' | base64 -d; echo
sudo kubectl -n d2 get secret d2-secrets -o jsonpath='{.data.INFLUX_ADMIN_PASSWORD}' | base64 -d; echo
sudo kubectl -n d2 get secret d2-secrets -o jsonpath='{.data.INFLUX_TOKEN}' | base64 -d; echo
```

InfluxDB defaults:

```text
Org: d2
Bucket: vitals
```

## Useful Debug Commands

```bash
sudo kubectl top pods -n d2
sudo kubectl describe app d3-frontend-dashboard -n argocd
sudo kubectl get deploy/d3-frontend -n d2 -o yaml
```

# EC2 k3s Operations

Use this guide to manage the D3 frontend dashboard on the AWS EC2 k3s server.

## Cluster Basics

Run commands from your laptop through the SSH alias:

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

On the EC2 host, use `sudo kubectl` unless you have copied the kubeconfig for your user.

## Add Developer SSH Access

Do not send anyone your `.pem` private key. The safer workflow is to create a separate Linux user for each developer and add only their public SSH key.

Ask the developer to run this on their laptop:

```bash
ssh-keygen -t ed25519 -C "developer-name"
cat ~/.ssh/id_ed25519.pub
```

They should send only the public key output. It will look like:

```text
ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIxxxxxxxx developer-name
```

On the EC2 server, create their user. Replace `devjohn` with the real username:

```bash
ssh ec2

DEV_USER=devjohn
sudo adduser "$DEV_USER"
```

Grant sudo only if the developer must administer Kubernetes, services, secrets, or system packages:

```bash
sudo usermod -aG sudo "$DEV_USER"
```

Add their public SSH key:

```bash
DEV_USER=devjohn
DEV_PUBLIC_KEY='PASTE_DEVELOPER_PUBLIC_KEY_HERE'

sudo mkdir -p "/home/$DEV_USER/.ssh"
echo "$DEV_PUBLIC_KEY" | sudo tee -a "/home/$DEV_USER/.ssh/authorized_keys"
sudo chown -R "$DEV_USER:$DEV_USER" "/home/$DEV_USER/.ssh"
sudo chmod 700 "/home/$DEV_USER/.ssh"
sudo chmod 600 "/home/$DEV_USER/.ssh/authorized_keys"
```

If they need Docker access:

```bash
sudo usermod -aG docker "$DEV_USER"
```

They need to log out and log back in after being added to a group.

The developer connects with:

```bash
ssh devjohn@52.77.254.88
```

Or they can add this to their own `~/.ssh/config`:

```sshconfig
Host medicare
    HostName 52.77.254.88
    User devjohn
    IdentityFile ~/.ssh/id_ed25519
    IdentitiesOnly yes
```

Then connect with:

```bash
ssh medicare
```

## Check Status

```bash
ssh ec2 "sudo kubectl get applications -n argocd"
ssh ec2 "sudo kubectl get app d3-frontend-dashboard -n argocd"
ssh ec2 "sudo kubectl get deploy,svc,pod -n d2 -l app=d3-frontend"
ssh ec2 "sudo kubectl get pods -n d2 -o wide"
```

## Logs

Follow frontend logs:

```bash
ssh ec2 "sudo kubectl logs -n d2 deploy/d3-frontend -f --tail=100"
```

Show previous logs if the container restarted:

```bash
ssh ec2 "sudo kubectl logs -n d2 deploy/d3-frontend --previous --tail=100"
```

Describe the frontend pod and recent events:

```bash
ssh ec2 "sudo kubectl describe pod -n d2 -l app=d3-frontend"
ssh ec2 "sudo kubectl get events -n d2 --sort-by=.lastTimestamp | tail -80"
```

## Restart Or Sync

Restart the frontend pod:

```bash
ssh ec2 "sudo kubectl rollout restart deployment/d3-frontend -n d2"
ssh ec2 "sudo kubectl rollout status deployment/d3-frontend -n d2 --timeout=300s"
```

Ask Argo CD to refresh and reconcile D3. The app has automated sync enabled.

```bash
ssh ec2 "sudo kubectl annotate app d3-frontend-dashboard -n argocd argocd.argoproj.io/refresh=hard --overwrite"
ssh ec2 "sudo kubectl get app d3-frontend-dashboard -n argocd"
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
ssh ec2 'sudo kubectl run d3-health-check --rm -i --restart=Never --image=curlimages/curl:8.17.0 -- curl -fsS -I http://d3-frontend.d2.svc.cluster.local:3000/'
```

## Backend Connectivity

The frontend points at the backend service inside Kubernetes:

```text
NEXT_PUBLIC_API_URL=http://backend-api:8000/api
NEXT_PUBLIC_SOCKET_URL=http://backend-api:8000
NEXT_PUBLIC_SOCKETIO_URL=http://backend-api:8000
```

Check backend health from inside the cluster:

```bash
ssh ec2 'sudo kubectl run backend-health-check --rm -i --restart=Never --image=curlimages/curl:8.17.0 -- curl -fsS http://backend-api.d2.svc.cluster.local:8000/health'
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
ssh ec2 "sudo kubectl -n d2 get secret d2-secrets -o jsonpath='{.data.DB_USER}' | base64 -d; echo"
ssh ec2 "sudo kubectl -n d2 get secret d2-secrets -o jsonpath='{.data.DB_PASSWORD}' | base64 -d; echo"
ssh ec2 "sudo kubectl -n d2 get secret d2-secrets -o jsonpath='{.data.INFLUX_ADMIN_USER}' | base64 -d; echo"
ssh ec2 "sudo kubectl -n d2 get secret d2-secrets -o jsonpath='{.data.INFLUX_ADMIN_PASSWORD}' | base64 -d; echo"
ssh ec2 "sudo kubectl -n d2 get secret d2-secrets -o jsonpath='{.data.INFLUX_TOKEN}' | base64 -d; echo"
```

InfluxDB defaults:

```text
Org: d2
Bucket: vitals
```

## Useful Debug Commands

```bash
ssh ec2 "sudo kubectl top pods -n d2"
ssh ec2 "sudo kubectl describe app d3-frontend-dashboard -n argocd"
ssh ec2 "sudo kubectl get deploy/d3-frontend -n d2 -o yaml"
```

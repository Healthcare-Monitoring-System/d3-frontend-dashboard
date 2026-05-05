# D3 Frontend Dashboard Deployment

## Quick Deploy Instructions
## ✅ Deployment Verification Commands

### From Server (ssh root@139.59.66.194)

**1. Check Pod Status**
```bash
kubectl get pods -n d2 -l app=d3-frontend
# Expected: NAME STATUS READY should show "1/1 Running"
```

**2. Check Deployment & Service**
```bash
kubectl get deployment d3-frontend -n d2
kubectl get service d3-frontend -n d2
# Expected: deployment should show "1/1" ready, service should have ClusterIP assigned
```

**3. View Pod Logs**
```bash
kubectl logs -n d2 -l app=d3-frontend --tail=20
# Expected: Should show "▲ Next.js [...] ✓ Ready"
```

**4. Check Pod Conditions**
```bash
kubectl describe pod -n d2 -l app=d3-frontend | grep -A 5 "Conditions:"
# Expected: All conditions should be True
```

**5. Verify Image**
```bash
kubectl get deployment d3-frontend -n d2 -o jsonpath='{.spec.template.spec.containers[0].image}'
# Expected: ghcr.io/healthcare-monitoring-system/d3-frontend-dashboard:main
```

**6. Test Connectivity**
```bash
kubectl port-forward -n d2 svc/d3-frontend 3000:3000 &
curl http://localhost:3000
# Expected: HTML response from Next.js app
```

**7. Check Service Endpoints**
```bash
kubectl get endpoints d3-frontend -n d2
# Expected: Should list pod IPs on port 3000
```

**8. Full Resource Overview**
```bash
kubectl get all -n d2 | grep d3-frontend
# Expected: Shows deployment, service, replicaset, pod
```

---


1. **Ensure deploy key is added to the repo:**
   - Add the SSH key to: https://github.com/Healthcare-Monitoring-System/d3-frontend-dashboard/settings/keys
   - Make sure it has read access

2. **Commit and push the k8s manifests:**
   ```bash
   git add infra/k8s/base/
   git commit -m "chore: add k8s manifests and deployment files"
   git push origin main
   ```

3. **The GitHub Actions workflow** (`.github/workflows/docker-image.yml`) automatically:
   - Runs lint and tests
   - Builds the Docker image
   - Pushes to GHCR: `ghcr.io/healthcare-monitoring-system/d3-frontend-dashboard:latest`

4. **Deploy to Kubernetes:**

   **Option A: Manual apply (fastest)**
   ```bash
   kubectl apply -f infra/k8s/base/d3-frontend-service.yaml -n d2
   kubectl apply -f infra/k8s/base/d3-frontend-deployment.yaml -n d2
   ```

   **Option B: ArgoCD (GitOps)**
   - ArgoCD Application manifest is in `d2-data-intelligence` repo at `infra/argocd/d3-frontend-dashboard-application.yaml`
   - Once repo credentials are configured in ArgoCD, it will auto-sync and deploy

5. **Verify on the server:**
   ```bash
   ssh root@139.59.66.194
   kubectl get deployment d3-frontend -n d2
   kubectl get pods -n d2 -l app=d3-frontend
   kubectl logs -n d2 -l app=d3-frontend --tail=20
   ```

## Environment Variables

The frontend reads from:
- **ConfigMap**: `d2-config` (shared with d2-data-intelligence)
- **Secret**: `d2-secrets` (shared with d2-data-intelligence)

Build args in Dockerfile:
- `NEXT_PUBLIC_SUPABASE_URL` - Supabase endpoint
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` - Supabase anonymous key
- `NEXT_PUBLIC_API_URL` - Backend API endpoint (default: `http://backend-api:8000/api`)
- `NEXT_PUBLIC_SOCKET_URL` - WebSocket endpoint (default: `http://backend-api:8000`)
- `NEXT_PUBLIC_SOCKETIO_URL` - Socket.io endpoint (default: `http://backend-api:8000`)

## Image Registry

- **GHCR Namespace**: `ghcr.io/healthcare-monitoring-system/d3-frontend-dashboard`
- **Tags**:
  - `latest` - Latest from main branch
  - `sha-<commit>` - SHA-based tag for commit
  - `v*` - Semantic versions from git tags

## Update & Rollout

To update the deployment:

```bash
# Push to main or create a tag
git push origin main

# GitHub Actions builds and pushes to GHCR

# Kubernetes automatically pulls if imagePullPolicy: Always
# Or manually restart:
kubectl rollout restart deployment/d3-frontend -n d2
kubectl rollout status deployment/d3-frontend -n d2
```

## Notes

- Frontend runs on port 3000
- Service: `d3-frontend` (ClusterIP)
- Namespace: `d2` (same as d2-data-intelligence and backend)
- Uses the existing Dockerfile (multi-stage Next.js build)

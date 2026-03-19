# Safe Production Deployment Guide

You requested a way to deploy new code without disturbing the current production service, and to test the new code *before* it replaces production, ensuring zero downtime. 

To achieve this, we have provided two separate deployment scripts right in the root of your project: **`deploy_staging.sh`** and **`deploy_zero_downtime.sh`**. 

Here is your safe, two-step "Blue-Green" deployment workflow:

## Step 1: Create a Staging Environment (Testing)
First, you want to test the latest code on your server without disrupting the live `brainhalf.com` website.

Run the staging deployment script:
```bash
chmod +x deploy_staging.sh
./deploy_staging.sh
```

**What this does:**
1. Clones your GitHub repository into a completely separate directory: `~/BrainHalf-Staging`.
2. Installs the backend on a completely different port (`8001`) and registers an independent system service (`brainhalf-staging.service`).
3. Builds the frontend independently.
4. Creates a new Nginx site configuration listening on **port `8080`**.

**How to test:**
Once the script finishes, navigate to `http://<YOUR_EC2_IP>:8080` in your web browser. This is your staging environment. You can test all new features here. *Note: Ensure port 8080 is enabled in your AWS Security Group configuration.*

---

## Step 2: Deploy to Production (Zero Downtime)
Once you have tested the staging URL and confirmed that the newest code is stable and working exactly how you want it, you can push those changes to the live website without any drops in traffic.

Stop using `./run.sh` for minor updates because it recompiles dependencies which can bring your site down momentarily. Use our new script instead:

```bash
chmod +x deploy_zero_downtime.sh
./deploy_zero_downtime.sh
```

**What this does:**
1. It creates a temporary folder and builds the entire React frontend in the background (which usually takes 1-2 minutes and causes downtime if done in the active directory).
2. It fetches the latest code safely.
3. Once the React build is completely finished, it instantly swaps the `dist` folder into your live application. 
4. It hot-reloads Nginx and your API backend in less than 1 second. Your active users won't notice a thing!

### Summary:
- **Testing?** Use `./deploy_staging.sh` to test on port 8080 without touching production.
- **Ready for Live?** Use `./deploy_zero_downtime.sh` to update the real BrainHalf.com instantly!

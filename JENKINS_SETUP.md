# Jenkins CI/CD Pipeline Setup Guide

This guide explains how to set up and execute the Jenkins pipeline for the 3-tier application.

---

## Prerequisites

Before setting up Jenkins, ensure you have:

1. **Jenkins Server** installed and running
2. **Docker** installed on Jenkins server
3. **Docker Compose** installed on Jenkins server
4. **Git** installed on Jenkins server
5. **Docker Hub account** (or other container registry)

---

## Step 1: Install Jenkins

### On Ubuntu/Debian:

```bash
# Update system
sudo apt update

# Install Java (Jenkins requirement)
sudo apt install openjdk-11-jdk -y

# Add Jenkins repository
curl -fsSL https://pkg.jenkins.io/debian-stable/jenkins.io-2023.key | sudo tee \
  /usr/share/keyrings/jenkins-keyring.asc > /dev/null

echo deb [signed-by=/usr/share/keyrings/jenkins-keyring.asc] \
  https://pkg.jenkins.io/debian-stable binary/ | sudo tee \
  /etc/apt/sources.list.d/jenkins.list > /dev/null

# Install Jenkins
sudo apt update
sudo apt install jenkins -y

# Start Jenkins
sudo systemctl start jenkins
sudo systemctl enable jenkins

# Check status
sudo systemctl status jenkins
```

### On Windows:

1. Download Jenkins from: https://www.jenkins.io/download/
2. Run the installer
3. Follow the setup wizard

### Access Jenkins:

- Open browser: `http://localhost:8080`
- Get initial admin password:
  ```bash
  sudo cat /var/lib/jenkins/secrets/initialAdminPassword
  ```

---

## Step 2: Install Required Jenkins Plugins

1. Go to: **Manage Jenkins** → **Manage Plugins**
2. Install these plugins:
   - **Docker Pipeline**
   - **Docker**
   - **Git**
   - **Pipeline**
   - **Credentials Binding**
   - **Blue Ocean** (optional, for better UI)

3. Restart Jenkins after installation

---

## Step 3: Configure Docker Access for Jenkins

Jenkins needs permission to run Docker commands:

```bash
# Add Jenkins user to docker group
sudo usermod -aG docker jenkins

# Restart Jenkins
sudo systemctl restart jenkins

# Verify Docker access
sudo -u jenkins docker ps
```

---

## Step 4: Set Up Docker Hub Credentials

1. Go to: **Manage Jenkins** → **Manage Credentials**
2. Click on **(global)** domain
3. Click **Add Credentials**
4. Fill in:
   - **Kind**: Username with password
   - **Username**: Your Docker Hub username
   - **Password**: Your Docker Hub password or access token
   - **ID**: `dockerhub-credentials` (must match Jenkinsfile)
   - **Description**: Docker Hub Credentials
5. Click **Create**

---

## Step 5: Create Jenkins Pipeline Job

### Method 1: Pipeline from SCM (Recommended)

1. Click **New Item**
2. Enter job name: `3-tier-app-pipeline`
3. Select **Pipeline**
4. Click **OK**
5. In **Pipeline** section:
   - **Definition**: Pipeline script from SCM
   - **SCM**: Git
   - **Repository URL**: Your Git repository URL
   - **Credentials**: Add if private repo
   - **Branch**: `*/main` or `*/master`
   - **Script Path**: `Jenkinsfile`
6. Click **Save**

### Method 2: Direct Pipeline Script

1. Click **New Item**
2. Enter job name: `3-tier-app-pipeline`
3. Select **Pipeline**
4. Click **OK**
5. In **Pipeline** section:
   - **Definition**: Pipeline script
   - Copy and paste the Jenkinsfile content
6. Click **Save**

---

## Step 6: Configure Jenkinsfile

Update the `Jenkinsfile` with your details:

```groovy
environment {
    DOCKER_REGISTRY = 'docker.io'
    DOCKER_CREDENTIALS_ID = 'dockerhub-credentials'
    IMAGE_TAG = "${BUILD_NUMBER}"
    FRONTEND_IMAGE = "your-dockerhub-username/3tier-frontend"  // ← Change this
    BACKEND_IMAGE = "your-dockerhub-username/3tier-backend"    // ← Change this
}
```

Replace `your-dockerhub-username` with your actual Docker Hub username.

---

## Step 7: Execute the Pipeline

### Manual Execution:

1. Go to your pipeline job
2. Click **Build Now**
3. Watch the build progress in **Build History**
4. Click on build number to see details
5. Click **Console Output** to see logs

### Automatic Execution (Webhook):

Set up Git webhook for automatic builds on push:

1. In Jenkins job, enable **GitHub hook trigger for GITScm polling**
2. In GitHub repository:
   - Go to **Settings** → **Webhooks**
   - Add webhook: `http://your-jenkins-url:8080/github-webhook/`
   - Content type: `application/json`
   - Select: **Just the push event**

---

## Pipeline Stages Explained

### 1. Checkout
- Pulls latest code from Git repository
- Ensures working with latest version

### 2. Build Frontend
- Builds Docker image for frontend
- Tags with build number and 'latest'

### 3. Build Backend
- Builds Docker image for backend
- Tags with build number and 'latest'

### 4. Test
- Runs automated tests
- Add your test commands here

### 5. Push to Registry
- Pushes images to Docker Hub
- Makes images available for deployment

### 6. Deploy
- Stops existing containers
- Starts new containers with docker-compose
- Deploys all three tiers

### 7. Health Check
- Verifies backend is responding
- Verifies frontend is accessible
- Ensures deployment success

---

## Monitoring the Pipeline

### View Build Progress:

1. **Classic View**: Click on build number → Console Output
2. **Blue Ocean**: Better visualization of pipeline stages

### Check Logs:

```bash
# Jenkins logs
sudo tail -f /var/log/jenkins/jenkins.log

# Docker logs
docker-compose logs -f
```

---

## Troubleshooting

### Issue: Permission Denied (Docker)

```bash
sudo usermod -aG docker jenkins
sudo systemctl restart jenkins
```

### Issue: Port Already in Use

```bash
# Check what's using the port
sudo lsof -i :8080
sudo lsof -i :3000

# Stop existing containers
docker-compose down
```

### Issue: Build Fails at Push Stage

- Verify Docker Hub credentials
- Check credential ID matches Jenkinsfile
- Ensure Docker Hub username is correct

### Issue: Health Check Fails

- Increase sleep time in Health Check stage
- Check if services are actually running: `docker-compose ps`
- Check logs: `docker-compose logs`

---

## Advanced Configuration

### Add Email Notifications:

```groovy
post {
    success {
        emailext (
            subject: "Build Successful: ${env.JOB_NAME} - ${env.BUILD_NUMBER}",
            body: "The build completed successfully.",
            to: "your-email@example.com"
        )
    }
    failure {
        emailext (
            subject: "Build Failed: ${env.JOB_NAME} - ${env.BUILD_NUMBER}",
            body: "The build failed. Check console output.",
            to: "your-email@example.com"
        )
    }
}
```

### Add Slack Notifications:

1. Install **Slack Notification** plugin
2. Configure Slack workspace in Jenkins
3. Add to Jenkinsfile:

```groovy
post {
    success {
        slackSend (
            color: 'good',
            message: "Build Successful: ${env.JOB_NAME} - ${env.BUILD_NUMBER}"
        )
    }
}
```

### Parameterized Builds:

Add parameters to control deployment:

```groovy
parameters {
    choice(name: 'ENVIRONMENT', choices: ['dev', 'staging', 'prod'], description: 'Deployment environment')
    booleanParam(name: 'RUN_TESTS', defaultValue: true, description: 'Run tests?')
}
```

---

## Security Best Practices

1. **Never commit credentials** to Git
2. **Use Jenkins credentials** for sensitive data
3. **Enable CSRF protection** in Jenkins
4. **Use HTTPS** for Jenkins in production
5. **Regularly update** Jenkins and plugins
6. **Limit user permissions** with role-based access
7. **Use Docker secrets** for production deployments

---

## Production Deployment Considerations

For production, modify the pipeline to:

1. **Use separate environments** (dev, staging, prod)
2. **Add approval gates** before production deployment
3. **Implement rollback mechanism**
4. **Use Kubernetes** instead of docker-compose
5. **Add comprehensive testing** (unit, integration, e2e)
6. **Implement monitoring** (Prometheus, Grafana)
7. **Set up log aggregation** (ELK stack)

---

## Useful Commands

```bash
# Check Jenkins status
sudo systemctl status jenkins

# Restart Jenkins
sudo systemctl restart jenkins

# View Jenkins logs
sudo journalctl -u jenkins -f

# Check Docker containers
docker ps

# View application logs
docker-compose logs -f

# Stop application
docker-compose down

# Clean up Docker
docker system prune -a
```

---

## Next Steps

1. ✅ Set up Jenkins server
2. ✅ Install required plugins
3. ✅ Configure Docker credentials
4. ✅ Create pipeline job
5. ✅ Update Jenkinsfile with your details
6. ✅ Run first build
7. ✅ Set up webhooks for automatic builds
8. ✅ Add notifications
9. ✅ Implement comprehensive tests
10. ✅ Deploy to production

---

## Resources

- [Jenkins Documentation](https://www.jenkins.io/doc/)
- [Docker Pipeline Plugin](https://plugins.jenkins.io/docker-workflow/)
- [Jenkins Best Practices](https://www.jenkins.io/doc/book/pipeline/pipeline-best-practices/)
- [Docker Documentation](https://docs.docker.com/)

---

## Support

If you encounter issues:
1. Check Jenkins console output
2. Review Docker logs
3. Verify all prerequisites are met
4. Check firewall/port settings
5. Consult Jenkins documentation

---

**Happy Building! 🚀**

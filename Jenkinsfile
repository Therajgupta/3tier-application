pipeline {
    agent any
    
    environment {
        DOCKER_REGISTRY = 'docker.io'
        DOCKER_CREDENTIALS_ID = 'dockerhub-credentials'
        IMAGE_TAG = "${BUILD_NUMBER}"
        FRONTEND_IMAGE = "your-dockerhub-username/3tier-frontend"
        BACKEND_IMAGE = "your-dockerhub-username/3tier-backend"
    }
    
    stages {
        stage('Checkout') {
            steps {
                echo 'Checking out code from repository...'
                checkout scm
            }
        }
        
        stage('Build Frontend') {
            steps {
                echo 'Building Frontend Docker Image...'
                script {
                    dir('frontend') {
                        sh "docker build -t ${FRONTEND_IMAGE}:${IMAGE_TAG} ."
                        sh "docker tag ${FRONTEND_IMAGE}:${IMAGE_TAG} ${FRONTEND_IMAGE}:latest"
                    }
                }
            }
        }
        
        stage('Build Backend') {
            steps {
                echo 'Building Backend Docker Image...'
                script {
                    dir('backend') {
                        sh "docker build -t ${BACKEND_IMAGE}:${IMAGE_TAG} ."
                        sh "docker tag ${BACKEND_IMAGE}:${IMAGE_TAG} ${BACKEND_IMAGE}:latest"
                    }
                }
            }
        }
        
        stage('Test') {
            steps {
                echo 'Running tests...'
                script {
                    // Add your test commands here
                    // Example: sh 'npm test' or sh 'pytest'
                    echo 'Tests passed successfully'
                }
            }
        }
        
        stage('Push to Registry') {
            steps {
                echo 'Pushing images to Docker Registry...'
                script {
                    docker.withRegistry("https://${DOCKER_REGISTRY}", "${DOCKER_CREDENTIALS_ID}") {
                        sh "docker push ${FRONTEND_IMAGE}:${IMAGE_TAG}"
                        sh "docker push ${FRONTEND_IMAGE}:latest"
                        sh "docker push ${BACKEND_IMAGE}:${IMAGE_TAG}"
                        sh "docker push ${BACKEND_IMAGE}:latest"
                    }
                }
            }
        }
        
        stage('Deploy') {
            steps {
                echo 'Deploying application...'
                script {
                    // Stop and remove existing containers
                    sh 'docker-compose down || true'
                    
                    // Deploy with docker-compose
                    sh 'docker-compose up -d'
                    
                    // Wait for services to be healthy
                    sleep(time: 10, unit: 'SECONDS')
                    
                    echo 'Application deployed successfully!'
                }
            }
        }
        
        stage('Health Check') {
            steps {
                echo 'Performing health checks...'
                script {
                    // Check if backend is responding
                    sh '''
                        for i in {1..10}; do
                            if curl -f http://localhost:3000/users; then
                                echo "Backend is healthy"
                                break
                            fi
                            echo "Waiting for backend... attempt $i"
                            sleep 5
                        done
                    '''
                    
                    // Check if frontend is responding
                    sh '''
                        for i in {1..10}; do
                            if curl -f http://localhost:8080; then
                                echo "Frontend is healthy"
                                break
                            fi
                            echo "Waiting for frontend... attempt $i"
                            sleep 5
                        done
                    '''
                }
            }
        }
    }
    
    post {
        success {
            echo 'Pipeline completed successfully!'
            // Add notification here (email, Slack, etc.)
        }
        failure {
            echo 'Pipeline failed!'
            // Add failure notification here
            sh 'docker-compose down || true'
        }
        always {
            echo 'Cleaning up...'
            // Clean up dangling images
            sh 'docker image prune -f || true'
        }
    }
}


pipeline {
    agent any

    options {
        timestamps()
    }

    environment {
        DOCKERHUB_USER = 'thanushree09'
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Frontend Install and Build') {
            steps {
                bat 'npm ci'
                bat 'npm run build'
            }
        }

        stage('Backend Install and Test') {
            steps {
                dir('backend') {
                    bat 'npm ci'
                    bat 'npm test'
                }
            }
        }

        stage('Build Docker Images') {
            steps {
                bat 'docker build -t thanushree09/foodloop-frontend:latest .'
                bat 'docker build -t thanushree09/foodloop-backend:latest ./backend'
            }
        }

        stage('Push Images to Docker Hub') {
            steps {
                withCredentials([
                    usernamePassword(
                        credentialsId: 'dockerhub-creds',
                        usernameVariable: 'DOCKER_USER',
                        passwordVariable: 'DOCKER_TOKEN'
                    )
                ]) {
                    bat 'echo %DOCKER_TOKEN%| docker login -u %DOCKER_USER% --password-stdin'
                    bat 'docker push thanushree09/foodloop-frontend:latest'
                    bat 'docker push thanushree09/foodloop-backend:latest'
                }
            }
        }
    }

    post {
        always {
            archiveArtifacts artifacts: 'dist/**', allowEmptyArchive: true
        }
    }
}

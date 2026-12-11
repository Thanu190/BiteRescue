
pipeline {
    agent any

    options {
        timestamps()
    }

    environment {
        DOCKERHUB_USER = 'thanushree09'
        DOCKER_EXE = 'C:\\Users\\thanu\\AppData\\Local\\Programs\\DockerDesktop\\resources\\bin\\docker.exe'
        COMPOSE_EXE = 'C:\\Users\\thanu\\.docker\\cli-plugins\\docker-compose.exe'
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
                bat '"%DOCKER_EXE%" version'
                bat '"%DOCKER_EXE%" build -t thanushree09/foodloop-frontend:latest .'
                bat '"%DOCKER_EXE%" build -t thanushree09/foodloop-backend:latest ./backend'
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
                    bat 'echo %DOCKER_TOKEN%| "%DOCKER_EXE%" login -u %DOCKER_USER% --password-stdin'
                    bat '"%DOCKER_EXE%" push thanushree09/foodloop-frontend:latest'
                    bat '"%DOCKER_EXE%" push thanushree09/foodloop-backend:latest'
                }
            }
        }

        stage('Deploy FoodLoop Locally') {
            steps {
                bat '"%COMPOSE_EXE%" -f "C:\\Users\\thanu\\Downloads\\FoodLoop\\docker-compose.yml" up -d --build'
                bat '"%COMPOSE_EXE%" -f "C:\\Users\\thanu\\Downloads\\FoodLoop\\docker-compose.yml" ps'
            }
        }
    }

    post {
        always {
            archiveArtifacts artifacts: 'dist/**', allowEmptyArchive: true
        }
    }
}

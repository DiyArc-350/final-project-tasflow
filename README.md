# TaskFlow - Complete Deployment Guide

This guide covers **Local Development** layout and **Manual Deployment** to Azure Container Instances (ACI).

## 📋 Prerequisites

1.  **Docker Desktop** (running for local dev & image building).
2.  **Azure CLI** (`az login`).
3.  **Bash Terminal** (Git Bash, WSL, or Linux/Mac).

---

## 💻 Local Development

Run the full stack locally using Docker Compose.

1.  **Start Services**:
    ```bash
    docker-compose up --build
    ```

2.  **Access Application**:
    - **Frontend**: `http://localhost:3000`
    - **Auth Service API**: `http://localhost:8001`
    - **Project Service API**: `http://localhost:8002`
    - **phpMyAdmin**: `http://localhost:8080` (Server: `auth_db` or `project_db`)

3.  **Stop Services**:
    ```bash
    docker-compose down
    ```

---

## ☁️ Azure Deployment

### 1. Configuration Setup
Copy these variables into your terminal. **Change passwords!**

```bash
# General
export RESOURCE_GROUP="taskflow-aci-rg"
export LOCATION="southeastasia"
export ACR_NAME="taskflowaciregistry" # Must be unique globally
export CONTAINER_GROUP_NAME="taskflow-app"
export DNS_NAME_LABEL="task-flow-dhya" # Must be unique

# Database
export MYSQL_SERVER_NAME="taskflow-mysql-server" # Must be unique
export MYSQL_ADMIN_USER="taskflowadmin"
export MYSQL_ADMIN_PASSWORD="taskflowadmin123" # CHANGE THIS!
export AUTH_DB_NAME="auth_db"
export PROJECT_DB_NAME="project_db"

# Application Secrets
export SECRET_KEY="taskflowsecretkey" # CHANGE THIS!

# Networking (For Secure Deployment only)
export VNET_NAME="taskflow-vnet"
export SUBNET_NAME="snet-aci"
```

### 2. Infrastructure & Registry

**Create Resource Group & ACR:**
```bash
az group create --name $RESOURCE_GROUP --location $LOCATION
az acr create --resource-group $RESOURCE_GROUP --name $ACR_NAME --sku Basic --admin-enabled true
```

### 3. Build & Push Images

```bash
# Login to ACR
az acr login --name $ACR_NAME
export ACR_LOGIN_SERVER=$(az acr show --name $ACR_NAME --query loginServer -o tsv)

# Build & Push
docker build -t "$ACR_LOGIN_SERVER/auth_service:latest" ./auth_service
docker push "$ACR_LOGIN_SERVER/auth_service:latest"

docker build -t "$ACR_LOGIN_SERVER/project_service:latest" ./project_service
docker push "$ACR_LOGIN_SERVER/project_service:latest"

docker build -t "$ACR_LOGIN_SERVER/gateway_service:latest" ./gateway_service
docker push "$ACR_LOGIN_SERVER/gateway_service:latest"
```

### 4. Database Setup

**Create Managed MySQL Server & Databases:**
*(Approx. 10-15 mins)*
```bash
az mysql flexible-server create \
    --resource-group $RESOURCE_GROUP \
    --name $MYSQL_SERVER_NAME \
    --location $LOCATION \
    --admin-user $MYSQL_ADMIN_USER \
    --admin-password $MYSQL_ADMIN_PASSWORD \
    --sku-name Standard_B1ms \
    --tier Burstable \
    --public-access 0.0.0.0-255.255.255.255 \
    --storage-size 32 \
    --version 8.0.21

# Create Databases
az mysql flexible-server db create --resource-group $RESOURCE_GROUP --server-name $MYSQL_SERVER_NAME --database-name $AUTH_DB_NAME
az mysql flexible-server db create --resource-group $RESOURCE_GROUP --server-name $MYSQL_SERVER_NAME --database-name $PROJECT_DB_NAME
```

---

### 5. Deploy Container Group

Choose **ONE** option below.

#### Option A: Public Access (Quickest)
*Accessible via public IP/DNS directly.*

1.  **Generate YAML**:
    ```bash
    # Get Credentials
    export ACR_USERNAME=$(az acr credential show --name $ACR_NAME --query username -o tsv)
    export ACR_PASSWORD=$(az acr credential show --name $ACR_NAME --query "passwords[0].value" -o tsv)
    
    # Create File
    cat <<EOF > container-group.yaml
    apiVersion: '2021-09-01'
    location: $LOCATION
    name: $CONTAINER_GROUP_NAME
    properties:
      containers:
      - name: redis
        properties:
          image: redis:7-alpine
          resources:
            requests:
              cpu: 0.5
              memoryInGb: 0.5
          ports:
          - port: 6379
            protocol: TCP
          command: ['redis-server', '--maxmemory', '256mb', '--maxmemory-policy', 'allkeys-lru']

      - name: auth-service
        properties:
          image: $ACR_LOGIN_SERVER/auth_service:latest
          command: ["/bin/bash", "-c", "python3 -u seed_superadmin.py && python3 -u -m uvicorn app.main:app --host 0.0.0.0 --port 8000"]
          resources:
            requests:
              cpu: 1
              memoryInGb: 1.5
          ports:
          - port: 8000
            protocol: TCP
          environmentVariables:
          - name: DATABASE_URL
            value: 'mysql+pymysql://${MYSQL_ADMIN_USER}:${MYSQL_ADMIN_PASSWORD}@${MYSQL_SERVER_NAME}.mysql.database.azure.com/${AUTH_DB_NAME}'
          - name: SECRET_KEY
            value: '$SECRET_KEY'
          - name: ALGORITHM
            value: 'HS256'
          - name: ACCESS_TOKEN_EXPIRE_MINUTES
            value: '30'
          - name: REDIS_HOST
            value: 'localhost'
          - name: REDIS_PORT
            value: '6379'
          - name: ENABLE_SWAGGER
            value: 'false'

      - name: project-service
        properties:
          image: $ACR_LOGIN_SERVER/project_service:latest
          command: ["/bin/bash", "-c", "python3 -u -m uvicorn app.main:app --host 0.0.0.0 --port 8001"]
          resources:
            requests:
              cpu: 1
              memoryInGb: 1.5
          ports:
          - port: 8001
            protocol: TCP
          environmentVariables:
          - name: DATABASE_URL
            value: 'mysql+pymysql://${MYSQL_ADMIN_USER}:${MYSQL_ADMIN_PASSWORD}@${MYSQL_SERVER_NAME}.mysql.database.azure.com/${PROJECT_DB_NAME}'
          - name: SECRET_KEY
            value: '$SECRET_KEY'
          - name: ALGORITHM
            value: 'HS256'
          - name: ENABLE_SWAGGER
            value: 'false'

      - name: gateway-service
        properties:
          image: $ACR_LOGIN_SERVER/gateway_service:latest
          resources:
            requests:
              cpu: 0.5
              memoryInGb: 1
          ports:
          - port: 80
            protocol: TCP

      imageRegistryCredentials:
      - server: $ACR_LOGIN_SERVER
        username: $ACR_USERNAME
        password: $ACR_PASSWORD

      osType: Linux
      ipAddress:
        type: Public
        ports:
        - port: 80
          protocol: TCP
        dnsNameLabel: $DNS_NAME_LABEL
      
      restartPolicy: Always
    type: Microsoft.ContainerInstance/containerGroups
    EOF
    ```

2.  **Deploy**:
    ```bash
    az container create --resource-group $RESOURCE_GROUP --file container-group.yaml
    ```

#### Option B: Secure Access (VNet Integrated)
*Private IP only. Requires Application Gateway or VPN to access.*

1.  **Create VNet & Subnet**:
    ```bash
    az network vnet create --resource-group $RESOURCE_GROUP --name $VNET_NAME --address-prefix 10.0.0.0/16
    az network vnet subnet create --resource-group $RESOURCE_GROUP --vnet-name $VNET_NAME --name $SUBNET_NAME --address-prefixes 10.0.1.0/24 --delegations Microsoft.ContainerInstance/containerGroups
    ```

2.  **Generate Private YAML**:
    ```bash
    # Get Subnet ID
    SUBNET_ID=$(az network vnet subnet show --resource-group $RESOURCE_GROUP --vnet-name $VNET_NAME --name $SUBNET_NAME --query id --output tsv)
    
    # Get Credentials
    export ACR_USERNAME=$(az acr credential show --name $ACR_NAME --query username -o tsv)
    export ACR_PASSWORD=$(az acr credential show --name $ACR_NAME --query "passwords[0].value" -o tsv)

    # Create private config (Same containers, different network config)
    cat <<EOF > container-group-private.yaml
    apiVersion: '2021-09-01'
    location: $LOCATION
    name: $CONTAINER_GROUP_NAME
    properties:
      containers:
      # ... [Containers block is identical to Option A] ...
      # (Use the same container definitions for redis, auth-service, project-service, gateway-service as above)
      - name: redis
        properties:
          image: redis:7-alpine
          resources:
            requests:
              cpu: 0.5
              memoryInGb: 0.5
          ports:
          - port: 6379
            protocol: TCP
          command: ['redis-server', '--maxmemory', '256mb', '--maxmemory-policy', 'allkeys-lru']

      - name: auth-service
        properties:
          image: $ACR_LOGIN_SERVER/auth_service:latest
          command: ["/bin/bash", "-c", "python3 -u seed_superadmin.py && python3 -u -m uvicorn app.main:app --host 0.0.0.0 --port 8000"]
          resources:
            requests:
              cpu: 1
              memoryInGb: 1.5
          ports:
          - port: 8000
            protocol: TCP
          environmentVariables:
          - name: DATABASE_URL
            value: 'mysql+pymysql://${MYSQL_ADMIN_USER}:${MYSQL_ADMIN_PASSWORD}@${MYSQL_SERVER_NAME}.mysql.database.azure.com/${AUTH_DB_NAME}'
          - name: SECRET_KEY
            value: '$SECRET_KEY'
          - name: ALGORITHM
            value: 'HS256'
          - name: ACCESS_TOKEN_EXPIRE_MINUTES
            value: '30'
          - name: REDIS_HOST
            value: 'localhost'
          - name: REDIS_PORT
            value: '6379'
          - name: ENABLE_SWAGGER
            value: 'false'

      - name: project-service
        properties:
          image: $ACR_LOGIN_SERVER/project_service:latest
          command: ["/bin/bash", "-c", "python3 -u -m uvicorn app.main:app --host 0.0.0.0 --port 8001"]
          resources:
            requests:
              cpu: 1
              memoryInGb: 1.5
          ports:
          - port: 8001
            protocol: TCP
          environmentVariables:
          - name: DATABASE_URL
            value: 'mysql+pymysql://${MYSQL_ADMIN_USER}:${MYSQL_ADMIN_PASSWORD}@${MYSQL_SERVER_NAME}.mysql.database.azure.com/${PROJECT_DB_NAME}'
          - name: SECRET_KEY
            value: '$SECRET_KEY'
          - name: ALGORITHM
            value: 'HS256'
          - name: ENABLE_SWAGGER
            value: 'false'

      - name: gateway-service
        properties:
          image: $ACR_LOGIN_SERVER/gateway_service:latest
          resources:
            requests:
              cpu: 0.5
              memoryInGb: 1
          ports:
          - port: 80
            protocol: TCP

      imageRegistryCredentials:
      - server: $ACR_LOGIN_SERVER
        username: $ACR_USERNAME
        password: $ACR_PASSWORD

      osType: Linux
      subnetIds:
      - id: $SUBNET_ID
      ipAddress:
        type: Private
        ports:
        - port: 80
          protocol: TCP
      
      restartPolicy: Always
    type: Microsoft.ContainerInstance/containerGroups
    EOF
    ```

3.  **Deploy**:
    ```bash
    az container create --resource-group $RESOURCE_GROUP --file container-group-private.yaml
    ```

---

## 🧹 Cleanup

Remove all created resources:
```bash
az group delete --name $RESOURCE_GROUP --yes --no-wait
```

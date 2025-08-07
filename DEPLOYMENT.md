# Deployment Guide for Cortex Analyst Teams Application

This guide provides step-by-step instructions for deploying the Cortex Analyst application to Microsoft Teams.

## Prerequisites

Before deploying, ensure you have:

1. **Microsoft 365 Developer Account**
   - Access to Microsoft Teams Admin Center
   - Permissions to upload custom apps

2. **Azure Account** (recommended for hosting)
   - Azure App Service or Azure Functions
   - Azure Bot Service registration

3. **Snowflake Account**
   - Cortex services enabled
   - Proper database and schema setup

## Step 1: Prepare the Application

### 1.1 Install Dependencies

```bash
cd cortex-analyst-teams
npm install
```

### 1.2 Configure Environment Variables

Create a `.env` file based on `.env.example`:

```bash
cp .env.example .env
```

Fill in all required values:

```env
# Bot Configuration
BOT_ID=your-bot-app-id
BOT_PASSWORD=your-bot-app-password

# Snowflake Configuration
SNOWFLAKE_ACCOUNT=your-account.snowflakecomputing.com
SNOWFLAKE_USERNAME=your-username
SNOWFLAKE_PASSWORD=your-password
SNOWFLAKE_DATABASE=your-database
SNOWFLAKE_SCHEMA=your-schema
SNOWFLAKE_WAREHOUSE=your-warehouse

# Cortex API Configuration
CORTEX_API_URL=https://your-snowflake-account.snowflakecomputing.com
CORTEX_API_TOKEN=your-cortex-token
SEMANTIC_MODEL_NAME=sales_metrics_model
CORTEX_AGENT_NAME=sales_agent
```

### 1.3 Build the Application

```bash
npm run build
```

## Step 2: Register Bot in Azure

### 2.1 Create Azure Bot Resource

1. Go to [Azure Portal](https://portal.azure.com)
2. Create a new resource → AI + Machine Learning → Bot Service
3. Fill in the details:
   - **Bot handle**: cortex-analyst-bot
   - **Subscription**: Your subscription
   - **Resource group**: Create new or use existing
   - **Pricing tier**: F0 (free) for testing

### 2.2 Configure Bot Settings

1. Go to your Bot resource → Configuration
2. Set the messaging endpoint: `https://your-app-url.com/api/messages`
3. Note down the **Microsoft App ID** and **Microsoft App Password**

## Step 3: Deploy to Azure App Service

### 3.1 Create App Service

1. In Azure Portal, create a new App Service
2. Configure:
   - **Runtime stack**: Node.js (latest LTS)
   - **Operating System**: Linux
   - **Region**: Choose appropriate region

### 3.2 Deploy Application

#### Option A: Using Azure CLI

```bash
# Login to Azure
az login

# Create deployment package
npm run build
zip -r cortex-analyst-teams.zip . -x "node_modules/*" ".git/*"

# Deploy to App Service
az webapp deployment source config-zip \
  --resource-group your-resource-group \
  --name your-app-service-name \
  --src cortex-analyst-teams.zip
```

#### Option B: Using GitHub Actions

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Azure App Service

on:
  push:
    branches: [ Cortex_Analyst_App ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v2
    
    - name: Setup Node.js
      uses: actions/setup-node@v2
      with:
        node-version: '18'
        
    - name: Install dependencies
      run: npm install
      
    - name: Build application
      run: npm run build
      
    - name: Deploy to Azure App Service
      uses: azure/webapps-deploy@v2
      with:
        app-name: your-app-service-name
        publish-profile: ${{ secrets.AZURE_WEBAPP_PUBLISH_PROFILE }}
        package: .
```

### 3.3 Configure App Service Environment Variables

In Azure Portal → App Service → Configuration → Application settings, add:

- `BOT_ID`: Your Microsoft App ID
- `BOT_PASSWORD`: Your Microsoft App Password
- `SNOWFLAKE_ACCOUNT`: Your Snowflake account
- `SNOWFLAKE_USERNAME`: Your Snowflake username
- `SNOWFLAKE_PASSWORD`: Your Snowflake password
- `SNOWFLAKE_DATABASE`: Your database name
- `SNOWFLAKE_SCHEMA`: Your schema name
- `SNOWFLAKE_WAREHOUSE`: Your warehouse name
- `CORTEX_API_URL`: Your Cortex API URL
- `CORTEX_API_TOKEN`: Your Cortex API token

## Step 4: Update Bot Configuration

1. Go back to your Azure Bot resource
2. Update the messaging endpoint to your deployed App Service URL:
   `https://your-app-service.azurewebsites.net/api/messages`
3. Test the bot endpoint to ensure it's accessible

## Step 5: Prepare Teams App Package

### 5.1 Update App Manifest

Edit `appPackage/manifest.json`:

1. Replace `{{APP_ID}}` with your Microsoft App ID
2. Replace `{{BOT_ID}}` with your Microsoft App ID
3. Update developer information and URLs as needed

### 5.2 Add App Icons

Add two icon files to the `appPackage` directory:
- `color.png`: 192x192 pixels, full-color icon
- `outline.png`: 32x32 pixels, transparent outline icon

### 5.3 Create App Package

```bash
cd appPackage
zip -r cortex-analyst-teams-app.zip manifest.json color.png outline.png
```

## Step 6: Deploy to Microsoft Teams

### 6.1 Upload to Teams Admin Center

1. Go to [Microsoft Teams Admin Center](https://admin.teams.microsoft.com)
2. Navigate to Teams apps → Manage apps
3. Click "Upload new app"
4. Upload the `cortex-analyst-teams-app.zip` file
5. Review and approve the app

### 6.2 Install in Teams

1. Open Microsoft Teams
2. Go to Apps → Built for your org
3. Find "Cortex Analyst" and click Install
4. Add to a team or use in personal chat

## Step 7: Testing and Verification

### 7.1 Test Bot Functionality

1. Start a conversation with the Cortex Analyst bot
2. Test basic commands:
   - Type "help" to see available commands
   - Try "analyze show me sales data"
   - Test general queries about your data

### 7.2 Monitor Logs

Check Azure App Service logs:
1. Go to App Service → Monitoring → Log stream
2. Monitor for any errors or issues
3. Check Snowflake connection status

### 7.3 Verify Snowflake Integration

Ensure:
- Bot can connect to Snowflake
- Cortex Analyst queries work correctly
- Data is returned in proper format

## Troubleshooting

### Common Deployment Issues

1. **Bot not responding**
   - Check messaging endpoint URL
   - Verify App ID and Password
   - Check App Service logs

2. **Snowflake connection errors**
   - Verify credentials in App Service configuration
   - Check network connectivity
   - Ensure Snowflake warehouse is running

3. **Teams app installation fails**
   - Validate manifest.json format
   - Check icon file sizes and formats
   - Verify app permissions

### Monitoring and Maintenance

1. **Set up Application Insights** for detailed monitoring
2. **Configure alerts** for critical errors
3. **Regular updates** for security patches
4. **Monitor Snowflake usage** and costs

## Security Considerations

1. **Use Azure Key Vault** for sensitive credentials
2. **Enable HTTPS only** for App Service
3. **Implement proper authentication** for Snowflake
4. **Regular security updates** for dependencies
5. **Monitor access logs** for suspicious activity

## Scaling Considerations

1. **App Service Plan**: Upgrade for higher traffic
2. **Snowflake Warehouse**: Scale based on query complexity
3. **Caching**: Implement Redis for frequent queries
4. **Load Balancing**: Use multiple App Service instances

This deployment guide should help you successfully deploy the Cortex Analyst application to Microsoft Teams. For additional support, refer to the main README.md file and official Microsoft Teams and Snowflake documentation.

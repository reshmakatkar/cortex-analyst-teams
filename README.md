# Cortex Analyst for Microsoft Teams

This application integrates Snowflake's Cortex Analyst capabilities with Microsoft Teams, allowing users to analyze data using natural language queries directly in Teams.

## Features

- Natural language data analysis using Snowflake Cortex Analyst
- Integration with Microsoft Teams as a bot
- Support for both specific analysis commands and general queries

## Prerequisites

- Microsoft 365 developer account
- Snowflake account with Cortex services enabled
- Node.js and npm
- Microsoft Teams

## Setup Instructions

### 1. Snowflake Setup

1. Log in to your Snowflake account
2. Create a database and schema for your application
3. Set up Cortex Analyst with the provided semantic model
4. Create a Cortex Agent for natural language processing

### 2. Microsoft Teams App Registration

1. Register a new bot in the [Microsoft Bot Framework](https://dev.botframework.com/)
2. Note the Bot ID and password
3. Configure the messaging endpoint to your deployed application URL

### 3. Environment Configuration

1. Copy `.env.example` to `.env`
2. Fill in all required environment variables:
   - `BOT_ID`: Your Microsoft Bot Framework App ID
   - `BOT_PASSWORD`: Your Microsoft Bot Framework App Password
   - `SNOWFLAKE_ACCOUNT`: Your Snowflake account identifier
   - `SNOWFLAKE_USERNAME`: Your Snowflake username
   - `SNOWFLAKE_PASSWORD`: Your Snowflake password
   - `SNOWFLAKE_DATABASE`: Your Snowflake database name
   - `SNOWFLAKE_SCHEMA`: Your Snowflake schema name
   - `SNOWFLAKE_WAREHOUSE`: Your Snowflake warehouse name
   - `CORTEX_API_URL`: Your Cortex API endpoint URL
   - `CORTEX_API_TOKEN`: Your Cortex API authentication token

### 4. Local Development

```bash
# Install dependencies
npm install

# Build the application
npm run build

# Start the bot
npm start
```

### 5. Deployment

1. Deploy the application to your preferred hosting service (Azure, AWS, etc.)
2. Update the bot messaging endpoint in the Bot Framework to point to your deployed URL
3. Package and upload the Teams app using the Microsoft Teams Admin Center

#### Using ngrok for local testing

```bash
# Install ngrok if not already installed
npm install -g ngrok

# Expose your local server
ngrok http 3978

# Update your bot messaging endpoint with the ngrok URL
```

## Usage

Once installed in Teams, you can interact with the Cortex Analyst bot using the following commands:

- `analyze [query]`: Analyze data using natural language
  - Example: "analyze show me sales by region for last quarter"
- `help`: Show help information

You can also ask general questions about your data, and the bot will process them using Cortex Agent.

## Project Structure

```
cortex-analyst-teams/
├── src/
│   ├── index.ts                 # Main bot application
│   └── snowflake/
│       ├── connection.ts        # Snowflake connection utility
│       └── cortexAnalyst.ts     # Cortex Analyst service
├── appPackage/
│   └── manifest.json           # Teams app manifest
├── package.json                # Node.js dependencies
├── tsconfig.json              # TypeScript configuration
├── .env.example               # Environment variables template
└── README.md                  # This file
```

## Development Scripts

- `npm run build`: Compile TypeScript to JavaScript
- `npm start`: Start the bot application
- `npm run watch`: Start with auto-reload for development
- `npm run lint`: Run ESLint for code quality

## Troubleshooting

### Common Issues

1. **Bot not responding**: Check that your bot endpoint is accessible and the BOT_ID/BOT_PASSWORD are correct
2. **Snowflake connection errors**: Verify your Snowflake credentials and network connectivity
3. **Cortex API errors**: Ensure your Cortex services are properly configured and the API token is valid

### Logs

The application logs important events to the console. Check your hosting service's logs for debugging information.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Support

For issues and questions:
- Check the troubleshooting section above
- Review Snowflake Cortex documentation
- Consult Microsoft Teams bot development guides

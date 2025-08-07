import * as restify from 'restify';
import { config } from 'dotenv';
import { 
  CloudAdapter,
  ConfigurationServiceClientCredentialFactory,
  createBotFrameworkAuthenticationFromConfiguration,
  TurnContext,
  ActivityTypes,
  ConfigurationBotFrameworkAuthentication
} from 'botbuilder';
import { CortexAnalystService } from './snowflake/cortexAnalyst';

config();

const credentialsFactory = new ConfigurationServiceClientCredentialFactory({
  MicrosoftAppId: process.env.BOT_ID,
  MicrosoftAppPassword: process.env.BOT_PASSWORD,
  MicrosoftAppType: 'MultiTenant'
});

const botFrameworkAuthentication = new ConfigurationBotFrameworkAuthentication(
  {},
  credentialsFactory
);

const adapter = new CloudAdapter(botFrameworkAuthentication);

const cortexAnalystService = new CortexAnalystService();

adapter.onTurnError = async (context, error) => {
  console.error(`\n [onTurnError] unhandled error: ${error}`);
  await context.sendActivity('The bot encountered an error. Please try again later.');
};

const server = restify.createServer();
server.use(restify.plugins.bodyParser());

server.listen(process.env.port || process.env.PORT || 3978, () => {
  console.log(`\n${server.name} listening to ${server.url}`);
});

server.post('/api/messages', async (req, res) => {
  await adapter.process(req, res, async (context) => {
    await processActivity(context);
  });
});

async function processActivity(context: TurnContext) {
  const text = context.activity.text;
  
  switch (context.activity.type) {
    case ActivityTypes.Message:
      if (text.toLowerCase().startsWith('analyze ')) {
        await handleAnalyzeCommand(context, text.substring(8));
      } else if (text.toLowerCase() === 'help') {
        await handleHelpCommand(context);
      } else {
        await handleGeneralQuery(context, text);
      }
      break;
      
    case ActivityTypes.ConversationUpdate:
      if (context.activity.membersAdded && context.activity.membersAdded.some(m => m.id !== context.activity.recipient.id)) {
        await context.sendActivity('Welcome to Cortex Analyst! Type "help" to see available commands.');
      }
      break;
      
    default:
      break;
  }
}

async function handleAnalyzeCommand(context: TurnContext, query: string) {
  try {
    await context.sendActivity('Analyzing your query...');
    const result = await cortexAnalystService.analyzeQuery(query);
    
    let responseText = 'Analysis Results:\n\n';
    
    if (result.data && result.data.length > 0) {
      const headers = Object.keys(result.data[0]);
      responseText += headers.join('\t') + '\n';
      responseText += headers.map(() => '---').join('\t') + '\n';
      
      result.data.forEach((row: any) => {
        responseText += headers.map(h => row[h]).join('\t') + '\n';
      });
    } else {
      responseText += 'No data found for your query.';
    }
    
    await context.sendActivity(responseText);
  } catch (error) {
    console.error('Error handling analyze command:', error);
    await context.sendActivity('Sorry, I encountered an error analyzing your query. Please try again later.');
  }
}

async function handleGeneralQuery(context: TurnContext, query: string) {
  try {
    await context.sendActivity('Processing your question...');
    const result = await cortexAnalystService.getCortexAgentResponse(query);
    
    await context.sendActivity(result.response || 'I couldn\'t find an answer to your question.');
  } catch (error) {
    console.error('Error handling general query:', error);
    await context.sendActivity('Sorry, I encountered an error processing your question. Please try again later.');
  }
}

async function handleHelpCommand(context: TurnContext) {
  const helpText = `
# Cortex Analyst Help

Here are the commands you can use:

- **analyze [query]**: Analyze data using natural language
  Example: "analyze show me sales by region for last quarter"

- **help**: Show this help information

You can also ask general questions about your data!
`;
  
  await context.sendActivity(helpText);
}

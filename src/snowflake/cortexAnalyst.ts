import axios from 'axios';
import { SnowflakeConnection } from './connection';

export class CortexAnalystService {
  private snowflakeConnection: SnowflakeConnection;
  private cortexApiUrl: string;
  
  constructor() {
    this.snowflakeConnection = new SnowflakeConnection();
    this.cortexApiUrl = process.env.CORTEX_API_URL || '';
  }
  
  async analyzeQuery(query: string): Promise<any> {
    try {
      await this.snowflakeConnection.connect();
      
      const response = await axios.post(`${this.cortexApiUrl}/api/cortex/analyst/query`, {
        query: query,
        semanticModelName: process.env.SEMANTIC_MODEL_NAME || 'sales_metrics_model'
      }, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.CORTEX_API_TOKEN}`
        }
      });
      
      await this.snowflakeConnection.disconnect();
      return response.data;
    } catch (error) {
      console.error('Error analyzing query:', error);
      await this.snowflakeConnection.disconnect();
      throw error;
    }
  }
  
  async getCortexAgentResponse(query: string): Promise<any> {
    try {
      const response = await axios.post(`${this.cortexApiUrl}/api/cortex/agent/query`, {
        query: query,
        agentName: process.env.CORTEX_AGENT_NAME || 'sales_agent'
      }, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.CORTEX_API_TOKEN}`
        }
      });
      
      return response.data;
    } catch (error) {
      console.error('Error getting Cortex Agent response:', error);
      throw error;
    }
  }
}

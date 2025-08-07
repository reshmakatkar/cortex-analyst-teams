import * as snowflake from 'snowflake-sdk';

export class SnowflakeConnection {
  private connection: snowflake.Connection;
  
  constructor() {
    this.connection = snowflake.createConnection({
      account: process.env.SNOWFLAKE_ACCOUNT || '',
      username: process.env.SNOWFLAKE_USERNAME || '',
      password: process.env.SNOWFLAKE_PASSWORD || '',
      database: process.env.SNOWFLAKE_DATABASE || '',
      schema: process.env.SNOWFLAKE_SCHEMA || '',
      warehouse: process.env.SNOWFLAKE_WAREHOUSE || ''
    });
  }
  
  async connect(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.connection.connect((err, conn) => {
        if (err) {
          console.error('Unable to connect to Snowflake:', err);
          reject(err);
        } else {
          console.log('Successfully connected to Snowflake!');
          resolve();
        }
      });
    });
  }
  
  async executeQuery(query: string): Promise<any> {
    return new Promise((resolve, reject) => {
      this.connection.execute({
        sqlText: query,
        complete: (err, stmt, rows) => {
          if (err) {
            console.error('Failed to execute query:', err);
            reject(err);
          } else {
            resolve(rows);
          }
        }
      });
    });
  }
  
  async disconnect(): Promise<void> {
    return new Promise((resolve, reject) => {
      this.connection.destroy((err) => {
        if (err) {
          console.error('Error disconnecting from Snowflake:', err);
          reject(err);
        } else {
          console.log('Disconnected from Snowflake');
          resolve();
        }
      });
    });
  }
}

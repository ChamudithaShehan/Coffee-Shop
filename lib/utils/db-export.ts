import mysql from 'mysql2/promise'

interface ConnectionConfig {
  host: string
  port: number
  user: string
  password: string
}

/**
 * Get MySQL connection config from environment variables
 */
function getConnectionConfig(): ConnectionConfig {
  // Try to parse from DATABASE_URL_MAIN first
  const databaseUrl = process.env.DATABASE_URL_MAIN
  if (databaseUrl) {
    try {
      const url = new URL(databaseUrl)
      return {
        host: url.hostname,
        port: parseInt(url.port || '3306'),
        user: decodeURIComponent(url.username || 'root'),
        password: decodeURIComponent(url.password || ''),
      }
    } catch (e) {
      // Fall through to individual env vars
    }
  }

  // Fallback to individual environment variables
  return {
    host: process.env.MYSQL_HOST || process.env.DATABASE_HOST || 'localhost',
    port: parseInt(process.env.MYSQL_PORT || process.env.DATABASE_PORT || '3306'),
    user: process.env.MYSQL_USER || process.env.MYSQL_ROOT_USER || process.env.DATABASE_USER || 'root',
    password: process.env.MYSQL_PASSWORD || process.env.MYSQL_ROOT_PASSWORD || process.env.DATABASE_PASSWORD || '',
  }
}

/**
 * Export database to SQL dump using mysql2
 * This is more secure and handles special characters properly
 */
export async function exportDatabase(dbName: string): Promise<string> {
  const config = getConnectionConfig()

  if (!config.password) {
    throw new Error('MySQL password not configured. Please set DATABASE_URL_MAIN or MYSQL_PASSWORD in your environment variables.')
  }

  // Validate database name (security: prevent SQL injection)
  if (!/^[a-z0-9_]+$/i.test(dbName)) {
    throw new Error('Invalid database name. Only alphanumeric characters and underscores are allowed.')
  }

  const connection = await mysql.createConnection({
    host: config.host,
    port: config.port,
    user: config.user,
    password: config.password,
    database: dbName,
  })

  try {
    let sqlDump = `-- MySQL dump\n`
    sqlDump += `-- Database: ${dbName}\n`
    sqlDump += `-- Generated: ${new Date().toISOString()}\n\n`
    sqlDump += `SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";\n`
    sqlDump += `SET time_zone = "+00:00";\n\n`
    sqlDump += `/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;\n`
    sqlDump += `/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;\n`
    sqlDump += `/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;\n`
    sqlDump += `/*!40101 SET NAMES utf8mb4 */;\n\n`
    sqlDump += `--\n`
    sqlDump += `-- Database: \`${dbName}\`\n`
    sqlDump += `--\n\n`
    sqlDump += `CREATE DATABASE IF NOT EXISTS \`${dbName}\` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;\n\n`
    sqlDump += `USE \`${dbName}\`;\n\n`

    // Get all tables
    const [tables] = await connection.query<mysql.RowDataPacket[]>(
      `SELECT TABLE_NAME FROM information_schema.TABLES WHERE TABLE_SCHEMA = ? ORDER BY TABLE_NAME`,
      [dbName]
    )

    for (const table of tables) {
      const tableName = table.TABLE_NAME

      // Get CREATE TABLE statement
      const [createTable] = await connection.query<mysql.RowDataPacket[]>(
        `SHOW CREATE TABLE \`${tableName}\``
      )

      if (createTable.length > 0) {
        sqlDump += `--\n`
        sqlDump += `-- Table structure for table \`${tableName}\`\n`
        sqlDump += `--\n\n`
        sqlDump += `DROP TABLE IF EXISTS \`${tableName}\`;\n`
        sqlDump += `${createTable[0]['Create Table']};\n\n`

        // Get table data
        const [rows] = await connection.query<mysql.RowDataPacket[]>(
          `SELECT * FROM \`${tableName}\``
        )

        if (rows.length > 0) {
          sqlDump += `--\n`
          sqlDump += `-- Dumping data for table \`${tableName}\`\n`
          sqlDump += `--\n\n`

          // Get column names
          const [columns] = await connection.query<mysql.RowDataPacket[]>(
            `SHOW COLUMNS FROM \`${tableName}\``
          )
          const columnNames = columns.map((col) => col.Field)

          // Generate INSERT statements
          for (const row of rows) {
            const values = columnNames.map((colName) => {
              const value = row[colName]
              if (value === null || value === undefined) {
                return 'NULL'
              }
              // Escape special characters
              const escaped = String(value)
                .replace(/\\/g, '\\\\')
                .replace(/'/g, "\\'")
                .replace(/\n/g, '\\n')
                .replace(/\r/g, '\\r')
                .replace(/\t/g, '\\t')
              return `'${escaped}'`
            })

            sqlDump += `INSERT INTO \`${tableName}\` (\`${columnNames.join('`, `')}\`) VALUES (${values.join(', ')});\n`
          }
          sqlDump += `\n`
        }
      }
    }

    sqlDump += `/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;\n`
    sqlDump += `/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;\n`
    sqlDump += `/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;\n`

    return sqlDump
  } catch (error) {
    console.error('Error exporting database:', error)
    throw error
  } finally {
    await connection.end()
  }
}


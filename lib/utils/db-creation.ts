import mysql from 'mysql2/promise'

/**
 * Create a new MySQL database
 * @param dbName - The database name
 * @param dbConfig - Optional store-specific database connection config
 */
export async function createDatabase(
  dbName: string,
  dbConfig?: {
    host?: string | null
    port?: number | null
    user?: string | null
    password?: string | null
  }
): Promise<void> {
  // Use store-specific credentials if provided, otherwise use default
  const host = dbConfig?.host || process.env.MYSQL_HOST || 'localhost'
  const port = dbConfig?.port || parseInt(process.env.MYSQL_PORT || '3306')
  const user = dbConfig?.user || process.env.MYSQL_ROOT_USER || 'root'
  const password = dbConfig?.password || process.env.MYSQL_ROOT_PASSWORD

  if (!password) {
    throw new Error('Database password is required. Please provide dbPassword or set MYSQL_ROOT_PASSWORD environment variable.')
  }

  // Validate database name (security: prevent SQL injection)
  if (!/^[a-z0-9_]+$/i.test(dbName)) {
    throw new Error('Invalid database name. Only alphanumeric characters and underscores are allowed.')
  }

  const connection = await mysql.createConnection({
    host,
    port,
    user,
    password,
  })

  try {
    // Create database
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``)
    console.log(`Database ${dbName} created successfully`)
  } catch (error) {
    console.error(`Error creating database ${dbName}:`, error)
    throw error
  } finally {
    await connection.end()
  }
}

/**
 * Run initial schema migration on a tenant database
 * Uses mysql2 directly for more reliable DDL execution
 * @param dbName - The database name
 * @param dbConfig - Optional store-specific database connection config
 */
export async function runTenantMigration(
  dbName: string,
  dbConfig?: {
    host?: string | null
    port?: number | null
    user?: string | null
    password?: string | null
  }
): Promise<void> {
  const fs = require('fs')
  const path = require('path')
  
  // Use store-specific credentials if provided, otherwise use default
  const host = dbConfig?.host || process.env.MYSQL_HOST || 'localhost'
  const port = dbConfig?.port || parseInt(process.env.MYSQL_PORT || '3306')
  const user = dbConfig?.user || process.env.MYSQL_ROOT_USER || 'root'
  const password = dbConfig?.password || process.env.MYSQL_ROOT_PASSWORD

  if (!password) {
    throw new Error('Database password is required. Please provide dbPassword or set MYSQL_ROOT_PASSWORD environment variable.')
  }

  // Validate database name (security: prevent SQL injection)
  if (!/^[a-z0-9_]+$/i.test(dbName)) {
    throw new Error('Invalid database name. Only alphanumeric characters and underscores are allowed.')
  }

  // Create connection to the specific database
  const connection = await mysql.createConnection({
    host,
    port,
    user,
    password,
    database: dbName,
    multipleStatements: true, // Allow multiple statements
  })

  try {
    // Read the tenant schema SQL file
    const schemaPath = path.join(process.cwd(), 'scripts', 'tenant-schema.sql')
    let schemaSQL = fs.readFileSync(schemaPath, 'utf-8')

    // Remove comments (lines starting with -- or block comments)
    schemaSQL = schemaSQL
      .replace(/\/\*[\s\S]*?\*\//g, '') // Remove block comments
      .split('\n')
      .map((line: string) => {
        const commentIndex = line.indexOf('--')
        if (commentIndex >= 0) {
          return line.substring(0, commentIndex)
        }
        return line
      })
      .join('\n')

    // Split by semicolon followed by newline (handles multi-line statements)
    // This ensures we capture complete CREATE TABLE statements
    const statements = schemaSQL
      .split(/;\s*\n/)
      .map((stmt: string) => stmt.trim())
      .filter((stmt: string) => {
        // Filter out empty statements, comments, and whitespace-only statements
        const trimmed = stmt.trim()
        return trimmed.length > 0 && 
               !trimmed.startsWith('--') && 
               !trimmed.match(/^\s*$/) &&
               trimmed.toUpperCase().includes('CREATE') // Only CREATE statements
      })

    console.log(`Executing ${statements.length} SQL statements for ${dbName}...`)

    // Execute each statement
    for (let i = 0; i < statements.length; i++) {
      const statement = statements[i]
      if (statement.trim()) {
        try {
          // Add semicolon back if not present
          const sql = statement.endsWith(';') ? statement : `${statement};`
          await connection.query(sql)
          
          // Extract table name if it's a CREATE TABLE statement
          const tableMatch = statement.match(/CREATE TABLE.*?IF NOT EXISTS.*?`?(\w+)`?/i) || 
                           statement.match(/CREATE TABLE.*?`?(\w+)`?/i)
          if (tableMatch) {
            console.log(`   ✅ Created table: ${tableMatch[1]}`)
          } else {
            console.log(`   ✅ Executed statement ${i + 1}/${statements.length}`)
          }
        } catch (error: any) {
          // Ignore "table already exists" errors (IF NOT EXISTS handles this)
          if (error.message?.includes('already exists') || 
              error.message?.includes('Duplicate') ||
              error.code === 'ER_TABLE_EXISTS_ERROR' ||
              error.code === '42S01') {
            console.log(`   ℹ Table already exists (statement ${i + 1}) - skipping`)
          } else {
            console.error(`   ✗ Error executing statement ${i + 1} for ${dbName}:`, error.message)
            console.error(`   Failed SQL: ${statement.substring(0, 150)}...`)
            // Continue with other statements - don't fail completely
          }
        }
      }
    }

    // Verify tables were created
    const [tables] = await connection.query('SHOW TABLES') as any[]
    const tableNames = tables.map((t: any) => Object.values(t)[0] as string)
    
    console.log(`\n✅ Schema migration completed for ${dbName}`)
    console.log(`   Tables created: ${tableNames.join(', ')}\n`)
    
    if (tableNames.length === 0) {
      throw new Error(`No tables were created in ${dbName}. Migration may have failed.`)
    }

    // Verify critical tables exist
    const requiredTables = ['categories', 'products']
    const missingTables = requiredTables.filter(t => !tableNames.includes(t))
    if (missingTables.length > 0) {
      throw new Error(`Required tables missing in ${dbName}: ${missingTables.join(', ')}`)
    }
  } catch (error) {
    console.error(`❌ Error running migration for ${dbName}:`, error)
    throw error
  } finally {
    await connection.end()
  }
}

